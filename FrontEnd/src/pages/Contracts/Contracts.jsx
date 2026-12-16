import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Search, Package, RefreshCw, ArrowRight } from "lucide-react";

import api from "../../services/api";
import styles from "./Contracts.module.css";

function Contracts() {
  const navigate = useNavigate();

  const [contracts, setContracts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Busca os contratos vinculados ao usuário
  const loadContracts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/api/contracts");

      setContracts(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      console.error("Erro ao buscar contratos:", err);

      setError(
        err.response?.data?.message ||
          "Não foi possível carregar seus contratos. Tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  // Pesquisa de contratos
  const filteredContracts = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return contracts;

    return contracts.filter((contract) => {
      return (
        String(contract.number_contract || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(contract.name_contract || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(contract.name_company || "")
          .toLowerCase()
          .includes(searchValue)
      );
    });
  }, [contracts, search]);

  // Indicadores
  const activeContracts = contracts.filter(
    (contract) => contract.active_contract === true,
  ).length;

  // Acessar produtos do contrato
  const handleAccessContract = (contractId) => {
    if (!contractId) return;

    navigate(`/contracts/${contractId}/products`);
  };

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
              <strong>{contracts.length}</strong>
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

          {loading ? (
            <div className={styles.emptyState}>
              <RefreshCw size={30} />
              <h3>Carregando contratos...</h3>
              <p>Aguarde enquanto buscamos seus contratos.</p>
            </div>
          ) : error ? (
            <div className={styles.emptyState}>
              <FileText size={35} />
              <h3>Não foi possível carregar os contratos</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={loadContracts}
                style={{
                  marginTop: "18px",
                  padding: "11px 18px",
                  border: "none",
                  borderRadius: "7px",
                  background: "var(--color-primary)",
                  color: "#1a1a1a",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <div className={styles.contractGrid}>
              {filteredContracts.length > 0 ? (
                filteredContracts.map((contract) => {
                  const isActive = contract.active_contract === true;

                  return (
                    <article
                      key={contract.id_contract}
                      className={`${styles.contractCard} ${
                        !isActive ? styles.closedCard : ""
                      }`}
                    >
                      <div className={styles.cardTop}>
                        <div className={styles.contractIcon}>
                          <FileText size={27} />
                        </div>

                        <span
                          className={`${styles.status} ${
                            isActive ? styles.activeStatus : styles.closedStatus
                          }`}
                        >
                          {isActive ? "Ativo" : "Inativo"}
                        </span>
                      </div>

                      <div className={styles.contractInfo}>
                        <span className={styles.contractNumber}>
                          {contract.number_contract || "Sem número"}
                        </span>

                        <h3>{contract.name_contract}</h3>

                        <p>
                          {contract.name_company || "Empresa não informada"}
                        </p>
                      </div>

                      <div className={styles.cardFooter}>
                        <div className={styles.productCount}>
                          <Package size={17} />

                          <span>
                            {Number(contract.products_count) || 0} produtos
                          </span>
                        </div>

                        <button
                          type="button"
                          className={styles.accessButton}
                          onClick={() =>
                            handleAccessContract(contract.id_contract)
                          }
                          disabled={!isActive}
                          aria-disabled={!isActive}
                        >
                          {isActive ? (
                            <>
                              Acessar contrato
                              <ArrowRight size={17} />
                            </>
                          ) : (
                            "Contrato inativo"
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className={styles.emptyState}>
                  <FileText size={35} />

                  <h3>
                    {search
                      ? "Nenhum contrato encontrado"
                      : "Você ainda não possui contratos"}
                  </h3>

                  <p>
                    {search
                      ? "Verifique o termo pesquisado e tente novamente."
                      : "Os contratos vinculados à sua conta aparecerão aqui."}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Contracts;
