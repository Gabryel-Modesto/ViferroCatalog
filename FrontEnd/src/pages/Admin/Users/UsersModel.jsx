import { useEffect, useState } from "react";
import { X, Save, UserPlus, KeyRound, AlertCircle } from "lucide-react";

import api from "../../../services/api";
import styles from "./UsersModel.module.css";

function UsersModel({
  mode,
  user,
  regions,
  regionsLoading,
  isMaster,
  onClose,
  onSuccess,
}) {
  const [form, setForm] = useState({
    name_user: "",
    email_user: "",
    password_user: "",
    role_user: "USER",
    id_region: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isPassword = mode === "password";

  useEffect(() => {
    if (user && isEdit) {
      setForm({
        name_user: user.name_user || "",
        email_user: user.email_user || "",
        password_user: "",
        role_user: user.role_user || "USER",
        id_region: user.id_region ? String(user.id_region) : "",
      });
    }
  }, [user, isEdit]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function validatePassword() {
    if (form.password_user.length < 8) {
      return "A senha deve possuir pelo menos 8 caracteres.";
    }

    if (form.password_user !== confirmPassword) {
      return "As senhas não coincidem.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (isPassword || isCreate) {
      const passwordError = validatePassword();

      if (passwordError) {
        setError(passwordError);
        return;
      }
    }

    if (!isPassword && !form.id_region) {
      setError("Selecione uma região.");
      return;
    }

    if (isEdit && user.role_user === "USER") {
      const originalDomain = user.email_user?.split("@")[1]?.toLowerCase();

      const newDomain = form.email_user?.trim().split("@")[1]?.toLowerCase();

      if (originalDomain !== newDomain) {
        setError(
          "Não é permitido transferir o usuário para outra empresa. Mantenha o domínio original.",
        );
        return;
      }
    }

    try {
      setLoading(true);

      if (isCreate) {
        await api.post("/api/users", {
          name_user: form.name_user.trim(),
          email_user: form.email_user.trim(),
          password_user: form.password_user,
          role_user: form.role_user,
          id_region: Number(form.id_region),
        });

        onSuccess(
          form.role_user === "SELLER"
            ? "Vendedor cadastrado com sucesso."
            : "Usuário cadastrado com sucesso.",
        );
      }

      if (isEdit) {
        await api.put(`/api/users/${user.id_user}`, {
          name_user: form.name_user.trim(),
          email_user: form.email_user.trim(),
          role_user: user.role_user,
          id_region: Number(form.id_region),
        });

        onSuccess("Usuário atualizado com sucesso.");
      }

      if (isPassword) {
        await api.patch(`/api/users/${user.id_user}/password`, {
          password_user: form.password_user,
        });

        onSuccess("Senha redefinida com sucesso.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Não foi possível salvar os dados.",
      );
    } finally {
      setLoading(false);
    }
  }

  const title = isCreate
    ? "Novo usuário"
    : isEdit
      ? "Editar usuário"
      : "Redefinir senha";

  const subtitle = isCreate
    ? "Preencha os dados para cadastrar um novo acesso."
    : isEdit
      ? "Atualize os dados cadastrais do usuário."
      : `Defina uma nova senha para ${user?.name_user}.`;

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.modalHeader}>
          <div className={styles.titleIcon}>
            {isPassword ? (
              <KeyRound size={21} />
            ) : isCreate ? (
              <UserPlus size={21} />
            ) : (
              <Save size={21} />
            )}
          </div>

          <div className={styles.heading}>
            <h2 id="user-modal-title">{title}</h2>
            <p>{subtitle}</p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fechar"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            {error && (
              <div className={styles.errorMessage}>
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            {isPassword ? (
              <>
                <div className={styles.field}>
                  <label htmlFor="password_user">Nova senha</label>
                  <input
                    id="password_user"
                    name="password_user"
                    type="password"
                    value={form.password_user}
                    onChange={handleChange}
                    placeholder="Mínimo de 8 caracteres"
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="confirmPassword">Confirmar nova senha</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Digite a senha novamente"
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className={styles.field}>
                  <label htmlFor="name_user">Nome completo</label>
                  <input
                    id="name_user"
                    name="name_user"
                    type="text"
                    value={form.name_user}
                    onChange={handleChange}
                    placeholder="Nome do usuário"
                    maxLength={150}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="email_user">E-mail</label>
                  <input
                    id="email_user"
                    name="email_user"
                    type="email"
                    value={form.email_user}
                    onChange={handleChange}
                    placeholder="usuario@empresa.com.br"
                    required
                  />

                  {isCreate && form.role_user === "USER" && (
                    <small>
                      A empresa será identificada automaticamente pelo domínio
                      do e-mail.
                    </small>
                  )}

                  {isCreate && form.role_user === "SELLER" && (
                    <small>
                      As empresas atendidas serão atribuídas posteriormente pelo
                      gerenciamento de permissões.
                    </small>
                  )}

                  {isEdit && user?.role_user === "USER" && (
                    <small>
                      O domínio do e-mail deve permanecer vinculado à mesma
                      empresa.
                    </small>
                  )}

                  {isEdit && user?.role_user === "SELLER" && (
                    <small>
                      As empresas vinculadas ao vendedor são gerenciadas
                      separadamente nas permissões.
                    </small>
                  )}
                </div>

                {isCreate && (
                  <>
                    <div className={styles.field}>
                      <label htmlFor="password_user">Senha inicial</label>
                      <input
                        id="password_user"
                        name="password_user"
                        type="password"
                        value={form.password_user}
                        onChange={handleChange}
                        placeholder="Mínimo de 8 caracteres"
                        minLength={8}
                        autoComplete="new-password"
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="confirmPassword">Confirmar senha</label>
                      <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        placeholder="Digite a senha novamente"
                        minLength={8}
                        autoComplete="new-password"
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="role_user">Perfil de acesso</label>
                      <select
                        id="role_user"
                        name="role_user"
                        value={form.role_user}
                        onChange={handleChange}
                      >
                        <option value="USER">Usuário</option>
                        <option value="SELLER">Vendedor</option>

                        {isMaster && (
                          <option value="ADMIN">Administrador</option>
                        )}
                      </select>
                    </div>
                  </>
                )}

                {isEdit && (
                  <div className={styles.field}>
                    <label>Perfil de acesso</label>
                    <input type="text" value={user?.role_user || ""} disabled />
                    <small>
                      O perfil não pode ser alterado nesta operação.
                    </small>
                  </div>
                )}

                <div className={styles.field}>
                  <label htmlFor="id_region">Região</label>
                  <select
                    id="id_region"
                    name="id_region"
                    value={form.id_region}
                    onChange={handleChange}
                    required
                    disabled={regionsLoading}
                  >
                    <option value="">
                      {regionsLoading
                        ? "Carregando regiões..."
                        : "Selecione uma região"}
                    </option>

                    {regions.map((region) => (
                      <option key={region.id_region} value={region.id_region}>
                        {region.name_region}
                      </option>
                    ))}
                  </select>

                  {!regionsLoading && regions.length === 0 && (
                    <small className={styles.warningText}>
                      Não existem regiões ativas disponíveis. Cadastre ou ative
                      uma região antes de continuar.
                    </small>
                  )}
                </div>
              </>
            )}
          </div>

          <footer className={styles.modalFooter}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={
                loading ||
                (!isPassword && (regionsLoading || regions.length === 0))
              }
            >
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default UsersModel;
