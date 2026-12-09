import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  FileText,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  Pencil,
  Power,
  X,
  Building2,
  MapPin,
  Filter,
} from "lucide-react";

import api from "../../../services/api";
import styles from "./Contracts.module.css";

const emptyForm = {
  name_contract: "",
  number_contract: "",
  description_contract: "",
  company_id: "",
  id_region: "",
};

function Contracts() {
  const [contracts, setContracts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [regions, setRegions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [selectedMenu, setSelectedMenu] = useState(null);

  // CARREGAR DADOS
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [contractsResponse, companiesResponse, regionsResponse] =
        await Promise.all([
          api.get("/api/contracts"),
          api.get("/api/companies"),
          api.get("/api/regions"),
        ]);

      setContracts(contractsResponse.data.data || []);

      setCompanies(
        (companiesResponse.data.data || []).filter(
          (company) => company.active_company,
        ),
      );

      setRegions(
        (regionsResponse.data.data || []).filter(
          (region) => region.active_region,
        ),
      );
    } catch (err) {
      console.error("Erro ao carregar contratos:", err);

      setError(
        err.response?.data?.message ||
          "Não foi possível carregar os dados dos contratos.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // INDICADORES
  const stats = useMemo(
    () => ({
      total: contracts.length,

      active: contracts.filter((contract) => contract.active_contract).length,

      inactive: contracts.filter((contract) => !contract.active_contract)
        .length,

      products: contracts.reduce(
        (total, contract) => total + Number(contract.products_count || 0),
        0,
      ),
    }),
    [contracts],
  );

  // FILTROS
  const filteredContracts = useMemo(() => {
    return contracts.filter((contract) => {
      const searchValue = search.toLowerCase();

      const matchesSearch = [
        contract.name_contract,
        contract.number_contract,
        contract.name_company,
        contract.name_region,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchValue),
      );

      const status = contract.active_contract ? "Ativo" : "Inativo";

      const matchesStatus = statusFilter === "Todos" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [contracts, search, statusFilter]);

  // ABRIR CADASTRO
  function openCreateModal() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setModalOpen(true);
    setSelectedMenu(null);
  }

  // ABRIR EDIÇÃO
  function openEditModal(contract) {
    setEditingId(contract.id_contract);

    setForm({
      name_contract: contract.name_contract || "",
      number_contract: contract.number_contract || "",
      description_contract: contract.description_contract || "",
      company_id: String(contract.company_id || ""),
      id_region: String(contract.id_region || ""),
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
    setSelectedMenu(null);
  }

  // FECHAR MODAL
  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
  }

  // ALTERAR FORMULÁRIO
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // CADASTRAR OU EDITAR
  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name_contract: form.name_contract.trim(),
        number_contract: form.number_contract.trim() || null,
        description_contract: form.description_contract.trim() || null,
        company_id: Number(form.company_id),
        id_region: form.id_region ? Number(form.id_region) : null,
      };

      if (!payload.company_id) {
        setError("Selecione uma empresa.");
        return;
      }

      if (editingId !== null) {
        await api.put(`/api/contracts/${editingId}`, payload);
        setSuccess("Contrato atualizado com sucesso!");
      } else {
        await api.post("/api/contracts", payload);
        setSuccess("Contrato cadastrado com sucesso!");
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...emptyForm });

      await loadData();
    } catch (err) {
      console.error("Erro ao salvar contrato:", err);

      setError(
        err.response?.data?.message || "Não foi possível salvar o contrato.",
      );
    } finally {
      setSaving(false);
    }
  }

  // ATIVAR / DESATIVAR
  async function handleToggleStatus(contract) {
    const action = contract.active_contract ? "desativar" : "ativar";

    const confirmed = window.confirm(
      `Tem certeza que deseja ${action} o contrato ${contract.number_contract || contract.name_contract}?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const endpoint = contract.active_contract ? "deactivate" : "activate";

      await api.patch(`/api/contracts/${contract.id_contract}/${endpoint}`);

      setSuccess(
        contract.active_contract
          ? "Contrato desativado com sucesso!"
          : "Contrato ativado com sucesso!",
      );

      setSelectedMenu(null);

      await loadData();
    } catch (err) {
      console.error("Erro ao alterar status:", err);

      setError(
        err.response?.data?.message ||
          "Não foi possível alterar o status do contrato.",
      );
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>ADMINISTRAÇÃO</span>
          <h1>Contratos</h1>
          <p>Gerencie os contratos e acompanhe suas informações.</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={openCreateModal}
        >
          <Plus size={19} />
          Novo contrato
        </button>
      </div>

      {error && !modalOpen && (
        <div className={styles.errorMessage}>{error}</div>
      )}

      {success && <div className={styles.successMessage}>{success}</div>}

      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blue}`}>
            <FileText size={21} />
          </div>
          <div>
            <span>Total de contratos</span>
            <strong>{stats.total}</strong>
            <small>Contratos cadastrados</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Ativos</span>
            <strong>{stats.active}</strong>
            <small>Contratos ativos</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.red}`}>
            <XCircle size={21} />
          </div>
          <div>
            <span>Inativos</span>
            <strong>{stats.inactive}</strong>
            <small>Contratos desativados</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.orange}`}>
            <FileText size={21} />
          </div>
          <div>
            <span>Produtos vinculados</span>
            <strong>{stats.products}</strong>
            <small>Associações ativas</small>
          </div>
        </div>
      </section>

      <section className={styles.contentCard}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Todos os contratos</h2>
            <p>Consulte e gerencie os contratos cadastrados.</p>
          </div>

          <span className={styles.resultCount}>
            {filteredContracts.length} resultado(s)
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={19} />

            <input
              type="text"
              placeholder="Buscar por contrato, empresa ou região..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className={styles.filterBox}>
            <Filter size={17} />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="Todos">Todos os status</option>
              <option value="Ativo">Ativos</option>
              <option value="Inativo">Inativos</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Contrato</th>
                <th>Empresa</th>
                <th>Região</th>
                <th>Produtos</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className={styles.emptyState}>
                      Carregando contratos...
                    </div>
                  </td>
                </tr>
              ) : filteredContracts.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className={styles.emptyState}>
                      <FileText size={32} />
                      <strong>Nenhum contrato encontrado</strong>
                      <span>
                        Tente alterar os filtros ou cadastre um novo contrato.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredContracts.map((contract) => (
                  <tr key={contract.id_contract}>
                    <td>
                      <div>
                        <strong className={styles.contractNumber}>
                          {contract.number_contract || "Sem número"}
                        </strong>
                        <div className={styles.contractName}>
                          {contract.name_contract}
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className={styles.companyCell}>
                        <span className={styles.companyIcon}>
                          <Building2 size={17} />
                        </span>
                        <strong>{contract.name_company || "—"}</strong>
                      </div>
                    </td>

                    <td>
                      <span className={styles.regionCell}>
                        <MapPin size={15} />
                        {contract.name_region || "Não definida"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.productCount}>
                        {Number(contract.products_count || 0)} produtos
                      </span>
                    </td>

                    <td>
                      <span
                        className={`${styles.status} ${
                          contract.active_contract
                            ? styles.statusActive
                            : styles.statusEnded
                        }`}
                      >
                        <span />
                        {contract.active_contract ? "Ativo" : "Inativo"}
                      </span>
                    </td>

                    <td className={styles.actionsCell}>
                      <div className={styles.menuContainer}>
                        <button
                          type="button"
                          className={styles.iconButton}
                          aria-label={`Ações para ${contract.name_contract}`}
                          aria-expanded={selectedMenu === contract.id_contract}
                          onClick={() =>
                            setSelectedMenu(
                              selectedMenu === contract.id_contract
                                ? null
                                : contract.id_contract,
                            )
                          }
                        >
                          <MoreHorizontal size={21} />
                        </button>

                        {selectedMenu === contract.id_contract && (
                          <div className={styles.actionMenu}>
                            <button
                              type="button"
                              onClick={() => openEditModal(contract)}
                            >
                              <Pencil size={16} />
                              Editar
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleStatus(contract)}
                            >
                              <Power size={16} />
                              {contract.active_contract
                                ? "Desativar"
                                : "Ativar"}
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className={styles.modalOverlay} onMouseDown={closeModal}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contract-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>GERENCIAMENTO</span>

                <h2 id="contract-modal-title">
                  {editingId !== null ? "Editar contrato" : "Novo contrato"}
                </h2>

                <p>Preencha as informações do contrato.</p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={closeModal}
                aria-label="Fechar"
              >
                <X size={21} />
              </button>
            </div>

            {error && <div className={styles.errorMessage}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="name_contract">Nome do contrato *</label>

                  <input
                    id="name_contract"
                    name="name_contract"
                    value={form.name_contract}
                    onChange={handleChange}
                    placeholder="Nome do contrato"
                    maxLength={150}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="number_contract">Número do contrato</label>

                  <input
                    id="number_contract"
                    name="number_contract"
                    value={form.number_contract}
                    onChange={handleChange}
                    placeholder="Ex.: CTR-2026-001"
                    maxLength={50}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="company_id">Empresa *</label>

                  <select
                    id="company_id"
                    name="company_id"
                    value={form.company_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione uma empresa</option>

                    {companies.map((company) => (
                      <option
                        key={company.id_company}
                        value={company.id_company}
                      >
                        {company.name_company}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="id_region">Região</label>

                  <select
                    id="id_region"
                    name="id_region"
                    value={form.id_region}
                    onChange={handleChange}
                  >
                    <option value="">Selecione uma região</option>

                    {regions.map((region) => (
                      <option key={region.id_region} value={region.id_region}>
                        {region.name_region}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="description_contract">Descrição</label>

                  <input
                    id="description_contract"
                    name="description_contract"
                    value={form.description_contract}
                    onChange={handleChange}
                    placeholder="Descrição do contrato"
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={saving}
                >
                  {saving
                    ? "Salvando..."
                    : editingId !== null
                      ? "Salvar alterações"
                      : "Cadastrar contrato"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Contracts;
