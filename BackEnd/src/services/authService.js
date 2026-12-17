import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

import { findUserByEmailForAuth } from "../repositories/userRepositories.js";

const login = async (email_user, password_user) => {
  // Validar campos obrigatórios
  if (
    typeof email_user !== "string" ||
    !email_user.trim() ||
    typeof password_user !== "string" ||
    !password_user
  ) {
    throw new AppError("E-mail e senha são obrigatórios", 400);
  }

  // Verificar configuração do JWT
  if (!process.env.JWT_SECRET) {
    throw new AppError("Configuração de autenticação inválida", 500);
  }

  const normalizedEmail = email_user.trim().toLowerCase();

  // Buscar usuário para autenticação
  const user = await findUserByEmailForAuth(normalizedEmail);

  // Evitar revelar se o e-mail está cadastrado
  if (!user) {
    throw new AppError("E-mail ou senha inválidos", 401);
  }

  // Comparar senha com hash armazenado
  const passwordMatch = await bcrypt.compare(password_user, user.password_user);

  // Credenciais inválidas ou usuário desativado
  if (!passwordMatch || !user.active_user) {
    throw new AppError("E-mail ou senha inválidos", 401);
  }

  // Gerar token JWT
  const token = jwt.sign(
    {
      id_user: user.id_user,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "8h",
      algorithm: "HS256",
    },
  );

  // Retornar somente informações públicas
  return {
    token,
    user: {
      id_user: user.id_user,
      name_user: user.name_user,
      email_user: user.email_user,
      role_user: user.role_user,
      id_region: user.id_region,
      company_id: user.company_id,
    },
  };
};

export { login };
