import { login } from "../services/authService.js";

// REALIZAR LOGIN
const loginUser = async (req, res, next) => {
  try {
    const { email_user, password_user } = req.body;

    const result = await login(email_user, password_user);

    return res.status(200).json({
      message: "Login realizado com sucesso",
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

export { loginUser };
