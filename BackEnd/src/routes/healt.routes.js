import express from "express";
import pool from "../config/database.js";

const router = express.Router();

// VERIFICAR SAÚDE DA API E DO BANCO
router.get("/health", async (req, res, next) => {
  try {
    await pool.query("SELECT 1");

    return res.status(200).json({
      success: true,
      message: "API funcionando",
      database: "connected",
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
