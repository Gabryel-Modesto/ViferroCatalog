import { useCallback, useEffect, useMemo, useState } from "react";

import {
  X,
  Save,
  Building2,
  FileText,
  Search,
  RefreshCw,
  AlertCircle,
  CheckSquare,
  Square,
  CheckCircle2,
  Ban,
} from "lucide-react";

import api from "../../../services/api";
import styles from "./UserAccessModal.module.css";

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Não foi possível concluir a operação."
  );
}

function UserAccessModal({ user, onClose, onSuccess }) {
  const isSeller = user?.role_user === "SELLER";
  const isUser = user?.role_user === "USER";

  const [items, setItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const title = isSeller ? "Empresas do vendedor" : "Contratos autorizados";

  const subtitle = isSeller
    ? "Defina quais empresas este vendedor poderá atender."
    : "Defina quais contratos este usuário poderá visualizar.";

  const itemId = isSeller ? "id_company" : "id_contract";

  // CARREGAR PERMISSÕES
  const loadAccess = useCallback(async () => {
    if (!user?.id_user || (!isSeller && !isUser)) {
      setError("Perfil de usuário inválido para gerenciamento de permissões.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const availableEndpoint = isSeller
        ? "/api/access/companies"
        : "/api/access/contracts";

      const assignedEndpoint = isSeller
        ? `/api/access/sellers/${user.id_user}/companies`
        : `/api/access/users/${user.id_user}/contracts`;

      const [availableResponse, assignedResponse] = await Promise.all([
        api.get(availableEndpoint),
        api.get(assignedEndpoint),
      ]);

      const availableItems = Array.isArray(availableResponse.data?.data)
        ? availableResponse.data.data
        : [];

      const assignedItems = Array.isArray(assignedResponse.data?.data)
        ? assignedResponse.data.data
        : [];

      // IDs que podem receber uma nova permissão.
      const availableIds = new Set(
        availableItems.map((item) => Number(item[itemId])),
      );

      // Registros ativos disponíveis para atribuição.
      const normalizedAvailableItems = availableItems.map((item) => ({
        ...item,
        _isAvailable: true,
      }));

      // Permissões antigas que não aparecem na lista de disponíveis.
      // São exibidas, mas não podem ser alteradas pela interface.
      const inactiveAssignedItems = assignedItems
        .filter((item) => !availableIds.has(Number(item[itemId])))
        .map((item) => ({
          ...item,
          _isAvailable: false,
        }));

      setItems([...normalizedAvailableItems, ...inactiveAssignedItems]);

      // Somente registros ativos entram na seleção editável.
      // Os vínculos inativos permanecem preservados no backend.
      const activeAssignedIds = assignedItems
        .map((item) => Number(item[itemId]))
        .filter((id) => availableIds.has(id));

      setSelectedIds([...new Set(activeAssignedIds)]);
    } catch (err) {
      console.error("Erro ao carregar permissões:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user?.id_user, isSeller, isUser, itemId]);

  useEffect(() => {
    loadAccess();
  }, [loadAccess]);

  // FILTRAR EMPRESAS OU CONTRATOS
  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) return items;

    return items.filter((item) => {
      if (isSeller) {
        return (
          item.name_company?.toLowerCase().includes(normalizedSearch) ||
          String(item.id_company).includes(normalizedSearch)
        );
      }

      return (
        item.name_contract?.toLowerCase().includes(normalizedSearch) ||
        item.name_company?.toLowerCase().includes(normalizedSearch) ||
        String(item.number_contract || "")
          .toLowerCase()
          .includes(normalizedSearch) ||
        String(item.id_contract).includes(normalizedSearch)
      );
    });
  }, [items, search, isSeller]);

  // SOMENTE REGISTROS ATIVOS PODEM SER SELECIONADOS
  const selectableFilteredItems = useMemo(
    () => filteredItems.filter((item) => item._isAvailable),
    [filteredItems],
  );

  const allFilteredSelected =
    selectableFilteredItems.length > 0 &&
    selectableFilteredItems.every((item) =>
      selectedIds.includes(Number(item[itemId])),
    );

  const inactiveItemsCount = items.filter((item) => !item._isAvailable).length;

  const availableItemsCount = items.filter((item) => item._isAvailable).length;

  // SELECIONAR OU DESMARCAR UM ITEM
  function toggleItem(item) {
    if (!item._isAvailable) return;

    const numericId = Number(item[itemId]);

    setSelectedIds((previous) =>
      previous.includes(numericId)
        ? previous.filter((selectedId) => selectedId !== numericId)
        : [...previous, numericId],
    );
  }

  // SELECIONAR OU DESMARCAR TODOS OS ITENS EXIBIDOS
  function toggleAllFiltered() {
    const filteredIds = selectableFilteredItems.map((item) =>
      Number(item[itemId]),
    );

    if (allFilteredSelected) {
      setSelectedIds((previous) =>
        previous.filter((id) => !filteredIds.includes(id)),
      );

      return;
    }

    setSelectedIds((previous) => [...new Set([...previous, ...filteredIds])]);
  }

  // SALVAR PERMISSÕES
  async function handleSave() {
    try {
      setSaving(true);
      setError("");

      // O backend altera somente os vínculos ativos.
      // As permissões antigas de registros inativos são preservadas.
      if (isSeller) {
        await api.put(`/api/access/sellers/${user.id_user}/companies`, {
          companyIds: selectedIds,
        });
      } else {
        await api.put(`/api/access/users/${user.id_user}/contracts`, {
          contractIds: selectedIds,
        });
      }

      onSuccess(
        isSeller
          ? "Empresas do vendedor atualizadas com sucesso."
          : "Permissões de contratos atualizadas com sucesso.",
      );
    } catch (err) {
      console.error("Erro ao salvar permissões:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!isSeller && !isUser) return null;

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="access-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* CABEÇALHO */}
        <header className={styles.header}>
          <div className={styles.headingIcon}>
            {isSeller ? <Building2 size={21} /> : <FileText size={21} />}
          </div>

          <div className={styles.heading}>
            <h2 id="access-modal-title">{title}</h2>
            <p>{subtitle}</p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            disabled={saving}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </header>

        {/* USUÁRIO SELECIONADO */}
        <div className={styles.userInfo}>
          <strong>{user.name_user}</strong>
          <span>{user.email_user}</span>
        </div>

        {/* CONTEÚDO */}
        <div className={styles.content}>
          {error && (
            <div className={styles.errorMessage}>
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {/* AVISO SOBRE PERMISSÕES INATIVAS */}
          {!loading && inactiveItemsCount > 0 && (
            <div className={styles.inactiveNotice}>
              <AlertCircle size={18} />

              <div>
                <strong>
                  {inactiveItemsCount} permissão(ões) vinculada(s) a registros
                  inativos
                </strong>

                <span>
                  Esses registros não podem receber novas permissões. As
                  permissões antigas serão preservadas e não poderão ser
                  alteradas enquanto estiverem inativos.
                </span>
              </div>
            </div>
          )}

          {/* RESUMO DAS SELEÇÕES */}
          <div className={styles.selectionHeader}>
            <div>
              <strong>
                {isSeller ? "Empresas disponíveis" : "Contratos disponíveis"}
              </strong>

              <span>
                {selectedIds.length} selecionado(s) de {availableItemsCount}{" "}
                disponível(is)
              </span>
            </div>

            <button
              type="button"
              className={styles.selectAllButton}
              onClick={toggleAllFiltered}
              disabled={loading || selectableFilteredItems.length === 0}
            >
              {allFilteredSelected ? (
                <CheckSquare size={16} />
              ) : (
                <Square size={16} />
              )}

              {allFilteredSelected
                ? "Desmarcar exibidos"
                : "Selecionar exibidos"}
            </button>
          </div>

          {/* BUSCA */}
          <div className={styles.searchBox}>
            <Search size={17} />

            <input
              type="search"
              placeholder={
                isSeller
                  ? "Buscar empresa..."
                  : "Buscar contrato, número ou empresa..."
              }
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {/* LISTAGEM */}
          {loading ? (
            <div className={styles.loadingState}>
              <RefreshCw className={styles.spinning} size={23} />
              <span>Carregando permissões...</span>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.emptyState}>
              <AlertCircle size={25} />

              <strong>Nenhum registro disponível</strong>

              <span>
                {isSeller
                  ? "Não existem empresas ativas para atribuir."
                  : "Não existem contratos ativos disponíveis para autorização."}
              </span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className={styles.emptyState}>
              <Search size={25} />

              <strong>Nenhum resultado encontrado</strong>

              <span>Tente pesquisar com outro termo.</span>
            </div>
          ) : (
            <div className={styles.itemsList}>
              {filteredItems.map((item) => {
                const id = Number(item[itemId]);
                const isAvailable = item._isAvailable;
                const checked = selectedIds.includes(id);

                return (
                  <label
                    key={id}
                    className={[
                      styles.item,
                      checked ? styles.itemSelected : "",
                      !isAvailable ? styles.itemUnavailable : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!isAvailable || saving}
                      onChange={() => toggleItem(item)}
                    />

                    <span className={styles.checkboxVisual}>
                      {checked && <CheckSquare size={17} />}
                      {!isAvailable && <Ban size={15} />}
                    </span>

                    <span className={styles.itemInfo}>
                      {isSeller ? (
                        <>
                          <strong>{item.name_company}</strong>
                          <small>Empresa #{item.id_company}</small>
                        </>
                      ) : (
                        <>
                          <strong>{item.name_contract}</strong>

                          <small>
                            {item.number_contract
                              ? `Contrato ${item.number_contract}`
                              : `Contrato #${item.id_contract}`}
                            {" · "}
                            {item.name_company}
                          </small>
                        </>
                      )}
                    </span>

                    <span
                      className={`${styles.statusBadge} ${
                        isAvailable
                          ? styles.statusActive
                          : styles.statusInactive
                      }`}
                    >
                      {isAvailable ? (
                        <>
                          <CheckCircle2 size={12} />
                          Ativo
                        </>
                      ) : (
                        <>
                          <AlertCircle size={12} />
                          Inativo / indisponível
                        </>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* RODAPÉ */}
        <footer className={styles.footer}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>

          <button
            type="button"
            className={styles.saveButton}
            onClick={handleSave}
            disabled={loading || saving}
          >
            <Save size={17} />
            {saving ? "Salvando..." : "Salvar permissões"}
          </button>
        </footer>
      </section>
    </div>
  );
}

export default UserAccessModal;
