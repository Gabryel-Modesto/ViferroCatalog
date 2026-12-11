import pool from "../config/database.js";

// BUSCAR CONTRATO
const findContractForImport = async (id_contract) => {
  const result = await pool.query(
    `SELECT id_contract, active_contract
     FROM contracts
     WHERE id_contract = $1`,
    [id_contract],
  );

  return result.rows[0];
};

// BUSCAR PRODUTOS PELOS CÓDIGOS
const findProductsByCodes = async (client, codes) => {
  const result = await client.query(
    `SELECT
      id_product,
      name_product,
      cod_vale_product,
      active_product
     FROM products
     WHERE cod_vale_product = ANY($1::varchar[])`,
    [codes],
  );

  return result.rows;
};

// BUSCAR PRODUTOS JÁ ASSOCIADOS AO CONTRATO
const findExistingAssociations = async (client, id_contract, productIds) => {
  const result = await client.query(
    `SELECT
      id_product,
      active_contract_product
     FROM contract_products
     WHERE id_contract = $1
       AND id_product = ANY($2::integer[])`,
    [id_contract, productIds],
  );

  return result.rows;
};

// VALIDAR CONTRATO DENTRO DA TRANSAÇÃO
const findContractForImportTransaction = async (client, id_contract) => {
  const result = await client.query(
    `SELECT id_contract, active_contract
     FROM contracts
     WHERE id_contract = $1
     FOR UPDATE`,
    [id_contract],
  );

  return result.rows[0];
};

// INSERIR TODOS OS PRODUTOS
const bulkCreateContractProducts = async (client, id_contract, items) => {
  const productIds = items.map((item) => item.id_product);
  const values = items.map((item) => item.value_product);

  const result = await client.query(
    `INSERT INTO contract_products (
      id_contract,
      id_product,
      value_product,
      active_contract_product,
      created_at,
      updated_at
    )
    SELECT
      $1,
      imported.id_product,
      imported.value_product,
      TRUE,
      CURRENT_TIMESTAMP,
      CURRENT_TIMESTAMP
    FROM UNNEST(
      $2::integer[],
      $3::numeric[]
    ) AS imported(id_product, value_product)
    RETURNING
      id_contract_product,
      id_contract,
      id_product,
      value_product,
      active_contract_product,
      created_at,
      updated_at`,
    [id_contract, productIds, values],
  );

  return result.rows;
};

export {
  findContractForImport,
  findProductsByCodes,
  findExistingAssociations,
  findContractForImportTransaction,
  bulkCreateContractProducts,
};
