import pool from "../config/database.js";

// LISTAR CONTRATOS
const findAllContracts = async (role_user, company_id) => {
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
      c.created_at,
      c.updated_at
     FROM contracts c
     LEFT JOIN regions r
       ON r.id_region = c.id_region
     INNER JOIN companies co
       ON co.id_company = c.company_id
     WHERE (
       $1 IN ('MASTER', 'ADMIN')
       OR (
         c.company_id = $2
         AND c.active_contract = TRUE
       )
     )
     ORDER BY c.created_at DESC`,
    [role_user, company_id],
  );

  return result.rows;
};

// BUSCAR CONTRATO POR ID
const findContractById = async (id_contract, role_user, company_id) => {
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
           c.company_id = $3
           AND c.active_contract = TRUE
         )
       )`,
    [id_contract, role_user, company_id],
  );

  return result.rows[0];
};

// CADASTRAR CONTRATO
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
    VALUES ($1, $2, $3, $4, $5, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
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

  return result.rows[0];
};

// ATUALIZAR CONTRATO
const updateContract = async (
  name_contract,
  number_contract,
  description_contract,
  id_region,
  id_contract,
  role_user,
  company_id,
) => {
  const result = await pool.query(
    `UPDATE contracts
     SET name_contract = $1,
         number_contract = $2,
         description_contract = $3,
         id_region = $4,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_contract = $5
       AND (
         $6 IN ('MASTER', 'ADMIN')
         OR contracts.company_id = $7
       )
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
      id_contract,
      role_user,
      company_id,
    ],
  );

  return result.rows[0];
};

// ATIVAR CONTRATO
const activateContract = async (id_contract, role_user, company_id) => {
  const result = await pool.query(
    `UPDATE contracts
     SET active_contract = TRUE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_contract = $1
       AND (
         $2 IN ('MASTER', 'ADMIN')
         OR contracts.company_id = $3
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

  return result.rows[0];
};

// DESATIVAR CONTRATO
const deactivateContract = async (id_contract, role_user, company_id) => {
  const result = await pool.query(
    `UPDATE contracts
     SET active_contract = FALSE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_contract = $1
       AND (
         $2 IN ('MASTER', 'ADMIN')
         OR contracts.company_id = $3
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

  return result.rows[0];
};

export {
  findAllContracts,
  findContractById,
  createContract,
  updateContract,
  activateContract,
  deactivateContract,
};
