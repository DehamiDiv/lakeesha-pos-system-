import React from 'react';
import { Navigate } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const currentUser = mockApi.getCurrentUser();

  if (!currentUser) {
    // User is not authenticated, redirect to login
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // User role is not authorized for this route
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <div className="card text-center" style={{ maxWidth: '400px', width: '100%', padding: '2.5rem' }}>
          <div style={{ fontSize: '3.5rem', color: 'var(--danger)', marginBottom: '1rem' }}>⚠️</div>
          <h2 className="card-title" style={{ color: 'var(--danger)' }}>Access Denied</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Your account role <strong>({currentUser.role})</strong> does not have permission to view this section.
          </p>
          <a href="/dashboard" className="btn btn-primary" style={{ width: '100%' }}>Go to POS Dashboard</a>
        </div>
      </div>
    );
  }

  // Authorized, render the child component
  return children;
};

export default ProtectedRoute;
