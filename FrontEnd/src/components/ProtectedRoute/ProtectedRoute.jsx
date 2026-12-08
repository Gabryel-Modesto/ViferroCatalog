import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute({ allowedRoles }) {
  const location = useLocation();

  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  // Sem token, não existe sessão autenticada.
  if (!token || !storedUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  let user;

  try {
    user = JSON.parse(storedUser);
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return <Navigate to="/login" replace />;
  }

  const role = String(user?.role_user || "").toUpperCase();

  const validRoles = ["MASTER", "ADMIN", "USER"];

  // Dados de sessão inválidos.
  if (!validRoles.includes(role)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return <Navigate to="/login" replace />;
  }

  // Verifica se o perfil pode acessar a rota.
  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === "MASTER" || role === "ADMIN") {
      return <Navigate to="/admin" replace />;
    }

    return <Navigate to="/contracts" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
