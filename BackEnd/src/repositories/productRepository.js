import pool from "../config/database.js";

// LISTAR PRODUTOS
const findAllProducts = async (role_user, id_user) => {
  const result = await pool.query(
    `SELECT
      p.id_product,
      p.name_product,
      p.description_product,
      p.cod_vale_product,
      p.photo_product,
      p.active_product,
      p.created_at,
      p.updated_at
     FROM products p
     WHERE
       (
         $1 IN ('MASTER', 'ADMIN')
         OR (
           p.active_product = TRUE
           AND EXISTS (
             SELECT 1
             FROM contract_products cp
             INNER JOIN contracts c
               ON c.id_contract = cp.id_contract
             INNER JOIN companies co
               ON co.id_company = c.company_id
             WHERE cp.id_product = p.id_product
               AND cp.active_contract_product = TRUE
               AND c.active_contract = TRUE
               AND co.active_company = TRUE
               AND (
                 (
                   $1 = 'USER'
                   AND EXISTS (
                     SELECT 1
                     FROM contract_user_access cua
                     WHERE cua.id_user = $2
                       AND cua.id_contract = c.id_contract
                   )
                 )
                 OR (
                   $1 = 'SELLER'
                   AND EXISTS (
                     SELECT 1
                     FROM seller_company_access sca
                     WHERE sca.id_user = $2
                       AND sca.id_company = c.company_id
                   )
                 )
               )
           )
         )
       )
     ORDER BY p.name_product ASC`,
    [role_user, id_user],
  );

  return result.rows;
};

// BUSCAR PRODUTO POR ID
const findProductById = async (id_product, role_user, id_user) => {
  const result = await pool.query(
    `SELECT
      p.id_product,
      p.name_product,
      p.description_product,
      p.cod_vale_product,
      p.photo_product,
      p.active_product,
      p.created_at,
      p.updated_at
     FROM products p
     WHERE p.id_product = $1
       AND (
         $2 IN ('MASTER', 'ADMIN')
         OR (
           p.active_product = TRUE
           AND EXISTS (
             SELECT 1
             FROM contract_products cp
             INNER JOIN contracts c
               ON c.id_contract = cp.id_contract
             INNER JOIN companies co
               ON co.id_company = c.company_id
             WHERE cp.id_product = p.id_product
               AND cp.active_contract_product = TRUE
               AND c.active_contract = TRUE
               AND co.active_company = TRUE
               AND (
                 (
                   $2 = 'USER'
                   AND EXISTS (
                     SELECT 1
                     FROM contract_user_access cua
                     WHERE cua.id_user = $3
                       AND cua.id_contract = c.id_contract
                   )
                 )
                 OR (
                   $2 = 'SELLER'
                   AND EXISTS (
                     SELECT 1
                     FROM seller_company_access sca
                     WHERE sca.id_user = $3
                       AND sca.id_company = c.company_id
                   )
                 )
               )
           )
         )
       )`,
    [id_product, role_user, id_user],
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
