import express from "express";

import {
  getAllContractsController,
  getContractByIdController,
  createContractController,
  updateContractController,
  activateContractController,
  deactivateContractController,
} from "../controllers/contractController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";
import { authorizeManagement } from "../middlewares/permissions.js";

const router = express.Router();

// Todos os endpoints exigem autenticação.
router.use(authMiddleware);

// CONSULTAS: MASTER, ADMIN E USER
router.get("/", getAllContractsController);
router.get("/:id_contract", getContractByIdController);

// GERENCIAMENTO: SOMENTE MASTER E ADMIN
router.post("/", authorizeManagement, createContractController);

router.put("/:id_contract", authorizeManagement, updateContractController);

router.patch(
  "/:id_contract/deactivate",
  authorizeManagement,
  deactivateContractController,
);

router.patch(
  "/:id_contract/activate",
  authorizeManagement,
  activateContractController,
);

export default router;
