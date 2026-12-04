import {
  ArrowLeft,
  Package,
  Tag,
  Barcode,
  Building2,
  Ruler,
  Layers3,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import { mockContracts, mockProducts } from "../../data/catalogData.js";

import styles from "./ProductDetails.module.css";

function ProductDetails() {
  const { contractId, productId } = useParams();

  const contract = mockContracts.find((item) => String(item.id) === contractId);

  const product = mockProducts.find((item) => String(item.id) === productId);

  if (!contract || !product) {
    return (
      <main className={styles.notFound}>
        <Package size={46} />

        <h1>Produto não encontrado</h1>

        <p>Não foi possível localizar o produto ou o contrato informado.</p>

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
          <Link to={`/contracts/${contractId}/products`}>
            Catálogo de produtos
          </Link>
          <span>/</span>
          <strong>Detalhes do produto</strong>
        </div>

        <section className={styles.pageTitle}>
          <span>CONSULTA DE PRODUTO</span>
          <h1>Detalhes do produto</h1>
          <p>Confira as informações do produto disponível no seu contrato.</p>
        </section>

        <section className={styles.productContainer}>
          <div className={styles.productImage}>
            <Package size={100} strokeWidth={1} />
            <span>Imagem do produto</span>
          </div>

          <div className={styles.productContent}>
            <div className={styles.productHeading}>
              <span className={styles.productCode}>{product.code}</span>

              <span className={styles.category}>{product.category}</span>
            </div>

            <h2>{product.name}</h2>

            <p className={styles.description}>{product.description}</p>

            <div className={styles.divider} />

            <h3>Informações do produto</h3>

            <div className={styles.detailsGrid}>
              <div className={styles.detailItem}>
                <Barcode size={20} />
                <div>
                  <span>Código</span>
                  <strong>{product.code}</strong>
                </div>
              </div>

              <div className={styles.detailItem}>
                <Tag size={20} />
                <div>
                  <span>Marca</span>
                  <strong>{product.brand}</strong>
                </div>
              </div>

              <div className={styles.detailItem}>
                <Layers3 size={20} />
                <div>
                  <span>Categoria</span>
                  <strong>{product.category}</strong>
                </div>
              </div>

              <div className={styles.detailItem}>
                <Ruler size={20} />
                <div>
                  <span>Unidade de medida</span>
                  <strong>{product.unit}</strong>
                </div>
              </div>
            </div>

            <div className={styles.contractInfo}>
              <Building2 size={20} />

              <div>
                <span>Contrato vinculado</span>
                <strong>{contract.number}</strong>
                <p>{contract.name}</p>
                <p>{contract.company}</p>
              </div>
            </div>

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
