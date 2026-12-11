import {
  previewContractProductImport,
  confirmContractProductImport,
} from "../services/contractProductImportServices.js";

// PRÉ-VISUALIZAR IMPORTAÇÃO
const previewContractProductImportController = async (req, res, next) => {
  try {
    const { id_contract } = req.params;

    const result = await previewContractProductImport(
      id_contract,
      req.file?.buffer,
      req.user,
    );

    return res.status(200).json({
      success: true,
      message: "Planilha validada com sucesso",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

// CONFIRMAR IMPORTAÇÃO
const confirmContractProductImportController = async (req, res, next) => {
  try {
    const { id_contract } = req.params;
    const { items } = req.body;

    const result = await confirmContractProductImport(
      id_contract,
      items,
      req.user,
    );

    return res.status(201).json({
      success: true,
      message: "Produtos importados para o contrato com sucesso",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

export {
  previewContractProductImportController,
  confirmContractProductImportController,
};
