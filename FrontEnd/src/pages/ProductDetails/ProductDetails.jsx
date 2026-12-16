
import { useCallback, useEffect, useState } from "react";

import {
  ArrowLeft,
  Package,
  Barcode,
  Building2,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import api from "../../services/api";
import styles from "./ProductDetails.module.css";

function ProductDetails() {
  const { contractId, productId } = useParams();

  const [contract, setContract] = useState(null);
  const [product, setProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProductDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [contractResponse, productResponse] = await Promise.all([
        api.get(`/api/contracts/${contractId}`),
        api.get(
          `/api/contracts/${contractId}/products/${productId}`,
        ),
      ]);

      setContract(contractResponse.data.data);
      setProduct(productResponse.data.data);
    } catch (err) {
      console.error("Erro ao carregar detalhes do produto:", err);

      setError(
        err.response?.data?.message ||
          "Não foi possível carregar os detalhes do produto.",
      );
    } finally {
      setLoading(false);
    }
  }, [contractId, productId]);

  useEffect(() => {
    loadProductDetails();
  }, [loadProductDetails]);

  if (loading) {
    return (
      <main className={styles.notFound}>
        <RefreshCw size={38} />

        <h1>Carregando produto...</h1>

        <p>Buscando as informações do produto e do contrato.</p>
      </main>
    );
  }

  if (error || !contract || !product) {
    return (
      <main className={styles.notFound}>
        <Package size={46} />

        <h1>
          {error ? "Erro ao carregar produto" : "Produto não encontrado"}
        </h1>

        <p>
          {error ||
            "Não foi possível localizar o produto ou o contrato informado."}
        </p>

        {error && (
          <button
            type="button"
            onClick={loadProductDetails}
            className={styles.backButton}
          >
            <RefreshCw size={17} />
            Tentar novamente
          </button>
        )}

        <Link to={`/contracts/${contractId}/products`}>
          Voltar ao catálogo
        </Link>
      </main>
    );
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        {/* BREADCRUMB */}
        <div className={styles.breadcrumb}>
          <Link to="/contracts">Meus contratos</Link>

          <span>/</span>

          <Link to={`/contracts/${contractId}/products`}>
            Catálogo de produtos
          </Link>

          <span>/</span>

          <strong>Detalhes do produto</strong>
        </div>

        {/* TÍTULO */}
        <section className={styles.pageTitle}>
          <span>CONSULTA DE PRODUTO</span>

          <h1>Detalhes do produto</h1>

          <p>
            Confira as informações do produto disponível no seu contrato.
          </p>
        </section>

        {/* PRODUTO */}
        <section className={styles.productContainer}>
          {/* IMAGEM */}
          <div className={styles.productImage}>
            {product.photo_product ? (
              <img
                src={product.photo_product}
                alt={product.name_product}
              />
            ) : (
              <>
                <Package size={100} strokeWidth={1} />
                <span>Imagem não disponível</span>
              </>
            )}
          </div>

          {/* INFORMAÇÕES */}
          <div className={styles.productContent}>
            <div className={styles.productHeading}>
              <span className={styles.productCode}>
                {product.cod_vale_product || "Código não informado"}
              </span>

              <span className={styles.category}>
                {product.active_contract_product && product.active_product ? (
                  <>
                    <CheckCircle2 size={14} />
                    Disponível
                  </>
                ) : (
                  <>
                    <XCircle size={14} />
                    Indisponível
                  </>
                )}
              </span>
            </div>

            <h2>{product.name_product}</h2>

            <p className={styles.description}>
              {product.description_product ||
                "Nenhuma descrição cadastrada para este produto."}
            </p>

            <div className={styles.divider} />

            <h3>Informações do produto</h3>

            <div className={styles.detailsGrid}>
              <div className={styles.detailItem}>
                <Barcode size={20} />

                <div>
                  <span>Código do produto</span>

                  <strong>
                    {product.cod_vale_product || "Não informado"}
                  </strong>
                </div>
              </div>

              <div className={styles.detailItem}>
                {product.active_product &&
                product.active_contract_product ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <XCircle size={20} />
                )}

                <div>
                  <span>Status no contrato</span>

                  <strong>
                    {product.active_contract_product && product.active_product
                      ? "Ativo"
                      : "Inativo"}
                  </strong>
                </div>
              </div>
            </div>

            {/* CONTRATO */}
            <div className={styles.contractInfo}>
              <Building2 size={20} />

              <div>
                <span>Contrato vinculado</span>

                <strong>
                  {contract.number_contract || "Sem número"}
                </strong>

                <p>{contract.name_contract}</p>

                <p>{contract.name_company || "Empresa não informada"}</p>

                {contract.name_region && (
                  <p>Região: {contract.name_region}</p>
                )}
              </div>
            </div>

            {/* VOLTAR */}
            <Link
              to={`/contracts/${contractId}/products`}
              className={styles.backButton}
            >
              <ArrowLeft size={18} />
              Voltar ao catálogo
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ProductDetails;
