import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  FileText,
  CheckCircle2,
  Clock3,
  XCircle,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Building2,
  MapPin,
  Filter,
} from "lucide-react";

import styles from "./Contracts.module.css";

const initialContracts = [
  {
    id: 1,
    number: "CTR-2026-001",
    company: "Vale S.A.",
    region: "Sudeste",
    startDate: "2026-01-10",
    endDate: "2027-01-10",
    status: "Ativo",
    products: 18,
  },
  {
    id: 2,
    number: "CTR-2026-002",
    company: "Samarco Mineração",
    region: "Sudeste",
    startDate: "2026-03-15",
    endDate: "2027-03-15",
    status: "Ativo",
    products: 32,
  },
  {
    id: 3,
    number: "CTR-2026-003",
    company: "ArcelorMittal",
    region: "Sudeste",
    startDate: "2026-02-01",
    endDate: "2026-12-01",
    status: "Pendente",
    products: 12,
  },
  {
    id: 4,
    number: "CTR-2025-014",
    company: "Suzano",
    region: "Nordeste",
    startDate: "2025-01-20",
    endDate: "2026-01-20",
    status: "Encerrado",
    products: 24,
  },
  {
    id: 5,
    number: "CTR-2026-005",
    company: "Gerdau",
    region: "Sul",
    startDate: "2026-05-05",
    endDate: "2027-05-05",
    status: "Ativo",
    products: 15,
  },
];

const emptyForm = {
  number: "",
  company: "",
  region: "",
  startDate: "",
  endDate: "",
  status: "Pendente",
  products: 0,
};

function formatDate(date) {
  if (!date) return "—";

  return new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR");
}

function Contracts() {
  const [contracts, setContracts] = useState(initialContracts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedMenu, setSelectedMenu] = useState(null);

  const stats = useMemo(
    () => ({
      total: contracts.length,
      active: contracts.filter((item) => item.status === "Ativo").length,
      pending: contracts.filter((item) => item.status === "Pendente").length,
      ended: contracts.filter((item) => item.status === "Encerrado").length,
    }),
    [contracts],
  );

  const filteredContracts = useMemo(() => {
    return contracts.filter((contract) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        contract.number.toLowerCase().includes(searchValue) ||
        contract.company.toLowerCase().includes(searchValue) ||
        contract.region.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "Todos" || contract.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [contracts, search, statusFilter]);

  function openCreateModal() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setModalOpen(true);
    setSelectedMenu(null);
  }

  function openEditModal(contract) {
    setEditingId(contract.id);

    setForm({
      number: contract.number,
      company: contract.company,
      region: contract.region,
      startDate: contract.startDate,
      endDate: contract.endDate,
      status: contract.status,
      products: contract.products,
    });

    setModalOpen(true);
    setSelectedMenu(null);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "products" ? Number(value) : value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (form.endDate < form.startDate) {
      alert("A data de encerramento não pode ser anterior à data de início.");
      return;
    }

    if (editingId !== null) {
      setContracts((previous) =>
        previous.map((contract) =>
          contract.id === editingId ? { ...contract, ...form } : contract,
        ),
      );
    } else {
      const newContract = {
        id: Date.now(),
        ...form,
      };

      setContracts((previous) => [newContract, ...previous]);
    }

    closeModal();
  }

  function handleDelete(id) {
    const confirmed = window.confirm(
      "Tem certeza que deseja excluir este contrato?",
    );

    if (!confirmed) return;

    setContracts((previous) =>
      previous.filter((contract) => contract.id !== id),
    );

    setSelectedMenu(null);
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
            <small>Em andamento</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.orange}`}>
            <Clock3 size={21} />
          </div>
          <div>
            <span>Pendentes</span>
            <strong>{stats.pending}</strong>
            <small>Aguardando aprovação</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.red}`}>
            <XCircle size={21} />
          </div>
          <div>
            <span>Encerrados</span>
            <strong>{stats.ended}</strong>
            <small>Fora de vigência</small>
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
              <option value="Ativo">Ativo</option>
              <option value="Pendente">Pendente</option>
              <option value="Encerrado">Encerrado</option>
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
                <th>Vigência</th>
                <th>Produtos</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredContracts.map((contract) => (
                <tr key={contract.id}>
                  <td>
                    <strong className={styles.contractNumber}>
                      {contract.number}
                    </strong>
                  </td>

                  <td>
                    <div className={styles.companyCell}>
                      <span className={styles.companyIcon}>
                        <Building2 size={17} />
                      </span>
                      <strong>{contract.company}</strong>
                    </div>
                  </td>

                  <td>
                    <span className={styles.regionCell}>
                      <MapPin size={15} />
                      {contract.region}
                    </span>
                  </td>

                  <td>
                    <span className={styles.dateCell}>
                      <CalendarDays size={15} />
                      {formatDate(contract.startDate)}
                      <span>até</span>
                      {formatDate(contract.endDate)}
                    </span>
                  </td>

                  <td>
                    <span className={styles.productCount}>
                      {contract.products} produtos
                    </span>
                  </td>

                  <td>
                    <span
                      className={`${styles.status} ${
                        contract.status === "Ativo"
                          ? styles.statusActive
                          : contract.status === "Pendente"
                            ? styles.statusPending
                            : styles.statusEnded
                      }`}
                    >
                      <span />
                      {contract.status}
                    </span>
                  </td>

                  <td className={styles.actionsCell}>
                    <div className={styles.menuContainer}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        aria-label={`Ações para ${contract.number}`}
                        aria-expanded={selectedMenu === contract.id}
                        onClick={() =>
                          setSelectedMenu(
                            selectedMenu === contract.id ? null : contract.id,
                          )
                        }
                      >
                        <MoreHorizontal size={21} />
                      </button>

                      {selectedMenu === contract.id && (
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
                            className={styles.deleteAction}
                            onClick={() => handleDelete(contract.id)}
                          >
                            <Trash2 size={16} />
                            Excluir
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredContracts.length === 0 && (
                <tr>
                  <td colSpan="7">
                    <div className={styles.emptyState}>
                      <FileText size={32} />
                      <strong>Nenhum contrato encontrado</strong>
                      <span>
                        Tente alterar os filtros ou cadastre um novo contrato.
                      </span>
                    </div>
                  </td>
                </tr>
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

                <p>
                  Preencha as informações para{" "}
                  {editingId !== null ? "atualizar" : "cadastrar"} o contrato.
                </p>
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

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="number">Número do contrato *</label>
                  <input
                    id="number"
                    name="number"
                    value={form.number}
                    onChange={handleChange}
                    placeholder="Ex.: CTR-2026-006"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="company">Empresa / Cliente *</label>
                  <input
                    id="company"
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Nome da empresa"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="region">Região *</label>
                  <select
                    id="region"
                    name="region"
                    value={form.region}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione uma região</option>
                    <option value="Norte">Norte</option>
                    <option value="Nordeste">Nordeste</option>
                    <option value="Centro-Oeste">Centro-Oeste</option>
                    <option value="Sudeste">Sudeste</option>
                    <option value="Sul">Sul</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="status">Status *</label>
                  <select
                    id="status"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="Pendente">Pendente</option>
                    <option value="Ativo">Ativo</option>
                    <option value="Encerrado">Encerrado</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="startDate">Data de início *</label>
                  <input
                    id="startDate"
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="endDate">Data de encerramento *</label>
                  <input
                    id="endDate"
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    min={form.startDate || undefined}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="products">Quantidade de produtos</label>
                  <input
                    id="products"
                    type="number"
                    name="products"
                    value={form.products}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeModal}
                >
                  Cancelar
                </button>

                <button type="submit" className={styles.primaryButton}>
                  {editingId !== null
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
