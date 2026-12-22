import { useState } from "react";
import { NavLink, Link } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  FileText,
  Package,
  Menu,
  X,
  Store,
  UserRound,
  Plus,
  Building2,
  MapPinned,
} from "lucide-react";

import LogoutButton from "../LogoutButton/LogoutButton";
import styles from "./Sidebar.module.css";

function Sidebar({ variant = "client", children, footer }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = variant === "admin";

  // Identifica o perfil do usuário
  const storedUser =
    localStorage.getItem("user") || sessionStorage.getItem("user");

  let user = {};

  try {
    user = JSON.parse(storedUser || "{}");
  } catch {
    user = {};
  }

  const role = String(user?.role_user || "").toUpperCase();

  const hasAdminAccess = ["MASTER", "ADMIN"].includes(role);

  const adminMenu = [
    {
      label: "Visão geral",
      icon: LayoutDashboard,
      path: "/admin",
      end: true,
    },
    {
      label: "Usuários",
      icon: Users,
      path: "/admin/users",
    },
    {
      label: "Empresas",
      icon: Building2,
      path: "/admin/companies",
    },
    {
      label: "Regiões",
      icon: MapPinned,
      path: "/admin/regions",
    },
    {
      label: "Contratos",
      icon: FileText,
      path: "/admin/contracts",
    },
    {
      label: "Produtos",
      icon: Package,
      path: "/admin/products",
    },
  ];

  const clientMenu = [
    {
      label: "Meus contratos",
      icon: FileText,
      path: "/contracts",
    },
  ];

  const menuItems = isAdmin ? adminMenu : clientMenu;

  const accountPath = isAdmin ? "/admin/account" : "/account";

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className={styles.workspace}>
      <aside
        id="system-sidebar"
        className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}
      >
        {/* CABEÇALHO */}
        <div className={styles.sidebarHeader}>
          <div className={styles.sidebarBrand}>
            <img
              src="/images/viferro-logo.webp"
              alt="Viferro Ferramentas e Soluções"
              className={styles.sidebarLogo}
            />
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={closeSidebar}
            aria-label="Fechar menu"
          >
            <X size={21} />
          </button>
        </div>

        {/* NAVEGAÇÃO */}
        <div className={styles.sidebarContent}>
          <span className={styles.sectionLabel}>
            {isAdmin ? "GERENCIAMENTO" : "NAVEGAÇÃO"}
          </span>

          <nav className={styles.navigation}>
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.menuItem} ${
                      isActive ? styles.menuItemActive : ""
                    }`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* NOVO PRODUTO */}
          {isAdmin && (
            <div className={styles.sidebarActions}>
              <Link
                to="/admin/products?new=1"
                className={styles.createProductButton}
                onClick={closeSidebar}
              >
                <Plus size={19} />
                <span>Novo produto</span>
              </Link>
            </div>
          )}
        </div>

        {/* RODAPÉ */}
        <div className={styles.sidebarFooter}>
          {/* PAINEL ADMINISTRATIVO */}
          {!isAdmin && hasAdminAccess && (
            <NavLink
              to="/admin"
              className={styles.footerLink}
              onClick={closeSidebar}
            >
              <LayoutDashboard size={18} />
              <span>Painel administrativo</span>
            </NavLink>
          )}

          {/* ÁREA DO CLIENTE */}
          {isAdmin && (
            <Link
              to="/contracts"
              className={styles.footerLink}
              onClick={closeSidebar}
            >
              <Store size={18} />
              <span>Área do cliente</span>
            </Link>
          )}

          {/* MINHA CONTA */}
          <NavLink
            to={accountPath}
            end
            className={({ isActive }) =>
              `${styles.footerLink} ${isActive ? styles.footerLinkActive : ""}`
            }
            onClick={closeSidebar}
          >
            <UserRound size={18} />
            <span>Minha conta</span>
          </NavLink>

          {/* SAIR */}
          <div className={styles.logoutWrapper}>
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* OVERLAY MOBILE */}
      {sidebarOpen && (
        <button
          type="button"
          className={styles.overlay}
          onClick={closeSidebar}
          aria-label="Fechar menu"
        />
      )}

      {/* CONTEÚDO */}
      <main className={styles.main}>
        <div className={styles.mobileToolbar}>
          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setSidebarOpen(true)}
            aria-expanded={sidebarOpen}
            aria-controls="system-sidebar"
          >
            <Menu size={21} />
            <span>Menu</span>
          </button>
        </div>

        <div className={styles.content}>{children}</div>

        {footer && <div className={styles.mainFooter}>{footer}</div>}
      </main>
    </div>
  );
}

export default Sidebar;
