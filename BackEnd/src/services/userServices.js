import bcrypt from "bcrypt";
import AppError from "../utils/AppError.js";

import {
  createUser,
  findAllUsers,
  findUserById,
  findByEmail,
  updateUser,
  updateUserPassword,
  activateUser as activateUserRepository,
  deactivateUser as deactivateUserRepository,
} from "../repositories/userRepositories.js";

import { findById as findRegionById } from "../repositories/regionRepository.js";
import { findCompanyByDomain } from "../repositories/companyRepository.js";

const validateActiveRegion = async (id_region) => {
  const region = await findRegionById(id_region);

  if (!region) {
    throw new AppError("Região não encontrada", 404);
  }

  if (!region.active_region) {
    throw new AppError(
      "Não é possível vincular usuário a uma região inativa",
      400,
    );
  }

  return region;
};

const validateEmail = (email_user) => {
  if (typeof email_user !== "string" || !email_user.trim()) {
    throw new AppError("E-mail é obrigatório", 400);
  }

  const normalizedEmail = email_user.trim().toLowerCase();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    throw new AppError("E-mail inválido", 400);
  }

  return normalizedEmail;
};

const findCompanyByEmail = async (email_user) => {
  const domain = email_user.split("@")[1];

  const company = await findCompanyByDomain(domain);

  if (!company) {
    throw new AppError(
      "Domínio de e-mail não autorizado ou empresa inativa",
      403,
    );
  }

  return company;
};

const validatePassword = (password_user) => {
  if (typeof password_user !== "string" || password_user.length < 8) {
    throw new AppError("A senha deve possuir pelo menos 8 caracteres", 400);
  }
};

const validateRole = (role_user) => {
  if (role_user && role_user !== "USER") {
    throw new AppError(
      "Somente usuários comuns podem ser cadastrados por esta operação",
      403,
    );
  }
};

const getAllUsers = async () => {
  return findAllUsers();
};

const getUserById = async (id_user) => {
  const user = await findUserById(id_user);

  if (!user) {
    throw new AppError("Usuário não encontrado", 404);
  }

  return user;
};

const createUserService = async (
  name_user,
  email_user,
  password_user,
  role_user,
  id_region,
) => {
  // Validar nome
  if (typeof name_user !== "string" || !name_user.trim()) {
    throw new AppError("Nome do usuário é obrigatório", 400);
  }

  // Validar e-mail
  const normalizedEmail = validateEmail(email_user);

  // Validar senha
  validatePassword(password_user);

  // Cadastro comum não pode criar ADMIN ou MASTER
  validateRole(role_user);

  // Validar região
  if (!id_region) {
    throw new AppError("Região é obrigatória", 400);
  }

  await validateActiveRegion(id_region);

  // Verificar e-mail duplicado
  const userExists = await findByEmail(normalizedEmail);

  if (userExists) {
    throw new AppError("E-mail já cadastrado", 409);
  }

  // Identificar empresa pelo domínio
  const company = await findCompanyByEmail(normalizedEmail);

  // Gerar hash da senha
  const passwordHash = await bcrypt.hash(password_user, 12);

  // Criar usuário vinculado à empresa
  const newUser = await createUser(
    name_user.trim(),
    normalizedEmail,
    passwordHash,
    "USER",
    id_region,
    company.id_company,
  );

  return newUser;
};

const updateUserService = async (
  name_user,
  email_user,
  role_user,
  id_region,
  id_user,
) => {
  // Validar nome
  if (typeof name_user !== "string" || !name_user.trim()) {
    throw new AppError("Nome do usuário é obrigatório", 400);
  }

  // Validar e-mail
  const normalizedEmail = validateEmail(email_user);

  // Cadastro comum não pode alterar perfil
  validateRole(role_user);

  // Verificar usuário
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  // Não permitir alterar MASTER ou ADMIN por esta operação
  if (userExists.role_user !== "USER") {
    throw new AppError(
      "Este usuário não pode ser alterado por esta operação",
      403,
    );
  }

  // Validar região
  if (!id_region) {
    throw new AppError("Região é obrigatória", 400);
  }

  await validateActiveRegion(id_region);

  // Verificar e-mail duplicado
  const emailExists = await findByEmail(normalizedEmail);

  if (emailExists && Number(emailExists.id_user) !== Number(id_user)) {
    throw new AppError("E-mail já cadastrado", 409);
  }

  // Identificar empresa pelo domínio
  const company = await findCompanyByEmail(normalizedEmail);

  // Impedir transferência de empresa pela simples troca do e-mail
  if (Number(company.id_company) !== Number(userExists.company_id)) {
    throw new AppError(
      "Não é permitido transferir o usuário para outra empresa por esta operação",
      403,
    );
  }

  // Atualizar usuário
  const updatedUser = await updateUser(
    name_user.trim(),
    normalizedEmail,
    "USER",
    id_region,
    id_user,
    company.id_company,
  );

  return updatedUser;
};

const resetUserPassword = async (id_user, password_user) => {
  validatePassword(password_user);

  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  const passwordHash = await bcrypt.hash(password_user, 12);

  return await updateUserPassword(passwordHash, id_user);
};

const deactivateUserService = async (id_user) => {
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  if (!userExists.active_user) {
    throw new AppError("Usuário já está desativado", 409);
  }

  return await deactivateUserRepository(id_user);
};

const activateUserService = async (id_user) => {
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  if (userExists.active_user) {
    throw new AppError("Usuário já está ativo", 409);
  }

  return await activateUserRepository(id_user);
};

export {
  getAllUsers,
  getUserById,
  createUserService,
  updateUserService,
  resetUserPassword,
  deactivateUserService,
  activateUserService,
};
