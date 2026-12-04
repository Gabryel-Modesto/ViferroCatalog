import { useState } from "react";
import { FileText, Search, Package, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { mockContracts } from "../../data/catalogData.js";
import styles from "./Contracts.module.css";

function Contracts() {
  const [search, setSearch] = useState("");

  const filteredContracts = mockContracts.filter((contract) => {
    const searchValue = search.toLowerCase();

    return (
      contract.number.toLowerCase().includes(searchValue) ||
      contract.name.toLowerCase().includes(searchValue) ||
      contract.company.toLowerCase().includes(searchValue)
    );
  });

  const activeContracts = mockContracts.filter(
    (contract) => contract.status === "Ativo",
  ).length;

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <div className={styles.breadcrumb}>
          <span>Área do cliente</span>
          <span>/</span>
          <strong>Meus contratos</strong>
        </div>

        <section className={styles.welcome}>
          <div>
            <h1>Meus contratos</h1>
            <p>Selecione um contrato para consultar os produtos disponíveis.</p>
          </div>
        </section>

        <section className={styles.summary}>
          <div className={styles.summaryCard}>
            <div className={styles.summaryIcon}>
              <FileText size={22} />
            </div>

            <div>
              <span>Total de contratos</span>
              <strong>{mockContracts.length}</strong>
            </div>
          </div>

          <div className={styles.summaryCard}>
            <div className={styles.summaryIcon}>
              <Package size={22} />
            </div>

            <div>
              <span>Contratos ativos</span>
              <strong>{activeContracts}</strong>
            </div>
          </div>
        </section>

        <section className={styles.contractSection}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Seus contratos</h2>
              <p>Confira os contratos vinculados à sua conta.</p>
            </div>

            <div className={styles.searchBox}>
              <Search size={19} />

              <input
                type="text"
                placeholder="Buscar contrato..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className={styles.contractGrid}>
            {filteredContracts.length > 0 ? (
              filteredContracts.map((contract) => (
                <article
                  key={contract.id}
                  className={`${styles.contractCard} ${
                    contract.status === "Encerrado" ? styles.closedCard : ""
                  }`}
                >
                  <div className={styles.cardTop}>
                    <div className={styles.contractIcon}>
                      <FileText size={27} />
                    </div>

                    <span
                      className={`${styles.status} ${
                        contract.status === "Ativo"
                          ? styles.activeStatus
                          : styles.closedStatus
                      }`}
                    >
                      {contract.status}
                    </span>
                  </div>

                  <div className={styles.contractInfo}>
                    <span className={styles.contractNumber}>
                      {contract.number}
                    </span>

                    <h3>{contract.name}</h3>

                    <p>{contract.company}</p>
                  </div>

                  <div className={styles.cardFooter}>
                    <div className={styles.productCount}>
                      <Package size={17} />
                      <span>{contract.products} produtos</span>
                    </div>

                    <Link
                      to={`/contracts/${contract.id}/products`}
                      className={styles.accessButton}
                      aria-disabled={contract.status !== "Ativo"}
                      onClick={(event) => {
                        if (contract.status !== "Ativo") {
                          event.preventDefault();
                        }
                      }}
                    >
                      Acessar contrato
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className={styles.emptyState}>
                <FileText size={35} />
                <h3>Nenhum contrato encontrado</h3>
                <p>Verifique o termo pesquisado e tente novamente.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Contracts;
