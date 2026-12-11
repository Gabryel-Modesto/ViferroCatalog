import ExcelJS from "exceljs";
import AppError from "../utils/AppError.js";

import { validateManagementUser } from "../utils/permissions.js";

import {
  findContractForImport,
  findProductsByCodes,
  findExistingAssociations,
  findContractForImportTransaction,
  bulkCreateContractProducts,
} from "../repositories/contractProductImportRepository.js";

import pool from "../config/database.js";

// VALIDAR ID
const validateContractId = (value) => {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError("ID do contrato inválido", 400);
  }

  return id;
};

// NORMALIZAR CÓDIGO
const normalizeCode = (value) => {
  return String(value ?? "").trim();
};

// NORMALIZAR VALOR
const normalizeValue = (value) => {
  if (typeof value === "number") {
    return value.toFixed(2);
  }

  let normalized = String(value ?? "").trim();

  if (normalized.includes(",")) {
    normalized = normalized.replace(/\./g, "").replace(",", ".");
  }

  return normalized;
};

// VALIDAR VALOR
const isValidValue = (value) => {
  return /^\d{1,13}(\.\d{1,2})?$/.test(value);
};

// VALIDAR CONTRATO
const validateContract = async (id_contract) => {
  const contract = await findContractForImport(id_contract);

  if (!contract) {
    throw new AppError("Contrato não encontrado", 404);
  }

  if (!contract.active_contract) {
    throw new AppError(
      "Não é possível importar produtos para um contrato inativo",
      400,
    );
  }

  return contract;
};

// LER PLANILHA
const readExcelFile = async (buffer) => {
  const workbook = new ExcelJS.Workbook();

  await workbook.xlsx.load(buffer);

  const worksheet = workbook.worksheets[0];

  if (!worksheet) {
    throw new AppError("A planilha não possui uma aba válida", 400);
  }

  const headers = {};

  worksheet.getRow(1).eachCell((cell, columnNumber) => {
    headers[String(cell.text).trim().toLowerCase()] = columnNumber;
  });

  const codeColumn = headers["cod_vale_product"];
  const valueColumn = headers["value_product"];

  if (!codeColumn || !valueColumn) {
    throw new AppError(
      "A planilha precisa conter as colunas cod_vale_product e value_product",
      400,
    );
  }

  const rows = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;

    const code = normalizeCode(row.getCell(codeColumn).text);
    const value = normalizeValue(row.getCell(valueColumn).value);

    if (!code && !value) return;

    rows.push({
      row: rowNumber,
      cod_vale_product: code,
      value_product: value,
    });
  });

  if (!rows.length) {
    throw new AppError("A planilha não possui produtos", 400);
  }

  if (rows.length > 1000) {
    throw new AppError(
      "A planilha não pode conter mais de 1000 produtos por importação",
      400,
    );
  }

  return rows;
};

// VALIDAR LINHAS
const validateRows = async (client, id_contract, rows) => {
  const codes = [
    ...new Set(rows.map((item) => item.cod_vale_product).filter(Boolean)),
  ];

  const products = await findProductsByCodes(client, codes);

  const productsByCode = new Map(
    products.map((product) => [product.cod_vale_product, product]),
  );

  const productIds = products.map((product) => product.id_product);

  const associations = productIds.length
    ? await findExistingAssociations(client, id_contract, productIds)
    : [];

  const associationsByProduct = new Map(
    associations.map((association) => [association.id_product, association]),
  );

  const codeCounts = new Map();

  rows.forEach((item) => {
    if (!item.cod_vale_product) return;

    codeCounts.set(
      item.cod_vale_product,
      (codeCounts.get(item.cod_vale_product) || 0) + 1,
    );
  });

  return rows.map((item) => {
    const errors = [];

    if (!item.cod_vale_product) {
      errors.push("Código Vale não informado");
    }

    if (!isValidValue(item.value_product)) {
      errors.push("Valor inválido");
    }

    if (item.cod_vale_product && codeCounts.get(item.cod_vale_product) > 1) {
      errors.push("Código duplicado na planilha");
    }

    const product = productsByCode.get(item.cod_vale_product);

    if (!product && item.cod_vale_product) {
      errors.push("Produto não encontrado no catálogo");
    }

    if (product && !product.active_product) {
      errors.push("Produto inativo no catálogo");
    }

    if (product) {
      const association = associationsByProduct.get(product.id_product);

      if (association?.active_contract_product) {
        errors.push("Produto já associado a este contrato");
      }

      if (association && !association.active_contract_product) {
        errors.push("Produto já associado, mas com vínculo inativo");
      }
    }

    return {
      row: item.row,
      cod_vale_product: item.cod_vale_product,
      name_product: product?.name_product || null,
      value_product: item.value_product,
      id_product: product?.id_product || null,
      valid: errors.length === 0,
      errors,
    };
  });
};

// PRÉ-VISUALIZAR IMPORTAÇÃO
const previewContractProductImport = async (id_contract, fileBuffer, user) => {
  validateManagementUser(user);

  const contractId = validateContractId(id_contract);

  await validateContract(contractId);

  if (!fileBuffer) {
    throw new AppError("Arquivo Excel não enviado", 400);
  }

  const rows = await readExcelFile(fileBuffer);

  const client = await pool.connect();

  try {
    const validatedRows = await validateRows(client, contractId, rows);

    const validCount = validatedRows.filter((item) => item.valid).length;

    return {
      total: validatedRows.length,
      valid: validCount,
      invalid: validatedRows.length - validCount,
      items: validatedRows,
    };
  } finally {
    client.release();
  }
};

// CONFIRMAR IMPORTAÇÃO
const confirmContractProductImport = async (id_contract, items, user) => {
  validateManagementUser(user);

  const contractId = validateContractId(id_contract);

  if (!Array.isArray(items) || !items.length) {
    throw new AppError("Nenhum produto enviado para importação", 400);
  }

  if (items.length > 1000) {
    throw new AppError("Limite de 1000 produtos por importação", 400);
  }

  const rows = items.map((item, index) => ({
    row: index + 2,
    cod_vale_product: normalizeCode(item.cod_vale_product),
    value_product: normalizeValue(item.value_product),
  }));

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const contract = await findContractForImportTransaction(client, contractId);

    if (!contract) {
      throw new AppError("Contrato não encontrado", 404);
    }

    if (!contract.active_contract) {
      throw new AppError(
        "Não é possível importar produtos para um contrato inativo",
        400,
      );
    }

    const validatedRows = await validateRows(client, contractId, rows);

    const invalidRows = validatedRows.filter((item) => !item.valid);

    if (invalidRows.length) {
      throw new AppError(
        "Existem produtos inválidos. Atualize a pré-visualização antes de confirmar.",
        400,
      );
    }

    const productsToInsert = validatedRows.map((item) => ({
      id_product: item.id_product,
      value_product: item.value_product,
    }));

    const inserted = await bulkCreateContractProducts(
      client,
      contractId,
      productsToInsert,
    );

    await client.query("COMMIT");

    return {
      total: inserted.length,
      items: inserted,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export { previewContractProductImport, confirmContractProductImport };
