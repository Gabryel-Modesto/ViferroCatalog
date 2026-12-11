import express from "express";

import authMiddleware from "../middlewares/authMiddlewares.js";
import { authorizeManagement } from "../middlewares/permissions.js";

import {
  getSellerCompaniesController,
  getAvailableCompaniesController,
  updateSellerCompaniesController,
  getUserContractsController,
  getAvailableContractsController,
  updateUserContractsController,
} from "../controllers/accessController.js";

const router = express.Router();

// Todas as rotas exigem autenticação e perfil MASTER ou ADMIN
router.use(authMiddleware);
router.use(authorizeManagement);

// Listar empresas atribuídas a um SELLER
router.get("/sellers/:id_user/companies", getSellerCompaniesController);

// Listar empresas disponíveis
router.get("/companies", getAvailableCompaniesController);

// Substituir empresas atribuídas a um SELLER
router.put("/sellers/:id_user/companies", updateSellerCompaniesController);

// Listar contratos liberados para um USER
router.get("/users/:id_user/contracts", getUserContractsController);

// Listar contratos disponíveis
router.get("/contracts", getAvailableContractsController);

// Substituir contratos liberados para um USER
router.put("/users/:id_user/contracts", updateUserContractsController);

export default router;
