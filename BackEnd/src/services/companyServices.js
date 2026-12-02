import {
  findAllCompanies,
  findCompanyById,
  findCompanyByName,
  createCompany,
  updateCompany,
  activateCompany,
  deactivateCompany,
  findCompanyDomains,
  findCompanyDomainById,
  findCompanyDomainByValue,
  createCompanyDomain,
  activateCompanyDomain,
  deactivateCompanyDomain,
} from "../repositories/companyRepository.js";

import AppError from "../utils/AppError.js";
import { validateManagementUser } from "../utils/permissions.js";

// VALIDAR ID
const validateId = (id) => {
  const parsedId = Number(id);

  if (!Number.isSafeInteger(parsedId) || parsedId <= 0) {
    throw new AppError("Identificador inválido", 400);
  }

  return parsedId;
};

// VALIDAR NOME DA EMPRESA
const validateCompanyName = (name_company) => {
  if (
    !name_company ||
    typeof name_company !== "string" ||
    !name_company.trim()
  ) {
    throw new AppError("Nome da empresa é obrigatório", 400);
  }

  const normalizedName = name_company.trim();

  if (normalizedName.length > 150) {
    throw new AppError(
      "O nome da empresa deve ter no máximo 150 caracteres",
      400,
    );
  }

  return normalizedName;
};

// VALIDAR DOMÍNIO
const validateDomain = (domain) => {
  if (!domain || typeof domain !== "string" || !domain.trim()) {
    throw new AppError("Domínio é obrigatório", 400);
  }

  const normalizedDomain = domain.trim().toLowerCase();

  const domainRegex =
    /^(?=.{1,255}$)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;

  if (!domainRegex.test(normalizedDomain)) {
    throw new AppError("Domínio inválido", 400);
  }

  return normalizedDomain;
};

// VALIDAR SE A EMPRESA EXISTE
const validateCompanyExists = async (id_company) => {
  const companyId = validateId(id_company);

  const company = await findCompanyById(companyId);

  if (!company) {
    throw new AppError("Empresa não encontrada", 404);
  }

  return company;
};

// LISTAR EMPRESAS
const getAllCompaniesService = async (user) => {
  validateManagementUser(user);

  return await findAllCompanies();
};

// BUSCAR EMPRESA POR ID
const getCompanyByIdService = async (id_company, user) => {
  validateManagementUser(user);

  const company = await validateCompanyExists(id_company);

  return company;
};

// CADASTRAR EMPRESA
const createCompanyService = async (data, user) => {
  validateManagementUser(user);

  const name_company = validateCompanyName(data?.name_company);

  const existingCompany = await findCompanyByName(name_company);

  if (existingCompany) {
    throw new AppError("Já existe uma empresa com esse nome", 409);
  }

  return await createCompany(name_company);
};

// ATUALIZAR EMPRESA
const updateCompanyService = async (id_company, data, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  await validateCompanyExists(companyId);

  const name_company = validateCompanyName(data?.name_company);

  const existingCompany = await findCompanyByName(name_company, companyId);

  if (existingCompany) {
    throw new AppError("Já existe outra empresa com esse nome", 409);
  }

  return await updateCompany(companyId, name_company);
};

// ATIVAR EMPRESA
const activateCompanyService = async (id_company, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  await validateCompanyExists(companyId);

  return await activateCompany(companyId);
};

// DESATIVAR EMPRESA
const deactivateCompanyService = async (id_company, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  await validateCompanyExists(companyId);

  return await deactivateCompany(companyId);
};

// LISTAR DOMÍNIOS DA EMPRESA
const getCompanyDomainsService = async (id_company, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  await validateCompanyExists(companyId);

  return await findCompanyDomains(companyId);
};

// BUSCAR DOMÍNIO POR ID
const getCompanyDomainByIdService = async (id_company_domain, user) => {
  validateManagementUser(user);

  const domainId = validateId(id_company_domain);

  const domain = await findCompanyDomainById(domainId);

  if (!domain) {
    throw new AppError("Domínio não encontrado", 404);
  }

  return domain;
};

// CADASTRAR DOMÍNIO
const createCompanyDomainService = async (id_company, data, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  const company = await validateCompanyExists(companyId);

  if (!company.active_company) {
    throw new AppError(
      "Não é possível adicionar domínio a uma empresa inativa",
      400,
    );
  }

  const domain = validateDomain(data?.domain);

  const existingDomain = await findCompanyDomainByValue(domain);

  if (existingDomain) {
    throw new AppError("Esse domínio já está cadastrado", 409);
  }

  return await createCompanyDomain(companyId, domain);
};

// ATIVAR DOMÍNIO
const activateCompanyDomainService = async (id_company_domain, user) => {
  validateManagementUser(user);

  const domainId = validateId(id_company_domain);

  const domain = await findCompanyDomainById(domainId);

  if (!domain) {
    throw new AppError("Domínio não encontrado", 404);
  }

  const company = await validateCompanyExists(domain.id_company);

  if (!company.active_company) {
    throw new AppError(
      "Não é possível ativar domínio de uma empresa inativa",
      400,
    );
  }

  return await activateCompanyDomain(domainId);
};

// DESATIVAR DOMÍNIO
const deactivateCompanyDomainService = async (id_company_domain, user) => {
  validateManagementUser(user);

  const domainId = validateId(id_company_domain);

  const domain = await findCompanyDomainById(domainId);

  if (!domain) {
    throw new AppError("Domínio não encontrado", 404);
  }

  return await deactivateCompanyDomain(domainId);
};

export {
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
};
