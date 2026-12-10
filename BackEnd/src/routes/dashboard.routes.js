import { Router } from "express";

import { getDashboard } from "../controllers/dashboardController.js";
import authMiddleware from "../middlewares/authMiddlewares.js";
import { authorizeManagement } from "../middlewares/permissions.js";

const router = Router();

router.use(authMiddleware);
router.use(authorizeManagement);

router.get("/", getDashboard);

export default router;
