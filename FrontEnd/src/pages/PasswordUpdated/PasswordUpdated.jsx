import { Check, ArrowRight, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";

import styles from "./PasswordUpdated.module.css";

function PasswordUpdated() {
  return (
    <div className={styles.container}>
      <div className={styles.successIcon}>
        <Check size={32} strokeWidth={2.5} />
      </div>

      <div className={styles.header}>
        <span className={styles.eyebrow}>TUDO PRONTO!</span>

        <h2>Senha atualizada com sucesso!</h2>

        <p>
          Sua senha foi redefinida. Agora você já pode acessar sua conta
          utilizando suas novas credenciais.
        </p>
      </div>

      <div className={styles.info}>
        <LockKeyhole size={19} />
        <p>Sua conta está pronta para ser acessada com a nova senha.</p>
      </div>

      <Link to="/login" className={styles.submitButton}>
        Acessar minha conta
        <ArrowRight size={18} />
      </Link>

      <p className={styles.footer}>Conexões que movem a indústria.</p>
    </div>
  );
}

export default PasswordUpdated;
