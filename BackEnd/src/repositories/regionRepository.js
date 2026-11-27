import pool from "../config/database.js";

const findAll = async () => {
  const result = await pool.query("SELECT * FROM regions");
  return result.rows;
};

const findById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM regions WHERE id_region = $1",
    [id],
  );

  return result.rows[0];
};

const findByName = async (name) => {
  const result = await pool.query(
    "SELECT * FROM regions WHERE name_region = $1",
    [name],
  );
  return result.rows[0];
};

const create = async (name_region) => {
  const result = await pool.query(
    `INSERT INTO regions(name_region, active_region) 
     VALUES ($1, TRUE) 
     RETURNING *`,
    [name_region],
  );
  return result.rows[0];
};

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

const activeted = async (id_region) => {
  const result = await pool.query(
    `UPDATE regions
     SET active_region = TRUE
     WHERE id_region = $1
     RETURNING *`,
    [id_region],
  );
  return result.rows[0];
};

export { findAll, findById, findByName, create, update, deactivate, activeted};
