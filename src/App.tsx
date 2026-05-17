import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import AddProduct from './pages/AddProduct';
import EditProduct from './pages/EditProduct';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
import AdminReservation from './pages/AdminReservation'; // 🔥 TAMBAHAN

import Layout from './components/Layout';

import './index.css';

// ================= PROTECTED ROUTE =================
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

// ================= APP =================
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>

            {/* ================= ROOT ================= */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* ================= AUTH ================= */}
            <Route path="/login" element={<Login />} />

            {/* ================= DASHBOARD ================= */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* ================= PRODUCTS ================= */}
            <Route
              path="/products"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Products />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/products/add"
              element={
                <ProtectedRoute>
                  <Layout>
                    <AddProduct />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/products/edit/:id"
              element={
                <ProtectedRoute>
                  <Layout>
                    <EditProduct />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* ================= ORDERS ================= */}
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Orders />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/orders/:id"
              element={
                <ProtectedRoute>
                  <Layout>
                    <OrderDetails />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* ================= REPORTS ================= */}
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Reports />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* ================= RESERVATIONS (🔥 BARU) ================= */}
            <Route
              path="/reservations"
              element={
                <ProtectedRoute>
                  <Layout>
                    <AdminReservation />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* ================= PROFILE ================= */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* ================= FALLBACK ================= */}
            <Route path="*" element={<Navigate to="/login" replace />} />

          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;