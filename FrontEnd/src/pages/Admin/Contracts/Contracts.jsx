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
  FileSpreadsheet,
  Upload,
  AlertCircle,
  Package,
  Trash2,
  RotateCcw,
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
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  // IMPORTAÇÃO DE PRODUTOS
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importContract, setImportContract] = useState(null);
  const [importFile, setImportFile] = useState(null);
  const [importPreview, setImportPreview] = useState(null);
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState("");

  // ASSOCIAÇÃO MANUAL DE PRODUTOS
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);
  const [availableProducts, setAvailableProducts] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [productValue, setProductValue] = useState("");
  const [addProductLoading, setAddProductLoading] = useState(false);
  const [addProductSaving, setAddProductSaving] = useState(false);
  const [addProductError, setAddProductError] = useState("");

  // GERENCIAMENTO DOS PRODUTOS VINCULADOS AO CONTRATO
  const [manageProductsModalOpen, setManageProductsModalOpen] = useState(false);
  const [managedContract, setManagedContract] = useState(null);
  const [contractProducts, setContractProducts] = useState([]);
  const [manageProductsLoading, setManageProductsLoading] = useState(false);
  const [manageProductsError, setManageProductsError] = useState("");
  const [managingAssociationId, setManagingAssociationId] = useState(null);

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

  // ABRIR IMPORTAÇÃO
  function openImportModal(contract) {
    setImportContract(contract);
    setImportFile(null);
    setImportPreview(null);
    setImportError("");
    setImportModalOpen(true);
    setSelectedMenu(null);
  }

  // FECHAR IMPORTAÇÃO
  function closeImportModal() {
    if (importLoading) return;

    setImportModalOpen(false);
    setImportContract(null);
    setImportFile(null);
    setImportPreview(null);
    setImportError("");
  }

  // VALIDAR PLANILHA
  async function handlePreviewImport(event) {
    event.preventDefault();

    if (!importFile || !importContract) {
      setImportError("Selecione uma planilha Excel.");
      return;
    }

    const formData = new FormData();
    formData.append("file", importFile);

    try {
      setImportLoading(true);
      setImportError("");
      setImportPreview(null);

      const response = await api.post(
        `/api/contracts/${importContract.id_contract}/products/import/preview`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      setImportPreview(response.data.data);
    } catch (err) {
      console.error("Erro ao validar planilha:", err);
      setImportError(
        err.response?.data?.message || "Não foi possível validar a planilha.",
      );
    } finally {
      setImportLoading(false);
    }
  }

  // CONFIRMAR IMPORTAÇÃO
  async function handleConfirmImport() {
    if (!importPreview || importPreview.invalid > 0) return;

    try {
      setImportLoading(true);
      setImportError("");

      const items = importPreview.items
        .filter((item) => item.valid)
        .map((item) => ({
          cod_vale_product: item.cod_vale_product,
          value_product: item.value_product,
        }));

      const response = await api.post(
        `/api/contracts/${importContract.id_contract}/products/import/confirm`,
        { items },
      );

      setSuccess(
        response.data.message ||
          `${response.data.data?.total || items.length} produto(s) importado(s) com sucesso!`,
      );

      setImportModalOpen(false);
      setImportContract(null);
      setImportFile(null);
      setImportPreview(null);

      await loadData();
    } catch (err) {
      console.error("Erro ao confirmar importação:", err);
      setImportError(
        err.response?.data?.message ||
          "Não foi possível concluir a importação.",
      );
    } finally {
      setImportLoading(false);
    }
  }

  // ABRIR ASSOCIAÇÃO MANUAL
  async function openAddProductModal(contract) {
    setImportContract(contract);
    setAvailableProducts([]);
    setProductSearch("");
    setSelectedProduct("");
    setProductValue("");
    setAddProductError("");
    setAddProductModalOpen(true);
    setSelectedMenu(null);

    try {
      setAddProductLoading(true);

      const [productsResponse, linkedResponse] = await Promise.all([
        api.get("/api/products"),
        api.get(`/api/contracts/${contract.id_contract}/products`),
      ]);

      const products = productsResponse.data.data || [];
      const linkedProducts = linkedResponse.data.data || [];
      const linkedIds = new Set(
        linkedProducts.map((item) => Number(item.id_product)),
      );

      setAvailableProducts(
        products.filter(
          (product) =>
            product.active_product &&
            !linkedIds.has(Number(product.id_product)),
        ),
      );
    } catch (err) {
      console.error("Erro ao carregar produtos:", err);
      setAddProductError(
        err.response?.data?.message ||
          "Não foi possível carregar os produtos disponíveis.",
      );
    } finally {
      setAddProductLoading(false);
    }
  }

  // FECHAR ASSOCIAÇÃO MANUAL
  function closeAddProductModal() {
    if (addProductSaving) return;

    setAddProductModalOpen(false);
    setImportContract(null);
    setAvailableProducts([]);
    setProductSearch("");
    setSelectedProduct("");
    setProductValue("");
    setAddProductError("");
  }

  // FILTRAR PRODUTOS DISPONÍVEIS
  const filteredAvailableProducts = availableProducts.filter((product) => {
    const searchValue = productSearch.toLowerCase().trim();

    return [
      product.name_product,
      product.cod_vale_product,
      product.description_product,
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(searchValue),
    );
  });

  // ASSOCIAR PRODUTO AO CONTRATO
  async function handleAddProduct(event) {
    event.preventDefault();

    if (!selectedProduct) {
      setAddProductError("Selecione um produto.");
      return;
    }

    const rawValue = productValue.trim();
    const normalizedValue = rawValue.includes(",")
      ? rawValue.replace(/\./g, "").replace(",", ".")
      : rawValue;

    if (!/^\d{1,13}(\.\d{1,2})?$/.test(normalizedValue)) {
      setAddProductError(
        "Informe um valor válido, com no máximo duas casas decimais.",
      );
      return;
    }

    try {
      setAddProductSaving(true);
      setAddProductError("");

      await api.post(`/api/contracts/${importContract.id_contract}/products`, {
        id_product: Number(selectedProduct),
        value_product: normalizedValue,
      });

      setSuccess("Produto associado ao contrato com sucesso!");
      setAddProductModalOpen(false);
      setImportContract(null);
      await loadData();
    } catch (err) {
      console.error("Erro ao associar produto:", err);
      setAddProductError(
        err.response?.data?.message ||
          "Não foi possível associar o produto ao contrato.",
      );
    } finally {
      setAddProductSaving(false);
    }
  }

  // ABRIR GERENCIAMENTO DOS PRODUTOS DO CONTRATO
  async function openManageProductsModal(contract) {
    setManagedContract(contract);
    setContractProducts([]);
    setManageProductsError("");
    setManageProductsModalOpen(true);
    setSelectedMenu(null);
    await loadContractProducts(contract.id_contract);
  }

  // CARREGAR PRODUTOS VINCULADOS
  async function loadContractProducts(id_contract) {
    try {
      setManageProductsLoading(true);
      setManageProductsError("");
      const response = await api.get(`/api/contracts/${id_contract}/products`);
      setContractProducts(response.data.data || []);
    } catch (err) {
      console.error("Erro ao carregar produtos do contrato:", err);
      setManageProductsError(
        err.response?.data?.message ||
          "Não foi possível carregar os produtos deste contrato.",
      );
    } finally {
      setManageProductsLoading(false);
    }
  }

  // ATIVAR OU DESATIVAR UM PRODUTO NO CONTRATO
  async function handleToggleContractProduct(association) {
    if (!managedContract || managingAssociationId !== null) return;

    const isActive = Boolean(association.active_contract_product);
    const actionLabel = isActive ? "remover" : "reativar";
    const confirmed = window.confirm(
      `Deseja realmente ${actionLabel} o produto "${association.name_product}" ${
        isActive ? "deste contrato" : "neste contrato"
      }?`,
    );
    if (!confirmed) return;

    try {
      setManagingAssociationId(association.id_contract_product);
      setManageProductsError("");
      const action = isActive ? "deactivate" : "activate";
      await api.patch(
        `/api/contracts/${managedContract.id_contract}/products/${association.id_contract_product}/${action}`,
      );
      await loadContractProducts(managedContract.id_contract);
      await loadData();
      setSuccess(
        isActive
          ? "Produto removido do contrato com sucesso."
          : "Produto reativado no contrato com sucesso.",
      );
    } catch (err) {
      console.error("Erro ao atualizar produto do contrato:", err);
      setManageProductsError(
        err.response?.data?.message ||
          "Não foi possível atualizar o vínculo do produto.",
      );
    } finally {
      setManagingAssociationId(null);
    }
  }

  function closeManageProductsModal() {
    if (managingAssociationId !== null) return;
    setManageProductsModalOpen(false);
    setManagedContract(null);
    setContractProducts([]);
    setManageProductsError("");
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
                          onClick={(event) => {
                            if (selectedMenu === contract.id_contract) {
                              setSelectedMenu(null);
                              return;
                            }

                            const rect =
                              event.currentTarget.getBoundingClientRect();

                            const menuWidth = 180;
                            const menuEstimatedHeight = contract.active_contract
                              ? 190
                              : 140;

                            const spaceBelow = window.innerHeight - rect.bottom;

                            const openAbove =
                              spaceBelow < menuEstimatedHeight + 12;

                            setMenuPosition({
                              top: openAbove
                                ? Math.max(
                                    8,
                                    rect.top - menuEstimatedHeight - 6,
                                  )
                                : rect.bottom + 6,

                              left: Math.max(
                                8,
                                Math.min(
                                  rect.right - menuWidth,
                                  window.innerWidth - menuWidth - 8,
                                ),
                              ),
                            });

                            setSelectedMenu(contract.id_contract);
                          }}
                        >
                          <MoreHorizontal size={21} />
                        </button>

                        {selectedMenu === contract.id_contract && (
                          <div
                            className={styles.actionMenu}
                            style={{
                              position: "fixed",
                              top: `${menuPosition.top}px`,
                              left: `${menuPosition.left}px`,
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => openManageProductsModal(contract)}
                            >
                              <Package size={16} />
                              Gerenciar produtos
                            </button>

                            {contract.active_contract && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openAddProductModal(contract)}
                                >
                                  <Plus size={16} />
                                  Adicionar produto
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openImportModal(contract)}
                                >
                                  <FileSpreadsheet size={16} />
                                  Importar produtos
                                </button>
                              </>
                            )}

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

      {addProductModalOpen && importContract && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeAddProductModal();
            }
          }}
        >
          <div
            className={`${styles.modal} ${styles.addProductModal}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-product-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>
                  GERENCIAMENTO DE PRODUTOS
                </span>
                <h2 id="add-product-modal-title">Adicionar produto</h2>
                <p>
                  Contrato:{" "}
                  <strong>
                    {importContract.number_contract ||
                      importContract.name_contract}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={closeAddProductModal}
                disabled={addProductSaving}
                aria-label="Fechar"
              >
                <X size={21} />
              </button>
            </div>

            {addProductError && (
              <div className={styles.errorMessage}>
                <AlertCircle size={17} />
                {addProductError}
              </div>
            )}

            <form onSubmit={handleAddProduct}>
              <div className={styles.formGroup}>
                <label htmlFor="product-search">Pesquisar produto</label>
                <div className={styles.productSearchBox}>
                  <Search size={18} />
                  <input
                    id="product-search"
                    type="text"
                    placeholder="Digite o nome ou código do produto..."
                    value={productSearch}
                    onChange={(event) => {
                      setProductSearch(event.target.value);
                      setSelectedProduct("");
                    }}
                  />
                </div>
              </div>

              <div className={styles.availableProducts}>
                {addProductLoading ? (
                  <div className={styles.productListEmpty}>
                    Carregando produtos...
                  </div>
                ) : filteredAvailableProducts.length === 0 ? (
                  <div className={styles.productListEmpty}>
                    {availableProducts.length === 0
                      ? "Não existem produtos disponíveis para associar."
                      : "Nenhum produto encontrado para essa pesquisa."}
                  </div>
                ) : (
                  filteredAvailableProducts.map((product) => (
                    <button
                      key={product.id_product}
                      type="button"
                      className={`${styles.availableProduct} ${
                        Number(selectedProduct) === Number(product.id_product)
                          ? styles.availableProductSelected
                          : ""
                      }`}
                      onClick={() =>
                        setSelectedProduct(String(product.id_product))
                      }
                    >
                      <span className={styles.availableProductInfo}>
                        <strong>{product.name_product}</strong>
                        <small>
                          Código: {product.cod_vale_product || "Não informado"}
                        </small>
                      </span>

                      {Number(selectedProduct) ===
                        Number(product.id_product) && (
                        <CheckCircle2 size={19} />
                      )}
                    </button>
                  ))
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="product-value">
                  Valor do produto neste contrato (R$) *
                </label>
                <input
                  id="product-value"
                  type="text"
                  inputMode="decimal"
                  placeholder="Ex.: 150,00"
                  value={productValue}
                  onChange={(event) => setProductValue(event.target.value)}
                  required
                />
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeAddProductModal}
                  disabled={addProductSaving}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={
                    addProductSaving || addProductLoading || !selectedProduct
                  }
                >
                  {addProductSaving ? "Associando..." : "Associar produto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {manageProductsModalOpen && managedContract && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget)
              closeManageProductsModal();
          }}
        >
          <div
            className={`${styles.modal} ${styles.manageProductsModal}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="manage-products-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>
                  GERENCIAMENTO DE PRODUTOS
                </span>
                <h2 id="manage-products-modal-title">Produtos do contrato</h2>
                <p>
                  Contrato:{" "}
                  <strong>
                    {managedContract.number_contract ||
                      managedContract.name_contract}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={closeManageProductsModal}
                disabled={managingAssociationId !== null}
                aria-label="Fechar"
              >
                <X size={21} />
              </button>
            </div>

            {manageProductsError && (
              <div className={styles.errorMessage}>
                <AlertCircle size={17} />
                {manageProductsError}
              </div>
            )}

            <div className={styles.manageProductsList}>
              {manageProductsLoading ? (
                <div className={styles.productListEmpty}>
                  Carregando produtos...
                </div>
              ) : contractProducts.length === 0 ? (
                <div className={styles.productListEmpty}>
                  Nenhum produto está vinculado a este contrato.
                </div>
              ) : (
                contractProducts.map((association) => {
                  const isActive = Boolean(association.active_contract_product);
                  const isProcessing =
                    managingAssociationId === association.id_contract_product;
                  return (
                    <div
                      className={styles.managedProduct}
                      key={association.id_contract_product}
                    >
                      <div className={styles.managedProductInfo}>
                        <strong>
                          {association.name_product || "Produto sem nome"}
                        </strong>
                        <small>
                          Código:{" "}
                          {association.cod_vale_product || "Não informado"}
                        </small>
                        <span
                          className={`${styles.managedProductStatus} ${isActive ? styles.managedProductStatusActive : styles.managedProductStatusInactive}`}
                        >
                          {isActive ? "Vinculado" : "Removido"}
                        </span>
                      </div>
                      <button
                        type="button"
                        className={
                          isActive
                            ? styles.removeManagedProductButton
                            : styles.restoreManagedProductButton
                        }
                        onClick={() => handleToggleContractProduct(association)}
                        disabled={
                          isProcessing ||
                          managingAssociationId !== null ||
                          (!isActive && !managedContract.active_contract)
                        }
                        title={
                          !isActive && !managedContract.active_contract
                            ? "Ative o contrato antes de reativar produtos"
                            : undefined
                        }
                      >
                        {isProcessing ? (
                          "Aguarde..."
                        ) : isActive ? (
                          <>
                            <Trash2 size={15} /> Remover
                          </>
                        ) : (
                          <>
                            <RotateCcw size={15} /> Reativar
                          </>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={closeManageProductsModal}
                disabled={managingAssociationId !== null}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {importModalOpen && importContract && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeImportModal();
          }}
        >
          <div
            className={`${styles.modal} ${styles.importModal}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>IMPORTAÇÃO DE PRODUTOS</span>
                <h2 id="import-modal-title">Importar produtos</h2>
                <p>
                  Contrato:{" "}
                  <strong>
                    {importContract.number_contract ||
                      importContract.name_contract}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={closeImportModal}
                disabled={importLoading}
                aria-label="Fechar"
              >
                <X size={21} />
              </button>
            </div>

            {importError && (
              <div className={styles.errorMessage}>
                <AlertCircle size={17} />
                {importError}
              </div>
            )}

            <form onSubmit={handlePreviewImport}>
              <div className={styles.importInstructions}>
                <FileSpreadsheet size={25} />
                <div>
                  <strong>Selecione sua planilha Excel (.xlsx)</strong>
                  <span>
                    A primeira linha deve conter as colunas cod_vale_product e
                    value_product.
                  </span>
                </div>
              </div>

              <label
                className={styles.fileInputLabel}
                htmlFor="contract-products-file"
              >
                <Upload size={18} />
                {importFile ? importFile.name : "Escolher arquivo Excel"}
              </label>

              <input
                id="contract-products-file"
                className={styles.hiddenFileInput}
                type="file"
                accept=".xlsx"
                onChange={(event) => {
                  setImportFile(event.target.files?.[0] || null);
                  setImportPreview(null);
                  setImportError("");
                }}
              />

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeImportModal}
                  disabled={importLoading}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={!importFile || importLoading}
                >
                  {importLoading ? "Validando..." : "Validar planilha"}
                </button>
              </div>
            </form>

            {importPreview && (
              <div className={styles.importPreview}>
                <div className={styles.importSummary}>
                  <div>
                    <span>Total de linhas</span>
                    <strong>{importPreview.total}</strong>
                  </div>

                  <div className={styles.importValid}>
                    <span>Válidos</span>
                    <strong>{importPreview.valid}</strong>
                  </div>

                  <div className={styles.importInvalid}>
                    <span>Com erros</span>
                    <strong>{importPreview.invalid}</strong>
                  </div>
                </div>

                <div className={styles.importTableWrapper}>
                  <table className={styles.importTable}>
                    <thead>
                      <tr>
                        <th>Linha</th>
                        <th>Código</th>
                        <th>Produto</th>
                        <th>Valor</th>
                        <th>Validação</th>
                      </tr>
                    </thead>

                    <tbody>
                      {importPreview.items.map((item) => (
                        <tr key={`${item.row}-${item.cod_vale_product}`}>
                          <td>{item.row}</td>
                          <td>{item.cod_vale_product || "—"}</td>
                          <td>{item.name_product || "Não encontrado"}</td>
                          <td>{item.value_product || "—"}</td>
                          <td>
                            {item.valid ? (
                              <span className={styles.importStatusValid}>
                                Válido
                              </span>
                            ) : (
                              <span className={styles.importStatusInvalid}>
                                {item.errors.join(", ")}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {importPreview.invalid > 0 && (
                  <p className={styles.importWarning}>
                    Corrija os erros na planilha e envie o arquivo novamente. A
                    importação só pode ser confirmada quando todos os itens
                    forem válidos.
                  </p>
                )}

                <div className={styles.modalFooter}>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => {
                      setImportPreview(null);
                      setImportFile(null);
                      setImportError("");
                    }}
                    disabled={importLoading}
                  >
                    Escolher outra planilha
                  </button>

                  <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={handleConfirmImport}
                    disabled={importPreview.invalid > 0 || importLoading}
                  >
                    {importLoading
                      ? "Importando..."
                      : `Confirmar ${importPreview.valid} produto(s)`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Contracts;
