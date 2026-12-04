import { useState } from "react";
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

import styles from "./Account.module.css";

// Domínios corporativos autorizados.
// Confirmar a lista oficial antes da integração com o backend.
const ALLOWED_DOMAINS = ["vale.com", "samarco.com.br"];

const initialAccount = {
  name: "Gabryel Souza",
  email: "gabryel@vale.com",
  role: "Usuário",
  region: "Sudeste",
};

function Account() {
  const [account, setAccount] = useState(initialAccount);
  const [form, setForm] = useState({
    name: initialAccount.name,
    email: initialAccount.email,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function isCorporateEmail(email) {
    const normalizedEmail = email.trim().toLowerCase();

    const emailParts = normalizedEmail.split("@");

    if (emailParts.length !== 2 || !emailParts[0] || !emailParts[1]) {
      return false;
    }

    const domain = emailParts[1];

    return ALLOWED_DOMAINS.includes(domain);
  }

  function handleAccountSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!isCorporateEmail(form.email)) {
      setError(
        "Utilize um e-mail de uma empresa autorizada. E-mails pessoais não são aceitos.",
      );
      return;
    }

    setAccount((current) => ({
      ...current,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
    }));

    setMessage("Dados da conta atualizados nesta demonstração.");
  }

  function handlePasswordSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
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

    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setMessage(
      "Validação visual concluída. A alteração real da senha depende da integração com o backend.",
    );
  }

  function togglePassword(field) {
    setShowPasswords((current) => ({
      ...current,
      [field]: !current[field],
    }));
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
            {account.name
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase()}
          </div>

          <h2>{account.name}</h2>
          <p>{account.email}</p>

          <span className={styles.profileBadge}>
            <ShieldCheck size={14} />
            Conta cadastrada
          </span>

          <div className={styles.profileDivider} />

          <div className={styles.profileInfo}>
            <div>
              <Building2 size={17} />
              <span>Perfil</span>
              <strong>{account.role}</strong>
            </div>

            <div>
              <MapPin size={17} />
              <span>Região</span>
              <strong>{account.region}</strong>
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
                    required
                  />
                </div>
                <small>
                  Somente endereços de domínios corporativos autorizados são
                  aceitos.
                </small>
              </label>

              <div className={styles.readOnlyFields}>
                <div>
                  <span>Perfil de acesso</span>
                  <strong>{account.role}</strong>
                  <small>Definido pela administração.</small>
                </div>

                <div>
                  <span>Região vinculada</span>
                  <strong>{account.region}</strong>
                  <small>Definida pela administração.</small>
                </div>
              </div>

              <button type="submit" className={styles.primaryButton}>
                <Save size={17} />
                Salvar alterações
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

              <button type="submit" className={styles.primaryButton}>
                <LockKeyhole size={17} />
                Alterar senha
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
