import pool from "../config/database.js";

// LISTAR EMPRESAS ATRIBUÍDAS A UM VENDEDOR
const findSellerCompanyAccess = async (id_user) => {
  const result = await pool.query(
    `SELECT
      sca.id_access,
      sca.id_user,
      sca.id_company,
      sca.granted_by,
      sca.created_at,
      c.name_company,
      c.active_company
     FROM seller_company_access sca
     INNER JOIN companies c
       ON c.id_company = sca.id_company
     WHERE sca.id_user = $1
     ORDER BY c.name_company ASC`,
    [id_user],
  );

  return result.rows;
};

// LISTAR EMPRESAS DISPONÍVEIS PARA ATRIBUIÇÃO
const findAllActiveCompaniesForAccess = async () => {
  const result = await pool.query(
    `SELECT
      id_company,
      name_company,
      active_company
     FROM companies
     WHERE active_company = TRUE
     ORDER BY name_company ASC`,
  );

  return result.rows;
};

// SUBSTITUIR EMPRESAS ATRIBUÍDAS A UM VENDEDOR
const replaceSellerCompanyAccess = async (id_user, companyIds, granted_by) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Remove somente os vínculos com empresas ativas.
    // Os vínculos com empresas inativas são preservados.
    await client.query(
      `DELETE FROM seller_company_access sca
       USING companies c
       WHERE sca.id_company = c.id_company
         AND sca.id_user = $1
         AND c.active_company = TRUE`,
      [id_user],
    );

    // Insere as novas atribuições.
    if (companyIds.length > 0) {
      await client.query(
        `INSERT INTO seller_company_access (
          id_user,
          id_company,
          granted_by
        )
        SELECT
          $1,
          selected.id_company,
          $3
        FROM UNNEST($2::INTEGER[]) AS selected(id_company)
        INNER JOIN companies c
          ON c.id_company = selected.id_company
         AND c.active_company = TRUE
        ON CONFLICT (id_user, id_company) DO NOTHING`,
        [id_user, companyIds, granted_by],
      );
    }

    await client.query("COMMIT");

    // Retorna todas as permissões, inclusive as inativas preservadas.
    const result = await client.query(
      `SELECT
        sca.id_access,
        sca.id_user,
        sca.id_company,
        sca.granted_by,
        sca.created_at,
        c.name_company,
        c.active_company
       FROM seller_company_access sca
       INNER JOIN companies c
         ON c.id_company = sca.id_company
       WHERE sca.id_user = $1
       ORDER BY c.name_company ASC`,
      [id_user],
    );

    return result.rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// LISTAR CONTRATOS AUTORIZADOS A UM USUÁRIO
const findUserContractAccess = async (id_user) => {
  const result = await pool.query(
    `SELECT
      cua.id_access,
      cua.id_user,
      cua.id_contract,
      cua.granted_by,
      cua.created_at,
      c.name_contract,
      c.number_contract,
      c.company_id,
      co.name_company,
      c.active_contract,
      co.active_company
     FROM contract_user_access cua
     INNER JOIN contracts c
       ON c.id_contract = cua.id_contract
     INNER JOIN companies co
       ON co.id_company = c.company_id
     WHERE cua.id_user = $1
     ORDER BY c.name_contract ASC`,
    [id_user],
  );

  return result.rows;
};

// LISTAR CONTRATOS DISPONÍVEIS PARA AUTORIZAÇÃO
const findAllActiveContractsForAccess = async () => {
  const result = await pool.query(
    `SELECT
      c.id_contract,
      c.name_contract,
      c.number_contract,
      c.company_id,
      co.name_company,
      c.active_contract,
      co.active_company
     FROM contracts c
     INNER JOIN companies co
       ON co.id_company = c.company_id
     WHERE c.active_contract = TRUE
       AND co.active_company = TRUE
     ORDER BY co.name_company ASC, c.name_contract ASC`,
  );

  return result.rows;
};

// SUBSTITUIR CONTRATOS AUTORIZADOS A UM USUÁRIO
const replaceUserContractAccess = async (id_user, contractIds, granted_by) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Remove somente permissões de contratos ativos
    // vinculados a empresas ativas.
    // Os demais vínculos permanecem preservados.
    await client.query(
      `DELETE FROM contract_user_access cua
       USING contracts c, companies co
       WHERE cua.id_contract = c.id_contract
         AND c.company_id = co.id_company
         AND cua.id_user = $1
         AND c.active_contract = TRUE
         AND co.active_company = TRUE`,
      [id_user],
    );

    // Insere somente contratos ativos de empresas ativas.
    if (contractIds.length > 0) {
      await client.query(
        `INSERT INTO contract_user_access (
          id_user,
          id_contract,
          granted_by
        )
        SELECT
          $1,
          selected.id_contract,
          $3
        FROM UNNEST($2::INTEGER[]) AS selected(id_contract)
        INNER JOIN contracts c
          ON c.id_contract = selected.id_contract
         AND c.active_contract = TRUE
        INNER JOIN companies co
          ON co.id_company = c.company_id
         AND co.active_company = TRUE
        ON CONFLICT (id_user, id_contract) DO NOTHING`,
        [id_user, contractIds, granted_by],
      );
    }

    await client.query("COMMIT");

    // Retorna todas as permissões, inclusive as inativas preservadas.
    const result = await client.query(
      `SELECT
        cua.id_access,
        cua.id_user,
        cua.id_contract,
        cua.granted_by,
        cua.created_at,
        c.name_contract,
        c.number_contract,
        c.company_id,
        co.name_company,
        c.active_contract,
        co.active_company
       FROM contract_user_access cua
       INNER JOIN contracts c
         ON c.id_contract = cua.id_contract
       INNER JOIN companies co
         ON co.id_company = c.company_id
       WHERE cua.id_user = $1
       ORDER BY c.name_contract ASC`,
      [id_user],
    );

    return result.rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export {
  findSellerCompanyAccess,
  findAllActiveCompaniesForAccess,
  replaceSellerCompanyAccess,
  findUserContractAccess,
  findAllActiveContractsForAccess,
  replaceUserContractAccess,
};
