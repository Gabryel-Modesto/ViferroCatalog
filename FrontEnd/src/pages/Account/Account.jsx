import { useCallback, useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  MapPin,
  Building2,
  Save,
} from "lucide-react";

import api from "../../services/api";
import styles from "./Account.module.css";

function getRoleLabel(role) {
  const roles = {
    MASTER: "Master",
    ADMIN: "Administrador",
    SELLER: "Vendedor",
    USER: "Usuário",
  };

  return roles[role] || role || "Não definido";
}

function getInitials(name) {
  if (!name) return "U";

  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Não foi possível concluir a operação. Tente novamente."
  );
}

function Account() {
  const [account, setAccount] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
  });

  const [loadingAccount, setLoadingAccount] = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAccount = useCallback(async () => {
    setLoadingAccount(true);
    setError("");

    try {
      const response = await api.get("/api/account/me");
      const data = response.data?.data;

      if (!data) {
        throw new Error("Os dados da conta não foram retornados pela API.");
      }

      setAccount(data);

      setForm({
        name: data.name_user || "",
        email: data.email_user || "",
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingAccount(false);
    }
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  function clearFeedback() {
    setMessage("");
    setError("");
  }

  async function handleAccountSubmit(event) {
    event.preventDefault();
    clearFeedback();

    const name = form.name.trim();
    const email = form.email.trim();

    if (!name || !email) {
      setError("Preencha o nome e o e-mail.");
      return;
    }

    setSavingAccount(true);

    try {
      const response = await api.put("/api/account/me", {
        name_user: name,
        email_user: email,
      });

      const updatedAccount = response.data?.data;

      if (updatedAccount) {
        setAccount(updatedAccount);

        setForm({
          name: updatedAccount.name_user || "",
          email: updatedAccount.email_user || "",
        });
      } else {
        await loadAccount();
      }

      setMessage(
        response.data?.message || "Dados da conta atualizados com sucesso.",
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingAccount(false);
    }
  }

  const role = getRoleLabel(account?.role_user);
  const region = account?.region_name || "Não vinculada";
  const company = account?.company_name || "Não vinculada";

  if (loadingAccount && !account) {
    return (
      <div className={styles.page}>
        <header className={styles.pageHeader}>
          <div>
            <span className={styles.eyebrow}>ÁREA DO USUÁRIO</span>
            <h1>Minha conta</h1>
            <p>Carregando suas informações...</p>
          </div>
        </header>
      </div>
    );
  }

  if (!account) {
    return (
      <div className={styles.page}>
        <header className={styles.pageHeader}>
          <div>
            <span className={styles.eyebrow}>ÁREA DO USUÁRIO</span>
            <h1>Minha conta</h1>
            <p>Não foi possível carregar suas informações.</p>
          </div>
        </header>

        <div className={styles.feedbackError} role="alert">
          {error || "Erro ao carregar os dados da conta."}
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={loadAccount}
          disabled={loadingAccount}
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>ÁREA DO USUÁRIO</span>
          <h1>Minha conta</h1>
          <p>Gerencie suas informações pessoais.</p>
        </div>
      </header>

      <div className={styles.accountLayout}>
        <aside className={styles.profileCard}>
          <div className={styles.profileAvatar}>
            {getInitials(account.name_user)}
          </div>

          <h2>{account.name_user}</h2>
          <p>{account.email_user}</p>

          <span className={styles.profileBadge}>
            <ShieldCheck size={14} />
            Conta ativa
          </span>

          <div className={styles.profileDivider} />

          <div className={styles.profileInfo}>
            <div>
              <ShieldCheck size={17} />
              <span>Perfil</span>
              <strong>{role}</strong>
            </div>

            <div>
              <MapPin size={17} />
              <span>Região</span>
              <strong>{region}</strong>
            </div>

            <div>
              <Building2 size={17} />
              <span>Empresa</span>
              <strong>{company}</strong>
            </div>
          </div>
        </aside>

        <div className={styles.formsColumn}>
          <section className={styles.formCard}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <UserRound size={20} />
              </div>

              <div>
                <h2>Dados pessoais</h2>
                <p>Atualize suas informações de identificação.</p>
              </div>
            </div>

            <form onSubmit={handleAccountSubmit}>
              <label>
                Nome completo
                <div className={styles.inputWrapper}>
                  <UserRound size={17} />

                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        name: event.target.value,
                      })
                    }
                    placeholder="Seu nome completo"
                    autoComplete="name"
                    required
                  />
                </div>
              </label>

              <label>
                E-mail corporativo
                <div className={styles.inputWrapper}>
                  <Mail size={17} />

                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        email: event.target.value,
                      })
                    }
                    placeholder="seu.nome@empresa.com.br"
                    autoComplete="email"
                    required
                  />
                </div>
                <small>
                  O e-mail deve pertencer a um domínio corporativo autorizado.
                </small>
              </label>

              <div className={styles.readOnlyFields}>
                <div>
                  <span>Perfil de acesso</span>
                  <strong>{role}</strong>
                  <small>Definido pela administração.</small>
                </div>

                <div>
                  <span>Região vinculada</span>
                  <strong>{region}</strong>
                  <small>Definida pela administração.</small>
                </div>

                <div>
                  <span>Empresa vinculada</span>
                  <strong>{company}</strong>
                  <small>Definida pela administração.</small>
                </div>
              </div>

              <button
                type="submit"
                className={styles.primaryButton}
                disabled={savingAccount || loadingAccount}
              >
                <Save size={17} />
                {savingAccount ? "Salvando..." : "Salvar alterações"}
              </button>
            </form>
          </section>

          {error && (
            <div className={styles.feedbackError} role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className={styles.feedbackSuccess} role="status">
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Account;
