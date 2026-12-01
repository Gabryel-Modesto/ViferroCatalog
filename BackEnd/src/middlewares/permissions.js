import authorizeRoles from "./authorizeRoles.js";

// MASTER e ADMIN
export const authorizeManagement = authorizeRoles("MASTER", "ADMIN");

// Somente MASTER
export const authorizeMaster = authorizeRoles("MASTER");
