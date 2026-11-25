import AppError from "../utils/AppError.js";
import { findAll, findById } from "../repositories/regionRepository.js";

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

export {getAllRegions, getRegionById};