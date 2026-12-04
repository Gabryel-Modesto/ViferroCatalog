import { useState } from "react";
import { X, FileText } from "lucide-react";

import { emptyContract } from "../data/contractsData";
import styles from "./ContractFormModal.module.css";

function ContractFormModal({ contract, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    ...emptyContract,
    ...(contract || {}),
  }));

  const isEditing = Boolean(contract);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "products" ? Number(value) : value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (form.endDate < form.startDate) {
      alert("A data de encerramento não pode ser anterior à data de início.");
      return;
    }

    onSave(form);
  }

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <div
        className={styles.modal}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.titleArea}>
            <span className={styles.icon}>
              <FileText size={20} />
            </span>

            <div>
              <h2>{isEditing ? "Editar contrato" : "Novo contrato"}</h2>
              <p>
                {isEditing
                  ? "Atualize as informações do contrato."
                  : "Preencha as informações para cadastrar um contrato."}
              </p>
            </div>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fechar modal"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="number">Número do contrato *</label>
              <input
                id="number"
                name="number"
                value={form.number}
                onChange={handleChange}
                placeholder="Ex.: CTR-2026-006"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="company">Empresa / Cliente *</label>
              <input
                id="company"
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="Nome da empresa"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="region">Região *</label>
              <select
                id="region"
                name="region"
                value={form.region}
                onChange={handleChange}
                required
              >
                <option value="">Selecione uma região</option>
                <option value="Norte">Norte</option>
                <option value="Nordeste">Nordeste</option>
                <option value="Centro-Oeste">Centro-Oeste</option>
                <option value="Sudeste">Sudeste</option>
                <option value="Sul">Sul</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                required
              >
                <option value="Pendente">Pendente</option>
                <option value="Ativo">Ativo</option>
                <option value="Encerrado">Encerrado</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="startDate">Data de início *</label>
              <input
                id="startDate"
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="endDate">Data de encerramento *</label>
              <input
                id="endDate"
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                min={form.startDate || undefined}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="products">Quantidade de produtos</label>
              <input
                id="products"
                type="number"
                name="products"
                value={form.products}
                onChange={handleChange}
                min="0"
              />
            </div>
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onClose}
            >
              Cancelar
            </button>

            <button type="submit" className={styles.primaryButton}>
              {isEditing ? "Salvar alterações" : "Cadastrar contrato"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ContractFormModal;
