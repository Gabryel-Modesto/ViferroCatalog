import {
  getAllUsers,
  getUserById,
  createUserService,
  updateUserService,
  resetUserPassword,
  deactivateUserService,
  activateUserService,
} from "../services/userServices.js";

const getUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers(req.user);

    return res.status(200).json(users);
  } catch (error) {
    return next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await getUserById(req.params.id, req.user);

    return res.status(200).json(user);
  } catch (error) {
    return next(error);
  }
};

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
      req.user,
    );

    return res.status(201).json(newUser);
  } catch (error) {
    return next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { name_user, email_user, role_user, id_region } = req.body;

    const updatedUser = await updateUserService(
      name_user,
      email_user,
      role_user,
      id_region,
      req.params.id,
      req.user,
    );

    return res.status(200).json(updatedUser);
  } catch (error) {
    return next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const updatedPassword = await resetUserPassword(
      req.params.id,
      req.body.password_user,
      req.user,
    );

    return res.status(200).json(updatedPassword);
  } catch (error) {
    return next(error);
  }
};

const deactivateUser = async (req, res, next) => {
  try {
    const user = await deactivateUserService(req.params.id, req.user);

    return res.status(200).json(user);
  } catch (error) {
    return next(error);
  }
};

const activateUser = async (req, res, next) => {
  try {
    const user = await activateUserService(req.params.id, req.user);

    return res.status(200).json(user);
  } catch (error) {
    return next(error);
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
