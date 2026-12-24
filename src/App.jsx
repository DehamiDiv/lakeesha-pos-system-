import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PosPage from './pages/PosPage';
import CategoriesPage from './pages/CategoriesPage';
import ItemsPage from './pages/ItemsPage';
import StockPage from './pages/StockPage';

// Layout component for authenticated pages, showing the sidebar and responsive container
const AppLayout = () => {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Customer Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Public Staff Login Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes utilizing AppLayout shell */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          {/* Dashboard open to all users */}
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* POS Terminal open to all users */}
          <Route path="/pos" element={<PosPage />} />

          {/* Stock adjustments open to all users */}
          <Route path="/stock" element={<StockPage />} />

          {/* Admin-only Categories management */}
          <Route 
            path="/categories" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CategoriesPage />
              </ProtectedRoute>
            } 
          />

          {/* Admin-only Items Catalog CRUD */}
          <Route 
            path="/items" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ItemsPage />
              </ProtectedRoute>
            } 
          />
        </Route>

        {/* Fallback route - redirect to Landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
