import { Router } from "express";

import {
  getMyAccount,
  updateMyAccount,
  changeMyPassword,
} from "../controllers/accountController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";

const router = Router();

router.use(authMiddleware);

router.get("/me", getMyAccount);
router.put("/me", updateMyAccount);
router.patch("/me/password", changeMyPassword);

export default router;
