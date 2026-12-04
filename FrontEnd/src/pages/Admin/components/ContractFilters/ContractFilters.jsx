import { Search, Filter } from "lucide-react";
import styles from "./ContractFilters.module.css";

function ContractFilters({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  totalResults,
}) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>Todos os contratos</h2>
          <p>Consulte e gerencie os contratos cadastrados.</p>
        </div>

        <span className={styles.resultCount}>{totalResults} resultado(s)</span>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <Search size={19} />

          <input
            type="text"
            placeholder="Buscar por contrato, empresa ou região..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className={styles.filterBox}>
          <Filter size={17} />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="Todos">Todos os status</option>
            <option value="Ativo">Ativo</option>
            <option value="Pendente">Pendente</option>
            <option value="Encerrado">Encerrado</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default ContractFilters;
