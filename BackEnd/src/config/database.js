import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Verificar conexão com PostgreSQL
export async function conn() {
  let client;

  try {
    client = await pool.connect();

    const result = await client.query("SELECT NOW()");

    console.log("Conectado ao PostgreSQL:", result.rows[0].now);

    return true;
  } catch (error) {
    console.error("Erro ao conectar ao PostgreSQL:", error.message);
    throw error;
  } finally {
    client?.release();
  }
}

export default pool;
