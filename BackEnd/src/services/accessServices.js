import AppError from "../utils/AppError.js";

import { validateManagementUser } from "../utils/permissions.js";

import { findUserById } from "../repositories/userRepositories.js";

import {
  findSellerCompanyAccess,
  findAllActiveCompaniesForAccess,
  replaceSellerCompanyAccess,
  findUserContractAccess,
  findAllActiveContractsForAccess,
  replaceUserContractAccess,
} from "../repositories/accessRepository.js";

// ============================================
// VALIDAÇÕES GERAIS
// ============================================

// VALIDAR ID
const validateId = (value, fieldName = "ID") => {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(`${fieldName} inválido`, 400);
  }

  return id;
};

// VALIDAR USUÁRIO QUE RECEBERÁ A PERMISSÃO
const validateTargetUser = async (id_user, expectedRole) => {
  const userId = validateId(id_user, "ID do usuário");

  const targetUser = await findUserById(userId);

  if (!targetUser) {
    throw new AppError("Usuário não encontrado", 404);
  }

  if (!targetUser.active_user) {
    throw new AppError(
      "Não é possível atribuir permissões a um usuário inativo",
      400,
    );
  }

  if (targetUser.role_user !== expectedRole) {
    throw new AppError(
      `Esta operação é permitida somente para usuários com perfil ${expectedRole}`,
      400,
    );
  }

  return targetUser;
};

// VALIDAR LISTA DE IDs
const validateIdList = (ids, fieldName) => {
  if (!Array.isArray(ids)) {
    throw new AppError(`${fieldName} deve ser uma lista`, 400);
  }

  const normalizedIds = ids.map((id) => validateId(id, fieldName));

  // Remove IDs duplicados.
  return [...new Set(normalizedIds)];
};

// VALIDAR SE TODOS OS IDs EXISTEM E ESTÃO ATIVOS
const validateAvailableIds = (
  requestedIds,
  availableItems,
  idField,
  fieldName,
) => {
  const availableIds = new Set(
    availableItems.map((item) => Number(item[idField])),
  );

  const invalidIds = requestedIds.filter((id) => !availableIds.has(id));

  if (invalidIds.length > 0) {
    throw new AppError(
      `${fieldName} inexistente(s) ou inativo(s): ${invalidIds.join(", ")}`,
      400,
    );
  }
};

// ============================================
// EMPRESAS DOS VENDEDORES
// ============================================

// LISTAR EMPRESAS ATRIBUÍDAS
const getSellerCompaniesService = async (id_user, actor) => {
  validateManagementUser(actor);

  await validateTargetUser(id_user, "SELLER");

  return await findSellerCompanyAccess(Number(id_user));
};

// LISTAR EMPRESAS DISPONÍVEIS
const getAvailableCompaniesService = async (actor) => {
  validateManagementUser(actor);

  return await findAllActiveCompaniesForAccess();
};

// ATUALIZAR EMPRESAS DO VENDEDOR
const updateSellerCompaniesService = async (id_user, companyIds, actor) => {
  validateManagementUser(actor);

  const targetUser = await validateTargetUser(id_user, "SELLER");

  const normalizedIds = validateIdList(companyIds, "ID da empresa");

  const availableCompanies = await findAllActiveCompaniesForAccess();

  validateAvailableIds(
    normalizedIds,
    availableCompanies,
    "id_company",
    "Empresa",
  );

  return await replaceSellerCompanyAccess(
    targetUser.id_user,
    normalizedIds,
    actor.id_user,
  );
};

// ============================================
// CONTRATOS DOS USUÁRIOS
// ============================================

// LISTAR CONTRATOS AUTORIZADOS
const getUserContractsService = async (id_user, actor) => {
  validateManagementUser(actor);

  await validateTargetUser(id_user, "USER");

  return await findUserContractAccess(Number(id_user));
};

// LISTAR CONTRATOS DISPONÍVEIS
const getAvailableContractsService = async (actor) => {
  validateManagementUser(actor);

  return await findAllActiveContractsForAccess();
};

// ATUALIZAR CONTRATOS AUTORIZADOS
const updateUserContractsService = async (id_user, contractIds, actor) => {
  validateManagementUser(actor);

  const targetUser = await validateTargetUser(id_user, "USER");

  const normalizedIds = validateIdList(contractIds, "ID do contrato");

  const availableContracts = await findAllActiveContractsForAccess();

  validateAvailableIds(
    normalizedIds,
    availableContracts,
    "id_contract",
    "Contrato",
  );

  return await replaceUserContractAccess(
    targetUser.id_user,
    normalizedIds,
    actor.id_user,
  );
};

// ============================================
// EXPORTAÇÕES
// ============================================

export {
  getSellerCompaniesService,
  getAvailableCompaniesService,
  updateSellerCompaniesService,
  getUserContractsService,
  getAvailableContractsService,
  updateUserContractsService,
};
