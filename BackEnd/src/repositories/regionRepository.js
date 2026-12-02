import pool from "../config/database.js";

// LISTAR TODAS AS REGIÕES
const findAll = async () => {
  const result = await pool.query(
    `SELECT *
     FROM regions
     ORDER BY id_region ASC`,
  );

  return result.rows;
};

// BUSCAR REGIÃO POR ID
const findById = async (id_region) => {
  const result = await pool.query(
    `SELECT *
     FROM regions
     WHERE id_region = $1`,
    [id_region],
  );

  return result.rows[0];
};

// BUSCAR REGIÃO POR NOME
const findByName = async (name_region) => {
  const result = await pool.query(
    `SELECT *
     FROM regions
     WHERE LOWER(TRIM(name_region)) = LOWER(TRIM($1))`,
    [name_region],
  );

  return result.rows[0];
};

// CRIAR REGIÃO
const create = async (name_region) => {
  const result = await pool.query(
    `INSERT INTO regions (
      name_region,
      active_region
    )
    VALUES ($1, TRUE)
    RETURNING *`,
    [name_region],
  );

  return result.rows[0];
};

// ATUALIZAR REGIÃO
const update = async (name_region, active_region, id_region) => {
  const result = await pool.query(
    `UPDATE regions
     SET name_region = $1,
         active_region = $2
     WHERE id_region = $3
     RETURNING *`,
    [name_region, active_region, id_region],
  );

  return result.rows[0];
};

// DESATIVAR REGIÃO
const deactivate = async (id_region) => {
  const result = await pool.query(
    `UPDATE regions
     SET active_region = FALSE
     WHERE id_region = $1
     RETURNING *`,
    [id_region],
  );

  return result.rows[0];
};

// ATIVAR REGIÃO
const activate = async (id_region) => {
  const result = await pool.query(
    `UPDATE regions
     SET active_region = TRUE
     WHERE id_region = $1
     RETURNING *`,
    [id_region],
  );

  return result.rows[0];
};

// EXPORTAÇÕES
export { findAll, findById, findByName, create, update, deactivate, activate };
