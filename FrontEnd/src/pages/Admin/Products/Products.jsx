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

  // Buscar produtos
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/products");
      setProducts(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao carregar produtos.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Carregamento inicial
  useEffect(() => {
    let cancelled = false;

    async function fetchInitialProducts() {
      try {
        const response = await api.get("/products");

        if (!cancelled) {
          setProducts(response.data.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Erro ao carregar produtos.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitialProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Filtrar produtos
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const term = search.toLowerCase().trim();

      const matchesSearch =
        product.name_product?.toLowerCase().includes(term) ||
        product.cod_vale_product?.toLowerCase().includes(term) ||
        product.description_product?.toLowerCase().includes(term);

      const matchesStatus =
        status === "todos" ||
        (status === "ativos" && product.active_product) ||
        (status === "inativos" && !product.active_product);

      return matchesSearch && matchesStatus;
    });
  }, [products, search, status]);

  // Indicadores
  const activeProducts = products.filter(
    (product) => product.active_product,
  ).length;

  const inactiveProducts = products.length - activeProducts;

  // Abrir cadastro
  function openCreateModal() {
    setSelectedProduct(null);
    setModalOpen(true);
  }

  // Abrir edição
  function openEditModal(product) {
    setSelectedProduct(product);
    setModalOpen(true);
  }

  // Ativar ou desativar produto
  async function handleToggleStatus(product) {
    const action = product.active_product ? "desativar" : "ativar";

    const confirmed = window.confirm(
      `Deseja ${action} o produto "${product.name_product}"?`,
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      const endpoint = product.active_product ? "deactivate" : "activate";

      await api.patch(`/products/${product.id_product}/${endpoint}`);

      setNotice(
        `Produto ${
          product.active_product ? "desativado" : "ativado"
        } com sucesso.`,
      );

      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Erro ao atualizar situação do produto.",
      );
    }
  }

  // Após cadastrar ou editar
  async function handleSaved(message) {
    setModalOpen(false);
    setSelectedProduct(null);
    setNotice(message);

    await loadProducts();
  }

  return (
    <main className={styles.page}>
      {/* Cabeçalho */}
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>PAINEL ADMINISTRATIVO</span>

          <h1>Produtos</h1>

          <p>Gerencie os produtos disponíveis no catálogo.</p>
        </div>

        <button className={styles.primaryButton} onClick={openCreateModal}>
          <Plus size={18} />
          Novo produto
        </button>
      </header>

      {/* Mensagens */}
      {notice && <div className={styles.success}>{notice}</div>}

      {error && <div className={styles.error}>{error}</div>}

      {/* Indicadores */}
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

      {/* Listagem */}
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

        {/* Filtros */}
        <div className={styles.filters}>
          <div className={styles.search}>
            <Search size={18} />

            <input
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
            className={styles.refreshButton}
            onClick={loadProducts}
            disabled={loading}
            title="Atualizar lista"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {/* Tabela */}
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
                          title="Editar produto"
                          onClick={() => openEditModal(product)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title={
                            product.active_product ? "Desativar" : "Ativar"
                          }
                          onClick={() => handleToggleStatus(product)}
                        >
                          <Power size={17} />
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

      {/* Modal */}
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
