// src/components/shared/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Loading spinner while auth state loads from localStorage
const LoadingScreen = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: '#F9FAFB'
  }}>
    <div style={{ textAlign: 'center' }}>
      <div className="spinner" style={{ width: 36, height: 36, margin: '0 auto 12px' }} />
      <p style={{ color: '#6B7280', fontWeight: 600 }}>Loading...</p>
    </div>
  </div>
);

export const StaffRoute = ({ children }) => {
  const { staff, authLoading } = useAuth();
  if (authLoading) return <LoadingScreen />;
  return staff ? children : <Navigate to="/staff/login" replace />;
};

export const AdminRoute = ({ children }) => {
  const { admin, authLoading } = useAuth();
  if (authLoading) return <LoadingScreen />;
  return admin ? children : <Navigate to="/admin/login" replace />;
};