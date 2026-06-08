// src/pages/StaffLogin.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { staffLogin } from '../utils/api';
import { Package, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StaffLogin() {
  const [form, setForm] = useState({ staffId: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { loginStaff } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await staffLogin(form);
      loginStaff(res.data.token, res.data.staff);
      toast.success(`Welcome, ${res.data.staff.name}!`);
      navigate('/staff/dashboard');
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
          <div style={{ background: '#16A34A', borderRadius: 12, padding: 12, display: 'inline-block', marginBottom: 16 }}>
            <Lock size={24} color="white" />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 800 }}>Staff Login</h2>
          <p style={{ color: '#6B7280', fontSize: 14 }}>Patliputra Logistics Staff Portal</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Staff ID / Email</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. STF001 or staff@email.com"
              value={form.staffId}
              onChange={(e) => setForm({ ...form, staffId: e.target.value })}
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
          <button type="submit" className="btn btn-success btn-full" disabled={loading} style={{ marginTop: 8, padding: '12px' }}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: '12px', background: '#F0FDF4', borderRadius: 8, fontSize: 13, color: '#166534' }}>
          <strong>Demo:</strong> STF001 / Staff@123
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <a href="/" style={{ color: '#6B7280', fontSize: 13 }}>← Back to Tracking</a>
        </div>
      </div>
    </div>
  );
}
