import express from "express";

import {
  getAllRegionsController,
  getRegionByIdController,
  createController,
  updateRegionController,
  desactivatedRegionController,
  activatedRegionController,
} from "../controllers/regionController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";

const router = express.Router();

// PROTEGER TODAS AS ROTAS
router.use(authMiddleware);
router.use(authorizeRoles("SUP", "ADMIN"));

// LISTAR REGIÕES
router.get("/", getAllRegionsController);

// BUSCAR REGIÃO POR ID
router.get("/:id", getRegionByIdController);

// CADASTRAR REGIÃO
router.post("/", createController);

// ATUALIZAR REGIÃO
router.put("/:id", updateRegionController);

// DESATIVAR REGIÃO
router.patch("/:id/deactivate", desactivatedRegionController);

// ATIVAR REGIÃO
router.patch("/:id/activate", activatedRegionController);

export default router;
