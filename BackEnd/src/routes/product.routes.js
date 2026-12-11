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

import { authorizeProductManagement } from "../middlewares/permissions.js";

const router = express.Router();

// Todos os endpoints exigem autenticação.
router.use(authMiddleware);

// CONSULTAS: MASTER, ADMIN, SELLER E USER
router.get("/", getAllProductsController);
router.get("/:id_product", getProductByIdController);

// GERENCIAMENTO: MASTER, ADMIN E SELLER
router.post("/", authorizeProductManagement, createProductController);

router.put("/:id_product", authorizeProductManagement, updateProductController);

router.patch(
  "/:id_product/activate",
  authorizeProductManagement,
  activateProductController,
);

router.patch(
  "/:id_product/deactivate",
  authorizeProductManagement,
  deactivateProductController,
);

export default router;
