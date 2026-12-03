import app from "./src/app.js";
import pool, { conn } from "./src/config/database.js";

const PORT = process.env.PORT || 3000;

let server;

// INICIALIZAR SERVIDOR
const startServer = async () => {
  try {
    // Verificar conexão com PostgreSQL
    await conn();

    // Iniciar servidor HTTP
    server = app.listen(PORT, () => {
      console.log(`Servidor rodando em: http://localhost:${PORT}/`);
    });
  } catch (error) {
    console.error("Não foi possível iniciar a API:", error.message);

    await pool.end();
    process.exit(1);
  }
};

// ENCERRAMENTO CONTROLADO
const shutdown = async (signal) => {
  console.log(`\nRecebido ${signal}. Encerrando aplicação...`);

  try {
    // Parar de aceitar novas requisições
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    // Encerrar conexões com PostgreSQL
    await pool.end();

    console.log("Servidor e conexões com PostgreSQL encerrados.");

    process.exit(0);
  } catch (error) {
    console.error("Erro ao encerrar aplicação:", error.message);
    process.exit(1);
  }
};

// CAPTURAR SINAIS DE ENCERRAMENTO
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// INICIAR APLICAÇÃO
startServer();
