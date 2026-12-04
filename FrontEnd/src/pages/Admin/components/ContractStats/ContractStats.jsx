import { FileText, CheckCircle2, Clock3, XCircle } from "lucide-react";

import styles from "./ContractStats.module.css";

function ContractStats({ contracts }) {
  const stats = [
    {
      label: "Total de contratos",
      value: contracts.length,
      description: "Contratos cadastrados",
      icon: FileText,
      color: "blue",
    },
    {
      label: "Ativos",
      value: contracts.filter((item) => item.status === "Ativo").length,
      description: "Em andamento",
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Pendentes",
      value: contracts.filter((item) => item.status === "Pendente").length,
      description: "Aguardando aprovação",
      icon: Clock3,
      color: "orange",
    },
    {
      label: "Encerrados",
      value: contracts.filter((item) => item.status === "Encerrado").length,
      description: "Fora de vigência",
      icon: XCircle,
      color: "red",
    },
  ];

  return (
    <section className={styles.statsGrid}>
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div className={styles.statCard} key={stat.label}>
            <div className={`${styles.statIcon} ${styles[stat.color]}`}>
              <Icon size={21} />
            </div>

            <div className={styles.statInfo}>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <small>{stat.description}</small>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default ContractStats;
