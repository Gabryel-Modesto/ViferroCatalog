import {
  getAccount,
  updateAccount,
  changeAccountPassword,
} from "../services/accountServices.js";

const getMyAccount = async (req, res, next) => {
  try {
    const account = await getAccount(req.user);

    return res.status(200).json({
      success: true,
      data: account,
    });
  } catch (error) {
    return next(error);
  }
};

const updateMyAccount = async (req, res, next) => {
  try {
    const account = await updateAccount(
      req.user,
      req.body.name_user,
      req.body.email_user,
    );

    return res.status(200).json({
      success: true,
      message: "Dados atualizados com sucesso",
      data: account,
    });
  } catch (error) {
    return next(error);
  }
};

const changeMyPassword = async (req, res, next) => {
  try {
    const result = await changeAccountPassword(
      req.user,
      req.body.current_password,
      req.body.new_password,
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    return next(error);
  }
};

export { getMyAccount, updateMyAccount, changeMyPassword };
