import {
  getContractProducts,
  getContractProductById,
  addProductToContract,
  updateContractProduct,
  activateContractProduct,
  deactivateContractProduct,
} from "../services/contractProductServices.js";

// LISTAR PRODUTOS DO CONTRATO
const getContractProductsController = async (req, res, next) => {
  try {
    const { id_contract } = req.params;

    const products = await getContractProducts(id_contract, req.user);

    return res.status(200).json({
      success: true,
      message: "Produtos do contrato encontrados com sucesso",
      data: products,
    });
  } catch (error) {
    return next(error);
  }
};

// CONSULTAR ASSOCIAÇÃO
const getContractProductByIdController = async (req, res, next) => {
  try {
    const { id_contract, id_contract_product } = req.params;

    const association = await getContractProductById(
      id_contract,
      id_contract_product,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Associação encontrada com sucesso",
      data: association,
    });
  } catch (error) {
    return next(error);
  }
};

// ADICIONAR PRODUTO AO CONTRATO
const addProductToContractController = async (req, res, next) => {
  try {
    const { id_contract } = req.params;

    const association = await addProductToContract(
      id_contract,
      req.body,
      req.user,
    );

    return res.status(201).json({
      success: true,
      message: "Produto associado ao contrato com sucesso",
      data: association,
    });
  } catch (error) {
    return next(error);
  }
};

// ATUALIZAR PREÇO
const updateContractProductController = async (req, res, next) => {
  try {
    const { id_contract, id_contract_product } = req.params;

    const association = await updateContractProduct(
      id_contract,
      id_contract_product,
      req.body,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Preço do produto atualizado com sucesso",
      data: association,
    });
  } catch (error) {
    return next(error);
  }
};

// ATIVAR ASSOCIAÇÃO
const activateContractProductController = async (req, res, next) => {
  try {
    const { id_contract, id_contract_product } = req.params;

    const association = await activateContractProduct(
      id_contract,
      id_contract_product,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Associação ativada com sucesso",
      data: association,
    });
  } catch (error) {
    return next(error);
  }
};

// DESATIVAR ASSOCIAÇÃO
const deactivateContractProductController = async (req, res, next) => {
  try {
    const { id_contract, id_contract_product } = req.params;

    const association = await deactivateContractProduct(
      id_contract,
      id_contract_product,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Associação desativada com sucesso",
      data: association,
    });
  } catch (error) {
    return next(error);
  }
};

export {
  getContractProductsController,
  getContractProductByIdController,
  addProductToContractController,
  updateContractProductController,
  activateContractProductController,
  deactivateContractProductController,
};
