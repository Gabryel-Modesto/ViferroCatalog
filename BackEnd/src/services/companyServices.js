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

const validateId = (id) => {
  const parsedId = Number(id);

  if (!Number.isSafeInteger(parsedId) || parsedId <= 0) {
    throw new AppError("Identificador inválido", 400);
  }

  return parsedId;
};

const validateCompanyName = (name_company) => {
  if (typeof name_company !== "string" || !name_company.trim()) {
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

const validateDomain = (domain) => {
  if (typeof domain !== "string" || !domain.trim()) {
    throw new AppError("Domínio é obrigatório", 400);
  }

  const normalizedDomain = domain.trim().toLowerCase();

  const domainRegex =
    /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

  if (!domainRegex.test(normalizedDomain)) {
    throw new AppError("Domínio inválido", 400);
  }

  return normalizedDomain;
};

const validateCompanyExists = async (id_company) => {
  const companyId = validateId(id_company);

  const company = await findCompanyById(companyId);

  if (!company) {
    throw new AppError("Empresa não encontrada", 404);
  }

  return company;
};

const getAllCompaniesService = async (user) => {
  validateManagementUser(user);

  return findAllCompanies();
};

const getCompanyByIdService = async (id_company, user) => {
  validateManagementUser(user);

  const company = await validateCompanyExists(id_company);

  return company;
};

const createCompanyService = async (data, user) => {
  validateManagementUser(user);

  const name_company = validateCompanyName(data?.name_company);

  const existingCompany = await findCompanyByName(name_company);

  if (existingCompany) {
    throw new AppError("Já existe uma empresa com esse nome", 409);
  }

  return createCompany(name_company);
};

const updateCompanyService = async (id_company, data, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  await validateCompanyExists(companyId);

  const name_company = validateCompanyName(data?.name_company);

  const existingCompany = await findCompanyByName(name_company, companyId);

  if (existingCompany) {
    throw new AppError("Já existe outra empresa com esse nome", 409);
  }

  return updateCompany(companyId, name_company);
};

const activateCompanyService = async (id_company, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  await validateCompanyExists(companyId);

  return activateCompany(companyId);
};

const deactivateCompanyService = async (id_company, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  await validateCompanyExists(companyId);

  return deactivateCompany(companyId);
};

const getCompanyDomainsService = async (id_company, user) => {
  validateManagementUser(user);

  const companyId = validateId(id_company);

  await validateCompanyExists(companyId);

  return findCompanyDomains(companyId);
};

const getCompanyDomainByIdService = async (id_company_domain, user) => {
  validateManagementUser(user);

  const domainId = validateId(id_company_domain);

  const domain = await findCompanyDomainById(domainId);

  if (!domain) {
    throw new AppError("Domínio não encontrado", 404);
  }

  return domain;
};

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

  return createCompanyDomain(companyId, domain);
};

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

  return activateCompanyDomain(domainId);
};

const deactivateCompanyDomainService = async (id_company_domain, user) => {
  validateManagementUser(user);

  const domainId = validateId(id_company_domain);

  const domain = await findCompanyDomainById(domainId);

  if (!domain) {
    throw new AppError("Domínio não encontrado", 404);
  }

  return deactivateCompanyDomain(domainId);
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
