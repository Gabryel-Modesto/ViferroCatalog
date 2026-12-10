import { useCallback, useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  MapPin,
  Building2,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../../services/api";
import styles from "./Account.module.css";

const emptyPasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

function getRoleLabel(role) {
  const roles = {
    MASTER: "Master",
    ADMIN: "Administrador",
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
    "Não foi possível concluir a operação. Tente novamente."
  );
}

function Account() {
  const [account, setAccount] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
  });

  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loadingAccount, setLoadingAccount] = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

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

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    clearFeedback();

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      setError("Preencha todos os campos de senha.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setError("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("A confirmação da senha não corresponde à nova senha.");
      return;
    }

    setSavingPassword(true);

    try {
      const response = await api.patch("/api/account/me/password", {
        current_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword,
      });

      setPasswordForm(emptyPasswordForm);

      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      });

      setMessage(response.data?.message || "Senha alterada com sucesso.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  }

  function togglePassword(field) {
    setShowPasswords((current) => ({
      ...current,
      [field]: !current[field],
    }));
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
          <p>
            Gerencie suas informações pessoais e as configurações de segurança.
          </p>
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
                      setForm({ ...form, name: event.target.value })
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
                      setForm({ ...form, email: event.target.value })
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

          <section className={styles.formCard}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <LockKeyhole size={20} />
              </div>

              <div>
                <h2>Segurança</h2>
                <p>Altere sua senha de acesso ao sistema.</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <label>
                Senha atual
                <div className={styles.inputWrapper}>
                  <LockKeyhole size={17} />

                  <input
                    type={showPasswords.current ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(event) =>
                      setPasswordForm({
                        ...passwordForm,
                        currentPassword: event.target.value,
                      })
                    }
                    placeholder="Digite sua senha atual"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => togglePassword("current")}
                    aria-label="Mostrar ou ocultar senha atual"
                  >
                    {showPasswords.current ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </label>

              <label>
                Nova senha
                <div className={styles.inputWrapper}>
                  <LockKeyhole size={17} />

                  <input
                    type={showPasswords.new ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(event) =>
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: event.target.value,
                      })
                    }
                    placeholder="Digite sua nova senha"
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => togglePassword("new")}
                    aria-label="Mostrar ou ocultar nova senha"
                  >
                    {showPasswords.new ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
                <small>A senha deve ter pelo menos 8 caracteres.</small>
              </label>

              <label>
                Confirmar nova senha
                <div className={styles.inputWrapper}>
                  <LockKeyhole size={17} />

                  <input
                    type={showPasswords.confirm ? "text" : "password"}
                    value={passwordForm.confirmPassword}
                    onChange={(event) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: event.target.value,
                      })
                    }
                    placeholder="Repita sua nova senha"
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => togglePassword("confirm")}
                    aria-label="Mostrar ou ocultar confirmação da senha"
                  >
                    {showPasswords.confirm ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                className={styles.primaryButton}
                disabled={savingPassword}
              >
                <LockKeyhole size={17} />
                {savingPassword ? "Alterando..." : "Alterar senha"}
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
