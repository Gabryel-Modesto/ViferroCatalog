import { Outlet } from "react-router-dom";
import styles from "./AuthLayout.module.css";

function AuthLayout() {
  return (
    <div className={styles.authLayout}>
      <section className={styles.authBrand}>
        <header className={styles.brandHeader}>
          <img
            src="/images/viferro-logo.webp"
            alt="Viferro Ferramentas e Soluções"
            className={styles.logo}
          />
        </header>

        <div className={styles.brandContent}>
          <span className={styles.eyebrow}>VIFERRO CATALOG</span>

          <h1>
            Tudo o que sua operação precisa.
            <span> Em um só lugar.</span>
          </h1>

          <p>
            Acesse seus contratos e encontre os produtos que sua operação
            precisa para continuar em movimento.
          </p>
        </div>

        <footer className={styles.brandFooter}>
          <span>Conexões que movem a indústria.</span>
          <span>© Viferro</span>
        </footer>
      </section>

      <main className={styles.authContent}>
        <div className={styles.contentContainer}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
