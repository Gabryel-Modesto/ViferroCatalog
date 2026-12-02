import AppError from "./AppError.js";

const ROLES = {
  MASTER: "MASTER",
  ADMIN: "ADMIN",
  USER: "USER",
};

// VALIDAÇÃO DE AUTENTICAÇÃO
export const validateAuthenticatedUser = (user) => {
  if (!user) {
    throw new AppError("Usuário não autenticado", 401);
  }

  if (!Object.values(ROLES).includes(user.role_user)) {
    throw new AppError("Perfil de usuário inválido", 403);
  }
};

// VALIDAÇÃO DE PERMISSÃO ADMINISTRATIVA
export const validateManagementUser = (user) => {
  validateAuthenticatedUser(user);

  if (![ROLES.MASTER, ROLES.ADMIN].includes(user.role_user)) {
    throw new AppError("Acesso não autorizado", 403);
  }
};

// VALIDAÇÃO DE PERMISSÃO MASTER
export const validateMasterUser = (user) => {
  validateAuthenticatedUser(user);

  if (user.role_user !== ROLES.MASTER) {
    throw new AppError("Apenas MASTER pode realizar esta operação", 403);
  }
};
