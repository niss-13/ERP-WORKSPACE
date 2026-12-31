
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DashboardRouter from "./pages/DashboardRouter";
import RoleProtectedRoute from "./components/RoleProtectedRoute";

import Employees from "./pages/Employees";
import Departments from "./pages/Departments";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";
import Purchases from "./pages/Purchases";
import Sales from "./pages/Sales";
import Invoices from "./pages/Invoices";
import Categories from "./pages/Categories";
import ChangePassword from "./pages/ChangePassword";
import UserManagement from "./pages/UserManagement";

import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Login page */}
          <Route path="/login" element={<Login />} />

          {/* Protected application pages */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>

              {/* Pages accessible to all logged-in users */}
              <Route path="/dashboard" element={<DashboardRouter />} />
              <Route path="/products" element={<Products />} />
              <Route path="/change-password" element={<ChangePassword />} />

              {/* Pages accessible only to Admin and Manager */}
              <Route
                element={
                  <RoleProtectedRoute allowedRoles={["Admin", "Manager"]} />
                }
              >
                <Route path="/employees" element={<Employees />} />
                <Route path="/departments" element={<Departments />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/suppliers" element={<Suppliers />} />
                <Route path="/purchases" element={<Purchases />} />
                <Route path="/sales" element={<Sales />} />
                <Route path="/invoices" element={<Invoices />} />
              </Route>

              {/* Pages accessible only to Admin */}
              <Route
                element={<RoleProtectedRoute allowedRoles={["Admin"]} />}
              >
                <Route
                  path="/users"
                  element={<UserManagement />}
                />
              </Route>

            </Route>
          </Route>

          {/* Redirect homepage */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
