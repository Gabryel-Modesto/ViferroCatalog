import { ArrowLeft, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import styles from "./ForgotPassword.module.css";

function ForgotPassword() {
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");

    navigate("/check-email", {
      state: { email },
    });
  }

  return (
    <div className={styles.container}>
      <Link to="/login" className={styles.backButton}>
        <ArrowLeft size={17} />
        Voltar para o login
      </Link>

      <div className={styles.icon}>
        <Mail size={25} />
      </div>

      <div className={styles.header}>
        <span className={styles.eyebrow}>RECUPERAÇÃO DE ACESSO</span>

        <h2>Esqueceu sua senha?</h2>

        <p>
          Não se preocupe! Informe seu e-mail cadastrado e enviaremos as
          instruções para redefinir sua senha.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="email">E-mail cadastrado</label>

          <input
            type="email"
            id="email"
            name="email"
            placeholder="Digite seu e-mail"
            autoComplete="email"
            required
          />
        </div>

        <button type="submit" className={styles.submitButton}>
          Enviar instruções
          <Mail size={18} />
        </button>
      </form>

      <p className={styles.footer}>
        Precisa de ajuda?
        <a href="mailto:gabryel@viferro.com.br">
          Entre em contato com a Viferro.
        </a>
      </p>
    </div>
  );
}

export default ForgotPassword;
