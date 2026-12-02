import express from "express";

import {
  getAllProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  activateProductController,
  deactivateProductController,
} from "../controllers/productController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";
import { authorizeManagement } from "../middlewares/permissions.js";

const router = express.Router();

// Todos os endpoints exigem autenticação.
router.use(authMiddleware);

// CONSULTAS: MASTER, ADMIN E USER
router.get("/", getAllProductsController);
router.get("/:id_product", getProductByIdController);

// GERENCIAMENTO: SOMENTE MASTER E ADMIN
router.post("/", authorizeManagement, createProductController);

router.put("/:id_product", authorizeManagement, updateProductController);

router.patch(
  "/:id_product/activate",
  authorizeManagement,
  activateProductController,
);

router.patch(
  "/:id_product/deactivate",
  authorizeManagement,
  deactivateProductController,
);

export default router;
