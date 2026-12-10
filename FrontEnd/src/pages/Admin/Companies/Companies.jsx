
import { useCallback, useEffect, useMemo, useState } from "react";

import { Globe } from "lucide-react";

import api from "../../../services/api";
import CompaniesModel from "./CompaniesModel.jsx";
import CompanyDomainsModal from "./CompanyDomainsModal.jsx";

import styles from "./Companies.module.css";

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Empresa selecionada para gerenciamento de domínios
  const [domainsCompany, setDomainsCompany] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // MENSAGEM DE ERRO
  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    "Não foi possível realizar a operação. Tente novamente.";

  // CARREGAR EMPRESAS
  const loadCompanies = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/api/companies");

      setCompanies(response.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  // INDICADORES
  const totalCompanies = companies.length;

  const activeCompanies = companies.filter(
    (company) => company.active_company,
  ).length;

  const inactiveCompanies = totalCompanies - activeCompanies;

  // FILTRAR EMPRESAS
  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch = company.name_company
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && company.active_company) ||
        (statusFilter === "inactive" && !company.active_company);

      return matchesSearch && matchesStatus;
    });
  }, [companies, search, statusFilter]);

  // ABRIR CADASTRO
  const handleCreate = () => {
    setSelectedCompany(null);
    setIsModalOpen(true);
  };

  // ABRIR EDIÇÃO
  const handleEdit = (company) => {
    setSelectedCompany(company);
    setIsModalOpen(true);
  };

  // GERENCIAR DOMÍNIOS
  const handleManageDomains = (company) => {
    setDomainsCompany(company);
  };

  // ATIVAR / DESATIVAR EMPRESA
  const handleToggleStatus = async (company) => {
    const isActive = company.active_company;

    const confirmation = window.confirm(
      `Deseja realmente ${
        isActive ? "desativar" : "ativar"
      } a empresa "${company.name_company}"?`,
    );

    if (!confirmation) return;

    try {
      setError("");
      setNotice("");

      const endpoint = isActive ? "deactivate" : "activate";

      await api.patch(`/api/companies/${company.id_company}/${endpoint}`);

      setNotice(
        `Empresa ${isActive ? "desativada" : "ativada"} com sucesso.`,
      );

      await loadCompanies(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // APÓS CADASTRAR OU EDITAR
  const handleSaved = async (message) => {
    setIsModalOpen(false);
    setSelectedCompany(null);

    setNotice(message);

    await loadCompanies(true);
  };

  // FECHAR MODAL DE EMPRESA
  const handleCloseCompanyModal = () => {
    setIsModalOpen(false);
    setSelectedCompany(null);
  };

  // FECHAR MODAL DE DOMÍNIOS
  const handleCloseDomainsModal = () => {
    setDomainsCompany(null);
  };

  return (
    <main className={styles.container}>
      {/* CABEÇALHO */}
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>ADMINISTRAÇÃO</span>

          <h1>Empresas</h1>

          <p>Gerencie as empresas cadastradas no Viferro Catalog.</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleCreate}
        >
          <span>+</span>
          Nova empresa
        </button>
      </header>

      {/* AVISO DE SUCESSO */}
      {notice && (
        <div className={styles.notice}>
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Fechar aviso"
          >
            ×
          </button>
        </div>
      )}

      {/* AVISO DE ERRO */}
      {error && (
        <div className={styles.error}>
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Fechar erro"
          >
            ×
          </button>
        </div>
      )}

      {/* INDICADORES */}
      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>▤</div>

          <div>
            <span>Total de empresas</span>
            <strong>{totalCompanies}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.activeIcon}`}>✓</div>

          <div>
            <span>Empresas ativas</span>
            <strong>{activeCompanies}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.inactiveIcon}`}>!</div>

          <div>
            <span>Empresas inativas</span>
            <strong>{inactiveCompanies}</strong>
          </div>
        </article>
      </section>

      {/* CONTEÚDO */}
      <section className={styles.content}>
        {/* FILTROS */}
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <span>⌕</span>

            <input
              type="text"
              placeholder="Pesquisar empresa..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className={styles.toolbarActions}>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filtrar por status"
            >
              <option value="all">Todos os status</option>
              <option value="active">Ativas</option>
              <option value="inactive">Inativas</option>
            </select>

            <button
              type="button"
              className={styles.refreshButton}
              onClick={() => loadCompanies(true)}
              disabled={loading || refreshing}
              title="Atualizar empresas"
            >
              <span className={refreshing ? styles.spinning : ""}>↻</span>
            </button>
          </div>
        </div>

        {/* CABEÇALHO DA TABELA */}
        <div className={styles.tableHeader}>
          <div>
            <h2>Empresas cadastradas</h2>

            <span>
              {filteredCompanies.length}{" "}
              {filteredCompanies.length === 1
                ? "empresa encontrada"
                : "empresas encontradas"}
            </span>
          </div>
        </div>

        {/* CARREGAMENTO */}
        {loading ? (
          <div className={styles.stateMessage}>
            <div className={styles.loader} />

            <p>Carregando empresas...</p>
          </div>
        ) : filteredCompanies.length === 0 ? (
          /* ESTADO VAZIO */
          <div className={styles.stateMessage}>
            <span className={styles.emptyIcon}>▤</span>

            <h3>Nenhuma empresa encontrada</h3>

            <p>
              {search || statusFilter !== "all"
                ? "Tente alterar os filtros da pesquisa."
                : "Cadastre a primeira empresa para começar."}
            </p>

            {!search && statusFilter === "all" && (
              <button
                type="button"
                className={styles.primaryButton}
                onClick={handleCreate}
              >
                + Nova empresa
              </button>
            )}
          </div>
        ) : (
          /* TABELA DE EMPRESAS */
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Empresa</th>
                  <th>Identificador</th>
                  <th>Status</th>
                  <th>Data de cadastro</th>
                  <th className={styles.actionsColumn}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredCompanies.map((company) => (
                  <tr key={company.id_company}>
                    {/* EMPRESA */}
                    <td>
                      <div className={styles.companyName}>
                        <div className={styles.companyAvatar}>
                          {company.name_company?.charAt(0).toUpperCase()}
                        </div>

                        <strong>{company.name_company}</strong>
                      </div>
                    </td>

                    {/* IDENTIFICADOR */}
                    <td>
                      <span className={styles.idText}>
                        #{company.id_company}
                      </span>
                    </td>

                    {/* STATUS */}
                    <td>
                      <span
                        className={`${styles.status} ${
                          company.active_company
                            ? styles.statusActive
                            : styles.statusInactive
                        }`}
                      >
                        <span className={styles.statusDot} />

                        {company.active_company ? "Ativa" : "Inativa"}
                      </span>
                    </td>

                    {/* DATA */}
                    <td>
                      {company.created_at
                        ? new Date(company.created_at).toLocaleDateString(
                            "pt-BR",
                          )
                        : "—"}
                    </td>

                    {/* AÇÕES */}
                    <td>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={styles.editButton}
                          onClick={() => handleEdit(company)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={styles.domainsButton}
                          onClick={() => handleManageDomains(company)}
                          title="Gerenciar domínios"
                        >
                          <Globe size={14} />
                          Domínios
                        </button>

                        <button
                          type="button"
                          className={
                            company.active_company
                              ? styles.deactivateButton
                              : styles.activateButton
                          }
                          onClick={() => handleToggleStatus(company)}
                        >
                          {company.active_company ? "Desativar" : "Ativar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* MODAL DE CADASTRO / EDIÇÃO DE EMPRESA */}
      {isModalOpen && (
        <CompaniesModel
          company={selectedCompany}
          onClose={handleCloseCompanyModal}
          onSaved={handleSaved}
        />
      )}

      {/* MODAL DE GERENCIAMENTO DE DOMÍNIOS */}
      {domainsCompany && (
        <CompanyDomainsModal
          company={domainsCompany}
          onClose={handleCloseDomainsModal}
        />
      )}
    </main>
  );
}
