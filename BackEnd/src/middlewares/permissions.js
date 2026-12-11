import authorizeRoles from "./authorizeRoles.js";

// MASTER e ADMIN: gerenciamento administrativo
export const authorizeManagement = authorizeRoles("MASTER", "ADMIN");

// MASTER: operações exclusivas
export const authorizeMaster = authorizeRoles("MASTER");

// MASTER, ADMIN e SELLER: gerenciamento de produtos
export const authorizeProductManagement = authorizeRoles(
  "MASTER",
  "ADMIN",
  "SELLER",
);
