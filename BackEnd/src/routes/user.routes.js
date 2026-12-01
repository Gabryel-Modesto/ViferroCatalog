import { Router } from "express";

import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  resetPassword,
  deactivateUser,
  activateUser,
} from "../controllers/userController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";

const router = Router();

// AUTENTICAÇÃO E AUTORIZAÇÃO
router.use(authMiddleware);
router.use(authorizeRoles("MASTER", "ADMIN"));

// LISTAR USUÁRIOS
router.get("/", getUsers);

// BUSCAR USUÁRIO
router.get("/:id", getUser);

// CADASTRAR USUÁRIO
router.post("/", createUser);

// ATUALIZAR USUÁRIO
router.put("/:id", updateUser);

// REDEFINIR SENHA
router.patch("/:id/password", resetPassword);

// DESATIVAR USUÁRIO
router.patch("/:id/deactivate", deactivateUser);

// ATIVAR USUÁRIO
router.patch("/:id/activate", activateUser);

export default router;
