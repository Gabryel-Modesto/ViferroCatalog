import AppError from "../utils/AppError.js";

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Usuário não autenticado", 401));
    }

    if (!allowedRoles.includes(req.user.role_user)) {
      return next(new AppError("Acesso não autorizado", 403));
    }

    next();
  };
};

export default authorizeRoles;
