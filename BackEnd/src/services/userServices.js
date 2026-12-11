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

const validateActor = (actor) => {
  if (!actor) {
    throw new AppError("Usuário não autenticado", 401);
  }

  if (!["MASTER", "ADMIN"].includes(actor.role_user)) {
    throw new AppError("Acesso não autorizado", 403);
  }
};

const validateId = (id, field = "ID") => {
  const parsedId = Number(id);

  if (!Number.isSafeInteger(parsedId) || parsedId <= 0) {
    throw new AppError(`${field} inválido`, 400);
  }

  return parsedId;
};

const validateActiveRegion = async (id_region) => {
  const regionId = validateId(id_region, "ID da região");
  const region = await findRegionById(regionId);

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

const validatePassword = (password_user) => {
  if (typeof password_user !== "string" || password_user.length < 8) {
    throw new AppError("A senha deve possuir pelo menos 8 caracteres", 400);
  }
};

const validateName = (name_user) => {
  if (typeof name_user !== "string" || !name_user.trim()) {
    throw new AppError("Nome do usuário é obrigatório", 400);
  }

  return name_user.trim();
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

const validateTargetPermission = (actor, targetUser) => {
  validateActor(actor);

  if (!targetUser) {
    throw new AppError("Usuário não encontrado", 404);
  }

  // Nenhuma operação deste módulo pode alterar MASTER.
  if (targetUser.role_user === "MASTER") {
    throw new AppError(
      "A conta MASTER não pode ser alterada por esta operação",
      403,
    );
  }

  // ADMIN só pode administrar USER e SELLER.
  if (
    actor.role_user === "ADMIN" &&
    !["USER", "SELLER"].includes(targetUser.role_user)
  ) {
    throw new AppError("ADMIN só pode administrar usuários USER e SELLER", 403);
  }
};

const getAllUsers = async (actor) => {
  validateActor(actor);

  const users = await findAllUsers();

  if (actor.role_user === "ADMIN") {
    return users.filter((user) => ["USER", "SELLER"].includes(user.role_user));
  }

  return users.filter((user) => user.role_user !== "MASTER");
};

const getUserById = async (id_user, actor) => {
  validateActor(actor);

  const userId = validateId(id_user, "ID do usuário");
  const user = await findUserById(userId);

  validateTargetPermission(actor, user);

  return user;
};

const createUserService = async (
  name_user,
  email_user,
  password_user,
  role_user,
  id_region,
  actor,
) => {
  validateActor(actor);

  const normalizedName = validateName(name_user);
  const normalizedEmail = validateEmail(email_user);

  validatePassword(password_user);

  const selectedRole = String(role_user || "USER").toUpperCase();

  // MASTER não pode ser criado por esta operação.
  if (!["USER", "SELLER", "ADMIN"].includes(selectedRole)) {
    throw new AppError("Perfil de usuário inválido", 400);
  }

  // ADMIN não pode cadastrar outro ADMIN.
  if (
    actor.role_user === "ADMIN" &&
    !["USER", "SELLER"].includes(selectedRole)
  ) {
    throw new AppError("ADMIN só pode cadastrar usuários USER e SELLER", 403);
  }

  if (!id_region) {
    throw new AppError("Região é obrigatória", 400);
  }

  await validateActiveRegion(id_region);

  const userExists = await findByEmail(normalizedEmail);

  if (userExists) {
    throw new AppError("E-mail já cadastrado", 409);
  }

  let companyId = null;

  // USER precisa pertencer a uma empresa identificada pelo domínio.
  if (selectedRole === "USER") {
    const company = await findCompanyByEmail(normalizedEmail);
    companyId = company.id_company;
  }

  // SELLER, ADMIN e MASTER não recebem company_id.
  const passwordHash = await bcrypt.hash(password_user, 12);

  return await createUser(
    normalizedName,
    normalizedEmail,
    passwordHash,
    selectedRole,
    Number(id_region),
    companyId,
  );
};

const updateUserService = async (
  name_user,
  email_user,
  role_user,
  id_region,
  id_user,
  actor,
) => {
  validateActor(actor);

  const userId = validateId(id_user, "ID do usuário");
  const normalizedName = validateName(name_user);
  const normalizedEmail = validateEmail(email_user);

  const userExists = await findUserById(userId);

  validateTargetPermission(actor, userExists);

  // O perfil não pode ser alterado por esta operação.
  if (role_user && String(role_user).toUpperCase() !== userExists.role_user) {
    throw new AppError(
      "Não é permitido alterar o perfil do usuário por esta operação",
      403,
    );
  }

  if (!id_region) {
    throw new AppError("Região é obrigatória", 400);
  }

  await validateActiveRegion(id_region);

  const emailExists = await findByEmail(normalizedEmail);

  if (emailExists && Number(emailExists.id_user) !== userId) {
    throw new AppError("E-mail já cadastrado", 409);
  }

  let companyId = null;

  // USER permanece vinculado à mesma empresa.
  if (userExists.role_user === "USER") {
    const company = await findCompanyByEmail(normalizedEmail);

    if (Number(company.id_company) !== Number(userExists.company_id)) {
      throw new AppError(
        "Não é permitido transferir o usuário para outra empresa por esta operação",
        403,
      );
    }

    companyId = company.id_company;
  }

  return await updateUser(
    normalizedName,
    normalizedEmail,
    userExists.role_user,
    Number(id_region),
    userId,
    companyId,
  );
};

const resetUserPassword = async (id_user, password_user, actor) => {
  validateActor(actor);

  const userId = validateId(id_user, "ID do usuário");

  validatePassword(password_user);

  const userExists = await findUserById(userId);

  validateTargetPermission(actor, userExists);

  const passwordHash = await bcrypt.hash(password_user, 12);

  return await updateUserPassword(passwordHash, userId);
};

const deactivateUserService = async (id_user, actor) => {
  validateActor(actor);

  const userId = validateId(id_user, "ID do usuário");
  const userExists = await findUserById(userId);

  validateTargetPermission(actor, userExists);

  if (Number(actor.id_user) === userId) {
    throw new AppError(
      "Você não pode desativar sua própria conta por esta operação",
      403,
    );
  }

  if (!userExists.active_user) {
    throw new AppError("Usuário já está desativado", 409);
  }

  return await deactivateUserRepository(userId);
};

const activateUserService = async (id_user, actor) => {
  validateActor(actor);

  const userId = validateId(id_user, "ID do usuário");
  const userExists = await findUserById(userId);

  validateTargetPermission(actor, userExists);

  if (userExists.active_user) {
    throw new AppError("Usuário já está ativo", 409);
  }

  return await activateUserRepository(userId);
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
