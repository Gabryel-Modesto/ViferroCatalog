import AppError from "../utils/AppError.js";

import {
  validateAuthenticatedUser,
  validateManagementUser,
} from "../utils/permissions.js";

import {
  findAllContracts,
  findContractById,
  createContract,
  updateContract,
  activateContract,
  deactivateContract,
} from "../repositories/contractRepository.js";

import { findById as findRegionById } from "../repositories/regionRepository.js";

import { findCompanyById } from "../repositories/companyRepository.js";

// VALIDAÇÕES

const validateContractName = (name_contract) => {
  if (typeof name_contract !== "string" || !name_contract.trim()) {
    throw new AppError("O nome do contrato é obrigatório", 400);
  }

  if (name_contract.trim().length > 150) {
    throw new AppError(
      "O nome do contrato deve ter no máximo 150 caracteres",
      400,
    );
  }
};

const validateContractNumber = (number_contract) => {
  if (
    number_contract !== undefined &&
    number_contract !== null &&
    typeof number_contract !== "string"
  ) {
    throw new AppError("Número do contrato inválido", 400);
  }

  if (
    typeof number_contract === "string" &&
    number_contract.trim().length > 50
  ) {
    throw new AppError(
      "O número do contrato deve ter no máximo 50 caracteres",
      400,
    );
  }
};

const validateDescription = (description_contract) => {
  if (
    description_contract !== undefined &&
    description_contract !== null &&
    typeof description_contract !== "string"
  ) {
    throw new AppError("Descrição do contrato inválida", 400);
  }
};

const validateRegion = async (id_region) => {
  if (id_region === undefined || id_region === null || id_region === "") {
    return null;
  }

  const regionId = Number(id_region);

  if (!Number.isSafeInteger(regionId) || regionId <= 0) {
    throw new AppError("Região inválida", 400);
  }

  const region = await findRegionById(regionId);

  if (!region) {
    throw new AppError("Região não encontrada", 404);
  }

  if (!region.active_region) {
    throw new AppError("A região selecionada está inativa", 400);
  }

  return regionId;
};

const validateCompany = async (company_id) => {
  const companyId = Number(company_id);

  if (!Number.isSafeInteger(companyId) || companyId <= 0) {
    throw new AppError("Empresa inválida ou não informada", 400);
  }

  const company = await findCompanyById(companyId);

  if (!company) {
    throw new AppError("Empresa não encontrada", 404);
  }

  if (!company.active_company) {
    throw new AppError("A empresa selecionada está inativa", 400);
  }

  return companyId;
};

// NORMALIZAÇÃO

const normalizeNumber = (number_contract) => {
  if (number_contract === undefined || number_contract === null) {
    return null;
  }

  const normalized = number_contract.trim();

  return normalized || null;
};

const normalizeDescription = (description_contract) => {
  if (description_contract === undefined || description_contract === null) {
    return null;
  }

  const normalized = description_contract.trim();

  return normalized || null;
};

// CONSULTAS

const getAllContracts = async (user) => {
  validateAuthenticatedUser(user);

  return await findAllContracts(user.role_user, user.company_id);
};

const getContractById = async (id_contract, user) => {
  validateAuthenticatedUser(user);

  const contractId = Number(id_contract);

  if (!Number.isSafeInteger(contractId) || contractId <= 0) {
    throw new AppError("ID do contrato inválido", 400);
  }

  const contract = await findContractById(
    contractId,
    user.role_user,
    user.company_id,
  );

  if (!contract) {
    throw new AppError("Contrato não encontrado", 404);
  }

  return contract;
};

// CRIAÇÃO

const createContractService = async (data, user) => {
  validateManagementUser(user);

  const {
    name_contract,
    number_contract,
    description_contract,
    id_region,
    company_id,
  } = data;

  validateContractName(name_contract);
  validateContractNumber(number_contract);
  validateDescription(description_contract);

  const regionId = await validateRegion(id_region);
  const companyId = await validateCompany(company_id);

  return await createContract(
    name_contract.trim(),
    normalizeNumber(number_contract),
    normalizeDescription(description_contract),
    regionId,
    companyId,
  );
};

// ATUALIZAÇÃO

const updateContractService = async (data, id_contract, user) => {
  validateManagementUser(user);

  const {
    name_contract,
    number_contract,
    description_contract,
    id_region,
    company_id,
  } = data;

  validateContractName(name_contract);
  validateContractNumber(number_contract);
  validateDescription(description_contract);

  const contractId = Number(id_contract);

  if (!Number.isSafeInteger(contractId) || contractId <= 0) {
    throw new AppError("ID do contrato inválido", 400);
  }

  // Verifica se o contrato existe e se o usuário pode acessá-lo.
  const existingContract = await findContractById(
    contractId,
    user.role_user,
    user.company_id,
  );

  if (!existingContract) {
    throw new AppError("Contrato não encontrado", 404);
  }

  const regionId = await validateRegion(id_region);

  // Se a empresa não vier no corpo da requisição,
  // mantém a empresa atualmente vinculada.
  const companyId =
    company_id === undefined
      ? existingContract.company_id
      : await validateCompany(company_id);

  return await updateContract(
    name_contract.trim(),
    normalizeNumber(number_contract),
    normalizeDescription(description_contract),
    regionId,
    companyId,
    contractId,
    user.role_user,
    user.company_id,
  );
};

// ATIVAÇÃO

const activateContractService = async (id_contract, user) => {
  validateManagementUser(user);

  const contractId = Number(id_contract);

  if (!Number.isSafeInteger(contractId) || contractId <= 0) {
    throw new AppError("ID do contrato inválido", 400);
  }

  const contract = await findContractById(
    contractId,
    user.role_user,
    user.company_id,
  );

  if (!contract) {
    throw new AppError("Contrato não encontrado", 404);
  }

  if (contract.active_contract) {
    throw new AppError("Este contrato já está ativo", 400);
  }

  return await activateContract(contractId, user.role_user, user.company_id);
};

// DESATIVAÇÃO

const deactivateContractService = async (id_contract, user) => {
  validateManagementUser(user);

  const contractId = Number(id_contract);

  if (!Number.isSafeInteger(contractId) || contractId <= 0) {
    throw new AppError("ID do contrato inválido", 400);
  }

  const contract = await findContractById(
    contractId,
    user.role_user,
    user.company_id,
  );

  if (!contract) {
    throw new AppError("Contrato não encontrado", 404);
  }

  if (!contract.active_contract) {
    throw new AppError("Este contrato já está inativo", 400);
  }

  return await deactivateContract(contractId, user.role_user, user.company_id);
};

export {
  getAllContracts,
  getContractById,
  createContractService,
  updateContractService,
  activateContractService,
  deactivateContractService,
};
