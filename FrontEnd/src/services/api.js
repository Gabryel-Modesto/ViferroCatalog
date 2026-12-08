import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
});

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
}

// Adiciona o JWT automaticamente às requisições.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Trata sessões inválidas.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const requestUrl = error.config?.url || "";

    const token = localStorage.getItem("token");

    const isLoginRequest = requestUrl.includes("/auth/login");

    // Token inválido ou expirado em uma requisição autenticada.
    const isInvalidToken = status === 401 && !isLoginRequest && Boolean(token);

    // Conta desativada pelo administrador.
    const isInactiveUser = status === 403 && message === "Usuário desativado";

    if (isInvalidToken || isInactiveUser) {
      clearSession();

      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    return Promise.reject(error);
  },
);

export default api;
