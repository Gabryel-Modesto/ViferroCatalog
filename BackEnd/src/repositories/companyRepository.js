import pool from "../config/database.js";
import AppError from "../utils/AppError.js";

const handleDatabaseError = (error, message) => {
  if (error.code === "23505") {
    throw new AppError(message, 409);
  }

  throw error;
};

const findCompanyByDomain = async (domain) => {
  const normalizedDomain = domain.trim().toLowerCase();

  const result = await pool.query(
    `SELECT
        c.id_company,
        c.name_company,
        c.active_company,
        cd.domain,
        cd.active_domain
     FROM company_domains cd
     INNER JOIN companies c
        ON c.id_company = cd.id_company
     WHERE cd.domain = $1
       AND cd.active_domain = TRUE
       AND c.active_company = TRUE`,
    [normalizedDomain],
  );

  return result.rows[0] || null;
};

const findAllCompanies = async () => {
  const result = await pool.query(
    `SELECT
        id_company,
        name_company,
        active_company,
        created_at,
        updated_at
     FROM companies
     ORDER BY name_company ASC`,
  );

  return result.rows;
};

const findCompanyById = async (id_company) => {
  const result = await pool.query(
    `SELECT
        id_company,
        name_company,
        active_company,
        created_at,
        updated_at
     FROM companies
     WHERE id_company = $1`,
    [id_company],
  );

  return result.rows[0] || null;
};

const findCompanyByName = async (name_company, id_company = null) => {
  const result = await pool.query(
    `SELECT
        id_company,
        name_company
     FROM companies
     WHERE LOWER(TRIM(name_company)) = LOWER(TRIM($1))
       AND ($2::INTEGER IS NULL OR id_company <> $2)
     LIMIT 1`,
    [name_company, id_company],
  );

  return result.rows[0] || null;
};

const createCompany = async (name_company) => {
  try {
    const result = await pool.query(
      `INSERT INTO companies (
          name_company
       )
       VALUES ($1)
       RETURNING
          id_company,
          name_company,
          active_company,
          created_at,
          updated_at`,
      [name_company],
    );

    return result.rows[0];
  } catch (error) {
    handleDatabaseError(error, "Já existe uma empresa com esse nome");
  }
};

const updateCompany = async (id_company, name_company) => {
  try {
    const result = await pool.query(
      `UPDATE companies
       SET name_company = $1
       WHERE id_company = $2
       RETURNING
          id_company,
          name_company,
          active_company,
          created_at,
          updated_at`,
      [name_company, id_company],
    );

    return result.rows[0] || null;
  } catch (error) {
    handleDatabaseError(error, "Já existe outra empresa com esse nome");
  }
};

const activateCompany = async (id_company) => {
  const result = await pool.query(
    `UPDATE companies
     SET active_company = TRUE
     WHERE id_company = $1
     RETURNING
        id_company,
        name_company,
        active_company,
        created_at,
        updated_at`,
    [id_company],
  );

  return result.rows[0] || null;
};

const deactivateCompany = async (id_company) => {
  const result = await pool.query(
    `UPDATE companies
     SET active_company = FALSE
     WHERE id_company = $1
     RETURNING
        id_company,
        name_company,
        active_company,
        created_at,
        updated_at`,
    [id_company],
  );

  return result.rows[0] || null;
};

const findCompanyDomains = async (id_company) => {
  const result = await pool.query(
    `SELECT
        id_company_domain,
        id_company,
        domain,
        active_domain,
        created_at,
        updated_at
     FROM company_domains
     WHERE id_company = $1
     ORDER BY domain ASC`,
    [id_company],
  );

  return result.rows;
};

const findCompanyDomainById = async (id_company_domain) => {
  const result = await pool.query(
    `SELECT
        id_company_domain,
        id_company,
        domain,
        active_domain,
        created_at,
        updated_at
     FROM company_domains
     WHERE id_company_domain = $1`,
    [id_company_domain],
  );

  return result.rows[0] || null;
};

const findCompanyDomainByValue = async (domain) => {
  const normalizedDomain = domain.trim().toLowerCase();

  const result = await pool.query(
    `SELECT
        id_company_domain,
        id_company,
        domain,
        active_domain
     FROM company_domains
     WHERE domain = $1
     LIMIT 1`,
    [normalizedDomain],
  );

  return result.rows[0] || null;
};

const createCompanyDomain = async (id_company, domain) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Bloqueia a empresa enquanto valida e cadastra o domínio.
    // Isso serializa a operação com uma eventual desativação.
    const companyResult = await client.query(
      `SELECT
          id_company,
          active_company
       FROM companies
       WHERE id_company = $1
       FOR UPDATE`,
      [id_company],
    );

    const company = companyResult.rows[0];

    if (!company) {
      throw new AppError("Empresa não encontrada", 404);
    }

    if (!company.active_company) {
      throw new AppError(
        "Não é possível adicionar domínio a uma empresa inativa",
        400,
      );
    }

    const result = await client.query(
      `INSERT INTO company_domains (
          id_company,
          domain
       )
       VALUES ($1, $2)
       RETURNING
          id_company_domain,
          id_company,
          domain,
          active_domain,
          created_at,
          updated_at`,
      [id_company, domain],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      throw new AppError("Esse domínio já está cadastrado", 409);
    }

    throw error;
  } finally {
    client.release();
  }
};

const activateCompanyDomain = async (id_company_domain) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Descobre a empresa vinculada ao domínio.
    const domainResult = await client.query(
      `SELECT
          id_company_domain,
          id_company
       FROM company_domains
       WHERE id_company_domain = $1`,
      [id_company_domain],
    );

    const domain = domainResult.rows[0];

    if (!domain) {
      throw new AppError("Domínio não encontrado", 404);
    }

    // Bloqueia a empresa para impedir ativação simultânea
    // com uma operação de desativação da mesma empresa.
    const companyResult = await client.query(
      `SELECT
          id_company,
          active_company
       FROM companies
       WHERE id_company = $1
       FOR UPDATE`,
      [domain.id_company],
    );

    const company = companyResult.rows[0];

    if (!company) {
      throw new AppError("Empresa não encontrada", 404);
    }

    if (!company.active_company) {
      throw new AppError(
        "Não é possível ativar domínio de uma empresa inativa",
        400,
      );
    }

    const result = await client.query(
      `UPDATE company_domains
       SET active_domain = TRUE
       WHERE id_company_domain = $1
       RETURNING
          id_company_domain,
          id_company,
          domain,
          active_domain,
          created_at,
          updated_at`,
      [id_company_domain],
    );

    await client.query("COMMIT");

    return result.rows[0] || null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deactivateCompanyDomain = async (id_company_domain) => {
  const result = await pool.query(
    `UPDATE company_domains
     SET active_domain = FALSE
     WHERE id_company_domain = $1
     RETURNING
        id_company_domain,
        id_company,
        domain,
        active_domain,
        created_at,
        updated_at`,
    [id_company_domain],
  );

  return result.rows[0] || null;
};

export {
  findCompanyByDomain,
  findAllCompanies,
  findCompanyById,
  findCompanyByName,
  createCompany,
  updateCompany,
  activateCompany,
  deactivateCompany,
  findCompanyDomains,
  findCompanyDomainById,
  findCompanyDomainByValue,
  createCompanyDomain,
  activateCompanyDomain,
  deactivateCompanyDomain,
};
