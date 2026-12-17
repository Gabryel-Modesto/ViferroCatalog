import express from "express";

import {
  getAllProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  activateProductController,
  deactivateProductController,
  deleteProductController,
} from "../controllers/productController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";

import {
  authorizeProductManagement,
  authorizeManagement,
} from "../middlewares/permissions.js";

const router = express.Router();

router.use(authMiddleware);

// CONSULTAS
router.get("/", getAllProductsController);
router.get("/:id_product", getProductByIdController);

// CADASTRO E EDIÇÃO
router.post("/", authorizeProductManagement, createProductController);

router.put("/:id_product", authorizeProductManagement, updateProductController);

// ATIVAÇÃO E DESATIVAÇÃO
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

// EXCLUSÃO
router.delete("/:id_product", authorizeManagement, deleteProductController);

export default router;
