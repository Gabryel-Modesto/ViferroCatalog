import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";
import { findUserById } from "../repositories/userRepositories.js";

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError("Token não informado", 401);
    }

    // Validar formato Bearer
    const parts = authHeader.trim().split(/\s+/);

    if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
      throw new AppError("Formato de token inválido", 401);
    }

    const token = parts[1];

    // Verificar configuração do JWT
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET não configurado");
    }

    // Validar token e algoritmo
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    // Validar conteúdo do token
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      !Number.isSafeInteger(Number(decoded.id_user)) ||
      Number(decoded.id_user) <= 0
    ) {
      throw new AppError("Token inválido", 401);
    }

    // Buscar usuário atualizado no banco
    const user = await findUserById(Number(decoded.id_user));

    if (!user) {
      throw new AppError("Usuário não encontrado", 401);
    }

    // Bloquear usuários desativados
    if (!user.active_user) {
      throw new AppError("Usuário desativado", 403);
    }

    // Disponibilizar dados autenticados
    // Sempre utilizar os dados atuais do banco
    req.user = {
      id_user: user.id_user,
      name_user: user.name_user,
      email_user: user.email_user,
      role_user: user.role_user,
      id_region: user.id_region,
      company_id: user.company_id,
    };

    return next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return next(new AppError("Token inválido ou expirado", 401));
    }

    return next(error);
  }
};

export default authMiddleware;
