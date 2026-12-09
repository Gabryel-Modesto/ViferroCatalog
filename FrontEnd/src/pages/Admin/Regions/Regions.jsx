
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import RegionsModel from "./RegionsModel.jsx";
import styles from "./Regions.module.css";

export default function Regions() {
  const [regions, setRegions] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    "Não foi possível realizar a operação. Tente novamente.";

  const loadRegions = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/api/regions");

      setRegions(response.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRegions();
  }, [loadRegions]);

  const totalRegions = regions.length;

  const activeRegions = regions.filter(
    (region) => region.active_region
  ).length;

  const inactiveRegions = totalRegions - activeRegions;

  const filteredRegions = useMemo(() => {
    return regions.filter((region) => {
      const matchesSearch = region.name_region
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && region.active_region) ||
        (statusFilter === "inactive" && !region.active_region);

      return matchesSearch && matchesStatus;
    });
  }, [regions, search, statusFilter]);

  const handleCreate = () => {
    setSelectedRegion(null);
    setIsModalOpen(true);
  };

  const handleEdit = (region) => {
    setSelectedRegion(region);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (region) => {
    const isActive = region.active_region;

    const confirmation = window.confirm(
      `Deseja realmente ${
        isActive ? "desativar" : "ativar"
      } a região "${region.name_region}"?`
    );

    if (!confirmation) return;

    try {
      setError("");
      setNotice("");

      const endpoint = isActive ? "deactivate" : "activate";

      await api.patch(
        `/api/regions/${region.id_region}/${endpoint}`
      );

      setNotice(
        `Região ${isActive ? "desativada" : "ativada"} com sucesso.`
      );

      await loadRegions(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleSaved = async (message) => {
    setIsModalOpen(false);
    setSelectedRegion(null);
    setNotice(message);

    await loadRegions(true);
  };

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>ADMINISTRAÇÃO</span>
          <h1>Regiões</h1>
          <p>
            Gerencie as regiões cadastradas no Viferro Catalog.
          </p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleCreate}
        >
          <span>+</span>
          Nova região
        </button>
      </header>

      {notice && (
        <div className={styles.notice}>
          <span>{notice}</span>
          <button
            onClick={() => setNotice("")}
            aria-label="Fechar aviso"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className={styles.error}>
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            aria-label="Fechar erro"
          >
            ×
          </button>
        </div>
      )}

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>▤</div>
          <div>
            <span>Total de regiões</span>
            <strong>{totalRegions}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.activeIcon}`}>
            ✓
          </div>
          <div>
            <span>Regiões ativas</span>
            <strong>{activeRegions}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.inactiveIcon}`}>
            !
          </div>
          <div>
            <span>Regiões inativas</span>
            <strong>{inactiveRegions}</strong>
          </div>
        </article>
      </section>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <span>⌕</span>
            <input
              type="text"
              placeholder="Pesquisar região..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className={styles.toolbarActions}>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filtrar por status"
            >
              <option value="all">Todos os status</option>
              <option value="active">Ativas</option>
              <option value="inactive">Inativas</option>
            </select>

            <button
              type="button"
              className={styles.refreshButton}
              onClick={() => loadRegions(true)}
              disabled={loading || refreshing}
              title="Atualizar regiões"
            >
              <span className={refreshing ? styles.spinning : ""}>
                ↻
              </span>
            </button>
          </div>
        </div>

        <div className={styles.tableHeader}>
          <div>
            <h2>Regiões cadastradas</h2>
            <span>
              {filteredRegions.length}{" "}
              {filteredRegions.length === 1
                ? "região encontrada"
                : "regiões encontradas"}
            </span>
          </div>
        </div>

        {loading ? (
          <div className={styles.stateMessage}>
            <div className={styles.loader} />
            <p>Carregando regiões...</p>
          </div>
        ) : filteredRegions.length === 0 ? (
          <div className={styles.stateMessage}>
            <span className={styles.emptyIcon}>▤</span>
            <h3>Nenhuma região encontrada</h3>
            <p>
              {search || statusFilter !== "all"
                ? "Tente alterar os filtros da pesquisa."
                : "Cadastre a primeira região para começar."}
            </p>

            {!search && statusFilter === "all" && (
              <button
                type="button"
                className={styles.primaryButton}
                onClick={handleCreate}
              >
                + Nova região
              </button>
            )}
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Região</th>
                  <th>Identificador</th>
                  <th>Status</th>
                  <th className={styles.actionsColumn}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredRegions.map((region) => (
                  <tr key={region.id_region}>
                    <td>
                      <div className={styles.regionName}>
                        <div className={styles.regionAvatar}>
                          {region.name_region?.charAt(0).toUpperCase()}
                        </div>
                        <strong>{region.name_region}</strong>
                      </div>
                    </td>

                    <td>
                      <span className={styles.idText}>
                        #{region.id_region}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`${styles.status} ${
                          region.active_region
                            ? styles.statusActive
                            : styles.statusInactive
                        }`}
                      >
                        <span className={styles.statusDot} />
                        {region.active_region ? "Ativa" : "Inativa"}
                      </span>
                    </td>

                    <td>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={styles.editButton}
                          onClick={() => handleEdit(region)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={
                            region.active_region
                              ? styles.deactivateButton
                              : styles.activateButton
                          }
                          onClick={() => handleToggleStatus(region)}
                        >
                          {region.active_region
                            ? "Desativar"
                            : "Ativar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isModalOpen && (
        <RegionsModel
          region={selectedRegion}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedRegion(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </main>
  );
}
