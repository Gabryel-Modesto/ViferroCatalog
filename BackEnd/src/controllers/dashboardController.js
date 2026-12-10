import { getDashboardService } from "../services/dashboardService.js";

const getDashboard = async (req, res, next) => {
  try {
    const dashboard = await getDashboardService(req.user);

    return res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    return next(error);
  }
};

export { getDashboard };
