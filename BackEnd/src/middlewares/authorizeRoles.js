import AppError from "../utils/AppError.js";

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Verificar se o usuário está autenticado
      if (!req.user) {
        throw new AppError("Usuário não autenticado", 401);
      }

      // Verificar se o perfil do usuário está autorizado
      if (!allowedRoles.includes(req.user.role_user)) {
        throw new AppError("Acesso não autorizado", 403);
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

export default authorizeRoles;
