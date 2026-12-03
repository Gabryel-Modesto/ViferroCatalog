import pool from "../config/database.js";

// LISTAR PRODUTOS DE UM CONTRATO
const findAllByContract = async (id_contract, role_user) => {
  const result = await pool.query(
    `SELECT
      cp.id_contract_product,
      cp.id_contract,
      cp.id_product,
      p.name_product,
      p.description_product,
      p.cod_vale_product,
      p.photo_product,
      cp.value_product,
      cp.active_contract_product,
      cp.created_at,
      cp.updated_at
     FROM contract_products cp
     INNER JOIN products p
       ON p.id_product = cp.id_product
     WHERE cp.id_contract = $1
       AND (
         $2 IN ('MASTER', 'ADMIN')
         OR (
           cp.active_contract_product = TRUE
           AND p.active_product = TRUE
         )
       )
     ORDER BY p.name_product ASC`,
    [id_contract, role_user],
  );

  return result.rows;
};

// BUSCAR UMA ASSOCIAÇÃO
const findById = async (id_contract_product, id_contract, role_user) => {
  const result = await pool.query(
    `SELECT
      cp.id_contract_product,
      cp.id_contract,
      cp.id_product,
      p.name_product,
      p.description_product,
      p.cod_vale_product,
      p.photo_product,
      p.active_product,
      cp.value_product,
      cp.active_contract_product,
      cp.created_at,
      cp.updated_at
     FROM contract_products cp
     INNER JOIN products p
       ON p.id_product = cp.id_product
     WHERE cp.id_contract_product = $1
       AND cp.id_contract = $2
       AND (
         $3 IN ('MASTER', 'ADMIN')
         OR (
           cp.active_contract_product = TRUE
           AND p.active_product = TRUE
         )
       )`,
    [id_contract_product, id_contract, role_user],
  );

  return result.rows[0];
};

// VERIFICAR SE O PRODUTO JÁ ESTÁ NO CONTRATO
const findByContractAndProduct = async (id_contract, id_product) => {
  const result = await pool.query(
    `SELECT
      id_contract_product,
      id_contract,
      id_product,
      value_product,
      active_contract_product
     FROM contract_products
     WHERE id_contract = $1
       AND id_product = $2`,
    [id_contract, id_product],
  );

  return result.rows[0];
};

// ADICIONAR PRODUTO AO CONTRATO
const create = async (id_contract, id_product, value_product) => {
  const result = await pool.query(
    `INSERT INTO contract_products (
      id_contract,
      id_product,
      value_product,
      active_contract_product,
      created_at,
      updated_at
    )
    VALUES ($1, $2, $3, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING
      id_contract_product,
      id_contract,
      id_product,
      value_product,
      active_contract_product,
      created_at,
      updated_at`,
    [id_contract, id_product, value_product],
  );

  return result.rows[0];
};

// ATUALIZAR PREÇO DA ASSOCIAÇÃO
const updateValue = async (value_product, id_contract_product, id_contract) => {
  const result = await pool.query(
    `UPDATE contract_products
     SET value_product = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_contract_product = $2
       AND id_contract = $3
     RETURNING
       id_contract_product,
       id_contract,
       id_product,
       value_product,
       active_contract_product,
       created_at,
       updated_at`,
    [value_product, id_contract_product, id_contract],
  );

  return result.rows[0];
};

// ATIVAR ASSOCIAÇÃO
const activate = async (id_contract_product, id_contract) => {
  const result = await pool.query(
    `UPDATE contract_products
     SET active_contract_product = TRUE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_contract_product = $1
       AND id_contract = $2
     RETURNING
       id_contract_product,
       id_contract,
       id_product,
       value_product,
       active_contract_product,
       updated_at`,
    [id_contract_product, id_contract],
  );

  return result.rows[0];
};

// DESATIVAR ASSOCIAÇÃO
const deactivate = async (id_contract_product, id_contract) => {
  const result = await pool.query(
    `UPDATE contract_products
     SET active_contract_product = FALSE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_contract_product = $1
       AND id_contract = $2
     RETURNING
       id_contract_product,
       id_contract,
       id_product,
       value_product,
       active_contract_product,
       updated_at`,
    [id_contract_product, id_contract],
  );

  return result.rows[0];
};

export {
  findAllByContract,
  findById,
  findByContractAndProduct,
  create,
  updateValue,
  activate,
  deactivate,
};
