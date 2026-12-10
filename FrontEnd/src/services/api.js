import axios from "axios";

// Normaliza a URL para evitar duplicidade de /api.
// Exemplo: http://localhost:3000/api -> http://localhost:3000
function normalizeBaseURL(url) {
  return url
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api$/i, "");
}

const baseURL = normalizeBaseURL(
  import.meta.env.VITE_API_URL || "http://localhost:3000",
);

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Recupera o token do armazenamento disponível.
function getStoredToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

// Limpa os dados de autenticação dos dois armazenamentos.
function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
}

// Adiciona o JWT automaticamente às requisições.
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();

    if (token) {
      config.headers = config.headers || {};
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

    const token = getStoredToken();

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
