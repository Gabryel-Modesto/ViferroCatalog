import AppError from "../utils/AppError.js";

import {
  validateAuthenticatedUser,
  validateManagementUser,
} from "../utils/permissions.js";

import {
  findAllByContract,
  findById,
  findByContractAndProduct,
  create,
  activate,
  deactivate,
} from "../repositories/contractProductRepository.js";

import { findContractById } from "../repositories/contractRepository.js";
import { findProductById } from "../repositories/productRepository.js";

const validateId = (value, fieldName) => {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(`${fieldName} inválido`, 400);
  }

  return id;
};

const validateContractAccess = async (id_contract, user) => {
  validateAuthenticatedUser(user);

  const contractId = validateId(id_contract, "ID do contrato");

  const contract = await findContractById(
    contractId,
    user.role_user,
    user.id_user,
  );

  if (!contract) {
    throw new AppError("Contrato não encontrado", 404);
  }

  return contract;
};

const validateAssociation = async (id_contract_product, id_contract, user) => {
  const associationId = validateId(id_contract_product, "ID da associação");

  const contract = await validateContractAccess(id_contract, user);

  const association = await findById(
    associationId,
    contract.id_contract,
    user.role_user,
  );

  if (!association) {
    throw new AppError(
      "Associação entre contrato e produto não encontrada",
      404,
    );
  }

  return association;
};

// LISTAR PRODUTOS DO CONTRATO
const getContractProducts = async (id_contract, user) => {
  const contract = await validateContractAccess(id_contract, user);

  return findAllByContract(contract.id_contract, user.role_user);
};

// BUSCAR ASSOCIAÇÃO
const getContractProductById = async (
  id_contract,
  id_contract_product,
  user,
) => {
  return validateAssociation(id_contract_product, id_contract, user);
};

// ADICIONAR PRODUTO AO CONTRATO
const addProductToContract = async (id_contract, data, user) => {
  validateManagementUser(user);

  const contract = await validateContractAccess(id_contract, user);

  if (!contract.active_contract) {
    throw new AppError(
      "Não é possível adicionar produtos a um contrato inativo",
      400,
    );
  }

  const productId = validateId(data?.id_product, "ID do produto");

  const product = await findProductById(productId, user.role_user);

  if (!product) {
    throw new AppError("Produto não encontrado", 404);
  }

  if (!product.active_product) {
    throw new AppError("Não é possível associar um produto inativo", 400);
  }

  const existingAssociation = await findByContractAndProduct(
    contract.id_contract,
    productId,
  );

  if (existingAssociation) {
    if (!existingAssociation.active_contract_product) {
      throw new AppError(
        "Este produto já está associado ao contrato, mas está inativo. Utilize a rota de ativação",
        409,
      );
    }

    throw new AppError("Este produto já está associado a este contrato", 409);
  }

  // O repository define value_product = 0.
  return create(contract.id_contract, productId);
};

// ALTERAÇÃO MANUAL DE VALOR DESABILITADA
// Mantida temporariamente para compatibilidade com o controller.
const updateContractProduct = async () => {
  throw new AppError(
    "A alteração manual do valor do produto está desabilitada",
    403,
  );
};

// ATIVAR ASSOCIAÇÃO
const activateContractProduct = async (
  id_contract,
  id_contract_product,
  user,
) => {
  validateManagementUser(user);

  const association = await validateAssociation(
    id_contract_product,
    id_contract,
    user,
  );

  if (association.active_contract_product) {
    throw new AppError("Esta associação já está ativa", 400);
  }

  if (!association.active_product) {
    throw new AppError(
      "Não é possível ativar a associação porque o produto está inativo",
      400,
    );
  }

  const contract = await validateContractAccess(id_contract, user);

  if (!contract.active_contract) {
    throw new AppError(
      "Não é possível ativar uma associação em um contrato inativo",
      400,
    );
  }

  return activate(association.id_contract_product, association.id_contract);
};

// DESATIVAR ASSOCIAÇÃO
const deactivateContractProduct = async (
  id_contract,
  id_contract_product,
  user,
) => {
  validateManagementUser(user);

  const association = await validateAssociation(
    id_contract_product,
    id_contract,
    user,
  );

  if (!association.active_contract_product) {
    throw new AppError("Esta associação já está inativa", 400);
  }

  return deactivate(association.id_contract_product, association.id_contract);
};

export {
  getContractProducts,
  getContractProductById,
  addProductToContract,
  updateContractProduct,
  activateContractProduct,
  deactivateContractProduct,
};
