import express from "express";
import {
  getAllRegionsController,
  getRegionByIdController,
  createController
} from "../controllers/regionController.js";

const router = express.Router();

router.get("/regions", getAllRegionsController);
router.get("/regions/:id", getRegionByIdController);
router.post("/regions", createController)

export default router;
