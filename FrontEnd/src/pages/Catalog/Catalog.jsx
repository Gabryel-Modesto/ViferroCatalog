import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Package, ShoppingCart, Box, RefreshCw } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import api from "../../services/api";
import styles from "./Catalog.module.css";

function formatCurrency(value) {
  if (value === null || value === undefined || value === "") {
    return "Não informado";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "Não informado";
  }

  return number.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function Catalog() {
  const { contractId } = useParams();

  const [contract, setContract] = useState(null);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [contractResponse, productsResponse] = await Promise.all([
        api.get(`/api/contracts/${contractId}`),
        api.get(`/api/contracts/${contractId}/products`),
      ]);

      setContract(contractResponse.data.data);
      setProducts(productsResponse.data.data || []);
    } catch (err) {
      console.error("Erro ao carregar catálogo:", err);

      setError(
        err.response?.data?.message ||
          "Não foi possível carregar os dados do catálogo.",
      );
    } finally {
      setLoading(false);
    }
  }, [contractId]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const filteredProducts = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return products;
    }

    return products.filter((product) => {
      return (
        String(product.name_product || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(product.cod_vale_product || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(product.description_product || "")
          .toLowerCase()
          .includes(searchValue)
      );
    });
  }, [products, search]);

  if (loading) {
    return (
      <main className={styles.notFound}>
        <RefreshCw size={38} />
        <h1>Carregando catálogo...</h1>
        <p>Buscando informações do contrato e seus produtos.</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.notFound}>
        <Package size={42} />
        <h1>Erro ao carregar catálogo</h1>
        <p>{error}</p>

        <button
          type="button"
          onClick={loadCatalog}
          className={styles.detailsButton}
        >
          Tentar novamente
        </button>

        <Link to="/contracts">Voltar aos contratos</Link>
      </main>
    );
  }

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
            <span>{contract.number_contract || "Sem número"}</span>
            <h1>{contract.name_contract}</h1>
            <p>{contract.name_company || "Empresa não informada"}</p>
          </div>

          <span className={styles.activeStatus}>
            {contract.active_contract ? "Contrato ativo" : "Contrato inativo"}
          </span>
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
          </div>

          <div className={styles.productGrid}>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <article
                  key={product.id_contract_product}
                  className={styles.productCard}
                >
                  <div className={styles.productImage}>
                    {product.photo_product ? (
                      <img
                        src={product.photo_product}
                        alt={product.name_product}
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <Box size={46} strokeWidth={1.3} />
                    )}
                  </div>

                  <div className={styles.productInfo}>
                    <span className={styles.productCode}>
                      {product.cod_vale_product || "Sem código"}
                    </span>

                    <h3>{product.name_product}</h3>

                    <p>
                      {product.description_product ||
                        "Sem descrição cadastrada."}
                    </p>
                  </div>

                  <div className={styles.productDetails}>
                    <span>
                      {product.active_contract_product
                        ? "Disponível"
                        : "Indisponível"}
                    </span>
                  </div>

                  <div className={styles.productFooter}>
                    <span>
                      Valor:{" "}
                      <strong>{formatCurrency(product.value_product)}</strong>
                    </span>

                    <Link
                      to={`/contracts/${contractId}/products/${product.id_contract_product}`}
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

                <h3>
                  {search
                    ? "Nenhum produto encontrado"
                    : "Nenhum produto vinculado"}
                </h3>

                <p>
                  {search
                    ? "Tente alterar o termo pesquisado."
                    : "Este contrato ainda não possui produtos disponíveis."}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Catalog;
