import { useEffect, useState } from "react";
import api from "../../../services/api";
import styles from "./CompaniesModel.module.css";

export default function CompaniesModel({ company, onClose, onSaved }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(company);

  useEffect(() => {
    setName(company?.name_company || "");
  }, [company]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const normalizedName = name.trim();

    if (!normalizedName) {
      setError("O nome da empresa é obrigatório.");
      return;
    }

    if (normalizedName.length > 150) {
      setError("O nome deve ter no máximo 150 caracteres.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        name_company: normalizedName,
      };

      if (isEditing) {
        await api.put(`/api/companies/${company.id_company}`, payload);

        await onSaved("Empresa atualizada com sucesso.");
      } else {
        await api.post("/api/companies", payload);

        await onSaved("Empresa cadastrada com sucesso.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Não foi possível salvar a empresa. Tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <section
        className={styles.modal}
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="company-modal-title"
      >
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>GERENCIAMENTO</span>

            <h2 id="company-modal-title">
              {isEditing ? "Editar empresa" : "Nova empresa"}
            </h2>

            <p>
              {isEditing
                ? "Atualize as informações da empresa."
                : "Preencha os dados para cadastrar uma empresa."}
            </p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            disabled={loading}
            aria-label="Fechar modal"
          >
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className={styles.body}>
            <label htmlFor="name_company">
              Nome da empresa
              <span>*</span>
            </label>

            <input
              id="name_company"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Viferro Ferramentas"
              maxLength={150}
              autoFocus
              disabled={loading}
            />

            <small>{name.length}/150 caracteres</small>

            {error && <div className={styles.error}>{error}</div>}
          </div>

          <footer className={styles.footer}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className={styles.saveButton}
              disabled={loading}
            >
              {loading
                ? "Salvando..."
                : isEditing
                  ? "Salvar alterações"
                  : "Cadastrar empresa"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
