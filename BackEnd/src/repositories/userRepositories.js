import pool from "../config/database.js";

// LISTAR TODOS OS USUÁRIOS
const findAllUsers = async () => {
  const result = await pool.query(
    `SELECT
      id_user,
      name_user,
      email_user,
      role_user,
      id_region,
      company_id,
      active_user,
      created_at,
      updated_at
     FROM users`,
  );

  return result.rows;
};

// BUSCAR USUÁRIO POR ID
const findUserById = async (id_user) => {
  const result = await pool.query(
    `SELECT
      id_user,
      name_user,
      email_user,
      role_user,
      id_region,
      company_id,
      active_user,
      created_at,
      updated_at
     FROM users
     WHERE id_user = $1`,
    [id_user],
  );

  return result.rows[0];
};

// BUSCAR USUÁRIO POR E-MAIL
const findByEmail = async (email_user) => {
  const result = await pool.query(
    `SELECT *
     FROM users
     WHERE email_user = $1`,
    [email_user],
  );

  return result.rows[0];
};

// CADASTRAR USUÁRIO
const createUser = async (
  name_user,
  email_user,
  password_user,
  role_user,
  id_region,
  company_id,
) => {
  const result = await pool.query(
    `INSERT INTO users (
      name_user,
      email_user,
      password_user,
      role_user,
      id_region,
      company_id,
      active_user,
      created_at,
      updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING
      id_user,
      name_user,
      email_user,
      role_user,
      id_region,
      company_id,
      active_user,
      created_at,
      updated_at`,
    [name_user, email_user, password_user, role_user, id_region, company_id],
  );

  return result.rows[0];
};

// ATUALIZAR DADOS DO USUÁRIO
const updateUser = async (
  name_user,
  email_user,
  role_user,
  id_region,
  id_user,
  company_id,
) => {
  const result = await pool.query(
    `UPDATE users
     SET name_user = $1,
         email_user = $2,
         role_user = $3,
         id_region = $4,
         company_id = $5,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_user = $6
     RETURNING
       id_user,
       name_user,
       email_user,
       role_user,
       id_region,
       company_id,
       active_user,
       created_at,
       updated_at`,
    [name_user, email_user, role_user, id_region, company_id, id_user],
  );

  return result.rows[0];
};

// REDEFINIR SENHA
const updateUserPassword = async (password_user, id_user) => {
  const result = await pool.query(
    `UPDATE users
     SET password_user = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_user = $2
     RETURNING
       id_user,
       name_user,
       email_user,
       role_user,
       id_region,
       company_id,
       active_user,
       updated_at`,
    [password_user, id_user],
  );

  return result.rows[0];
};

// ATIVAR USUÁRIO
const activateUser = async (id_user) => {
  const result = await pool.query(
    `UPDATE users
     SET active_user = TRUE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_user = $1
     RETURNING
       id_user,
       name_user,
       email_user,
       role_user,
       id_region,
       company_id,
       active_user,
       updated_at`,
    [id_user],
  );

  return result.rows[0];
};

// DESATIVAR USUÁRIO
const deactivateUser = async (id_user) => {
  const result = await pool.query(
    `UPDATE users
     SET active_user = FALSE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id_user = $1
     RETURNING
       id_user,
       name_user,
       email_user,
       role_user,
       id_region,
       company_id,
       active_user,
       updated_at`,
    [id_user],
  );

  return result.rows[0];
};

export {
  findAllUsers,
  findUserById,
  findByEmail,
  createUser,
  updateUser,
  updateUserPassword,
  activateUser,
  deactivateUser,
};
