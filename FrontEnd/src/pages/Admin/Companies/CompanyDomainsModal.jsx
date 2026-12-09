import { useCallback, useEffect, useState } from "react";
import {
  X,
  Plus,
  Globe,
  RefreshCw,
  Power,
  PowerOff,
  AlertCircle,
} from "lucide-react";

import api from "../../../services/api";
import styles from "./CompanyDomainsModal.module.css";

export default function CompanyDomainsModal({ company, onClose }) {
  const [domains, setDomains] = useState([]);
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDomains = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/api/companies/${company.id_company}/domains`,
      );

      setDomains(response.data?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Não foi possível carregar os domínios.",
      );
    } finally {
      setLoading(false);
    }
  }, [company.id_company]);

  useEffect(() => {
    loadDomains();
  }, [loadDomains]);

  async function handleCreate(event) {
    event.preventDefault();

    const normalizedDomain = domain.trim().toLowerCase();

    if (!normalizedDomain) {
      setError("Informe um domínio.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setNotice("");

      await api.post(`/api/companies/${company.id_company}/domains`, {
        domain: normalizedDomain,
      });

      setDomain("");
      setNotice("Domínio cadastrado com sucesso.");

      await loadDomains();
    } catch (err) {
      setError(
        err.response?.data?.message || "Não foi possível cadastrar o domínio.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(item) {
    const action = item.active_domain ? "deactivate" : "activate";

    const actionLabel = item.active_domain ? "desativar" : "ativar";

    const confirmed = window.confirm(
      `Deseja realmente ${actionLabel} o domínio ${item.domain}?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      await api.patch(
        `/api/companies/domains/${item.id_company_domain}/${action}`,
      );

      setNotice(
        `Domínio ${item.active_domain ? "desativado" : "ativado"} com sucesso.`,
      );

      await loadDomains();
    } catch (err) {
      setError(
        err.response?.data?.message || "Não foi possível atualizar o domínio.",
      );
    }
  }

  const activeDomains = domains.filter((item) => item.active_domain).length;

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="domains-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <div className={styles.titleIcon}>
            <Globe size={21} />
          </div>

          <div className={styles.heading}>
            <span>GERENCIAMENTO</span>
            <h2 id="domains-title">Domínios da empresa</h2>
            <p>{company.name_company}</p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </header>

        <div className={styles.content}>
          <form onSubmit={handleCreate} className={styles.form}>
            <label htmlFor="company-domain">Adicionar domínio</label>

            <div className={styles.inputGroup}>
              <input
                id="company-domain"
                type="text"
                value={domain}
                onChange={(event) => setDomain(event.target.value)}
                placeholder="Ex.: empresa.com.br"
                maxLength={255}
                autoComplete="off"
              />

              <button type="submit" disabled={saving}>
                <Plus size={17} />
                {saving ? "Adicionando..." : "Adicionar"}
              </button>
            </div>

            <small>
              Informe somente o domínio, sem @ ou endereço de e-mail.
            </small>
          </form>

          {error && (
            <div className={styles.error}>
              <AlertCircle size={17} />
              <span>{error}</span>
              <button type="button" onClick={() => setError("")}>
                ×
              </button>
            </div>
          )}

          {notice && (
            <div className={styles.notice}>
              {notice}
              <button type="button" onClick={() => setNotice("")}>
                ×
              </button>
            </div>
          )}

          <div className={styles.listHeader}>
            <div>
              <h3>Domínios cadastrados</h3>
              <p>
                {activeDomains} ativos de {domains.length} cadastrados
              </p>
            </div>

            <button
              type="button"
              className={styles.refreshButton}
              onClick={loadDomains}
              disabled={loading}
              title="Atualizar domínios"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          {loading ? (
            <div className={styles.state}>
              <RefreshCw className={styles.spinning} size={23} />
              <span>Carregando domínios...</span>
            </div>
          ) : domains.length === 0 ? (
            <div className={styles.state}>
              <Globe size={30} />
              <strong>Nenhum domínio cadastrado</strong>
              <span>Adicione o primeiro domínio desta empresa.</span>
            </div>
          ) : (
            <div className={styles.domainList}>
              {domains.map((item) => (
                <article
                  key={item.id_company_domain}
                  className={styles.domainItem}
                >
                  <div className={styles.domainInfo}>
                    <div className={styles.globeIcon}>
                      <Globe size={18} />
                    </div>

                    <div>
                      <strong>{item.domain}</strong>
                      <span>ID #{item.id_company_domain}</span>
                    </div>
                  </div>

                  <div className={styles.domainActions}>
                    <span
                      className={`${styles.status} ${
                        item.active_domain ? styles.active : styles.inactive
                      }`}
                    >
                      {item.active_domain ? "Ativo" : "Inativo"}
                    </span>

                    <button
                      type="button"
                      className={
                        item.active_domain
                          ? styles.deactivateButton
                          : styles.activateButton
                      }
                      onClick={() => handleToggleStatus(item)}
                      title={
                        item.active_domain
                          ? "Desativar domínio"
                          : "Ativar domínio"
                      }
                    >
                      {item.active_domain ? (
                        <PowerOff size={16} />
                      ) : (
                        <Power size={16} />
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <footer className={styles.footer}>
          <button type="button" onClick={onClose}>
            Fechar
          </button>
        </footer>
      </section>
    </div>
  );
}
