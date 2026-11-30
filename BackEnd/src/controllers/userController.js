import {
  getAllUsers,
  getUserById,
  createUserService,
  updateUserService,
  resetUserPassword,
  deactivateUserService,
  activateUserService,
} from "../services/userServices.js";

// LISTAR TODOS OS USUÁRIOS
const getUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers();

    return res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

// BUSCAR USUÁRIO POR ID
const getUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await getUserById(id);

    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// CADASTRAR USUÁRIO
const createUser = async (req, res, next) => {
  try {
    const { name_user, email_user, password_user, role_user, id_region } =
      req.body;

    const newUser = await createUserService(
      name_user,
      email_user,
      password_user,
      role_user,
      id_region,
    );

    return res.status(201).json(newUser);
  } catch (error) {
    next(error);
  }
};

// ATUALIZAR USUÁRIO
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { name_user, email_user, role_user, id_region } = req.body;

    const updatedUser = await updateUserService(
      name_user,
      email_user,
      role_user,
      id_region,
      id,
    );

    return res.status(200).json(updatedUser);
  } catch (error) {
    next(error);
  }
};

// REDEFINIR SENHA
const resetPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { password_user } = req.body;

    const updatedPassword = await resetUserPassword(id, password_user);

    return res.status(200).json(updatedPassword);
  } catch (error) {
    next(error);
  }
};

// DESATIVAR USUÁRIO
const deactivateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await deactivateUserService(id);

    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// ATIVAR USUÁRIO
const activateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await activateUserService(id);

    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export {
  getUsers,
  getUser,
  createUser,
  updateUser,
  resetPassword,
  deactivateUser,
  activateUser,
};
