import {
  getSellerCompaniesService,
  getAvailableCompaniesService,
  updateSellerCompaniesService,
  getUserContractsService,
  getAvailableContractsService,
  updateUserContractsService,
} from "../services/accessServices.js";

// LISTAR EMPRESAS ATRIBUÍDAS AO VENDEDOR
const getSellerCompaniesController = async (req, res, next) => {
  try {
    const { id_user } = req.params;

    const companies = await getSellerCompaniesService(id_user, req.user);

    return res.status(200).json({
      success: true,
      message: "Empresas do vendedor encontradas com sucesso",
      data: companies,
    });
  } catch (error) {
    return next(error);
  }
};

// LISTAR EMPRESAS DISPONÍVEIS
const getAvailableCompaniesController = async (req, res, next) => {
  try {
    const companies = await getAvailableCompaniesService(req.user);

    return res.status(200).json({
      success: true,
      message: "Empresas disponíveis encontradas com sucesso",
      data: companies,
    });
  } catch (error) {
    return next(error);
  }
};

// ATUALIZAR EMPRESAS DO VENDEDOR
const updateSellerCompaniesController = async (req, res, next) => {
  try {
    const { id_user } = req.params;
    const { companyIds } = req.body;

    const companies = await updateSellerCompaniesService(
      id_user,
      companyIds,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Empresas do vendedor atualizadas com sucesso",
      data: companies,
    });
  } catch (error) {
    return next(error);
  }
};

// LISTAR CONTRATOS AUTORIZADOS AO USUÁRIO
const getUserContractsController = async (req, res, next) => {
  try {
    const { id_user } = req.params;

    const contracts = await getUserContractsService(id_user, req.user);

    return res.status(200).json({
      success: true,
      message: "Contratos autorizados encontrados com sucesso",
      data: contracts,
    });
  } catch (error) {
    return next(error);
  }
};

// LISTAR CONTRATOS DISPONÍVEIS
const getAvailableContractsController = async (req, res, next) => {
  try {
    const contracts = await getAvailableContractsService(req.user);

    return res.status(200).json({
      success: true,
      message: "Contratos disponíveis encontrados com sucesso",
      data: contracts,
    });
  } catch (error) {
    return next(error);
  }
};

// ATUALIZAR CONTRATOS AUTORIZADOS AO USUÁRIO
const updateUserContractsController = async (req, res, next) => {
  try {
    const { id_user } = req.params;
    const { contractIds } = req.body;

    const contracts = await updateUserContractsService(
      id_user,
      contractIds,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Permissões de contratos atualizadas com sucesso",
      data: contracts,
    });
  } catch (error) {
    return next(error);
  }
};

export {
  getSellerCompaniesController,
  getAvailableCompaniesController,
  updateSellerCompaniesController,
  getUserContractsController,
  getAvailableContractsController,
  updateUserContractsController,
};
