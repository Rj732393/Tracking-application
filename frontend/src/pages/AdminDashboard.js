// src/pages/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  adminGetDashboard, adminGetShipments, adminCreateShipment,
  adminGetStaff, adminCreateStaff, adminUpdateStaff, adminDeleteStaff, adminToggleStaff
} from '../utils/api';
import { Shield, Package, Users, LayoutDashboard, LogOut, Plus, RefreshCw, Edit2, Trash2, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const badgeClass = (status) => {
  const map = { 'Shipment Received': 'badge-received', 'In Transit': 'badge-transit', 'Out for Delivery': 'badge-out', 'Delivered': 'badge-delivered', 'Failed Delivery': 'badge-failed', 'Returned': 'badge-returned' };
  return map[status] || 'badge-received';
};

// ── Dashboard Overview ──────────────────────────────────────────────────────
const DashboardView = ({ stats }) => (
  <div>
    <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 24 }}>Dashboard Overview</h2>
    {stats && (
      <>
        <div className="stat-grid">
          {[
            { label: 'Total Shipments', value: stats.stats.TotalShipments, color: '#2563EB' },
            { label: 'Delivered',       value: stats.stats.Delivered,      color: '#16A34A' },
            { label: 'In Transit',      value: stats.stats.InTransit,      color: '#D97706' },
            { label: 'Out for Delivery',value: stats.stats.OutForDelivery, color: '#DC2626' },
            { label: 'Received',        value: stats.stats.Received,       color: '#7C3AED' },
            { label: 'Total Staff',     value: stats.totalStaff,           color: '#0891B2' },
          ].map(({ label, value, color }) => (
            <div key={label} className="stat-card">
              <div className="stat-number" style={{ color }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Shipments</h3>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Tracking ID</th><th>Receiver</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {stats.recentShipments.map((s) => (
                  <tr key={s.TrackingID}>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: '#2563EB' }}>{s.TrackingID}</td>
                    <td>{s.ReceiverName}</td>
                    <td><span className={`badge ${badgeClass(s.Status)}`}>{s.Status}</span></td>
                    <td style={{ color: '#6B7280', fontSize: 13 }}>{new Date(s.CreatedAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    )}
  </div>
);

// ── Shipments ───────────────────────────────────────────────────────────────
const ShipmentsView = () => {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm] = useState({
    senderName: '', senderPhone: '', senderAddress: '',
    receiverName: '', receiverPhone: '', receiverAddress: '',
    weight: '', description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchShipments = async () => {
    setLoading(true);
    try { const res = await adminGetShipments({ limit: 20 }); setShipments(res.data.data); }
    catch { toast.error('Failed to load shipments.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchShipments(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const res = await adminCreateShipment(form);
      toast.success(`Shipment created! ID: ${res.data.trackingId}`);
      setShowForm(false);
      setForm({ senderName: '', senderPhone: '', senderAddress: '', receiverName: '', receiverPhone: '', receiverAddress: '', weight: '', description: '' });
      fetchShipments();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create.'); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontWeight: 800, fontSize: 24 }}>Shipment Management</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline btn-sm" onClick={fetchShipments}><RefreshCw size={14} /> Refresh</button>
          <button className="btn btn-purple btn-sm" onClick={() => setShowForm(!showForm)}><Plus size={14} /> New Shipment</button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Create New Shipment</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[['senderName','Sender Name','text',true],['senderPhone','Sender Phone','text',false],['receiverName','Receiver Name','text',true],['receiverPhone','Receiver Phone','text',false],['weight','Weight (kg)','number',false],['description','Description','text',false]].map(([field,label,type,required]) => (
                <div key={field} className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">{label}{required && ' *'}</label>
                  <input type={type} className="form-input" value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} required={required} />
                </div>
              ))}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Sender Address</label>
                <input type="text" className="form-input" value={form.senderAddress} onChange={(e) => setForm({ ...form, senderAddress: e.target.value })} />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Receiver Address *</label>
                <input type="text" className="form-input" value={form.receiverAddress} onChange={(e) => setForm({ ...form, receiverAddress: e.target.value })} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button type="submit" className="btn btn-purple" disabled={submitting}>{submitting ? 'Creating...' : 'Create Shipment'}</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Tracking ID</th><th>Sender</th><th>Receiver</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {shipments.map((s) => (
                  <tr key={s.ShipmentID}>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', color: '#7C3AED', fontWeight: 700 }}>{s.TrackingID}</td>
                    <td>{s.SenderName}</td>
                    <td><div>{s.ReceiverName}</div><div style={{ fontSize: 12, color: '#9CA3AF' }}>{s.ReceiverAddress}</div></td>
                    <td><span className={`badge ${badgeClass(s.Status)}`}>{s.Status}</span></td>
                    <td style={{ color: '#6B7280', fontSize: 13 }}>{new Date(s.CreatedAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Staff Management ────────────────────────────────────────────────────────
const StaffView = () => {
  const [staff, setStaff]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editingStaff, setEditingStaff] = useState(null); // staff object being edited
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', department: '', location: '' });
  const [editForm, setEditForm]   = useState({ name: '', email: '', phone: '', department: '', password: '', location: ''  });
  const [submitting, setSubmitting] = useState(false);

  const fetchStaff = async () => {
    setLoading(true);
    try { const res = await adminGetStaff(); setStaff(res.data.data); }
    catch { toast.error('Failed to load staff.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchStaff(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const res = await adminCreateStaff(form);
      toast.success(`Staff created! Code: ${res.data.staffCode}`);
      setShowForm(false);
      setForm({ name: '', email: '', password: '', phone: '', department: '', location: ''  });
      fetchStaff();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create.'); }
    finally { setSubmitting(false); }
  };

  // Open edit modal
  const openEdit = (s) => {
    setEditingStaff(s);
    setEditForm({ name: s.Name, email: s.Email, phone: s.Phone || '', department: s.Department || '', password: '', location: s.location || ''  });
  };

  const handleUpdate = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      // Only send password if filled
      const payload = { ...editForm };
      if (!payload.password) delete payload.password;
      await adminUpdateStaff(editingStaff.StaffID, payload);
      toast.success('Staff updated successfully!');
      setEditingStaff(null);
      fetchStaff();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed.'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`"${s.Name}" ko delete karna chahte hain? Yeh staff inactive ho jayega.`)) return;
    try {
      await adminDeleteStaff(s.StaffID);
      toast.success(`${s.Name} deleted.`);
      fetchStaff();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed.'); }
  };

  const handleToggle = async (id) => {
    try { await adminToggleStaff(id); toast.success('Status updated.'); fetchStaff(); }
    catch { toast.error('Failed to toggle.'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontWeight: 800, fontSize: 24 }}>Staff Management</h2>
        <button className="btn btn-purple btn-sm" onClick={() => setShowForm(!showForm)}><Plus size={14} /> Add Staff</button>
      </div>

      {/* Add Staff Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Add New Staff Member</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[['name','Full Name','text',true],['email','Email','email',true],['password','Password','password',true],['phone','Phone','text',false],['department','Department','text',false]].map(([field,label,type,req]) => (
                <div key={field} className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">{label}{req && ' *'}</label>
                  <input type={type} className="form-input" value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} required={req} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button type="submit" className="btn btn-purple" disabled={submitting}>{submitting ? 'Adding...' : 'Add Staff'}</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingStaff && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: 480, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 800, fontSize: 18 }}>Edit Staff — {editingStaff.StaffCode}</h3>
              <button onClick={() => setEditingStaff(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleUpdate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[['name','Full Name','text'],['email','Email','email'],['phone','Phone','text'],['department','Department','text']].map(([field,label,type]) => (
                  <div key={field} className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">{label}</label>
                    <input type={type} className="form-input" value={editForm[field]} onChange={(e) => setEditForm({ ...editForm, [field]: e.target.value })} />
                  </div>
                ))}
                <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
                  <label className="form-label">New Password <span style={{ color: '#9CA3AF', fontWeight: 400 }}>(khaali chhodo agar change nahi karna)</span></label>
                  <input type="password" className="form-input" placeholder="Leave blank to keep current password" value={editForm.password} onChange={(e) => setEditForm({ ...editForm, password: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button type="submit" className="btn btn-purple" disabled={submitting} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Save size={14} /> {submitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setEditingStaff(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Table */}
      <div className="card">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Code</th><th>Name</th><th>Email</th><th>Department</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s.StaffID}>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: '#7C3AED' }}>{s.StaffCode}</td>
                    <td style={{ fontWeight: 600 }}>{s.Name}</td>
                    <td style={{ color: '#6B7280' }}>{s.Email}</td>
                    <td>{s.Department || '-'}</td>
                    <td>
                      <span className={`badge ${s.IsActive ? 'badge-delivered' : 'badge-failed'}`}>
                        {s.IsActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {/* Edit */}
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => openEdit(s)}
                          style={{ padding: '4px 10px', color: '#2563EB', borderColor: '#2563EB' }}
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </button>
                        {/* Enable / Disable */}
                        <button
                          className={`btn btn-sm ${s.IsActive ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleToggle(s.StaffID)}
                          style={{ padding: '4px 10px' }}
                        >
                          {s.IsActive ? 'Disable' : 'Enable'}
                        </button>
                        {/* Delete */}
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(s)}
                          style={{ padding: '4px 10px', background: '#FEF2F2', color: '#EF4444', borderColor: '#FCA5A5' }}
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main Admin Dashboard ────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminGetDashboard().then((res) => setStats(res.data.data)).catch(() => {});
  }, []);

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
    toast.success('Logged out.');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard',        icon: <LayoutDashboard size={16} /> },
    { id: 'shipments', label: 'Shipments',         icon: <Package size={16} /> },
    { id: 'staff',     label: 'Staff Management',  icon: <Users size={16} /> },
  ];

  return (
    <div className="layout">
      <div className="sidebar">
        <div className="sidebar-logo">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ background: '#7C3AED', borderRadius: 8, padding: 6 }}><Shield size={16} color="white" /></div>
            <span style={{ fontWeight: 800, fontSize: 16 }}>Patliputra Logistics</span>
          </div>
          <span style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Admin Panel</span>
        </div>

        {navItems.map((item) => (
          <button key={item.id} className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`} onClick={() => setActiveTab(item.id)}>
            {item.icon} {item.label}
          </button>
        ))}

        <div style={{ marginTop: 'auto', padding: '16px 20px', borderTop: '1px solid #F3F4F6' }}>
          <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{admin?.name}</p>
          <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 12 }}>{admin?.email}</p>
          <button className="btn btn-outline btn-sm btn-full" style={{ color: '#EF4444', borderColor: '#EF4444' }} onClick={handleLogout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div className="main-content">
        {activeTab === 'dashboard' && <DashboardView stats={stats} />}
        {activeTab === 'shipments' && <ShipmentsView />}
        {activeTab === 'staff'     && <StaffView />}
      </div>
    </div>
  );
}