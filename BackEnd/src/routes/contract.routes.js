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

const router = express.Router();

// AUTENTICAÇÃO
router.use(authMiddleware);

// LISTAR CONTRATOS
router.get("/", getAllContractsController);

// BUSCAR CONTRATO
router.get("/:id_contract", getContractByIdController);

// CADASTRAR CONTRATO
router.post("/", createContractController);

// ATUALIZAR CONTRATO
router.put("/:id_contract", updateContractController);

// DESATIVAR CONTRATO
router.patch("/:id_contract/deactivate", deactivateContractController);

// ATIVAR CONTRATO
router.patch("/:id_contract/activate", activateContractController);

export default router;
