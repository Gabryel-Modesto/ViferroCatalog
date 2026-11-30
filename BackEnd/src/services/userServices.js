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

// VALIDAR SE A REGIÃO EXISTE E ESTÁ ATIVA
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

// VALIDAR E-MAIL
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

// VALIDAR SENHA
const validatePassword = (password_user) => {
  if (typeof password_user !== "string" || password_user.length < 8) {
    throw new AppError("A senha deve possuir pelo menos 8 caracteres", 400);
  }
};

// VALIDAR PERFIL
const validateRole = (role_user) => {
  if (!["ADMIN", "USER"].includes(role_user)) {
    throw new AppError("Perfil de usuário inválido", 400);
  }
};

// LISTAR TODOS OS USUÁRIOS
const getAllUsers = async () => {
  return await findAllUsers();
};

// BUSCAR USUÁRIO POR ID
const getUserById = async (id_user) => {
  const user = await findUserById(id_user);

  if (!user) {
    throw new AppError("Usuário não encontrado", 404);
  }

  return user;
};

// CADASTRAR USUÁRIO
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

  // Validar perfil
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

  // Gerar hash da senha
  const passwordHash = await bcrypt.hash(password_user, 12);

  // Criar usuário
  const newUser = await createUser(
    name_user.trim(),
    normalizedEmail,
    passwordHash,
    role_user,
    id_region,
  );

  return newUser;
};

// ATUALIZAR DADOS DO USUÁRIO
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

  // Validar perfil
  validateRole(role_user);

  // Validar região
  if (!id_region) {
    throw new AppError("Região é obrigatória", 400);
  }

  // Verificar se o usuário existe
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  // Verificar se o e-mail pertence a outro usuário
  const emailExists = await findByEmail(normalizedEmail);

  if (emailExists && Number(emailExists.id_user) !== Number(id_user)) {
    throw new AppError("E-mail já cadastrado", 409);
  }

  await validateActiveRegion(id_region);

  // Atualizar usuário
  const updatedUser = await updateUser(
    name_user.trim(),
    normalizedEmail,
    role_user,
    id_region,
    id_user,
  );

  return updatedUser;
};

// REDEFINIR SENHA
const resetUserPassword = async (id_user, password_user) => {
  // Validar senha
  validatePassword(password_user);

  // Verificar se o usuário existe
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  // Gerar hash da nova senha
  const passwordHash = await bcrypt.hash(password_user, 12);

  const updatedPassword = await updateUserPassword(passwordHash, id_user);

  return updatedPassword;
};

// DESATIVAR USUÁRIO
const deactivateUserService = async (id_user) => {
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  if (!userExists.active_user) {
    throw new AppError("Usuário já está desativado", 409);
  }

  const deactivatedUser = await deactivateUserRepository(id_user);

  return deactivatedUser;
};

// ATIVAR USUÁRIO
const activateUserService = async (id_user) => {
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  if (userExists.active_user) {
    throw new AppError("Usuário já está ativo", 409);
  }

  const activatedUser = await activateUserRepository(id_user);

  return activatedUser;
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
