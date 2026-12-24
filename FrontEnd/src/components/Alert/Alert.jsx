import { useEffect } from "react";
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

import styles from "./Alert.module.css";

const alertConfig = {
  success: {
    icon: CheckCircle2,
    role: "status",
  },
  error: {
    icon: AlertCircle,
    role: "alert",
  },
  warning: {
    icon: AlertTriangle,
    role: "alert",
  },
  info: {
    icon: Info,
    role: "status",
  },
};

function Alert({
  type = "info",
  message,
  onClose,
  autoClose = false,
  duration = 4000,
}) {
  const config = alertConfig[type] || alertConfig.info;
  const Icon = config.icon;

  useEffect(() => {
    if (!autoClose || !onClose) return;

    const timer = setTimeout(onClose, duration);

    return () => clearTimeout(timer);
  }, [autoClose, duration, onClose]);

  if (!message) return null;

  return (
    <div
      className={`${styles.alert} ${styles[type] || styles.info}`}
      role={config.role}
      aria-live={config.role === "alert" ? "assertive" : "polite"}
    >
      <Icon size={19} className={styles.icon} />

      <span className={styles.message}>{message}</span>

      {onClose && (
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Fechar mensagem"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default Alert;
