import { Pool } from 'pg';
import 'dotenv/config.js'

const pool = new Pool ({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});


export async function conn() {
    const client = await pool.connect();
    try {
        const res = await client.query(`SELECT NOW()`);
        console.log(`Conectado ao PostgreSQL:`, res.rows[0]);
    } finally {
        client.release();
    };
};

conn();

export default pool;