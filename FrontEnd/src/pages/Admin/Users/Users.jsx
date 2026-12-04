import { useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Clock3,
  Search,
  Plus,
  Pencil,
  X,
} from "lucide-react";

import styles from "./Users.module.css";

const initialUsers = [
  {
    id: 1,
    name: "Carlos Henrique",
    email: "carlos@empresa.com.br",
    role: "Administrador",
    region: "Sudeste",
    status: "Ativo",
  },
  {
    id: 2,
    name: "Mariana Oliveira",
    email: "mariana@empresa.com.br",
    role: "Usuário",
    region: "Sul",
    status: "Pendente",
  },
  {
    id: 3,
    name: "Roberto Santos",
    email: "roberto@empresa.com.br",
    role: "Usuário",
    region: "Sudeste",
    status: "Ativo",
  },
  {
    id: 4,
    name: "Fernanda Costa",
    email: "fernanda@empresa.com.br",
    role: "Administrador",
    region: "Centro-Oeste",
    status: "Inativo",
  },
  {
    id: 5,
    name: "Lucas Almeida",
    email: "lucas@empresa.com.br",
    role: "Usuário",
    region: "Nordeste",
    status: "Ativo",
  },
];

function UsersPage() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "Usuário",
    region: "",
    status: "Ativo",
  });

  const stats = [
    {
      label: "Total de usuários",
      value: users.length,
      icon: Users,
    },
    {
      label: "Usuários ativos",
      value: users.filter((user) => user.status === "Ativo").length,
      icon: UserCheck,
    },
    {
      label: "Pendentes",
      value: users.filter((user) => user.status === "Pendente").length,
      icon: Clock3,
    },
    {
      label: "Inativos",
      value: users.filter((user) => user.status === "Inativo").length,
      icon: UserX,
    },
  ];

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "Todos" || user.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [users, search, statusFilter]);

  function openNewUserModal() {
    setEditingUser(null);
    setForm({
      name: "",
      email: "",
      role: "Usuário",
      region: "",
      status: "Ativo",
    });
    setIsModalOpen(true);
  }

  function openEditModal(user) {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      region: user.region,
      status: user.status,
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingUser(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (editingUser) {
      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === editingUser.id ? { ...user, ...form } : user,
        ),
      );
    } else {
      setUsers((currentUsers) => [
        ...currentUsers,
        {
          id: Date.now(),
          ...form,
        },
      ]);
    }

    closeModal();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>PAINEL ADMINISTRATIVO</span>
          <h1>Usuários</h1>
          <p>Gerencie os usuários e suas permissões de acesso ao sistema.</p>
        </div>

        <button className={styles.primaryButton} onClick={openNewUserModal}>
          <Plus size={18} />
          Novo usuário
        </button>
      </div>

      <section className={styles.statsGrid}>
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className={styles.statCard} key={stat.label}>
              <div className={styles.statIcon}>
                <Icon size={21} />
              </div>

              <div>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      <section className={styles.contentCard}>
        <div className={styles.contentHeader}>
          <div>
            <h2>Lista de usuários</h2>
            <p>Consulte e gerencie os usuários cadastrados.</p>
          </div>

          <span className={styles.resultCount}>
            {filteredUsers.length} resultados
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por nome ou e-mail..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filtrar por situação"
          >
            <option value="Todos">Todas as situações</option>
            <option value="Ativo">Ativos</option>
            <option value="Pendente">Pendentes</option>
            <option value="Inativo">Inativos</option>
          </select>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Usuário</th>
                <th>Perfil</th>
                <th>Região</th>
                <th>Situação</th>
                <th className={styles.actionsHeader}>Ações</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className={styles.userInfo}>
                      <div className={styles.avatar}>
                        {user.name
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>{user.role}</td>
                  <td>{user.region || "—"}</td>

                  <td>
                    <span
                      className={`${styles.status} ${
                        styles[user.status.toLowerCase()]
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>

                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        title="Editar usuário"
                        aria-label={`Editar ${user.name}`}
                        onClick={() => openEditModal(user)}
                      >
                        <Pencil size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className={styles.emptyState}>
                    Nenhum usuário encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <h2>{editingUser ? "Editar usuário" : "Novo usuário"}</h2>
                <p>
                  {editingUser
                    ? "Atualize as informações do usuário."
                    : "Preencha os dados para cadastrar um usuário."}
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={closeModal}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Nome completo
                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Digite o nome completo"
                />
              </label>

              <label>
                E-mail
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                  placeholder="usuario@empresa.com.br"
                />
              </label>

              <div className={styles.formRow}>
                <label>
                  Perfil
                  <select
                    value={form.role}
                    onChange={(event) =>
                      setForm({ ...form, role: event.target.value })
                    }
                  >
                    <option>Usuário</option>
                    <option>Administrador</option>
                  </select>
                </label>

                <label>
                  Região
                  <input
                    required
                    value={form.region}
                    onChange={(event) =>
                      setForm({ ...form, region: event.target.value })
                    }
                    placeholder="Ex.: Sudeste"
                  />
                </label>
              </div>

              <label>
                Situação
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  <option>Ativo</option>
                  <option>Pendente</option>
                  <option>Inativo</option>
                </select>
              </label>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeModal}
                >
                  Cancelar
                </button>

                <button type="submit" className={styles.primaryButton}>
                  {editingUser ? "Salvar alterações" : "Cadastrar usuário"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersPage;
