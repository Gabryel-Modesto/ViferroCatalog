import express from "express";
import {
  getAllRegionsController,
  getRegionByIdController,
  createController,
  updateRegionController,
  desactivatedRegionController,
  activatedRegionController
} from "../controllers/regionController.js";

const router = express.Router();

router.get("/regions", getAllRegionsController);
router.get("/regions/:id", getRegionByIdController);
router.post("/regions", createController)
router.put("/regions/:id", updateRegionController );
router.patch("/regions/:id/deactivate",  desactivatedRegionController);
router.patch("/regions/:id/activate", activatedRegionController );

export default router;
