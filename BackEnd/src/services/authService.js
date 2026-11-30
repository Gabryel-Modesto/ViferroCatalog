import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";
import { findByEmail } from "../repositories/userRepositories.js";

const login = async (email_user, password_user) => {
  // Validar campos
  if (!email_user?.trim() || !password_user) {
    throw new AppError("E-mail e senha são obrigatórios", 400);
  }

  const normalizedEmail = email_user.trim().toLowerCase();

  // Buscar usuário pelo e-mail
  const user = await findByEmail(normalizedEmail);

  if (!user) {
    throw new AppError("E-mail ou senha inválidos", 401);
  }

  // Verificar se o usuário está ativo
  if (!user.active_user) {
    throw new AppError("Usuário desativado", 403);
  }

  // Comparar senha digitada com o hash salvo
  const passwordMatch = await bcrypt.compare(password_user, user.password_user);

  if (!passwordMatch) {
    throw new AppError("E-mail ou senha inválidos", 401);
  }

  // Gerar token JWT
  const token = jwt.sign(
    {
      id_user: user.id_user,
      role_user: user.role_user,
      id_region: user.id_region,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "8h",
    },
  );

  // Retornar dados públicos e token
  return {
    token,
    user: {
      id_user: user.id_user,
      name_user: user.name_user,
      email_user: user.email_user,
      role_user: user.role_user,
      id_region: user.id_region,
    },
  };
};

export { login };