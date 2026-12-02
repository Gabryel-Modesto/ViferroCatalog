import {
  getAllCompaniesService,
  getCompanyByIdService,
  createCompanyService,
  updateCompanyService,
  activateCompanyService,
  deactivateCompanyService,
  getCompanyDomainsService,
  getCompanyDomainByIdService,
  createCompanyDomainService,
  activateCompanyDomainService,
  deactivateCompanyDomainService,
} from "../services/companyServices.js";

// LISTAR EMPRESAS
const getAllCompaniesController = async (req, res, next) => {
  try {
    const companies = await getAllCompaniesService(req.user);

    return res.status(200).json({
      success: true,
      data: companies,
    });
  } catch (error) {
    next(error);
  }
};

// BUSCAR EMPRESA POR ID
const getCompanyByIdController = async (req, res, next) => {
  try {
    const { id_company } = req.params;

    const company = await getCompanyByIdService(id_company, req.user);

    return res.status(200).json({
      success: true,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// CADASTRAR EMPRESA
const createCompanyController = async (req, res, next) => {
  try {
    const company = await createCompanyService(req.body, req.user);

    return res.status(201).json({
      success: true,
      message: "Empresa cadastrada com sucesso",
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// ATUALIZAR EMPRESA
const updateCompanyController = async (req, res, next) => {
  try {
    const { id_company } = req.params;

    const company = await updateCompanyService(id_company, req.body, req.user);

    return res.status(200).json({
      success: true,
      message: "Empresa atualizada com sucesso",
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// ATIVAR EMPRESA
const activateCompanyController = async (req, res, next) => {
  try {
    const { id_company } = req.params;

    const company = await activateCompanyService(id_company, req.user);

    return res.status(200).json({
      success: true,
      message: "Empresa ativada com sucesso",
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// DESATIVAR EMPRESA
const deactivateCompanyController = async (req, res, next) => {
  try {
    const { id_company } = req.params;

    const company = await deactivateCompanyService(id_company, req.user);

    return res.status(200).json({
      success: true,
      message: "Empresa desativada com sucesso",
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// LISTAR DOMÍNIOS DA EMPRESA
const getCompanyDomainsController = async (req, res, next) => {
  try {
    const { id_company } = req.params;

    const domains = await getCompanyDomainsService(id_company, req.user);

    return res.status(200).json({
      success: true,
      data: domains,
    });
  } catch (error) {
    next(error);
  }
};

// BUSCAR DOMÍNIO POR ID
const getCompanyDomainByIdController = async (req, res, next) => {
  try {
    const { id_company_domain } = req.params;

    const domain = await getCompanyDomainByIdService(
      id_company_domain,
      req.user,
    );

    return res.status(200).json({
      success: true,
      data: domain,
    });
  } catch (error) {
    next(error);
  }
};

// CADASTRAR DOMÍNIO
const createCompanyDomainController = async (req, res, next) => {
  try {
    const { id_company } = req.params;

    const domain = await createCompanyDomainService(
      id_company,
      req.body,
      req.user,
    );

    return res.status(201).json({
      success: true,
      message: "Domínio cadastrado com sucesso",
      data: domain,
    });
  } catch (error) {
    next(error);
  }
};

// ATIVAR DOMÍNIO
const activateCompanyDomainController = async (req, res, next) => {
  try {
    const { id_company_domain } = req.params;

    const domain = await activateCompanyDomainService(
      id_company_domain,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Domínio ativado com sucesso",
      data: domain,
    });
  } catch (error) {
    next(error);
  }
};

// DESATIVAR DOMÍNIO
const deactivateCompanyDomainController = async (req, res, next) => {
  try {
    const { id_company_domain } = req.params;

    const domain = await deactivateCompanyDomainService(
      id_company_domain,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Domínio desativado com sucesso",
      data: domain,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getAllCompaniesController,
  getCompanyByIdController,
  createCompanyController,
  updateCompanyController,
  activateCompanyController,
  deactivateCompanyController,
  getCompanyDomainsController,
  getCompanyDomainByIdController,
  createCompanyDomainController,
  activateCompanyDomainController,
  deactivateCompanyDomainController,
};
