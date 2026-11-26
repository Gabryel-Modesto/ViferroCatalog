import AppError from "../utils/AppError.js";
import {
  create,
  findAll,
  findById,
  findByName,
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

export { getAllRegions, getRegionById, createRegion };
