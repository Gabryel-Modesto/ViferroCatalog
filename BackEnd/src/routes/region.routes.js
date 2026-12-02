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
import { authorizeManagement } from "../middlewares/permissions.js";

const router = express.Router();

// AUTENTICAÇÃO
router.use(authMiddleware);

// CONSULTAS - TODOS OS USUÁRIOS AUTENTICADOS
router.get("/", getAllRegionsController);
router.get("/:id", getRegionByIdController);

// OPERAÇÕES ADMINISTRATIVAS - MASTER E ADMIN
router.post("/", authorizeManagement, createController);

router.put("/:id", authorizeManagement, updateRegionController);

router.patch("/:id/deactivate", authorizeManagement,desactivatedRegionController);

router.patch("/:id/activate", authorizeManagement, activatedRegionController);

export default router;
