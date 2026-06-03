// src/App.js - Main Router
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';  // BrowserRouter hatao
import { Toaster } from 'react-hot-toast';
import { StaffRoute, AdminRoute } from './components/shared/ProtectedRoute';
import CustomerTracking from './pages/CustomerTracking';
import StaffLogin from './pages/StaffLogin';
import StaffDashboard from './pages/StaffDashboard';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import './styles/global.css';

export default function App() {
  return (
    <>  
      <Toaster
        position="top-right"
        toastOptions={{ style: { fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600, fontSize: 14 } }}
      />
      <Routes>
        {/* Public */}
        <Route path="/" element={<CustomerTracking />} />

        {/* Staff */}
        <Route path="/staff/login" element={<StaffLogin />} />
        <Route path="/staff/dashboard" element={<StaffRoute><StaffDashboard /></StaffRoute>} />

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}