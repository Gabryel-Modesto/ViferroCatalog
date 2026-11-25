const findAll = async () => {
  const result = await pool.query("SELECT * FROM regions");
  return result.rows;
};

const findById = async (id) => {
  const result = await pool.query("SELECT * FROM regions WHERE = $1", [id]);
  return result.rows[0];
};

export { findAll, findById };
