import express from "express";
import pool from "../config/database.js";

const router = express.Router();

router.get("/health", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT 1");

    return res.status(200).json({
      success: true,
      message: "API funcionando",
      database: "connected",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
