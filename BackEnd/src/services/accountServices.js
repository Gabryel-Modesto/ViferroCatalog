import bcrypt from "bcrypt";
import AppError from "../utils/AppError.js";

import {
  findUserById,
  findByEmail,
  findUserPasswordById,
  updateUser,
  updateUserPassword,
} from "../repositories/userRepositories.js";

import { findById as findRegionById } from "../repositories/regionRepository.js";
import {
  findCompanyById,
  findCompanyByDomain,
} from "../repositories/companyRepository.js";

const validateEmail = (email) => {
  if (typeof email !== "string" || !email.trim()) {
    throw new AppError("E-mail é obrigatório", 400);
  }

  const normalized = email.trim().toLowerCase();
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!regex.test(normalized)) {
    throw new AppError("E-mail inválido", 400);
  }

  return normalized;
};

const validateName = (name) => {
  if (typeof name !== "string" || !name.trim()) {
    throw new AppError("Nome é obrigatório", 400);
  }

  return name.trim();
};

const validatePassword = (password) => {
  if (typeof password !== "string" || password.length < 8) {
    throw new AppError("A senha deve possuir pelo menos 8 caracteres", 400);
  }
};

const getAccount = async (actor) => {
  const user = await findUserById(actor.id_user);

  if (!user) {
    throw new AppError("Usuário não encontrado", 404);
  }

  const [region, company] = await Promise.all([
    user.id_region ? findRegionById(user.id_region) : null,
    user.company_id ? findCompanyById(user.company_id) : null,
  ]);

  return {
    ...user,
    region_name: region?.name_region || null,
    company_name: company?.name_company || null,
  };
};

const updateAccount = async (actor, name_user, email_user) => {
  const user = await findUserById(actor.id_user);

  if (!user) {
    throw new AppError("Usuário não encontrado", 404);
  }

  const normalizedName = validateName(name_user);
  const normalizedEmail = validateEmail(email_user);

  const emailExists = await findByEmail(normalizedEmail);

  if (emailExists && Number(emailExists.id_user) !== Number(actor.id_user)) {
    throw new AppError("E-mail já cadastrado", 409);
  }

  let companyId = user.company_id;

  // Usuários comuns permanecem vinculados à mesma empresa.
  if (
    user.role_user === "USER" &&
    normalizedEmail !== user.email_user.toLowerCase()
  ) {
    const domain = normalizedEmail.split("@")[1];
    const company = await findCompanyByDomain(domain);

    if (!company) {
      throw new AppError("Domínio não autorizado ou empresa inativa", 403);
    }

    if (Number(company.id_company) !== Number(user.company_id)) {
      throw new AppError(
        "Não é permitido transferir sua conta para outra empresa",
        403,
      );
    }

    companyId = company.id_company;
  }

  const updatedUser = await updateUser(
    normalizedName,
    normalizedEmail,
    user.role_user,
    user.id_region,
    user.id_user,
    companyId,
  );

  return getAccount({
    id_user: updatedUser.id_user,
  });
};

const changeAccountPassword = async (actor, currentPassword, newPassword) => {
  if (typeof currentPassword !== "string" || !currentPassword) {
    throw new AppError("Informe sua senha atual", 400);
  }

  validatePassword(newPassword);

  if (currentPassword === newPassword) {
    throw new AppError("A nova senha deve ser diferente da senha atual", 400);
  }

  const passwordRecord = await findUserPasswordById(actor.id_user);

  if (!passwordRecord) {
    throw new AppError("Usuário não encontrado", 404);
  }

  const passwordMatches = await bcrypt.compare(
    currentPassword,
    passwordRecord.password_user,
  );

  if (!passwordMatches) {
    throw new AppError("Senha atual incorreta", 401);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await updateUserPassword(passwordHash, actor.id_user);

  return {
    message: "Senha alterada com sucesso",
  };
};

export { getAccount, updateAccount, changeAccountPassword };
