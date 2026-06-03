// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [staff, setStaff]         = useState(null);
  const [admin, setAdmin]         = useState(null);
  // authLoading: true jab tak localStorage read na ho jaye
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    try {
      const savedStaff = localStorage.getItem('staffUser');
      const savedAdmin = localStorage.getItem('adminUser');
      const staffToken = localStorage.getItem('staffToken');
      const adminToken = localStorage.getItem('adminToken');

      // Token aur user dono hone chahiye — ek bhi missing toh logout
      if (savedStaff && staffToken) setStaff(JSON.parse(savedStaff));
      if (savedAdmin && adminToken) setAdmin(JSON.parse(savedAdmin));
    } catch {
      // Corrupted localStorage — clean karo
      localStorage.clear();
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const loginStaff = (token, userData) => {
    localStorage.setItem('staffToken', token);
    localStorage.setItem('staffUser', JSON.stringify(userData));
    setStaff(userData);
  };

  const loginAdmin = (token, userData) => {
    localStorage.setItem('adminToken', token);
    localStorage.setItem('adminUser', JSON.stringify(userData));
    setAdmin(userData);
  };

  const logoutStaff = () => {
    localStorage.removeItem('staffToken');
    localStorage.removeItem('staffUser');
    setStaff(null);
  };

  const logoutAdmin = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ staff, admin, authLoading, loginStaff, loginAdmin, logoutStaff, logoutAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);