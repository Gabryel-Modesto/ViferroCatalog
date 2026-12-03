import express from "express";

import {
  getContractProductsController,
  getContractProductByIdController,
  addProductToContractController,
  updateContractProductController,
  activateContractProductController,
  deactivateContractProductController,
} from "../controllers/contractProductController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";
import { authorizeManagement } from "../middlewares/permissions.js";

const router = express.Router();

// TODOS OS ENDPOINTS EXIGEM AUTENTICAÇÃO
router.use(authMiddleware);

// CONSULTAS: MASTER, ADMIN E USER
router.get("/:id_contract/products", getContractProductsController);

router.get("/:id_contract/products/:id_contract_product",getContractProductByIdController);

// GERENCIAMENTO: MASTER E ADMIN
router.post("/:id_contract/products",authorizeManagement, addProductToContractController);

router.put("/:id_contract/products/:id_contract_product",authorizeManagement,updateContractProductController);

router.patch("/:id_contract/products/:id_contract_product/activate",authorizeManagement,activateContractProductController);

router.patch("/:id_contract/products/:id_contract_product/deactivate",authorizeManagement,deactivateContractProductController);

export default router;
