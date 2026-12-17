import pool from "../config/database.js";

// LISTAR PRODUTOS
const findAllProducts = async (role_user) => {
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
     WHERE (
       $1 IN ('MASTER', 'ADMIN')
       OR active_product = TRUE
     )
     ORDER BY name_product ASC`,
    [role_user],
  );

  return result.rows;
};

// BUSCAR PRODUTO POR ID
const findProductById = async (id_product, role_user) => {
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
     WHERE id_product = $1
       AND (
         $2 IN ('MASTER', 'ADMIN')
         OR active_product = TRUE
       )`,
    [id_product, role_user],
  );

  return result.rows[0];
};

// BUSCAR PRODUTO PELO CÓDIGO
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

// CADASTRAR PRODUTO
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

// ATUALIZAR PRODUTO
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

// ATIVAR PRODUTO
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

// DESATIVAR PRODUTO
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

// EXCLUIR PRODUTO SEM VÍNCULOS
const deleteProduct = async (id_product) => {
  const result = await pool.query(
    `DELETE FROM products
     WHERE id_product = $1
       AND NOT EXISTS (
         SELECT 1
         FROM contract_products cp
         WHERE cp.id_product = products.id_product
       )
     RETURNING id_product, name_product`,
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
  deleteProduct,
};
