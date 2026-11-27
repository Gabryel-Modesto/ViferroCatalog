import {
  getAllRegions,
  getRegionById,
  createRegion,
  updateRegion,
  deactivateRegion,
  activatedRegion,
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

const updateRegionController = async (req, res, next) => {
  try {
    const { name_region, active_region } = req.body;
    const { id } = req.params;

    const updatedRegion = await updateRegion(name_region, active_region, id);

    res.status(200).json({
      success: true,
      data: updatedRegion,
    });
  } catch (error) {
    next(error);
  }
};

const desactivatedRegionController = async (req, res, next) => {
  try {
    const desativatedRegion = await deactivateRegion(req.params.id);

    res.status(200).json({
      sucess: true,
      data: desativatedRegion,
    });
  } catch (error) {
    next(error);
  }
};

const activatedRegionController = async (req, res, next) => {
  try {
    const activated = await activatedRegion(req.params.id);

    res.status(200).json({
      sucess: true,
      data: activated,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getAllRegionsController,
  getRegionByIdController,
  createController,
  updateRegionController,
  desactivatedRegionController,
  activatedRegionController
};
