import { Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import StockPage from "./pages/StockPage";
import ExcludedArticles from "./pages/ExcludedArticles";
import ProtectedRoute from "./component/ProtectedRoute";
import { AuthContext } from "./auth/AuthContext";
import AdminUsers from "./pages/AdminUsers";
import CreateQuotation from "./pages/CreateQuotation";
import QuotationList from "./pages/QuotationList";
import EditQuotation from "./pages/EditQuotation";

export default function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading app...</div>;

  return (
    <Routes>

      {/* Root redirect */}
      <Route
        path="/"
        element={
          user
            ? <Navigate to="/dashboard" replace />
            : <Navigate to="/login" replace />
        }
      />

      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={["ROLE_USER", "ROLE_ADMIN"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Stock (single page CRUD) */}
      <Route
        path="/stock"
        element={
          <ProtectedRoute roles={["ROLE_USER", "ROLE_ADMIN"]}>
            <StockPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/excluded-articles"
        element={
          <ProtectedRoute roles={["ROLE_ADMIN"]}>
            <ExcludedArticles />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute roles={["ROLE_ADMIN"]}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />

      <Route path="/quotation/new" element={<ProtectedRoute><CreateQuotation /></ProtectedRoute>} />
      <Route path="/quotations" element={<ProtectedRoute><QuotationList /></ProtectedRoute>} />
      <Route
        path="/quotation/edit/:id"
        element={
          <ProtectedRoute>
            <EditQuotation />
          </ProtectedRoute>
        }
      />


    </Routes>
  );
}
