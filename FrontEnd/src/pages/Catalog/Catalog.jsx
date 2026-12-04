import { useMemo, useState } from "react";
import {
  Search,
  Package,
  ShoppingCart,
  SlidersHorizontal,
  Box,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { mockContracts, mockProducts } from "../../data/catalogData.js";

import styles from "./Catalog.module.css";

function Catalog() {
  const { contractId } = useParams();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const contract = mockContracts.find((item) => String(item.id) === contractId);

  const categories = [
    "Todos",
    ...new Set(mockProducts.map((product) => product.category)),
  ];

  const filteredProducts = useMemo(() => {
    return mockProducts.filter((product) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(searchValue) ||
        product.code.toLowerCase().includes(searchValue) ||
        product.description.toLowerCase().includes(searchValue);

      const matchesCategory =
        selectedCategory === "Todos" || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory]);

  if (!contract) {
    return (
      <main className={styles.notFound}>
        <Package size={42} />

        <h1>Contrato não encontrado</h1>

        <p>Não foi possível localizar o contrato selecionado.</p>

        <Link to="/contracts">Voltar aos contratos</Link>
      </main>
    );
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.breadcrumb}>
          <Link to="/contracts">Meus contratos</Link>
          <span>/</span>
          <strong>Catálogo de produtos</strong>
        </div>

        <section className={styles.contractHeader}>
          <div className={styles.contractIcon}>
            <Package size={26} />
          </div>

          <div className={styles.contractInfo}>
            <span>{contract.number}</span>
            <h1>{contract.name}</h1>
            <p>{contract.company}</p>
          </div>

          <span className={styles.activeStatus}>Contrato ativo</span>
        </section>

        <section className={styles.catalogSection}>
          <div className={styles.sectionTitle}>
            <div>
              <h2>Catálogo de produtos</h2>
              <p>Consulte os produtos disponíveis neste contrato.</p>
            </div>

            <div className={styles.productTotal}>
              <Package size={18} />
              {filteredProducts.length} produtos
            </div>
          </div>

          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <Search size={19} />

              <input
                type="text"
                placeholder="Buscar por nome, código ou descrição..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className={styles.categoryFilter}>
              <SlidersHorizontal size={18} />

              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "Todos" ? "Todas as categorias" : category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.productGrid}>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <article key={product.id} className={styles.productCard}>
                  <div className={styles.productImage}>
                    <Box size={46} strokeWidth={1.3} />
                  </div>

                  <div className={styles.productInfo}>
                    <span className={styles.productCode}>{product.code}</span>

                    <h3>{product.name}</h3>

                    <p>{product.description}</p>
                  </div>

                  <div className={styles.productDetails}>
                    <span>{product.category}</span>
                    <span>{product.brand}</span>
                  </div>

                  <div className={styles.productFooter}>
                    <span>
                      Unidade: <strong>{product.unit}</strong>
                    </span>

                    <Link
                      to={`/contracts/${contractId}/products/${product.id}`}
                      className={styles.detailsButton}
                    >
                      <ShoppingCart size={17} />
                      Consultar
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className={styles.emptyState}>
                <Package size={38} />

                <h3>Nenhum produto encontrado</h3>

                <p>Tente alterar os filtros ou o termo pesquisado.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Catalog;
