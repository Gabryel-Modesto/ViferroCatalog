import AppError from "../utils/AppError.js";
import { getDashboardData } from "../repositories/dashboardRepository.js";

const getDashboardService = async (actor) => {
  if (!actor) {
    throw new AppError("Usuário não autenticado", 401);
  }

  if (!["MASTER", "ADMIN"].includes(actor.role_user)) {
    throw new AppError("Acesso não autorizado", 403);
  }

  return await getDashboardData(actor.role_user);
};

export { getDashboardService };
