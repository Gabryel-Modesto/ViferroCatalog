import { useEffect, useState } from "react";
import api from "../../../services/api";
import styles from "./RegionsModel.module.css";

export default function RegionsModel({ region, onClose, onSaved }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(region);

  useEffect(() => {
    setName(region?.name_region || "");
  }, [region]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const normalizedName = name.trim();

    if (!normalizedName) {
      setError("O nome da região é obrigatório.");
      return;
    }

    if (normalizedName.length > 100) {
      setError("O nome deve ter no máximo 100 caracteres.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      if (isEditing) {
        await api.put(`/api/regions/${region.id_region}`, {
          name_region: normalizedName,
          active_region: region.active_region,
        });

        await onSaved("Região atualizada com sucesso.");
      } else {
        await api.post("/api/regions", {
          name_region: normalizedName,
        });

        await onSaved("Região cadastrada com sucesso.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Não foi possível salvar a região. Tente novamente.",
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
        aria-labelledby="region-modal-title"
      >
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>GERENCIAMENTO</span>

            <h2 id="region-modal-title">
              {isEditing ? "Editar região" : "Nova região"}
            </h2>

            <p>
              {isEditing
                ? "Atualize as informações da região."
                : "Preencha os dados para cadastrar uma região."}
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
            <label htmlFor="name_region">
              Nome da região
              <span>*</span>
            </label>

            <input
              id="name_region"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Sudeste"
              maxLength={100}
              autoFocus
              disabled={loading}
            />

            <small>{name.length}/100 caracteres</small>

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
                  : "Cadastrar região"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
