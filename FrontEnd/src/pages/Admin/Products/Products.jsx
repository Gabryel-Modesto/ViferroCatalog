import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Package,
  PackageCheck,
  PackageX,
  Search,
  Plus,
  Pencil,
  Power,
  RefreshCw,
  Trash2,
} from "lucide-react";

import api from "../../../services/api";
import ProductModal from "./ProductsModel.jsx";
import styles from "./Products.module.css";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("todos");

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/api/products");
      const productData = response.data?.data;

      setProducts(Array.isArray(productData) ? productData : []);
    } catch (err) {
      console.error("Erro ao buscar produtos:", err);
      setError(
        err.response?.data?.message || "Não foi possível carregar os produtos.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        String(product.name_product || "")
          .toLowerCase()
          .includes(term) ||
        String(product.cod_vale_product || "")
          .toLowerCase()
          .includes(term) ||
        String(product.description_product || "")
          .toLowerCase()
          .includes(term);

      const matchesStatus =
        status === "todos" ||
        (status === "ativos" && product.active_product === true) ||
        (status === "inativos" && product.active_product === false);

      return matchesSearch && matchesStatus;
    });
  }, [products, search, status]);

  const activeProducts = products.filter(
    (product) => product.active_product === true,
  ).length;

  const inactiveProducts = products.filter(
    (product) => product.active_product === false,
  ).length;

  function openCreateModal() {
    setSelectedProduct(null);
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  function openEditModal(product) {
    setSelectedProduct(product);
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  async function handleToggleStatus(product) {
    const isActive = product.active_product === true;
    const action = isActive ? "desativar" : "ativar";

    if (
      !window.confirm(`Deseja ${action} o produto "${product.name_product}"?`)
    )
      return;

    setError("");
    setNotice("");

    try {
      const endpoint = isActive ? "deactivate" : "activate";

      await api.patch(`/api/products/${product.id_product}/${endpoint}`);

      setNotice(`Produto ${isActive ? "desativado" : "ativado"} com sucesso.`);

      await loadProducts();
    } catch (err) {
      console.error("Erro ao atualizar produto:", err);
      setError(
        err.response?.data?.message ||
          "Não foi possível atualizar a situação do produto.",
      );
    }
  }

  async function handleDeleteProduct(product) {
    const confirmed = window.confirm(
      `ATENÇÃO!\n\nDeseja excluir definitivamente o produto "${product.name_product}"?\n\nEssa operação não poderá ser desfeita. Produtos vinculados a contratos não podem ser excluídos.`,
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await api.delete(`/api/products/${product.id_product}`);

      setNotice("Produto excluído com sucesso.");

      await loadProducts();
    } catch (err) {
      console.error("Erro ao excluir produto:", err);

      setError(
        err.response?.data?.message ||
          "Não foi possível excluir o produto. Verifique se existem contratos vinculados.",
      );
    }
  }

  async function handleSaved(message) {
    setModalOpen(false);
    setSelectedProduct(null);
    setNotice(message || "Produto salvo com sucesso.");
    setError("");

    await loadProducts();
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>PAINEL ADMINISTRATIVO</span>
          <h1>Produtos</h1>
          <p>Gerencie os produtos disponíveis no catálogo.</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Novo produto
        </button>
      </header>

      {notice && <div className={styles.success}>{notice}</div>}
      {error && <div className={styles.error}>{error}</div>}

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Package size={21} />
          </div>
          <div>
            <span>Total de produtos</span>
            <strong>{products.length}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>
            <PackageCheck size={21} />
          </div>
          <div>
            <span>Produtos ativos</span>
            <strong>{activeProducts}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.red}`}>
            <PackageX size={21} />
          </div>
          <div>
            <span>Produtos inativos</span>
            <strong>{inactiveProducts}</strong>
          </div>
        </article>
      </section>

      <section className={styles.content}>
        <div className={styles.contentHeader}>
          <div>
            <h2>Lista de produtos</h2>
            <p>Consulte e gerencie os produtos cadastrados.</p>
          </div>

          <span className={styles.resultCount}>
            {filteredProducts.length} resultados
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.search}>
            <Search size={18} />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar produto..."
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="todos">Todas as situações</option>
            <option value="ativos">Ativos</option>
            <option value="inativos">Inativos</option>
          </select>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={loadProducts}
            disabled={loading}
            title="Atualizar lista"
          >
            <RefreshCw size={17} className={loading ? styles.spinning : ""} />
          </button>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Código Vale</th>
                <th>Situação</th>
                <th>Atualizado em</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className={styles.empty}>
                    Carregando produtos...
                  </td>
                </tr>
              ) : error && products.length === 0 ? (
                <tr>
                  <td colSpan="5" className={styles.empty}>
                    Não foi possível carregar os produtos.
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="5" className={styles.empty}>
                    Nenhum produto encontrado.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id_product}>
                    <td>
                      <div className={styles.productInfo}>
                        {product.photo_product ? (
                          <img
                            src={product.photo_product}
                            alt={product.name_product}
                          />
                        ) : (
                          <div className={styles.noPhoto}>
                            <Package size={19} />
                          </div>
                        )}

                        <div>
                          <strong>{product.name_product}</strong>
                          <span>
                            {product.description_product || "Sem descrição"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <code>{product.cod_vale_product}</code>
                    </td>

                    <td>
                      <span
                        className={`${styles.badge} ${
                          product.active_product
                            ? styles.active
                            : styles.inactiveBadge
                        }`}
                      >
                        {product.active_product ? "Ativo" : "Inativo"}
                      </span>
                    </td>

                    <td>
                      {product.updated_at
                        ? new Date(product.updated_at).toLocaleDateString(
                            "pt-BR",
                          )
                        : "—"}
                    </td>

                    <td>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          title="Editar produto"
                          onClick={() => openEditModal(product)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title={
                            product.active_product ? "Desativar" : "Ativar"
                          }
                          onClick={() => handleToggleStatus(product)}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          type="button"
                          title="Excluir produto"
                          className={styles.deleteButton}
                          onClick={() => handleDeleteProduct(product)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ProductModal
        key={selectedProduct?.id_product ?? "new"}
        open={modalOpen}
        product={selectedProduct}
        onClose={() => {
          setModalOpen(false);
          setSelectedProduct(null);
        }}
        onSaved={handleSaved}
      />
    </main>
  );
}
