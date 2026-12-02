import {
  getAllRegions,
  getRegionById,
  createRegion,
  updateRegion,
  deactivateRegion,
  activateRegion,
} from "../services/regionServices.js";

// LISTAR TODAS AS REGIÕES
const getAllRegionsController = async (req, res, next) => {
  try {
    const regions = await getAllRegions();

    return res.status(200).json({
      success: true,
      data: regions,
    });
  } catch (error) {
    next(error);
  }
};

// BUSCAR REGIÃO POR ID
const getRegionByIdController = async (req, res, next) => {
  try {
    const region = await getRegionById(req.params.id);

    return res.status(200).json({
      success: true,
      data: region,
    });
  } catch (error) {
    next(error);
  }
};

// CRIAR REGIÃO
const createController = async (req, res, next) => {
  try {
    const newRegion = await createRegion(req.user, req.body.name_region);

    return res.status(201).json({
      success: true,
      data: newRegion,
    });
  } catch (error) {
    next(error);
  }
};

// ATUALIZAR REGIÃO
const updateRegionController = async (req, res, next) => {
  try {
    const { name_region, active_region } = req.body;
    const { id } = req.params;

    const updatedRegion = await updateRegion(
      req.user,
      name_region,
      active_region,
      id,
    );

    return res.status(200).json({
      success: true,
      data: updatedRegion,
    });
  } catch (error) {
    next(error);
  }
};

// DESATIVAR REGIÃO
const desactivatedRegionController = async (req, res, next) => {
  try {
    const deactivatedRegion = await deactivateRegion(req.user, req.params.id);

    return res.status(200).json({
      success: true,
      data: deactivatedRegion,
    });
  } catch (error) {
    next(error);
  }
};

// ATIVAR REGIÃO
const activatedRegionController = async (req, res, next) => {
  try {
    const activatedRegion = await activateRegion(req.user, req.params.id);

    return res.status(200).json({
      success: true,
      data: activatedRegion,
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
  activatedRegionController,
};
