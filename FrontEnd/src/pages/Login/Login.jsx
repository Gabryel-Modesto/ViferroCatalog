import { useState } from "react";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import api from "../../services/api";

import styles from "./Login.module.css";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", {
        email_user: email,
        password_user: password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Resposta inválida do servidor.");
      }

      // Salva os dados da autenticação
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Identifica o perfil do usuário
      const role = String(user.role_user || "").toUpperCase();

      // Redireciona conforme o perfil
      if (role === "ADMIN" || role === "MASTER") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/contracts", { replace: true });
      }
    } catch (error) {
      console.error("Erro ao realizar login:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Não foi possível realizar o login.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.login}>
      <div className={styles.header}>
        <span className={styles.eyebrow}>ÁREA DO CLIENTE</span>

        <h2>Bem-vindo de volta!</h2>

        <p>
          Entre com seus dados para acessar seus contratos e o catálogo de
          produtos.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleLogin}>
        <div className={styles.field}>
          <label htmlFor="email">E-mail</label>

          <input
            type="email"
            id="email"
            name="email"
            placeholder="Digite seu e-mail"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <div className={styles.passwordHeader}>
            <label htmlFor="password">Senha</label>

            <Link to="/forgot-password">Esqueceu sua senha?</Link>
          </div>

          <div className={styles.passwordInput}>
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              placeholder="Digite sua senha"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        {error && (
          <div className={styles.errorMessage} role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className={styles.submitButton}
          disabled={loading}
        >
          {loading ? "Entrando..." : "Entrar na minha conta"}

          {!loading && <ArrowRight size={18} />}
        </button>
      </form>

      <div className={styles.footer}>
        <span>Problemas para acessar?</span>

        <a href="mailto:gabryel@viferro.com.br">
          Entre em contato com a Viferro.
        </a>
      </div>
    </div>
  );
}

export default Login;
