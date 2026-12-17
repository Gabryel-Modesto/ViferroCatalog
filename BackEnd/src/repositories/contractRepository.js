import pool from "../config/database.js";

const findAllContracts = async (role_user, id_user) => {
  const result = await pool.query(
    `SELECT
      c.id_contract,
      c.name_contract,
      c.number_contract,
      c.description_contract,
      c.id_region,
      r.name_region,
      c.company_id,
      co.name_company,
      c.active_contract,
      (
        SELECT COUNT(*)::INTEGER
        FROM contract_products cp
        INNER JOIN products p
          ON p.id_product = cp.id_product
        WHERE cp.id_contract = c.id_contract
          AND cp.active_contract_product = TRUE
          AND p.active_product = TRUE
      ) AS products_count,
      c.created_at,
      c.updated_at
     FROM contracts c
     LEFT JOIN regions r
       ON r.id_region = c.id_region
     INNER JOIN companies co
       ON co.id_company = c.company_id
     WHERE
       $1 IN ('MASTER', 'ADMIN')
       OR (
         c.active_contract = TRUE
         AND co.active_company = TRUE
         AND (
           (
             $1 = 'SELLER'
             AND EXISTS (
               SELECT 1
               FROM seller_company_access sca
               WHERE sca.id_user = $2
                 AND sca.id_company = c.company_id
             )
           )
           OR (
             $1 = 'USER'
             AND EXISTS (
               SELECT 1
               FROM contract_user_access cua
               WHERE cua.id_user = $2
                 AND cua.id_contract = c.id_contract
             )
           )
         )
       )
     ORDER BY c.created_at DESC`,
    [role_user, id_user],
  );

  return result.rows;
};

const findContractById = async (id_contract, role_user, id_user) => {
  const result = await pool.query(
    `SELECT
      c.id_contract,
      c.name_contract,
      c.number_contract,
      c.description_contract,
      c.id_region,
      r.name_region,
      c.company_id,
      co.name_company,
      c.active_contract,
      (
        SELECT COUNT(*)::INTEGER
        FROM contract_products cp
        INNER JOIN products p
          ON p.id_product = cp.id_product
        WHERE cp.id_contract = c.id_contract
          AND cp.active_contract_product = TRUE
          AND p.active_product = TRUE
      ) AS products_count,
      c.created_at,
      c.updated_at
     FROM contracts c
     LEFT JOIN regions r
       ON r.id_region = c.id_region
     INNER JOIN companies co
       ON co.id_company = c.company_id
     WHERE c.id_contract = $1
       AND (
         $2 IN ('MASTER', 'ADMIN')
         OR (
           c.active_contract = TRUE
           AND co.active_company = TRUE
           AND (
             (
               $2 = 'SELLER'
               AND EXISTS (
                 SELECT 1
                 FROM seller_company_access sca
                 WHERE sca.id_user = $3
                   AND sca.id_company = c.company_id
               )
             )
             OR (
               $2 = 'USER'
               AND EXISTS (
                 SELECT 1
                 FROM contract_user_access cua
                 WHERE cua.id_user = $3
                   AND cua.id_contract = c.id_contract
               )
             )
           )
         )
       )`,
    [id_contract, role_user, id_user],
  );

  return result.rows[0] || null;
};

const createContract = async (
  name_contract,
  number_contract,
  description_contract,
  id_region,
  company_id,
) => {
  const result = await pool.query(
    `INSERT INTO contracts (
      name_contract,
      number_contract,
      description_contract,
      id_region,
      company_id,
      active_contract,
      created_at,
      updated_at
    )
    SELECT
      $1, $2, $3, $4, c.id_company,
      TRUE,
      CURRENT_TIMESTAMP,
      CURRENT_TIMESTAMP
    FROM companies c
    WHERE c.id_company = $5
      AND c.active_company = TRUE
    RETURNING
      id_contract,
      name_contract,
      number_contract,
      description_contract,
      id_region,
      company_id,
      active_contract,
      created_at,
      updated_at`,
    [
      name_contract,
      number_contract,
      description_contract,
      id_region,
      company_id,
    ],
  );

  return result.rows[0] || null;
};

const updateContract = async (
  name_contract,
  number_contract,
  description_contract,
  id_region,
  company_id_to_update,
  id_contract,
  role_user,
  company_id,
) => {
  const result = await pool.query(
    `UPDATE contracts c
     SET name_contract = $1,
         number_contract = $2,
         description_contract = $3,
         id_region = $4,
         company_id = $5,
         updated_at = CURRENT_TIMESTAMP
     WHERE c.id_contract = $6
       AND (
         $7 IN ('MASTER', 'ADMIN')
         OR c.company_id = $8
       )
       AND EXISTS (
         SELECT 1
         FROM companies co
         WHERE co.id_company = $5
           AND co.active_company = TRUE
       )
     RETURNING
       c.id_contract,
       c.name_contract,
       c.number_contract,
       c.description_contract,
       c.id_region,
       c.company_id,
       c.active_contract,
       c.created_at,
       c.updated_at`,
    [
      name_contract,
      number_contract,
      description_contract,
      id_region,
      company_id_to_update,
      id_contract,
      role_user,
      company_id,
    ],
  );

  return result.rows[0] || null;
};

const activateContract = async (id_contract, role_user, company_id) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Bloqueia a empresa para evitar ativação durante desativação concorrente.
    const companyResult = await client.query(
      `SELECT co.id_company, co.active_company
       FROM companies co
       INNER JOIN contracts c
         ON c.company_id = co.id_company
       WHERE c.id_contract = $1
       FOR UPDATE OF co`,
      [id_contract],
    );

    const company = companyResult.rows[0];

    if (!company || !company.active_company) {
      await client.query("ROLLBACK");
      return null;
    }

    const result = await client.query(
      `UPDATE contracts
       SET active_contract = TRUE,
           updated_at = CURRENT_TIMESTAMP
       WHERE id_contract = $1
         AND (
           $2 IN ('MASTER', 'ADMIN')
           OR company_id = $3
         )
       RETURNING
         id_contract,
         name_contract,
         number_contract,
         company_id,
         active_contract,
         updated_at`,
      [id_contract, role_user, company_id],
    );

    await client.query("COMMIT");

    return result.rows[0] || null;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // Preserva o erro original.
    }

    throw error;
  } finally {
    client.release();
  }
};

const deactivateContract = async (id_contract, role_user, company_id) => {
  const result = await pool.query(
    `UPDATE contracts
     SET active_contract = FALSE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_contract = $1
       AND (
         $2 IN ('MASTER', 'ADMIN')
         OR company_id = $3
       )
     RETURNING
       id_contract,
       name_contract,
       number_contract,
       company_id,
       active_contract,
       updated_at`,
    [id_contract, role_user, company_id],
  );

  return result.rows[0] || null;
};

export {
  findAllContracts,
  findContractById,
  createContract,
  updateContract,
  activateContract,
  deactivateContract,
};
