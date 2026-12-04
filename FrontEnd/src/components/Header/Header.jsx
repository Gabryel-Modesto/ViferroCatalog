import { Link } from "react-router-dom";
import { UserRound, ArrowLeft } from "lucide-react";

import LogoutButton from "../LogoutButton/LogoutButton";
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

        <Link to="/account" className={styles.accountLink}>
          <UserRound size={19} />
          Minha conta
        </Link>

        <LogoutButton />
      </div>
    </header>
  );
}

export default Header;
