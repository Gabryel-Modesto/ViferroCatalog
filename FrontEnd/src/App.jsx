import { Routes, Route, Navigate } from "react-router-dom";

import AuthLayout from "./layouts/AuthLayout/AuthLayout";
import MainLayout from "./layouts/MainLayout/MainLayout";
import AdminLayout from "./layouts/AdminLayout/AdminLayout";

import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";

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
import Products from "./pages/Admin/Products/Products";
import Companies from "./pages/Admin/Companies/Companies";
import Regions from "./pages/Admin/Regions/Regions";

function App() {
  return (
    <Routes>
      {/* ROTA INICIAL */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* AUTENTICAÇÃO */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/check-email" element={<CheckEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/password-updated" element={<PasswordUpdated />} />
      </Route>

      {/* ÁREA PRIVADA - TODOS OS PERFIS */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/contracts" element={<Contracts />} />

          <Route path="/contracts/:contractId/products" element={<Catalog />} />

          <Route
            path="/contracts/:contractId/products/:productId"
            element={<ProductDetails />}
          />

          <Route path="/account" element={<Account />} />
        </Route>
      </Route>

      {/* ÁREA ADMINISTRATIVA - MASTER E ADMIN */}
      <Route element={<ProtectedRoute allowedRoles={["MASTER", "ADMIN"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="users" element={<Users />} />
          <Route path="contracts" element={<AdminContracts />} />
          <Route path="products" element={<Products />} />
          <Route path="companies" element={<Companies />} />
          <Route path="regions" element={<Regions />} />

          {/* MINHA CONTA ADMINISTRATIVA */}
          <Route path="account" element={<Account />} />
        </Route>
      </Route>

      {/* ROTA NÃO ENCONTRADA */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
