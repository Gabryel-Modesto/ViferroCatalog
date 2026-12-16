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

  // Define a rota de acordo com o layout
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
            <span className={styles.brandIcon}>
              <Store size={21} />
            </span>

            <div>
              <strong>Viferro Catalog</strong>

              <span>
                {isAdmin ? "Painel administrativo" : "Área do cliente"}
              </span>
            </div>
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
