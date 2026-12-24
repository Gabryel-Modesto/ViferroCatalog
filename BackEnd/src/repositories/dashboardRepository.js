import pool from "../config/database.js";

const getDashboardStats = async (role_user) => {
  const result = await pool.query(
    `SELECT
      (
        SELECT COUNT(*)::INTEGER
        FROM users
        WHERE (
          $1 = 'MASTER'
          OR role_user IN ('USER', 'SELLER')
        )
      ) AS total_users,

      (
        SELECT COUNT(*)::INTEGER
        FROM users
        WHERE active_user = TRUE
          AND (
            $1 = 'MASTER'
            OR role_user IN ('USER', 'SELLER')
          )
      ) AS active_users,

      (
        SELECT COUNT(*)::INTEGER
        FROM users
        WHERE active_user = FALSE
          AND (
            $1 = 'MASTER'
            OR role_user IN ('USER', 'SELLER')
          )
      ) AS inactive_users,

      (
        SELECT COUNT(*)::INTEGER
        FROM companies
      ) AS total_companies,

      (
        SELECT COUNT(*)::INTEGER
        FROM companies
        WHERE active_company = TRUE
      ) AS active_companies,

      (
        SELECT COUNT(*)::INTEGER
        FROM contracts
      ) AS total_contracts,

      (
        SELECT COUNT(*)::INTEGER
        FROM contracts
        WHERE active_contract = TRUE
      ) AS active_contracts,

      (
        SELECT COUNT(*)::INTEGER
        FROM products
      ) AS total_products,

      (
        SELECT COUNT(*)::INTEGER
        FROM products
        WHERE active_product = TRUE
      ) AS active_products,

      (
        SELECT COUNT(*)::INTEGER
        FROM regions
      ) AS total_regions,

      (
        SELECT COUNT(*)::INTEGER
        FROM regions
        WHERE active_region = TRUE
      ) AS active_regions`,
    [role_user],
  );

  return result.rows[0];
};

const getRecentUsers = async (role_user) => {
  const result = await pool.query(
    `SELECT
      u.id_user,
      u.name_user,
      u.email_user,
      u.role_user,
      u.active_user,
      u.created_at,
      c.name_company
    FROM users u
    LEFT JOIN companies c
      ON c.id_company = u.company_id
    WHERE (
      $1 = 'MASTER'
      OR u.role_user IN ('USER', 'SELLER')
    )
    ORDER BY u.created_at DESC NULLS LAST, u.id_user DESC
    LIMIT 5`,
    [role_user],
  );

  return result.rows;
};

const getRecentContracts = async () => {
  const result = await pool.query(
    `SELECT
      c.id_contract,
      c.name_contract,
      c.number_contract,
      c.active_contract,
      c.created_at,
      co.name_company
    FROM contracts c
    INNER JOIN companies co
      ON co.id_company = c.company_id
    ORDER BY c.created_at DESC NULLS LAST, c.id_contract DESC
    LIMIT 5`,
  );

  return result.rows;
};

const getDashboardData = async (role_user) => {
  const [stats, recentUsers, recentContracts] = await Promise.all([
    getDashboardStats(role_user),
    getRecentUsers(role_user),
    getRecentContracts(),
  ]);

  return {
    stats,
    recentUsers,
    recentContracts,
  };
};

export { getDashboardData };
