import AppError from "../utils/AppError.js";

import {
  findAllProducts,
  findProductById,
  findProductByCode,
  createProduct,
  updateProduct,
  activateProduct,
  deactivateProduct,
} from "../repositories/productRepository.js";

const validateAuthenticatedUser = (user) => {
  if (!user) {
    throw new AppError("Usuário não autenticado", 401);
  }

  if (!["MASTER", "ADMIN", "USER"].includes(user.role_user)) {
    throw new AppError("Perfil de usuário inválido", 403);
  }
};

const authorizeProductManagement = (user) => {
  validateAuthenticatedUser(user);

  if (!["MASTER", "ADMIN"].includes(user.role_user)) {
    throw new AppError("Você não tem permissão para gerenciar produtos", 403);
  }
};

const validateProductName = (name_product) => {
  if (typeof name_product !== "string" || !name_product.trim()) {
    throw new AppError("O nome do produto é obrigatório", 400);
  }

  if (name_product.trim().length > 200) {
    throw new AppError(
      "O nome do produto deve ter no máximo 200 caracteres",
      400,
    );
  }
};

const validateProductCode = (cod_vale_product) => {
  if (typeof cod_vale_product !== "string" || !cod_vale_product.trim()) {
    throw new AppError("O código do produto é obrigatório", 400);
  }

  if (cod_vale_product.trim().length > 50) {
    throw new AppError(
      "O código do produto deve ter no máximo 50 caracteres",
      400,
    );
  }
};

const validateProductDescription = (description_product) => {
  if (
    description_product !== undefined &&
    description_product !== null &&
    typeof description_product !== "string"
  ) {
    throw new AppError("A descrição do produto é inválida", 400);
  }
};

const validateProductPhoto = (photo_product) => {
  if (
    photo_product !== undefined &&
    photo_product !== null &&
    typeof photo_product !== "string"
  ) {
    throw new AppError("A imagem do produto é inválida", 400);
  }
};

const normalizeOptionalField = (value) => {
  if (value === undefined || value === null) {
    return null;
  }

  const normalized = value.trim();

  return normalized || null;
};

const getAllProducts = async (user) => {
  validateAuthenticatedUser(user);

  return await findAllProducts();
};

const getProductById = async (id_product, user) => {
  validateAuthenticatedUser(user);

  const productId = Number(id_product);

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    throw new AppError("ID do produto inválido", 400);
  }

  const product = await findProductById(productId);

  if (!product) {
    throw new AppError("Produto não encontrado", 404);
  }

  return product;
};

const createProductService = async (data, user) => {
  authorizeProductManagement(user);

  const { name_product, description_product, cod_vale_product, photo_product } =
    data;

  validateProductName(name_product);
  validateProductCode(cod_vale_product);
  validateProductDescription(description_product);
  validateProductPhoto(photo_product);

  const normalizedCode = cod_vale_product.trim();

  const existingProduct = await findProductByCode(normalizedCode);

  if (existingProduct) {
    throw new AppError("Já existe um produto cadastrado com este código", 409);
  }

  return await createProduct(
    name_product.trim(),
    normalizeOptionalField(description_product),
    normalizedCode,
    normalizeOptionalField(photo_product),
  );
};

const updateProductService = async (data, id_product, user) => {
  authorizeProductManagement(user);

  const { name_product, description_product, cod_vale_product, photo_product } =
    data;

  validateProductName(name_product);
  validateProductCode(cod_vale_product);
  validateProductDescription(description_product);
  validateProductPhoto(photo_product);

  const productId = Number(id_product);

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    throw new AppError("ID do produto inválido", 400);
  }

  const existingProduct = await findProductById(productId);

  if (!existingProduct) {
    throw new AppError("Produto não encontrado", 404);
  }

  const normalizedCode = cod_vale_product.trim();

  const productWithSameCode = await findProductByCode(normalizedCode);

  if (productWithSameCode && productWithSameCode.id_product !== productId) {
    throw new AppError(
      "Já existe outro produto cadastrado com este código",
      409,
    );
  }

  return await updateProduct(
    name_product.trim(),
    normalizeOptionalField(description_product),
    normalizedCode,
    normalizeOptionalField(photo_product),
    productId,
  );
};

const activateProductService = async (id_product, user) => {
  authorizeProductManagement(user);

  const product = await getProductById(id_product, user);

  if (product.active_product) {
    throw new AppError("Este produto já está ativo", 400);
  }

  return await activateProduct(product.id_product);
};

const deactivateProductService = async (id_product, user) => {
  authorizeProductManagement(user);

  const product = await getProductById(id_product, user);

  if (!product.active_product) {
    throw new AppError("Este produto já está inativo", 400);
  }

  return await deactivateProduct(product.id_product);
};

export {
  getAllProducts,
  getProductById,
  createProductService,
  updateProductService,
  activateProductService,
  deactivateProductService,
};
