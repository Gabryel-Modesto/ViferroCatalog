import { Routes, Route, Navigate } from "react-router-dom";

import AuthLayout from "./layouts/AuthLayout/AuthLayout";
import MainLayout from "./layouts/MainLayout/MainLayout";
import AdminLayout from "./layouts/AdminLayout/AdminLayout";

// Páginas de autenticação
import Login from "./pages/Login/Login";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import CheckEmail from "./pages/CheckEmail/CheckEmail";
import ResetPassword from "./pages/ResetPassword/ResetPassword";
import PasswordUpdated from "./pages/PasswordUpdated/PasswordUpdated";

// Páginas do cliente
import Contracts from "./pages/Contracts/Contracts";
import Catalog from "./pages/Catalog/Catalog";
import ProductDetails from "./pages/ProductDetails/ProductDetails";
import Account from "./pages/Account/Account";

// Páginas administrativas
import Dashboard from "./pages/Admin/Dashboard/Dashboard";
import Users from "./pages/Admin/Users/Users";
import AdminContracts from "./pages/Admin/Contracts/Contracts";

// Página temporária para telas ainda não desenvolvidas
function AdminPlaceholder({ title }) {
  return (
    <div>
      <h1>{title}</h1>
      <p>Esta página será desenvolvida em breve.</p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Rota inicial */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Páginas públicas de autenticação */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/check-email" element={<CheckEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/password-updated" element={<PasswordUpdated />} />
      </Route>

      {/* Área do cliente */}
      <Route element={<MainLayout />}>
        <Route path="/contracts" element={<Contracts />} />

        <Route path="/contracts/:contractId/products" element={<Catalog />} />

        <Route
          path="/contracts/:contractId/products/:productId"
          element={<ProductDetails />}
        />

        <Route path="/account" element={<Account />} />
      </Route>

      {/* Painel administrativo */}
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<Dashboard />} />

        <Route path="/admin/users" element={<Users />} />

        <Route path="/admin/contracts" element={<AdminContracts />} />

        <Route
          path="/admin/products"
          element={<AdminPlaceholder title="Produtos" />}
        />
      </Route>

      {/* Rota não encontrada */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
