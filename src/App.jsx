import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import DeliveryDashboard from './pages/DeliveryDashboard.jsx';
import DeliveryGuysManagement from './pages/DeliveryGuysManagement.jsx';
import CustomerManagement from './pages/CustomerManagement.jsx';
import CustomerAnalyticsDashboard from './pages/CustomerAnalyticsDashboard.jsx';
import UnapprovedCustomerManagement from './pages/UnapprovedCustomerManagement.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();

  // If no user is authenticated, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // User is authenticated, render the children
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/admin"
          element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>}
        />
        <Route
          path="/delivery"
          element={<ProtectedRoute><DeliveryDashboard /></ProtectedRoute>}
        />
        <Route
          path="/delivery-guys"
          element={<ProtectedRoute><DeliveryGuysManagement /></ProtectedRoute>}
        />
        <Route
          path="/customer-management"
          element={<ProtectedRoute><CustomerManagement /></ProtectedRoute>}
        />
        <Route
          path="/unapproved-customers"
          element={<ProtectedRoute><UnapprovedCustomerManagement /></ProtectedRoute>}
        />
        <Route
          path="/customer-analytics"
          element={<ProtectedRoute><CustomerAnalyticsDashboard /></ProtectedRoute>}
        />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
