import express from "express";
import multer from "multer";

import {
  getContractProductsController,
  getContractProductByIdController,
  addProductToContractController,
  activateContractProductController,
  deactivateContractProductController,
} from "../controllers/contractProductController.js";

import {
  previewContractProductImportController,
  confirmContractProductImportController,
} from "../controllers/contractProductImportController.js";

import authMiddleware from "../middlewares/authMiddlewares.js";
import { authorizeManagement } from "../middlewares/permissions.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    const extension = file.originalname.split(".").pop().toLowerCase();

    if (extension !== "xlsx") {
      return callback(new Error("Formato inválido. Envie um arquivo .xlsx"));
    }

    callback(null, true);
  },
});

router.use(authMiddleware);

// CONSULTAR PRODUTOS DO CONTRATO
router.get("/:id_contract/products", getContractProductsController);

// CONSULTAR ASSOCIAÇÃO
router.get(
  "/:id_contract/products/:id_contract_product",
  getContractProductByIdController,
);

// PRÉ-VISUALIZAR IMPORTAÇÃO EXCEL
router.post(
  "/:id_contract/products/import/preview",
  authorizeManagement,
  upload.single("file"),
  previewContractProductImportController,
);

// CONFIRMAR IMPORTAÇÃO EXCEL
router.post(
  "/:id_contract/products/import/confirm",
  authorizeManagement,
  confirmContractProductImportController,
);

// ADICIONAR PRODUTO AO CONTRATO
router.post(
  "/:id_contract/products",
  authorizeManagement,
  addProductToContractController,
);

// ATIVAR ASSOCIAÇÃO
router.patch(
  "/:id_contract/products/:id_contract_product/activate",
  authorizeManagement,
  activateContractProductController,
);

// DESATIVAR ASSOCIAÇÃO
router.patch(
  "/:id_contract/products/:id_contract_product/deactivate",
  authorizeManagement,
  deactivateContractProductController,
);

export default router;
