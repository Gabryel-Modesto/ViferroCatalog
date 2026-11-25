import { getAllRegions, getRegionById } from "../services/regionServices.js";

const getAllRegionsService = async (req, res, next) => {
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

const getRegionByIdService  = async (req, res, next) => {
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

export { getAllRegionsService, getRegionByIdService };
