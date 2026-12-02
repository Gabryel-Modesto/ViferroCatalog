import express from "express";

import {
  getAllCompaniesController,
  getCompanyByIdController,
  createCompanyController,
  updateCompanyController,
  activateCompanyController,
  deactivateCompanyController,
  getCompanyDomainsController,
  getCompanyDomainByIdController,
  createCompanyDomainController,
  activateCompanyDomainController,
  deactivateCompanyDomainController,
} from "../controllers/companyController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";
import { authorizeManagement } from "../middlewares/permissions.js";

const router = express.Router();

// Autenticação obrigatória para todas as rotas
router.use(authMiddleware);

// BUSCAR DOMÍNIO POR ID
router.get("/domains/:id_company_domain",authorizeManagement,getCompanyDomainByIdController,);

// ATIVAR DOMÍNIO
router.patch("/domains/:id_company_domain/activate",authorizeManagement,activateCompanyDomainController);

// DESATIVAR DOMÍNIO
router.patch("/domains/:id_company_domain/deactivate",authorizeManagement,deactivateCompanyDomainController);

// LISTAR EMPRESAS
router.get("/", authorizeManagement, getAllCompaniesController);

// BUSCAR EMPRESA POR ID
router.get("/:id_company", authorizeManagement, getCompanyByIdController);

// CADASTRAR EMPRESA
router.post("/", authorizeManagement, createCompanyController);

// ATUALIZAR EMPRESA
router.put("/:id_company", authorizeManagement, updateCompanyController);

// ATIVAR EMPRESA
router.patch("/:id_company/activate", authorizeManagement, activateCompanyController);

// DESATIVAR EMPRESA
router.patch("/:id_company/deactivate",authorizeManagement,deactivateCompanyController,);

// LISTAR DOMÍNIOS DA EMPRESA
router.get("/:id_company/domains",authorizeManagement,getCompanyDomainsController);

// CADASTRAR DOMÍNIO PARA EMPRESA
router.post("/:id_company/domains",authorizeManagement, createCompanyDomainController);

export default router;
