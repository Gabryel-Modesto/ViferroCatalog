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

import { findById as findRegionById } from "../repositories/regionRepositories.js";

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
  // Validar campos obrigatórios
  if (
    !name_user?.trim() ||
    !email_user?.trim() ||
    !password_user ||
    !role_user ||
    !id_region
  ) {
    throw new AppError("Todos os campos são obrigatórios", 400);
  }

  const normalizedEmail = email_user.trim().toLowerCase();

  // Validar e-mail
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    throw new AppError("E-mail inválido", 400);
  }

  // Validar senha
  if (password_user.length < 8) {
    throw new AppError("A senha deve possuir pelo menos 8 caracteres", 400);
  }

  // Verificar se o e-mail já está cadastrado
  const userExists = await findByEmail(normalizedEmail);

  if (userExists) {
    throw new AppError("E-mail já cadastrado", 409);
  }

  // Validar perfil
  if (!["ADMIN", "USER"].includes(role_user)) {
    throw new AppError("Perfil de usuário inválido", 400);
  }

  // Validar região
  await validateActiveRegion(id_region);

  // Criptografar senha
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
  // Validar campos obrigatórios
  if (!name_user?.trim() || !email_user?.trim() || !role_user || !id_region) {
    throw new AppError("Todos os campos são obrigatórios", 400);
  }

  // Verificar se o usuário existe
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  const normalizedEmail = email_user.trim().toLowerCase();

  // Validar e-mail
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    throw new AppError("E-mail inválido", 400);
  }

  // Validar perfil
  if (!["ADMIN", "USER"].includes(role_user)) {
    throw new AppError("Perfil de usuário inválido", 400);
  }

  // Verificar se o e-mail pertence a outro usuário
  const emailExists = await findByEmail(normalizedEmail);

  if (emailExists && Number(emailExists.id_user) !== Number(id_user)) {
    throw new AppError("E-mail já cadastrado", 409);
  }

  // Validar região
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
  if (!password_user || password_user.length < 8) {
    throw new AppError("A senha deve possuir pelo menos 8 caracteres", 400);
  }

  // Verificar se o usuário existe
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
  }

  // Criptografar nova senha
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

  const deactivatedUser = await deactivateUserRepository(id_user);

  return deactivatedUser;
};

// ATIVAR USUÁRIO
const activateUserService = async (id_user) => {
  const userExists = await findUserById(id_user);

  if (!userExists) {
    throw new AppError("Usuário não encontrado", 404);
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
