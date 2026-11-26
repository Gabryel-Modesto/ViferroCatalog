import {
  getAllRegions,
  getRegionById,
  createRegion,
} from "../services/regionServices.js";

const getAllRegionsController = async (req, res, next) => {
  try {
    const regions = await getAllRegions();
    res.status(200).json({
      success: true,
      data: regions,
    });
  } catch (error) {
    next(error);
  }
};

const getRegionByIdController = async (req, res, next) => {
  try {
    const regionId = await getRegionById(req.params.id);
    res.status(200).json({
      success: true,
      data: regionId,
    });
  } catch (error) {
    next(error);
  }
};

const createController = async (req, res, next) => {
  try {
    const newRegion = await createRegion(req.body.name_region);

    res.status(201).json({
      success: true,
      data: newRegion,
    });
  } catch (error) {
    next(error);
  }
};

export { getAllRegionsController, getRegionByIdController, createController };
