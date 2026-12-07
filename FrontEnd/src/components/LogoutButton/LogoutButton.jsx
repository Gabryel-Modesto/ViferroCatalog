import { useState } from "react";
import { createPortal } from "react-dom";
import { LogOut, X, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import styles from "./LogoutButton.module.css";

function LogoutButton() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");

    setIsOpen(false);
    navigate("/login", { replace: true });
  }

  return (
    <>
      <button
        type="button"
        className={styles.logoutButton}
        onClick={() => setIsOpen(true)}
      >
        <LogOut size={17} />
        <span>Sair</span>
      </button>

      {isOpen &&
        createPortal(
          <div className={styles.overlay} onClick={() => setIsOpen(false)}>
            <div
              className={styles.modal}
              role="dialog"
              aria-modal="true"
              aria-labelledby="logout-title"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setIsOpen(false)}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>

              <div className={styles.iconWrapper}>
                <AlertTriangle size={27} />
              </div>

              <h2 id="logout-title">Deseja sair do sistema?</h2>

              <p>
                Tem certeza de que deseja encerrar sua sessão? Você precisará
                entrar novamente para acessar sua conta.
              </p>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setIsOpen(false)}
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  className={styles.confirmButton}
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  Sim, sair
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export default LogoutButton;
