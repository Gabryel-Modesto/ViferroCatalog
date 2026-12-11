import AppError from "./AppError.js";

// ========================================
// USUÁRIO AUTENTICADO
// ========================================

export const validateAuthenticatedUser = (user) => {
  if (!user) {
    throw new AppError("Usuário não autenticado", 401);
  }
};

// ========================================
// GERENCIAMENTO ADMINISTRATIVO
// MASTER e ADMIN
// ========================================

export const validateManagementUser = (user) => {
  validateAuthenticatedUser(user);

  if (!["MASTER", "ADMIN"].includes(user.role_user)) {
    throw new AppError("Acesso não autorizado", 403);
  }
};

// ========================================
// ACESSO EXCLUSIVO MASTER
// ========================================

export const validateMasterUser = (user) => {
  validateAuthenticatedUser(user);

  if (user.role_user !== "MASTER") {
    throw new AppError("Acesso não autorizado", 403);
  }
};

// ========================================
// GERENCIAMENTO DE PRODUTOS
// MASTER, ADMIN e SELLER
// ========================================

export const validateProductManagementUser = (user) => {
  validateAuthenticatedUser(user);

  if (!["MASTER", "ADMIN", "SELLER"].includes(user.role_user)) {
    throw new AppError("Acesso não autorizado", 403);
  }
};
