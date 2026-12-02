import pool from "../config/database.js";

// BUSCAR EMPRESA PELO DOMÍNIO DO EMAIL
const findCompanyByDomain = async (domain) => {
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
    [domain],
  );

  return result.rows[0];
};

// LISTAR EMPRESAS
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

// BUSCAR EMPRESA POR ID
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

  return result.rows[0];
};

// BUSCAR EMPRESA PELO NOME
const findCompanyByName = async (name_company, id_company = null) => {
  const result = await pool.query(
    `SELECT
        id_company,
        name_company
     FROM companies
     WHERE LOWER(name_company) = LOWER($1)
       AND ($2::INTEGER IS NULL OR id_company <> $2)`,
    [name_company, id_company],
  );

  return result.rows[0];
};

// CADASTRAR EMPRESA
const createCompany = async (name_company) => {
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
};

// ATUALIZAR EMPRESA
const updateCompany = async (id_company, name_company) => {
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

  return result.rows[0];
};

// ATIVAR EMPRESA
const activateCompany = async (id_company) => {
  const result = await pool.query(
    `UPDATE companies
     SET active_company = TRUE
     WHERE id_company = $1
     RETURNING *`,
    [id_company],
  );

  return result.rows[0];
};

// DESATIVAR EMPRESA
const deactivateCompany = async (id_company) => {
  const result = await pool.query(
    `UPDATE companies
     SET active_company = FALSE
     WHERE id_company = $1
     RETURNING *`,
    [id_company],
  );

  return result.rows[0];
};

// ==========================================
// DOMÍNIOS DAS EMPRESAS
// ==========================================

// LISTAR DOMÍNIOS DE UMA EMPRESA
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

// BUSCAR DOMÍNIO POR ID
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

  return result.rows[0];
};

// BUSCAR DOMÍNIO PELO VALOR
const findCompanyDomainByValue = async (domain) => {
  const result = await pool.query(
    `SELECT
        id_company_domain,
        id_company,
        domain,
        active_domain
     FROM company_domains
     WHERE domain = $1`,
    [domain],
  );

  return result.rows[0];
};

// CADASTRAR DOMÍNIO
const createCompanyDomain = async (id_company, domain) => {
  const result = await pool.query(
    `INSERT INTO company_domains (
        id_company,
        domain
     )
     VALUES ($1, $2)
     RETURNING *`,
    [id_company, domain],
  );

  return result.rows[0];
};

// ATIVAR DOMÍNIO
const activateCompanyDomain = async (id_company_domain) => {
  const result = await pool.query(
    `UPDATE company_domains
     SET active_domain = TRUE
     WHERE id_company_domain = $1
     RETURNING *`,
    [id_company_domain],
  );

  return result.rows[0];
};

// DESATIVAR DOMÍNIO
const deactivateCompanyDomain = async (id_company_domain) => {
  const result = await pool.query(
    `UPDATE company_domains
     SET active_domain = FALSE
     WHERE id_company_domain = $1
     RETURNING *`,
    [id_company_domain],
  );

  return result.rows[0];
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
