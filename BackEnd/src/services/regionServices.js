import AppError from "../utils/AppError.js";
import {
  create,
  findAll,
  findById,
  findByName,
  update,
  deactivate,
  activeted
} from "../repositories/regionRepository.js";

const getAllRegions = async () => {
  const result = await findAll();
  return result;
};

const getRegionById = async (id) => {
  const result = await findById(id);

  if (!result) {
    throw new AppError("Região não encontrada", 404);
  }

  return result;
};

const createRegion = async (name) => {
  const result = await findByName(name);

  if (result) {
    throw new AppError("Região já cadastrada", 409);
  }

  const newRegion = await create(name);

  return newRegion;
};

const updateRegion = async (name_region, active_region, id_region) => {
  const regionExists = await findByName(name_region);

  if (regionExists && regionExists.id_region !== Number(id_region)) {
    throw new AppError("Região já cadastrada", 409);
  }

  const updatedRegion = await update(name_region, active_region, id_region);

  if (!updatedRegion) {
    throw new AppError("Região não encontrada", 404);
  }

  return updatedRegion;
};

const deactivateRegion = async (id_region) => {
  const desactivatedRegion = await deactivate(id_region);

  if (!desactivatedRegion) {
    throw new AppError("Região não encontrada", 404);
  }

  return desactivatedRegion;
};

const activatedRegion = async (id_region) => {
  const activatedRegion = await activeted(id_region);

  if(!activatedRegion) {
    throw new AppError("Região não encontrada", 404);
  };

  return activatedRegion;
}

export { getAllRegions, getRegionById, createRegion, updateRegion, deactivateRegion, activatedRegion };
