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
     RETURNING*`,
    [name_region],
  );
  return result.rows[0];
};

export { findAll, findById, findByName, create };
