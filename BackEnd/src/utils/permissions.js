import AppError from "./AppError.js";

export const validateAuthenticatedUser = (user) => {
  if (!user) {
    throw new AppError("Usuário não autenticado", 401);
  }
};

export const validateManagementUser = (user) => {
  validateAuthenticatedUser(user);

  if (!["MASTER", "ADMIN"].includes(user.role_user)) {
    throw new AppError("Acesso não autorizado", 403);
  }
};

export const validateMasterUser = (user) => {
  validateAuthenticatedUser(user);

  if (user.role_user !== "MASTER") {
    throw new AppError("Acesso não autorizado", 403);
  }
};

export const validateProductManagementUser = (user) => {
  validateAuthenticatedUser(user);

  if (!["MASTER", "ADMIN", "SELLER"].includes(user.role_user)) {
    throw new AppError("Acesso não autorizado", 403);
  }
};
