import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import styles from "./Header.module.css";

function Header({ backLink }) {
  return (
    <header className={styles.header}>
      <Link to="/contracts" className={styles.logo}>
        <span className={styles.logoIcon}>V</span>
        <span>VIFERRO</span>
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
