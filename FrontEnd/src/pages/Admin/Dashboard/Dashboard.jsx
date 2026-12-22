import { useEffect, useState } from "react";
import {
  Users,
  FileText,
  Package,
  UserCheck,
  ArrowUpRight,
  ArrowRight,
  Clock3,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../../../services/api";
import styles from "./Dashboard.module.css";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState({
    stats: {
      total_users: 0,
      active_users: 0,
      inactive_users: 0,
      total_companies: 0,
      active_companies: 0,
      total_contracts: 0,
      active_contracts: 0,
      total_products: 0,
      active_products: 0,
      total_regions: 0,
      active_regions: 0,
    },
    recentUsers: [],
    recentContracts: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const baseURL = api.defaults.baseURL || "";
        const endpoint = baseURL.replace(/\/+$/, "").endsWith("/api")
          ? "/admin/dashboard"
          : "/api/admin/dashboard";

        const response = await api.get(endpoint);

        if (!response.data?.success) {
          throw new Error("Resposta inválida do servidor.");
        }

        setDashboard(response.data.data);
      } catch (err) {
        console.error("Erro ao carregar dashboard:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Não foi possível carregar os dados do dashboard.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const { stats, recentUsers, recentContracts } = dashboard;

  const indicators = [
    {
      title: "Total de usuários",
      value: stats.total_users,
      description: `${stats.active_users} usuários ativos`,
      icon: Users,
    },
    {
      title: "Contratos ativos",
      value: stats.active_contracts,
      description: `${stats.total_contracts} contratos cadastrados`,
      icon: FileText,
    },
    {
      title: "Produtos",
      value: stats.total_products,
      description: `${stats.active_products} produtos ativos`,
      icon: Package,
    },
    {
      title: "Usuários ativos",
      value: stats.active_users,
      description: `${stats.inactive_users} usuários inativos`,
      icon: UserCheck,
    },
  ];

  const formatDate = (date) => {
    if (!date) return "Data não disponível";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Data inválida";
    }

    return parsedDate.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  if (loading) {
    return (
      <div className={styles.dashboard}>
        <div className={styles.feedbackState}>
          <div className={styles.loadingIndicator} />
          <p>Carregando informações do dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.dashboard}>
        <div className={styles.feedbackState}>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      {/* CABEÇALHO */}
      <div className={styles.welcome}>
        <div>
          <span className={styles.eyebrow}>PAINEL ADMINISTRATIVO</span>
          <h1>Visão Geral</h1>
          <p>Acompanhe os principais indicadores do sistema.</p>
        </div>

        <span className={styles.date}>
          {new Date().toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </span>
      </div>

      {/* INDICADORES */}
      <section className={styles.indicators}>
        {indicators.map((item) => {
          const Icon = item.icon;

          return (
            <div className={styles.indicatorCard} key={item.title}>
              <div className={styles.indicatorTop}>
                <span>{item.title}</span>

                <div className={styles.indicatorIcon}>
                  <Icon size={20} strokeWidth={1.9} />
                </div>
              </div>

              <h2 className={styles.indicatorValue}>{item.value}</h2>

              <p className={styles.indicatorDescription}>{item.description}</p>
            </div>
          );
        })}
      </section>

      {/* AÇÕES RÁPIDAS */}
      <section className={styles.dashboardSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Ações rápidas</h2>
            <p>Acesse rapidamente as principais funcionalidades.</p>
          </div>
        </div>

        <div className={styles.actionGrid}>
          <Link to="/admin/users" className={styles.actionCard}>
            <div className={styles.actionIcon}>
              <Users size={21} strokeWidth={1.9} />
            </div>

            <div className={styles.actionInfo}>
              <h3>Usuários</h3>
              <p>Gerenciar usuários do sistema</p>
            </div>

            <ArrowUpRight className={styles.actionArrow} size={19} />
          </Link>

          <Link to="/admin/contracts" className={styles.actionCard}>
            <div className={styles.actionIcon}>
              <FileText size={21} strokeWidth={1.9} />
            </div>

            <div className={styles.actionInfo}>
              <h3>Contratos</h3>
              <p>Gerenciar contratos cadastrados</p>
            </div>

            <ArrowUpRight className={styles.actionArrow} size={19} />
          </Link>

          <Link to="/admin/products" className={styles.actionCard}>
            <div className={styles.actionIcon}>
              <Package size={21} strokeWidth={1.9} />
            </div>

            <div className={styles.actionInfo}>
              <h3>Produtos</h3>
              <p>Gerenciar catálogo de produtos</p>
            </div>

            <ArrowUpRight className={styles.actionArrow} size={19} />
          </Link>
        </div>
      </section>

      {/* ATIVIDADES RECENTES */}
      <section className={styles.dashboardSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Atividades recentes</h2>
            <p>Últimos cadastros realizados no sistema.</p>
          </div>
        </div>

        <div className={styles.recentGrid}>
          {/* USUÁRIOS RECENTES */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h3>Usuários recentes</h3>
                <p>Últimos usuários cadastrados</p>
              </div>

              <Link to="/admin/users" className={styles.viewAll}>
                Ver todos
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className={styles.userList}>
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
                  <div className={styles.userItem} key={user.id_user}>
                    <div className={styles.userAvatar}>
                      {user.name_user?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className={styles.userInfo}>
                      <strong>{user.name_user}</strong>
                      <span>{user.email_user}</span>

                      {user.name_company && <small>{user.name_company}</small>}
                    </div>

                    <span
                      className={`${styles.status} ${
                        user.active_user ? styles.active : styles.pending
                      }`}
                    >
                      {user.active_user ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                ))
              ) : (
                <p className={styles.emptyMessage}>
                  Nenhum usuário cadastrado.
                </p>
              )}
            </div>
          </div>

          {/* CONTRATOS RECENTES */}
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h3>Contratos recentes</h3>
                <p>Últimos contratos cadastrados</p>
              </div>

              <Link to="/admin/contracts" className={styles.viewAll}>
                Ver todos
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className={styles.contractList}>
              {recentContracts.length > 0 ? (
                recentContracts.map((contract) => (
                  <div
                    className={styles.contractItem}
                    key={contract.id_contract}
                  >
                    <div className={styles.contractIcon}>
                      <FileText size={19} strokeWidth={1.9} />
                    </div>

                    <div className={styles.contractInfo}>
                      <strong>{contract.name_contract}</strong>

                      <span>
                        {contract.number_contract || "Sem número"}
                        {" · "}
                        {contract.name_company}
                      </span>

                      <small className={styles.contractDate}>
                        <Clock3 size={13} />
                        <span>{formatDate(contract.created_at)}</span>
                      </small>
                    </div>

                    <span
                      className={`${styles.status} ${
                        contract.active_contract
                          ? styles.active
                          : styles.pending
                      }`}
                    >
                      {contract.active_contract ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                ))
              ) : (
                <p className={styles.emptyMessage}>
                  Nenhum contrato cadastrado.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
