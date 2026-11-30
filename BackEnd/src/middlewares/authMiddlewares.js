import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";
import { findUserById } from "../repositories/userRepositories.js";

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError("Token não informado", 401);
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new AppError("Formato de token inválido", 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await findUserById(decoded.id_user);

    if (!user) {
      throw new AppError("Usuário não encontrado", 401);
    }

    if (!user.active_user) {
      throw new AppError("Usuário desativado", 403);
    }

    req.user = {
      id_user: user.id_user,
      role_user: user.role_user,
      id_region: user.id_region,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return next(new AppError("Token inválido ou expirado", 401));
    }

    next(error);
  }
};

export default authMiddleware;
