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
} from "lucide-react";

import styles from "./Sidebar.module.css";

function Sidebar({ variant = "client", children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
    {
      label: "Minha conta",
      icon: UserRound,
      path: "/account",
    },
  ];

  const menuItems = variant === "admin" ? adminMenu : clientMenu;

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className={styles.workspace}>
      <aside
        id="system-sidebar"
        className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}
      >
        <div className={styles.sidebarHeader}>
          <div className={styles.sidebarBrand}>
            <span className={styles.brandIcon}>
              <Store size={21} />
            </span>

            <div>
              <strong>Viferro Catalog</strong>
              <span>
                {variant === "admin"
                  ? "Painel administrativo"
                  : "Área do cliente"}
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

        <div className={styles.sidebarContent}>
          <span className={styles.sectionLabel}>
            {variant === "admin" ? "GERENCIAMENTO" : "NAVEGAÇÃO"}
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
        </div>

        {variant === "admin" && (
          <div className={styles.sidebarFooter}>
            <Link
              to="/contracts"
              className={styles.footerLink}
              onClick={closeSidebar}
            >
              <Store size={18} />
              <span>Área do cliente</span>
            </Link>
          </div>
        )}
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className={styles.overlay}
          onClick={closeSidebar}
          aria-label="Fechar menu"
        />
      )}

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
      </main>
    </div>
  );
}

export default Sidebar;
