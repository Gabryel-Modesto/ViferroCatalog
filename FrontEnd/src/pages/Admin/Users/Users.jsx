import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Search,
  Plus,
  Users as UsersIcon,
  UserCheck,
  UserX,
  ShieldCheck,
  RefreshCw,
  Pencil,
  KeyRound,
  Power,
  Trash2,
  AlertCircle,
  SlidersHorizontal,
} from "lucide-react";

import api from "../../../services/api";
import UsersModel from "./UsersModel";
import UserAccessModal from "./UserAccessModal";
import styles from "./Users.module.css";

function getStoredUser() {
  try {
    const storedUser =
      localStorage.getItem("user") || sessionStorage.getItem("user");

    return JSON.parse(storedUser || "{}");
  } catch {
    return {};
  }
}

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Não foi possível concluir a operação."
  );
}

function Users() {
  const [users, setUsers] = useState([]);
  const [regions, setRegions] = useState([]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [regionsLoading, setRegionsLoading] = useState(true);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // MODAL DE CADASTRO / EDIÇÃO
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedUser, setSelectedUser] = useState(null);

  // MODAL DE PERMISSÕES
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [accessUser, setAccessUser] = useState(null);

  const [actor] = useState(getStoredUser);

  const isMaster = actor.role_user === "MASTER";
  const isAdmin = actor.role_user === "ADMIN";

  // CARREGAR USUÁRIOS
  const loadUsers = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const response = await api.get("/api/users");

      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // CARREGAR REGIÕES ATIVAS
  const loadRegions = useCallback(async () => {
    try {
      setRegionsLoading(true);

      const response = await api.get("/api/regions");

      const regionList = response.data?.data || [];

      setRegions(
        Array.isArray(regionList)
          ? regionList.filter((region) => region.active_region)
          : [],
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRegionsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
    loadRegions();
  }, [loadUsers, loadRegions]);

  // FILTROS
  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !normalizedSearch ||
        user.name_user?.toLowerCase().includes(normalizedSearch) ||
        user.email_user?.toLowerCase().includes(normalizedSearch) ||
        String(user.id_user).includes(normalizedSearch);

      const matchesRole = roleFilter === "ALL" || user.role_user === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && user.active_user) ||
        (statusFilter === "INACTIVE" && !user.active_user);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  // INDICADORES
  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((user) => user.active_user).length,
      inactive: users.filter((user) => !user.active_user).length,
      admins: users.filter((user) => user.role_user === "ADMIN").length,
    }),
    [users],
  );

  // MODAL DE CADASTRO
  function openCreateModal() {
    setSelectedUser(null);
    setModalMode("create");
    setModalOpen(true);
    setNotice("");
  }

  function openEditModal(user) {
    setSelectedUser(user);
    setModalMode("edit");
    setModalOpen(true);
    setNotice("");
  }

  function openPasswordModal(user) {
    setSelectedUser(user);
    setModalMode("password");
    setModalOpen(true);
    setNotice("");
  }

  function closeModal() {
    setModalOpen(false);
    setSelectedUser(null);
  }

  // MODAL DE PERMISSÕES
  function openAccessModal(user) {
    setAccessUser(user);
    setAccessModalOpen(true);
    setNotice("");
    setError("");
  }

  function closeAccessModal() {
    setAccessModalOpen(false);
    setAccessUser(null);
  }

  // EXCLUIR LOGICAMENTE / REATIVAR USUÁRIO
  async function handleStatusChange(user) {
    const isDeleting = user.active_user;

    const action = isDeleting ? "deactivate" : "activate";

    const confirmed = window.confirm(
      isDeleting
        ? `Deseja realmente excluir o usuário ${user.name_user}?\n\nO usuário perderá acesso ao sistema, mas seus dados e vínculos serão preservados.`
        : `Deseja realmente reativar o usuário ${user.name_user}?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      await api.patch(`/api/users/${user.id_user}/${action}`);

      setNotice(
        isDeleting
          ? `Usuário ${user.name_user} excluído com sucesso.`
          : `Usuário ${user.name_user} reativado com sucesso.`,
      );

      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // SUCESSO DO MODAL DE USUÁRIO
  async function handleModalSuccess(message) {
    closeModal();
    setNotice(message);
    setError("");

    await loadUsers();
  }

  // SUCESSO DO MODAL DE PERMISSÕES
  async function handleAccessSuccess(message) {
    closeAccessModal();
    setNotice(message);
    setError("");

    await loadUsers();
  }

  // PERMISSÕES VISUAIS DE GERENCIAMENTO DE USUÁRIOS
  function canManageUser(user) {
    if (user.role_user === "MASTER") return false;

    if (isMaster) return true;

    if (isAdmin) {
      return ["SELLER", "USER"].includes(user.role_user);
    }

    return false;
  }

  // PERMISSÕES VISUAIS DE ACESSO
  function canManageAccess(user) {
    const isValidTarget = ["SELLER", "USER"].includes(user.role_user);

    return (isMaster || isAdmin) && isValidTarget;
  }

  // IDENTIFICAÇÃO VISUAL DO PERFIL
  function getRoleBadgeClass(role) {
    switch (role) {
      case "MASTER":
        return styles.masterBadge;

      case "ADMIN":
        return styles.adminBadge;

      case "SELLER":
        return styles.sellerBadge;

      default:
        return styles.userBadge;
    }
  }

  function getRoleLabel(role) {
    const labels = {
      MASTER: "MASTER",
      ADMIN: "ADMIN",
      SELLER: "VENDEDOR",
      USER: "USUÁRIO",
    };

    return labels[role] || role;
  }

  return (
    <div className={styles.page}>
      {/* CABEÇALHO */}
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>ADMINISTRAÇÃO</span>

          <h1>Usuários</h1>

          <p>Gerencie os acessos e as contas do Viferro Catalog.</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Novo usuário
        </button>
      </header>

      {/* INDICADORES */}
      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <UsersIcon size={20} />
          </div>

          <div>
            <span>Total de usuários</span>
            <strong>{stats.total}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.successIcon}`}>
            <UserCheck size={20} />
          </div>

          <div>
            <span>Usuários ativos</span>
            <strong>{stats.active}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.warningIcon}`}>
            <UserX size={20} />
          </div>

          <div>
            <span>Usuários inativos</span>
            <strong>{stats.inactive}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.adminIcon}`}>
            <ShieldCheck size={20} />
          </div>

          <div>
            <span>Administradores</span>
            <strong>{stats.admins}</strong>
          </div>
        </article>
      </section>

      {/* MENSAGENS */}
      {error && (
        <div className={styles.alertError}>
          <AlertCircle size={18} />

          <span>{error}</span>

          <button type="button" onClick={() => setError("")}>
            Fechar
          </button>
        </div>
      )}

      {notice && (
        <div className={styles.alertSuccess}>
          <span>{notice}</span>

          <button type="button" onClick={() => setNotice("")}>
            Fechar
          </button>
        </div>
      )}

      {/* LISTAGEM */}
      <section className={styles.listSection}>
        <div className={styles.listHeader}>
          <div>
            <h2>Todos os usuários</h2>

            <p>Consulte e gerencie os usuários cadastrados.</p>
          </div>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={loadUsers}
            disabled={loading}
            title="Atualizar lista"
          >
            <RefreshCw size={17} />
            Atualizar
          </button>
        </div>

        {/* FILTROS */}
        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />

            <input
              type="search"
              placeholder="Buscar por nome, e-mail ou ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            aria-label="Filtrar por perfil"
          >
            <option value="ALL">Todos os perfis</option>

            {isMaster && <option value="ADMIN">Administrador</option>}

            <option value="SELLER">Vendedor</option>
            <option value="USER">Usuário</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filtrar por situação"
          >
            <option value="ALL">Todas as situações</option>
            <option value="ACTIVE">Ativos</option>
            <option value="INACTIVE">Inativos</option>
          </select>
        </div>

        {/* ESTADOS DA TELA */}
        {loading ? (
          <div className={styles.loadingState}>
            <RefreshCw className={styles.spinning} size={24} />

            <span>Carregando usuários...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className={styles.emptyState}>
            <UsersIcon size={34} />

            <strong>Nenhum usuário encontrado</strong>

            <span>Tente alterar os filtros ou cadastre um novo usuário.</span>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Usuário</th>
                  <th>Perfil</th>
                  <th>Região</th>
                  <th>Empresa</th>
                  <th>Status</th>
                  <th className={styles.actionsHeading}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => {
                  const region = regions.find(
                    (item) => Number(item.id_region) === Number(user.id_region),
                  );

                  return (
                    <tr key={user.id_user}>
                      {/* USUÁRIO */}
                      <td>
                        <div className={styles.userCell}>
                          <div className={styles.avatar}>
                            {user.name_user?.charAt(0)?.toUpperCase() || "U"}
                          </div>

                          <div className={styles.userInfo}>
                            <strong>{user.name_user}</strong>

                            <span>{user.email_user}</span>

                            <small>ID #{user.id_user}</small>
                          </div>
                        </div>
                      </td>

                      {/* PERFIL */}
                      <td>
                        <span
                          className={`${styles.roleBadge} ${getRoleBadgeClass(
                            user.role_user,
                          )}`}
                        >
                          {getRoleLabel(user.role_user)}
                        </span>
                      </td>

                      {/* REGIÃO */}
                      <td>{region?.name_region || `#${user.id_region}`}</td>

                      {/* EMPRESA */}
                      <td>
                        {user.company_id
                          ? `Empresa #${user.company_id}`
                          : user.role_user === "SELLER"
                            ? "Empresas atribuídas"
                            : "—"}
                      </td>

                      {/* STATUS */}
                      <td>
                        <span
                          className={`${styles.statusBadge} ${
                            user.active_user
                              ? styles.activeBadge
                              : styles.inactiveBadge
                          }`}
                        >
                          {user.active_user ? "Ativo" : "Inativo"}
                        </span>
                      </td>

                      {/* AÇÕES */}
                      <td>
                        <div className={styles.actionButtons}>
                          {canManageUser(user) && (
                            <>
                              <button
                                type="button"
                                className={styles.iconButton}
                                title="Editar usuário"
                                onClick={() => openEditModal(user)}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                className={styles.iconButton}
                                title="Redefinir senha"
                                onClick={() => openPasswordModal(user)}
                              >
                                <KeyRound size={16} />
                              </button>

                              <button
                                type="button"
                                className={`${styles.iconButton} ${
                                  user.active_user
                                    ? styles.dangerAction
                                    : styles.successAction
                                }`}
                                title={
                                  user.active_user
                                    ? "Excluir usuário"
                                    : "Reativar usuário"
                                }
                                aria-label={
                                  user.active_user
                                    ? "Excluir usuário"
                                    : "Reativar usuário"
                                }
                                onClick={() => handleStatusChange(user)}
                              >
                                {user.active_user ? (
                                  <Trash2 size={16} />
                                ) : (
                                  <Power size={16} />
                                )}
                              </button>
                            </>
                          )}

                          {canManageAccess(user) && (
                            <button
                              type="button"
                              className={styles.iconButton}
                              title={
                                user.role_user === "SELLER"
                                  ? "Gerenciar empresas do vendedor"
                                  : "Gerenciar contratos autorizados"
                              }
                              onClick={() => openAccessModal(user)}
                            >
                              <SlidersHorizontal size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* RODAPÉ */}
        <div className={styles.listFooter}>
          Exibindo {filteredUsers.length} de {users.length} usuários
        </div>
      </section>

      {/* MODAL DE CADASTRO / EDIÇÃO */}
      {modalOpen && (
        <UsersModel
          mode={modalMode}
          user={selectedUser}
          regions={regions}
          regionsLoading={regionsLoading}
          isMaster={isMaster}
          onClose={closeModal}
          onSuccess={handleModalSuccess}
        />
      )}

      {/* MODAL DE PERMISSÕES */}
      {accessModalOpen && accessUser && (
        <UserAccessModal
          user={accessUser}
          onClose={closeAccessModal}
          onSuccess={handleAccessSuccess}
        />
      )}
    </div>
  );
}

export default Users;
