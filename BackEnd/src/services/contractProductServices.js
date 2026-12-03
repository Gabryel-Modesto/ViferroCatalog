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
  updateValue,
  activate,
  deactivate,
} from "../repositories/contractProductRepository.js";

import { findContractById } from "../repositories/contractRepository.js";
import { findProductById } from "../repositories/productRepository.js";

// VALIDAR IDENTIFICADORES
const validateId = (value, fieldName) => {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(`${fieldName} inválido`, 400);
  }

  return id;
};

// VALIDAR PREÇO
const validateProductValue = (value_product) => {
  if (typeof value_product !== "number" && typeof value_product !== "string") {
    throw new AppError("O preço do produto é obrigatório", 400);
  }

  const normalizedValue = String(value_product).trim();

  const priceRegex = /^\d{1,13}(\.\d{1,2})?$/;

  if (!priceRegex.test(normalizedValue)) {
    throw new AppError(
      "O preço deve ser positivo ou zero, com até 13 dígitos inteiros e 2 casas decimais",
      400,
    );
  }

  return normalizedValue;
};

// VALIDAR ACESSO AO CONTRATO
const validateContractAccess = async (id_contract, user) => {
  validateAuthenticatedUser(user);

  const contractId = validateId(id_contract, "ID do contrato");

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

// CONSULTAR ASSOCIAÇÃO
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

  return await findAllByContract(contract.id_contract, user.role_user);
};

// CONSULTAR PRODUTO DO CONTRATO
const getContractProductById = async (
  id_contract,
  id_contract_product,
  user,
) => {
  return await validateAssociation(id_contract_product, id_contract, user);
};

// ADICIONAR PRODUTO AO CONTRATO
const addProductToContract = async (id_contract, data, user) => {
  validateManagementUser(user);

  const { id_product, value_product } = data;

  const contract = await validateContractAccess(id_contract, user);

  if (!contract.active_contract) {
    throw new AppError(
      "Não é possível adicionar produtos a um contrato inativo",
      400,
    );
  }

  const productId = validateId(id_product, "ID do produto");
  const productValue = validateProductValue(value_product);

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

  return await create(contract.id_contract, productId, productValue);
};

// ATUALIZAR PREÇO
const updateContractProduct = async (
  id_contract,
  id_contract_product,
  data,
  user,
) => {
  validateManagementUser(user);

  const { value_product } = data;
  const productValue = validateProductValue(value_product);

  const association = await validateAssociation(
    id_contract_product,
    id_contract,
    user,
  );

  return await updateValue(
    productValue,
    association.id_contract_product,
    association.id_contract,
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

  return await activate(
    association.id_contract_product,
    association.id_contract,
  );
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

  return await deactivate(
    association.id_contract_product,
    association.id_contract,
  );
};

export {
  getContractProducts,
  getContractProductById,
  addProductToContract,
  updateContractProduct,
  activateContractProduct,
  deactivateContractProduct,
};
