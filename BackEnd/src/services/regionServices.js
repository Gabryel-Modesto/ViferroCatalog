import AppError from "../utils/AppError.js";
import { validateManagementUser } from "../utils/permissions.js";

import {
  create,
  findAll,
  findById,
  findByName,
  update,
  deactivate,
  activate,
} from "../repositories/regionRepository.js";

// VALIDAÇÃO DO ID
const validateRegionId = (id_region) => {
  const id = Number(id_region);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError("Identificador de região inválido", 400);
  }

  return id;
};

// VALIDAÇÃO DO NOME
const validateRegionName = (name_region) => {
  if (typeof name_region !== "string" || !name_region.trim()) {
    throw new AppError("Nome da região é obrigatório", 400);
  }

  const name = name_region.trim();

  if (name.length > 100) {
    throw new AppError("Nome da região deve ter no máximo 100 caracteres", 400);
  }

  return name;
};

// VALIDAÇÃO DO STATUS
const validateRegionStatus = (active_region) => {
  if (typeof active_region !== "boolean") {
    throw new AppError("Status da região deve ser verdadeiro ou falso", 400);
  }

  return active_region;
};

// LISTAR TODAS AS REGIÕES
const getAllRegions = async () => {
  return await findAll();
};

// BUSCAR REGIÃO POR ID
const getRegionById = async (id_region) => {
  const id = validateRegionId(id_region);

  const region = await findById(id);

  if (!region) {
    throw new AppError("Região não encontrada", 404);
  }

  return region;
};

// CRIAR REGIÃO
const createRegion = async (user, name_region) => {
  validateManagementUser(user);

  const name = validateRegionName(name_region);

  const regionExists = await findByName(name);

  if (regionExists) {
    throw new AppError("Região já cadastrada", 409);
  }

  return await create(name);
};

// ATUALIZAR REGIÃO
const updateRegion = async (user, name_region, active_region, id_region) => {
  validateManagementUser(user);

  const id = validateRegionId(id_region);
  const name = validateRegionName(name_region);
  const status = validateRegionStatus(active_region);

  const regionExists = await findByName(name);

  if (regionExists && Number(regionExists.id_region) !== id) {
    throw new AppError("Região já cadastrada", 409);
  }

  const updatedRegion = await update(name, status, id);

  if (!updatedRegion) {
    throw new AppError("Região não encontrada", 404);
  }

  return updatedRegion;
};

// DESATIVAR REGIÃO
const deactivateRegion = async (user, id_region) => {
  validateManagementUser(user);

  const id = validateRegionId(id_region);

  const deactivatedRegion = await deactivate(id);

  if (!deactivatedRegion) {
    throw new AppError("Região não encontrada", 404);
  }

  return deactivatedRegion;
};

// ATIVAR REGIÃO
const activateRegion = async (user, id_region) => {
  validateManagementUser(user);

  const id = validateRegionId(id_region);

  const activatedRegion = await activate(id);

  if (!activatedRegion) {
    throw new AppError("Região não encontrada", 404);
  }

  return activatedRegion;
};

// EXPORTAÇÕES
export {
  getAllRegions,
  getRegionById,
  createRegion,
  updateRegion,
  deactivateRegion,
  activateRegion,
};
