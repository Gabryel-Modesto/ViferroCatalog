import { useState } from "react";
import { Eye, EyeOff, Lock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import styles from "./ResetPassword.module.css";

function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (password.length < 8) {
      setError("A senha deve possuir pelo menos 8 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setError("");

    // Integraremos com o backend posteriormente.
    console.log("Nova senha cadastrada.");
  }

  return (
    <div className={styles.container}>
      <div className={styles.icon}>
        <Lock size={26} />
      </div>

      <div className={styles.header}>
        <span className={styles.eyebrow}>RECUPERAÇÃO DE ACESSO</span>

        <h2>Crie uma nova senha</h2>

        <p>
          Escolha uma nova senha para sua conta. Recomendamos utilizar uma
          combinação segura de letras e números.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="password">Nova senha</label>

          <div className={styles.passwordInput}>
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              placeholder="Digite sua nova senha"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <span className={styles.helper}>
            A senha deve possuir pelo menos 8 caracteres.
          </span>
        </div>

        <div className={styles.field}>
          <label htmlFor="confirmPassword">Confirmar nova senha</label>

          <div className={styles.passwordInput}>
            <input
              type={showConfirmPassword ? "text" : "password"}
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Digite novamente sua senha"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword((previous) => !previous)}
              aria-label={
                showConfirmPassword ? "Ocultar senha" : "Mostrar senha"
              }
            >
              {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={styles.submitButton}>
          Redefinir senha
          <ArrowRight size={18} />
        </button>
      </form>

      <Link to="/login" className={styles.backButton}>
        Voltar para o login
      </Link>
    </div>
  );
}

export default ResetPassword;
