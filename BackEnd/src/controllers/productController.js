import {
  getAllProducts,
  getProductById,
  createProductService,
  updateProductService,
  activateProductService,
  deactivateProductService,
  deleteProductService,
} from "../services/productServices.js";

const getAllProductsController = async (req, res, next) => {
  try {
    const products = await getAllProducts(req.user);

    return res.status(200).json({
      success: true,
      message: "Produtos encontrados com sucesso",
      data: products,
    });
  } catch (error) {
    return next(error);
  }
};

const getProductByIdController = async (req, res, next) => {
  try {
    const product = await getProductById(req.params.id_product, req.user);

    return res.status(200).json({
      success: true,
      message: "Produto encontrado com sucesso",
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

const createProductController = async (req, res, next) => {
  try {
    const product = await createProductService(req.body, req.user);

    return res.status(201).json({
      success: true,
      message: "Produto cadastrado com sucesso",
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

const updateProductController = async (req, res, next) => {
  try {
    const product = await updateProductService(
      req.body,
      req.params.id_product,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Produto atualizado com sucesso",
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

const activateProductController = async (req, res, next) => {
  try {
    const product = await activateProductService(
      req.params.id_product,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Produto ativado com sucesso",
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

const deactivateProductController = async (req, res, next) => {
  try {
    const product = await deactivateProductService(
      req.params.id_product,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Produto desativado com sucesso",
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteProductController = async (req, res, next) => {
  try {
    await deleteProductService(req.params.id_product, req.user);

    return res.status(200).json({
      success: true,
      message: "Produto excluído com sucesso",
    });
  } catch (error) {
    return next(error);
  }
};

export {
  getAllProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  activateProductController,
  deactivateProductController,
  deleteProductController,
};
