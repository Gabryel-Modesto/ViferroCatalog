import {
  getAllContracts,
  getContractById,
  createContractService,
  updateContractService,
  activateContractService,
  deactivateContractService,
} from "../services/contractServices.js";

const getAllContractsController = async (req, res, next) => {
  try {
    const contracts = await getAllContracts(req.user);

    return res.status(200).json({
      success: true,
      message: "Contratos encontrados com sucesso",
      data: contracts,
    });
  } catch (error) {
    return next(error);
  }
};

const getContractByIdController = async (req, res, next) => {
  try {
    const { id_contract } = req.params;

    const contract = await getContractById(id_contract, req.user);

    return res.status(200).json({
      success: true,
      message: "Contrato encontrado com sucesso",
      data: contract,
    });
  } catch (error) {
    return next(error);
  }
};

const createContractController = async (req, res, next) => {
  try {
    const contract = await createContractService(req.body, req.user);

    return res.status(201).json({
      success: true,
      message: "Contrato cadastrado com sucesso",
      data: contract,
    });
  } catch (error) {
    return next(error);
  }
};

const updateContractController = async (req, res, next) => {
  try {
    const { id_contract } = req.params;

    const contract = await updateContractService(
      req.body,
      id_contract,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Contrato atualizado com sucesso",
      data: contract,
    });
  } catch (error) {
    return next(error);
  }
};

const activateContractController = async (req, res, next) => {
  try {
    const { id_contract } = req.params;

    const contract = await activateContractService(id_contract, req.user);

    return res.status(200).json({
      success: true,
      message: "Contrato ativado com sucesso",
      data: contract,
    });
  } catch (error) {
    return next(error);
  }
};

const deactivateContractController = async (req, res, next) => {
  try {
    const { id_contract } = req.params;

    const contract = await deactivateContractService(id_contract, req.user);

    return res.status(200).json({
      success: true,
      message: "Contrato desativado com sucesso",
      data: contract,
    });
  } catch (error) {
    return next(error);
  }
};

export {
  getAllContractsController,
  getContractByIdController,
  createContractController,
  updateContractController,
  activateContractController,
  deactivateContractController,
};
