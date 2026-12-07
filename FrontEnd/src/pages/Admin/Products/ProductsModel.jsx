import { useState } from "react";
import { X } from "lucide-react";

import api from "../../../services/api";
import styles from "./ProductsModel.module.css";

const initialForm = {
  name_product: "",
  cod_vale_product: "",
  description_product: "",
  photo_product: "",
  price_product: "",
};

export default function ProductModal({ open, product, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...initialForm,
    ...(product
      ? {
          name_product: product.name_product || "",
          cod_vale_product: product.cod_vale_product || "",
          description_product: product.description_product || "",
          photo_product: product.photo_product || "",
          price_product: product.price_product ?? "",
        }
      : {}),
  }));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleClose() {
    if (loading) return;

    setForm(initialForm);
    setError("");
    onClose();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const price = Number(form.price_product);

    if (form.price_product === "" || !Number.isFinite(price) || price < 0) {
      setError("Informe um valor válido para o produto.");
      setLoading(false);
      return;
    }

    const payload = {
      name_product: form.name_product.trim(),
      cod_vale_product: form.cod_vale_product.trim(),
      description_product: form.description_product.trim() || null,
      photo_product: form.photo_product.trim() || null,
      price_product: price,
    };

    try {
      if (product) {
        await api.put(`/products/${product.id_product}`, payload);

        onSaved("Produto atualizado com sucesso.");
      } else {
        await api.post("/products", payload);

        onSaved("Produto cadastrado com sucesso.");
      }

      setForm(initialForm);
    } catch (err) {
      setError(
        err.response?.data?.message || "Não foi possível salvar o produto.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className={styles.overlay} onMouseDown={handleClose}>
      <section
        className={styles.modal}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <div>
            <h2>{product ? "Editar produto" : "Novo produto"}</h2>
            <p>Preencha os dados do produto.</p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            disabled={loading}
          >
            <X size={20} />
          </button>
        </header>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>
            Nome do produto *
            <input
              type="text"
              name="name_product"
              value={form.name_product}
              onChange={handleChange}
              maxLength={200}
              required
              placeholder="Nome do produto"
            />
          </label>

          <label>
            Código Vale *
            <input
              type="text"
              name="cod_vale_product"
              value={form.cod_vale_product}
              onChange={handleChange}
              maxLength={50}
              required
              placeholder="Código Vale"
            />
          </label>

          <label>
            Valor do produto (R$) *
            <input
              type="number"
              name="price_product"
              value={form.price_product}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              placeholder="Ex.: 129.90"
            />
          </label>

          <label>
            Descrição
            <textarea
              name="description_product"
              value={form.description_product}
              onChange={handleChange}
              rows={3}
              placeholder="Descrição do produto"
            />
          </label>

          <label>
            URL da foto
            <input
              type="url"
              name="photo_product"
              value={form.photo_product}
              onChange={handleChange}
              placeholder="https://..."
            />
          </label>

          {form.photo_product && (
            <div className={styles.preview}>
              <img
                src={form.photo_product}
                alt="Prévia do produto"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleClose}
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
                : product
                  ? "Salvar alterações"
                  : "Cadastrar produto"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
