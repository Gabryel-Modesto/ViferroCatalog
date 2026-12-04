import { Mail, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import styles from "./CheckEmail.module.css";

function CheckEmail() {
  const location = useLocation();
  const email = location.state?.email || "seu e-mail cadastrado";

  return (
    <div className={styles.container}>
      <div className={styles.icon}>
        <Mail size={28} />
      </div>

      <div className={styles.header}>
        <span className={styles.eyebrow}>VERIFIQUE SEU E-MAIL</span>

        <h2>Confira sua caixa de entrada!</h2>

        <p>Enviamos as instruções para redefinir sua senha para:</p>

        <strong className={styles.email}>{email}</strong>
      </div>

      <div className={styles.info}>
        <p>
          Não recebeu o e-mail? Verifique sua caixa de spam ou lixo eletrônico.
        </p>
      </div>

      <Link to="/login" className={styles.backButton}>
        <ArrowLeft size={17} />
        Voltar para o login
      </Link>
    </div>
  );
}

export default CheckEmail;
