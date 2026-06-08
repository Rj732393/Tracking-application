// src/utils/api.js - Axios API Instance
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Token auto-attach — staffToken priority for staff routes, adminToken for admin
api.interceptors.request.use((config) => {
  const staffToken = localStorage.getItem('staffToken');
  const adminToken = localStorage.getItem('adminToken');

  // Admin routes → adminToken, baaki sab → staffToken (ya jo bhi ho)
  if (config.url?.startsWith('/admin')) {
    if (adminToken) config.headers.Authorization = `Bearer ${adminToken}`;
  } else {
    const token = staffToken || adminToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 → logout & redirect
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const url = err.config?.url || '';
      if (url.startsWith('/admin')) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
      } else {
        localStorage.removeItem('staffToken');
        localStorage.removeItem('staffUser');
      }
    }
    return Promise.reject(err);
  }
);

// ---- API Functions ----

// Public Tracking
export const trackShipment = (trackingId) => api.get(`/track/${trackingId}`);

// Staff
export const staffLogin       = (data)       => api.post('/staff/login', data);
export const staffGetShipment = (trackingId) => api.get(`/staff/shipment/${trackingId}`);
export const staffUpdateStatus = (trackingId, data) => api.put(`/staff/shipment/${trackingId}/status`, data);
export const staffLogout      = ()           => api.post('/staff/logout');

// Staff Tracking ID Generation
export const staffCheckTrackingId    = (trackingId) => api.post('/staff/tracking/check', { trackingId });
export const staffCreateShipment = (data) => api.post('/staff/shipment/create', data);

export const staffGenerateTrackingId = ()           => api.get('/staff/tracking/generate');

export const staffGetBranchShipments = () =>
  api.get('/staff/branch-shipments');

// Admin
export const adminLogin          = (data)   => api.post('/admin/login', data);
export const adminGetDashboard   = ()       => api.get('/admin/dashboard');
export const adminGetShipments   = (params) => api.get('/admin/shipments', { params });
export const adminCreateShipment = (data)   => api.post('/admin/shipments', data);
export const adminGetStaff       = ()       => api.get('/admin/staff');
export const adminCreateStaff    = (data)   => api.post('/admin/staff', data);
export const adminToggleStaff    = (id)     => api.put(`/admin/staff/${id}/toggle`);
export const adminUpdateStaff    = (id, data) => api.put(`/admin/staff/${id}`, data);
export const adminDeleteStaff    = (id)     => api.delete(`/admin/staff/${id}`);




export default api;