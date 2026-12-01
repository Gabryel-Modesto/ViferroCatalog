import pool from "../config/database.js";

const findAllProducts = async () => {
  const result = await pool.query(
    `SELECT
      id_product,
      name_product,
      description_product,
      cod_vale_product,
      photo_product,
      active_product,
      created_at,
      updated_at
     FROM products
     ORDER BY name_product ASC`,
  );

  return result.rows;
};

const findProductById = async (id_product) => {
  const result = await pool.query(
    `SELECT
      id_product,
      name_product,
      description_product,
      cod_vale_product,
      photo_product,
      active_product,
      created_at,
      updated_at
     FROM products
     WHERE id_product = $1`,
    [id_product],
  );

  return result.rows[0];
};

const findProductByCode = async (cod_vale_product) => {
  const result = await pool.query(
    `SELECT
      id_product,
      name_product,
      description_product,
      cod_vale_product,
      photo_product,
      active_product,
      created_at,
      updated_at
     FROM products
     WHERE cod_vale_product = $1`,
    [cod_vale_product],
  );

  return result.rows[0];
};

const createProduct = async (
  name_product,
  description_product,
  cod_vale_product,
  photo_product,
) => {
  const result = await pool.query(
    `INSERT INTO products (
      name_product,
      description_product,
      cod_vale_product,
      photo_product,
      active_product,
      created_at,
      updated_at
    )
    VALUES ($1, $2, $3, $4, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING
      id_product,
      name_product,
      description_product,
      cod_vale_product,
      photo_product,
      active_product,
      created_at,
      updated_at`,
    [name_product, description_product, cod_vale_product, photo_product],
  );

  return result.rows[0];
};

const updateProduct = async (
  name_product,
  description_product,
  cod_vale_product,
  photo_product,
  id_product,
) => {
  const result = await pool.query(
    `UPDATE products
     SET name_product = $1,
         description_product = $2,
         cod_vale_product = $3,
         photo_product = $4,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_product = $5
     RETURNING
       id_product,
       name_product,
       description_product,
       cod_vale_product,
       photo_product,
       active_product,
       created_at,
       updated_at`,
    [
      name_product,
      description_product,
      cod_vale_product,
      photo_product,
      id_product,
    ],
  );

  return result.rows[0];
};

const activateProduct = async (id_product) => {
  const result = await pool.query(
    `UPDATE products
     SET active_product = TRUE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_product = $1
     RETURNING
       id_product,
       name_product,
       cod_vale_product,
       active_product,
       updated_at`,
    [id_product],
  );

  return result.rows[0];
};

const deactivateProduct = async (id_product) => {
  const result = await pool.query(
    `UPDATE products
     SET active_product = FALSE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_product = $1
     RETURNING
       id_product,
       name_product,
       cod_vale_product,
       active_product,
       updated_at`,
    [id_product],
  );

  return result.rows[0];
};

export {
  findAllProducts,
  findProductById,
  findProductByCode,
  createProduct,
  updateProduct,
  activateProduct,
  deactivateProduct,
};
