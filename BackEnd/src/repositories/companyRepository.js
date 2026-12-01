import pool from "../config/database.js";

// BUSCAR EMPRESA PELO DOMINIO DO EMAIL
const findCompanyByDomain = async (domain) => {
  const result = await pool.query(
    `SELECT
        c.id_company,
        c.name_company,
        c.active_company,
        cd.domain,
        cd.active_domain
     FROM company_domains cd
     INNER JOIN companies c
        ON c.id_company = cd.id_company
     WHERE cd.domain = $1
       AND cd.active_domain = TRUE
       AND c.active_company = TRUE`,
    [domain],
  );

  return result.rows[0];
};

export { findCompanyByDomain };
