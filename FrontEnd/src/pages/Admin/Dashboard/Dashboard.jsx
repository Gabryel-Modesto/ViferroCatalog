import {
  Users,
  FileText,
  Package,
  UserCheck,
  ArrowUpRight,
  ArrowRight,
  Clock3,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";

import styles from "./Dashboard.module.css";

const indicators = [
  {
    title: "Total de usuários",
    value: "128",
    description: "Usuários cadastrados",
    icon: Users,
  },
  {
    title: "Contratos ativos",
    value: "34",
    description: "Contratos disponíveis",
    icon: FileText,
  },
  {
    title: "Produtos",
    value: "1.284",
    description: "Produtos no catálogo",
    icon: Package,
  },
  {
    title: "Usuários ativos",
    value: "116",
    description: "Contas habilitadas",
    icon: UserCheck,
  },
];

const recentUsers = [
  {
    name: "Carlos Henrique",
    email: "carlos@empresa.com.br",
    status: "Ativo",
    initials: "CH",
  },
  {
    name: "Mariana Oliveira",
    email: "mariana@empresa.com.br",
    status: "Pendente",
    initials: "MO",
  },
  {
    name: "Roberto Santos",
    email: "roberto@empresa.com.br",
    status: "Ativo",
    initials: "RS",
  },
];

const recentContracts = [
  {
    name: "Contrato Industrial 001",
    code: "CTR-0001",
    client: "Empresa Alpha",
    status: "Ativo",
  },
  {
    name: "Contrato Industrial 002",
    code: "CTR-0002",
    client: "Empresa Beta",
    status: "Ativo",
  },
  {
    name: "Contrato Industrial 003",
    code: "CTR-0003",
    client: "Empresa Gamma",
    status: "Pendente",
  },
];

function Dashboard() {
  return (
    <div className={styles.dashboard}>
      <section className={styles.welcome}>
        <div>
          <span className={styles.eyebrow}>PAINEL ADMINISTRATIVO</span>
          <h1>Visão geral</h1>
          <p>
            Acompanhe as principais informações e atividades do Viferro Catalog.
          </p>
        </div>

        <span className={styles.date}>
          <Clock3 size={15} />
          Ambiente administrativo
        </span>
      </section>

      <section className={styles.indicators}>
        {indicators.map((item) => {
          const Icon = item.icon;

          return (
            <article className={styles.indicatorCard} key={item.title}>
              <div className={styles.indicatorTop}>
                <span>{item.title}</span>
                <div className={styles.indicatorIcon}>
                  <Icon size={20} />
                </div>
              </div>

              <strong className={styles.indicatorValue}>{item.value}</strong>

              <span className={styles.indicatorDescription}>
                {item.description}
              </span>
            </article>
          );
        })}
      </section>

      <section className={styles.quickActions}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Acesso rápido</h2>
            <p>Atalhos para as principais operações.</p>
          </div>
        </div>

        <div className={styles.actionGrid}>
          <Link to="/admin/users" className={styles.actionCard}>
            <div className={styles.actionIcon}>
              <Plus size={20} />
            </div>
            <div>
              <strong>Gerenciar usuários</strong>
              <span>Consultar e cadastrar usuários</span>
            </div>
            <ArrowUpRight size={18} className={styles.actionArrow} />
          </Link>

          <Link to="/admin/contracts" className={styles.actionCard}>
            <div className={styles.actionIcon}>
              <FileText size={20} />
            </div>
            <div>
              <strong>Gerenciar contratos</strong>
              <span>Consultar contratos cadastrados</span>
            </div>
            <ArrowUpRight size={18} className={styles.actionArrow} />
          </Link>

          <Link to="/admin/products" className={styles.actionCard}>
            <div className={styles.actionIcon}>
              <Package size={20} />
            </div>
            <div>
              <strong>Gerenciar produtos</strong>
              <span>Consultar o catálogo de produtos</span>
            </div>
            <ArrowUpRight size={18} className={styles.actionArrow} />
          </Link>
        </div>
      </section>

      <section className={styles.recentGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Usuários recentes</h2>
              <p>Últimos usuários cadastrados.</p>
            </div>

            <Link to="/admin/users" className={styles.viewAll}>
              Ver todos <ArrowRight size={15} />
            </Link>
          </div>

          <div className={styles.userList}>
            {recentUsers.map((user) => (
              <div className={styles.userItem} key={user.email}>
                <div className={styles.userAvatar}>{user.initials}</div>

                <div className={styles.userInfo}>
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>

                <span
                  className={`${styles.status} ${
                    user.status === "Ativo" ? styles.active : styles.pending
                  }`}
                >
                  {user.status}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Contratos recentes</h2>
              <p>Últimos contratos cadastrados.</p>
            </div>

            <Link to="/admin/contracts" className={styles.viewAll}>
              Ver todos <ArrowRight size={15} />
            </Link>
          </div>

          <div className={styles.contractList}>
            {recentContracts.map((contract) => (
              <div className={styles.contractItem} key={contract.code}>
                <div className={styles.contractIcon}>
                  <FileText size={19} />
                </div>

                <div className={styles.contractInfo}>
                  <strong>{contract.name}</strong>
                  <span>
                    {contract.code} · {contract.client}
                  </span>
                </div>

                <span
                  className={`${styles.status} ${
                    contract.status === "Ativo" ? styles.active : styles.pending
                  }`}
                >
                  {contract.status}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
