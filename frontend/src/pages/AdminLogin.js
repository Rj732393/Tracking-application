// src/pages/AdminLogin.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminLogin } from '../utils/api';
import { Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await adminLogin(form);
      loginAdmin(res.data.token, res.data.admin);
      toast.success(`Welcome, ${res.data.admin.name}!`);
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{minHeight: '100vh', backgroundImage:"linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/staff-bg.png')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '150px' }}>
      <div  className="card" style={{ width: '100%', maxWidth: 400, background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ background: '#7C3AED', borderRadius: 12, padding: 12, display: 'inline-block', marginBottom: 16 }}>
            <Shield size={24} color="white" />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 800 }}>Admin Login</h2>
          <p style={{ color: '#6B7280', fontSize: 14 }}>Patliputra Logistics Admin Panel</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="admin@patliputralogistics.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-purple btn-full" disabled={loading} style={{ padding: '12px' }}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: '12px', background: '#F5F3FF', borderRadius: 8, fontSize: 13, color: '#5B21B6' }}>
          <strong>Demo:</strong> admin@patliputralogistics.com / Admin@123
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <a href="/" style={{ color: '#6B7280', fontSize: 13 }}>← Back to Tracking</a>
        </div>
      </div>
    </div>
  );
}
