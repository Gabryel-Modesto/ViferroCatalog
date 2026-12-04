import {
  Building2,
  MapPin,
  CalendarDays,
  FileText,
  Pencil,
  Trash2,
} from "lucide-react";

import styles from "./ContractTable.module.css";

function formatDate(date) {
  if (!date) return "—";

  return new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR");
}

function ContractTable({ contracts, onEdit, onDelete }) {
  return (
    <div className={styles.container}>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Contrato</th>
              <th>Empresa</th>
              <th>Região</th>
              <th>Vigência</th>
              <th>Produtos</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            {contracts.map((contract) => (
              <tr key={contract.id}>
                <td>
                  <strong className={styles.contractNumber}>
                    {contract.number}
                  </strong>
                </td>

                <td>
                  <div className={styles.companyCell}>
                    <span className={styles.companyIcon}>
                      <Building2 size={17} />
                    </span>
                    <strong>{contract.company}</strong>
                  </div>
                </td>

                <td>
                  <span className={styles.regionCell}>
                    <MapPin size={15} />
                    {contract.region}
                  </span>
                </td>

                <td>
                  <div className={styles.dateCell}>
                    <CalendarDays size={15} />
                    <span>
                      {formatDate(contract.startDate)} até{" "}
                      {formatDate(contract.endDate)}
                    </span>
                  </div>
                </td>

                <td>
                  <span className={styles.productCount}>
                    {contract.products} produtos
                  </span>
                </td>

                <td>
                  <span
                    className={`${styles.status} ${
                      contract.status === "Ativo"
                        ? styles.statusActive
                        : contract.status === "Pendente"
                          ? styles.statusPending
                          : styles.statusEnded
                    }`}
                  >
                    <span className={styles.statusDot} />
                    {contract.status}
                  </span>
                </td>

                <td>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      onClick={() => onEdit(contract)}
                      aria-label={`Editar ${contract.number}`}
                      title="Editar contrato"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(contract.id)}
                      aria-label={`Excluir ${contract.number}`}
                      title="Excluir contrato"
                      className={styles.deleteButton}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {contracts.length === 0 && (
              <tr>
                <td colSpan="7">
                  <div className={styles.emptyState}>
                    <FileText size={32} />
                    <strong>Nenhum contrato encontrado</strong>
                    <span>
                      Tente alterar os filtros ou cadastre um novo contrato.
                    </span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ContractTable;
