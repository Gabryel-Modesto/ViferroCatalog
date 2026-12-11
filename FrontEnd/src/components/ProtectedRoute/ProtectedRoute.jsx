import { Navigate, Outlet, useLocation } from "react-router-dom";

function isTokenExpired(token) {
  try {
    const payload = token.split(".")[1];

    if (!payload) return true;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decodedPayload = JSON.parse(atob(base64));

    if (typeof decodedPayload.exp !== "number") {
      return true;
    }

    return decodedPayload.exp <= Math.floor(Date.now() / 1000);
  } catch {
    return true;
  }
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
}

function ProtectedRoute({ allowedRoles }) {
  const location = useLocation();

  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");

  const storedUser =
    localStorage.getItem("user") || sessionStorage.getItem("user");

  if (!token || !storedUser) {
    clearSession();

    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isTokenExpired(token)) {
    clearSession();

    return <Navigate to="/login" replace />;
  }

  let user;

  try {
    user = JSON.parse(storedUser);
  } catch {
    clearSession();

    return <Navigate to="/login" replace />;
  }

  const role = String(user?.role_user || "").toUpperCase();

  // Todos os perfis válidos do sistema.
  const validRoles = ["MASTER", "ADMIN", "SELLER", "USER"];

  if (!validRoles.includes(role)) {
    clearSession();

    return <Navigate to="/login" replace />;
  }

  // Controle de acesso às áreas restritas.
  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === "MASTER" || role === "ADMIN") {
      return <Navigate to="/admin" replace />;
    }

    return <Navigate to="/contracts" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
