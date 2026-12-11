import express from "express";
import multer from "multer";

import {
  getContractProductsController,
  getContractProductByIdController,
  addProductToContractController,
  updateContractProductController,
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
    fileSize: 5 * 1024 * 1024, // 5 MB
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

router.get("/:id_contract/products", getContractProductsController);

router.get(
  "/:id_contract/products/:id_contract_product",
  getContractProductByIdController,
);

// Pré-visualizar e validar a planilha
router.post(
  "/:id_contract/products/import/preview",
  authorizeManagement,
  upload.single("file"),
  previewContractProductImportController,
);

// Confirmar e gravar os produtos
router.post(
  "/:id_contract/products/import/confirm",
  authorizeManagement,
  confirmContractProductImportController,
);

router.post(
  "/:id_contract/products",
  authorizeManagement,
  addProductToContractController,
);

router.put(
  "/:id_contract/products/:id_contract_product",
  authorizeManagement,
  updateContractProductController,
);

router.patch(
  "/:id_contract/products/:id_contract_product/activate",
  authorizeManagement,
  activateContractProductController,
);

router.patch(
  "/:id_contract/products/:id_contract_product/deactivate",
  authorizeManagement,
  deactivateContractProductController,
);

export default router;
