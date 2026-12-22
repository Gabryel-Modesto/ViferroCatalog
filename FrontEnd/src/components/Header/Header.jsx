import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import styles from "./Header.module.css";

function Header({ backLink }) {
  const location = useLocation();

  // Identifica se o usuário está na área administrativa.
  const isAdminArea = location.pathname.startsWith("/admin");

  // Define a página inicial de cada área.
  const homePath = isAdminArea ? "/admin" : "/contracts";

  return (
    <header className={styles.header}>
      <Link
        to={homePath}
        className={styles.logo}
        aria-label={
          isAdminArea
            ? "Voltar ao painel administrativo"
            : "Voltar à área do cliente"
        }
      >
        <img
          src="/images/viferro-logo.webp"
          alt="Viferro Ferramentas e Soluções"
        />
      </Link>

      <div className={styles.actions}>
        {backLink && (
          <Link to={backLink.to} className={styles.backLink}>
            <ArrowLeft size={18} />
            {backLink.label}
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;
