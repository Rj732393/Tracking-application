// src/pages/StaffDashboard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  staffGetShipment, staffUpdateStatus,
  staffCheckTrackingId, staffGenerateTrackingId, staffCreateShipment,
  staffGetBranchShipments,
} from '../utils/api';
import { Search, LogOut, Package, RefreshCw, Copy, CheckCircle, XCircle, Zap, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
const STATUS_OPTIONS = [
  'Shipment Received', 'In Transit', 'Shipment Received at Warehouse', 'Out for Delivery',
  'Delivered', 'Failed Delivery', 'Returned',
];

const badgeClass = (status) => {
  const map = {
    'Shipment Received': 'badge-received', 'In Transit': 'badge-transit', 
    'Shipment Received at Warehouse' : 'badge-warehouse',
    'Out for Delivery': 'badge-out', 'Delivered': 'badge-delivered',
    'Failed Delivery': 'badge-failed', 'Returned': 'badge-returned',
  };
  return map[status] || 'badge-received';
};

// ─── Create Shipment Panel ───────────────────────────────────────────────────
function CreateShipmentPanel() {
  // Step 1: tracking ID entry + check
  // Step 2: fill shipment form
  const [step, setStep] = useState(1);
  const [trackingId, setTrackingId]   = useState('');
  const [checking, setChecking]       = useState(false);
  const [generating, setGenerating]   = useState(false);
  const [idConfirmed, setIdConfirmed] = useState(false);
  const [copied, setCopied]           = useState(false);
  const [submitting, setSubmitting]   = useState(false);
  const [created, setCreated]         = useState(''); // final created ID

  const [form, setForm] = useState({
    senderName: '', senderPhone: '', senderAddress: '',
    receiverName: '', receiverPhone: '', receiverAddress: '',
    weight: '', description: '',
  });

  const f = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Check if custom ID is available
  const handleCheck = async () => {
    if (!trackingId.trim()) { toast.error('Tracking ID daalo pehle.'); return; }
    setChecking(true); setIdConfirmed(false);
    try {
      const res = await staffCheckTrackingId(trackingId.trim().toUpperCase());
      if (res.data.available) {
        setTrackingId(res.data.trackingId);
        setIdConfirmed(true);
        toast.success('ID available hai! Ab shipment details bharo.');
      } else {
        toast.error(res.data.message);
        setIdConfirmed(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check failed.');
    } finally { setChecking(false); }
  };

  // Auto-generate unique ID
  const handleAutoGenerate = async () => {
    setGenerating(true); setIdConfirmed(false);
    try {
      const res = await staffGenerateTrackingId();
      setTrackingId(res.data.trackingId);
      setIdConfirmed(true);
      toast.success(`Generated: ${res.data.trackingId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed.');
    } finally { setGenerating(false); }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(trackingId).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    });
  };

  // Submit shipment
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.senderName || !form.receiverName || !form.receiverAddress) {
      toast.error('Sender name, Receiver name aur Address required hain.'); return;
    }
    setSubmitting(true);
    try {
      await staffCreateShipment({ trackingId, ...form });
      setCreated(trackingId);
      toast.success(`Shipment created! ID: ${trackingId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Shipment create failed.');
    } finally { setSubmitting(false); }
  };

  const handleReset = () => {
    setStep(1); setTrackingId(''); setIdConfirmed(false); setCreated('');
    setForm({ senderName: '', senderPhone: '', senderAddress: '', receiverName: '', receiverPhone: '', receiverAddress: '', weight: '', description: '' });
  };

  // ── Success Screen ──
  if (created) return (
    <div className="card" style={{ textAlign: 'center', padding: 40 }}>
      <CheckCircle size={56} color="#16A34A" style={{ margin: '0 auto 16px' }} />
      <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 8 }}>Shipment Created!</h2>
      <div style={{ fontFamily: 'monospace', fontSize: 22, fontWeight: 800, color: '#16A34A', letterSpacing: 2, margin: '12px 0' }}>
        {created}
      </div>
      <p style={{ color: '#6B7280', marginBottom: 24 }}>Yeh Tracking ID customer ko share karo.</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button onClick={() => navigator.clipboard.writeText(created).then(() => toast.success('Copied!'))} className="btn btn-success" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Copy size={15} /> Copy ID
        </button>
        <button onClick={handleReset} className="btn btn-outline">New Shipment</button>
      </div>
    </div>
  );

  return (
    <div className="card">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
        <div style={{ background: '#16A34A', borderRadius: 8, padding: 6 }}><Plus size={18} color="white" /></div>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 18, margin: 0 }}>Create New Shipment</h2>
          <p style={{ fontSize: 12, color: '#6B7280', margin: 0 }}>Pehle Tracking ID set karo, phir details bharo</p>
        </div>
      </div>

      {/* ── STEP 1: Tracking ID ── */}
      <div style={{ background: idConfirmed ? '#F0FDF4' : '#F9FAFB', borderRadius: 12, padding: 16, marginBottom: 20, border: `1.5px solid ${idConfirmed ? '#16A34A' : '#E5E7EB'}` }}>
        <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, color: idConfirmed ? '#16A34A' : '#374151' }}>
          {idConfirmed ? '✅ Tracking ID confirmed' : 'Step 1 — Tracking ID set karo'}
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. PPUL20240528XY01"
            value={trackingId}
            maxLength={20}
            onChange={(e) => { setTrackingId(e.target.value.toUpperCase()); setIdConfirmed(false); }}
            style={{ flex: 1, fontFamily: 'monospace', letterSpacing: 1, fontWeight: 700 }}
            disabled={idConfirmed}
          />
          {!idConfirmed ? (
            <button onClick={handleCheck} className="btn btn-primary" disabled={checking || !trackingId.trim()} style={{ background: '#2563EB', minWidth: 80 }}>
              {checking ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Check'}
            </button>
          ) : (
            <button onClick={() => { setIdConfirmed(false); }} className="btn btn-outline" style={{ minWidth: 80 }}>
              Change
            </button>
          )}
          {idConfirmed && (
            <button onClick={handleCopy} style={{ background: '#16A34A', color: 'white', border: 'none', borderRadius: 8, padding: '0 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13 }}>
              {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>

        {!idConfirmed && (
          <>
            <p style={{ fontSize: 11, color: '#9CA3AF', marginBottom: 10 }}>6–20 characters, A-Z, 0-9 only (e.g. PPUL20240528AB3X)</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0' }}>
              <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
              <span style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>YA AUTO-GENERATE KARO</span>
              <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
            </div>
            <button onClick={handleAutoGenerate} className="btn btn-success btn-full" disabled={generating} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {generating ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Generating...</> : <><Zap size={15} /> Auto-Generate PPUL ID</>}
            </button>
          </>
        )}
      </div>

      {/* ── STEP 2: Shipment Form (only shown after ID confirmed) ── */}
      {idConfirmed && (
        <form onSubmit={handleSubmit}>
          {/* Sender */}
          <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, color: '#374151' }}>Step 2 — Shipment Details</p>
          <div style={{ background: '#F0F9FF', borderRadius: 10, padding: 14, marginBottom: 14 }}>
            <p style={{ fontWeight: 700, fontSize: 13, color: '#0369A1', marginBottom: 10 }}>📦 Sender Info</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Sender Name *</label>
                <input type="text" className="form-input" value={form.senderName} onChange={f('senderName')} required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Sender Phone</label>
                <input type="text" className="form-input" value={form.senderPhone} onChange={f('senderPhone')} />
              </div>
              <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
                <label className="form-label">Sender Address</label>
                <input type="text" className="form-input" value={form.senderAddress} onChange={f('senderAddress')} />
              </div>
            </div>
          </div>

          {/* Receiver */}
          <div style={{ background: '#FFF7ED', borderRadius: 10, padding: 14, marginBottom: 14 }}>
            <p style={{ fontWeight: 700, fontSize: 13, color: '#C2410C', marginBottom: 10 }}>🎯 Receiver Info</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Receiver Name *</label>
                <input type="text" className="form-input" value={form.receiverName} onChange={f('receiverName')} required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Receiver Phone</label>
                <input type="text" className="form-input" value={form.receiverPhone} onChange={f('receiverPhone')} />
              </div>
              <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
                <label className="form-label">Receiver Address *</label>
                <input type="text" className="form-input" value={form.receiverAddress} onChange={f('receiverAddress')} required />
              </div>
            </div>
          </div>

          {/* Package */}
          <div style={{ background: '#F9FAFB', borderRadius: 10, padding: 14, marginBottom: 20 }}>
            <p style={{ fontWeight: 700, fontSize: 13, color: '#374151', marginBottom: 10 }}>📋 Package Info</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Weight (kg)</label>
                <input type="number" className="form-input" value={form.weight} onChange={f('weight')} min="0" step="0.1" />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Description</label>
                <input type="text" className="form-input" value={form.description} onChange={f('description')} placeholder="e.g. Electronics, Documents" />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-success btn-full" disabled={submitting} style={{ fontSize: 15, fontWeight: 700 }}>
            {submitting ? 'Creating...' : `🚀 Create Shipment (${trackingId})`}
          </button>
        </form>
      )}
    </div>
  );
}

// ─── Search & Status Panel ───────────────────────────────────────────────────
function SearchPanel() {
  const [trackingId, setTrackingId] = useState('');
  const [shipment, setShipment]     = useState(null);
  const [loading, setLoading]       = useState(false);
  const [newStatus, setNewStatus]   = useState('');
  const [remarks, setRemarks]       = useState('');
  const [updating, setUpdating]     = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;
    setLoading(true); setShipment(null);
    try {
      const res = await staffGetShipment(trackingId.trim().toUpperCase());
      setShipment(res.data.data);
      setNewStatus(res.data.data.Status);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Shipment not found.');
    } finally { setLoading(false); }
  };

  const handleUpdateStatus = async () => {
    setUpdating(true);
    try {
      await staffUpdateStatus(shipment.TrackingID, { status: newStatus, remarks });
      toast.success('Status updated!');
      const res = await staffGetShipment(shipment.TrackingID);
      setShipment(res.data.data); setRemarks('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally { setUpdating(false); }
  };

  return (
    <>
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontWeight: 800, fontSize: 20, marginBottom: 16 }}>Scan / Enter Tracking ID</h2>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10 }}>
          <input type="text" className="form-input" placeholder="Enter Tracking ID..." value={trackingId}
            onChange={(e) => setTrackingId(e.target.value.toUpperCase())} style={{ flex: 1 }} />
          <button type="submit" className="btn btn-success" disabled={loading}>
            {loading ? <div className="spinner" style={{ width: 18, height: 18 }} /> : <><Search size={16} /> Search</>}
          </button>
        </form>
      </div>

      {shipment && (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontWeight: 800, fontSize: 18 }}>Shipment Details</h3>
              <span className={`badge ${badgeClass(shipment.Status)}`}>{shipment.Status}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[['Tracking ID', shipment.TrackingID],['Receiver', shipment.ReceiverName],['Phone', shipment.ReceiverPhone || '-'],['Address', shipment.ReceiverAddress],['Sender', shipment.SenderName],['Description', shipment.Description || '-']].map(([label, val]) => (
                <div key={label} style={{ background: '#F9FAFB', borderRadius: 8, padding: '10px 12px' }}>
                  <p style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700, textTransform: 'uppercase' }}>{label}</p>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{val}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 16 }}>
              <RefreshCw size={16} style={{ display: 'inline', marginRight: 8, color: '#16A34A' }} />
              Update Status
            </h3>
            <div className="form-group">
              <label className="form-label">New Status</label>
              <select className="form-input form-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Remarks (Optional)</label>
              <textarea className="form-input" rows={3} placeholder="Delivery notes..." value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            </div>
            <button onClick={handleUpdateStatus} className="btn btn-success btn-full" disabled={updating || newStatus === shipment.Status}>
              {updating ? 'Updating...' : 'Update Status'}
            </button>
            {newStatus === shipment.Status && (
              <p style={{ fontSize: 12, color: '#9CA3AF', textAlign: 'center', marginTop: 8 }}>Alag status select karo</p>
            )}
          </div>

          {shipment.timeline?.length > 0 && (
            <div className="card" style={{ marginTop: 16 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Status History</h3>
              <div className="timeline">
                {[...shipment.timeline].reverse().map((log, i) => (
                  <div key={i} className="timeline-item">
                    {i < shipment.timeline.length - 1 && <div className="timeline-line done" />}
                    <div className="timeline-dot done">✓</div>
                    <div className="timeline-content">
                      <p className="timeline-title">{log.Status}</p>
                      {log.Remarks && <p style={{ fontSize: 13, color: '#6B7280' }}>{log.Remarks}</p>}
                      <p className="timeline-time">
                        {new Date(log.UpdatedAt).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          day: 'numeric',
                          month: 'numeric',
                          year: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          second: '2-digit',
                          hour12: true
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}

// ─── Main Staff Dashboard ────────────────────────────────────────────────────
export default function StaffDashboard() {
  const { staff, logoutStaff } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('search');
  const [staffLocation, setStaffLocation] = useState('');
  const [branchShipments, setBranchShipments] = useState([]);

  useEffect(() => {
    const fetchBranchData = async () => {
        try {
          const shipRes = await staffGetBranchShipments();
          setBranchShipments(shipRes.data.data);
        } catch (err) {
          console.error('Branch shipments fetch failed:', err);
        }
      };
      fetchBranchData();
    }, []);

  const handleLogout = () => {
    logoutStaff();
    navigate('/staff/login');
    toast.success('Logged out.');
  };

  const tabs = [
    { key: 'search',  label: 'Search Shipment',    icon: <Search size={15} />,  color: '#16A34A' },
    { key: 'create',  label: 'Create Shipment',     icon: <Plus size={15} />,    color: '#16A34A' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#F9FAFB' }}>
      {/* Top Nav */}
      <div style={{ background: 'white', borderBottom: '1px solid #E5E7EB', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ background: '#16A34A', borderRadius: 8, padding: 6 }}><Package size={18} color="white" /></div>
          <span style={{ fontWeight: 800, fontSize: 18 }}>Patliputra Logistics</span>
          <span style={{ background: '#DCFCE7', color: '#16A34A', borderRadius: 6, padding: '2px 10px', fontSize: 12, fontWeight: 700 }}>Staff Portal</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 14, color: '#374151', fontWeight: 600 }}>👤 {staff?.name}</span>
          {staffLocation && (
              <span style={{
                background: '#DBEAFE', color: '#1D4ED8',
                borderRadius: 6, padding: '2px 10px',
                fontSize: 12, fontWeight: 700
              }}>
                📍 {staffLocation}
              </span>
            )}
          <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{ color: '#EF4444', borderColor: '#EF4444' }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: '32px auto', padding: '0 20px' }}>
        {/* Tab Switcher */}
        <div style={{ display: 'flex', background: 'white', borderRadius: 12, border: '1px solid #E5E7EB', padding: 4, marginBottom: 24, gap: 4 }}>
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              style={{ flex: 1, padding: '10px 0', border: 'none', borderRadius: 9, cursor: 'pointer', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, transition: 'all 0.2s',
                background: activeTab === tab.key ? tab.color : 'transparent',
                color: activeTab === tab.key ? 'white' : '#6B7280',
              }}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'search'   && <SearchPanel />}
        {activeTab === 'create'   && <CreateShipmentPanel />}
        

          {branchShipments.length > 0 && (
            <div className="card" style={{ marginTop: 24 }}>
              <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 16 }}>
                📍 {staffLocation} — Branch Shipments
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {branchShipments.map((s) => (
                  <div key={s.TrackingID} style={{
                    background: '#F9FAFB', borderRadius: 10,
                    padding: '12px 16px', display: 'flex',
                    justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div>
                      <p style={{ fontFamily: 'monospace', fontWeight: 800,
                                  fontSize: 15, color: '#2563EB', margin: 0 }}>
                        {s.TrackingID}
                      </p>
                      <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>
                        {s.ReceiverName} — {s.ReceiverAddress}
                      </p>
                    </div>
                    <span className={`badge ${badgeClass(s.Status)}`}>
                      {s.Status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

      </div>
    </div>
  );
}

// ─── Generate ID Only Panel (no shipment form) ───────────────────────────────
function GenerateIdPanel() {
  const [customId, setCustomId]     = useState('');
  const [checkResult, setCheckResult] = useState(null);
  const [checking, setChecking]     = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied]         = useState(false);

  const handleCheck = async () => {
    if (!customId.trim()) { toast.error('ID daalo.'); return; }
    setChecking(true); setCheckResult(null);
    try {
      const res = await staffCheckTrackingId(customId.trim().toUpperCase());
      setCheckResult(res.data);
      if (!res.data.available) toast.error(res.data.message);
      else toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check failed.');
    } finally { setChecking(false); }
  };

  const handleAutoGenerate = async () => {
    setGenerating(true);
    try {
      const res = await staffGenerateTrackingId();
      setCustomId(res.data.trackingId);
      setCheckResult({ available: true, message: 'Available hai.' });
      toast.success(`Generated: ${res.data.trackingId}`);
    } catch (err) {
      toast.error('Generation failed.');
    } finally { setGenerating(false); }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ background: '#2563EB', borderRadius: 8, padding: 6 }}><Tag size={18} color="white" /></div>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 18, margin: 0 }}>Check / Generate Tracking ID</h2>
          <p style={{ fontSize: 12, color: '#6B7280', margin: 0 }}>Sirf ID verify karna ho toh yahan karo</p>
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label className="form-label">Custom Tracking ID</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="text" className="form-input" placeholder="e.g. PPUL20240528XY01" value={customId} maxLength={20}
            onChange={(e) => { setCustomId(e.target.value.toUpperCase()); setCheckResult(null); }}
            style={{ flex: 1, fontFamily: 'monospace', letterSpacing: 1 }} />
          <button onClick={handleCheck} className="btn btn-primary" disabled={checking || !customId.trim()} style={{ background: '#2563EB', minWidth: 90 }}>
            {checking ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Check'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '12px 0' }}>
        <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
        <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 600 }}>OR</span>
        <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
      </div>

      <button onClick={handleAutoGenerate} className="btn btn-success btn-full" disabled={generating} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
        {generating ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Generating...</> : <><Zap size={16} /> Auto-Generate PPUL ID</>}
      </button>

      {checkResult && (
        <div style={{ padding: '14px 16px', borderRadius: 10, border: `1.5px solid ${checkResult.available ? '#16A34A' : '#EF4444'}`, background: checkResult.available ? '#F0FDF4' : '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {checkResult.available ? <CheckCircle size={20} color="#16A34A" /> : <XCircle size={20} color="#EF4444" />}
            <div>
              <p style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 16, color: checkResult.available ? '#15803D' : '#DC2626', margin: 0, letterSpacing: 1 }}>{customId}</p>
              <p style={{ fontSize: 13, color: checkResult.available ? '#15803D' : '#DC2626', margin: 0 }}>{checkResult.message}</p>
            </div>
          </div>
          {checkResult.available && (
            <button onClick={() => { navigator.clipboard.writeText(customId); setCopied(true); toast.success('Copied!'); setTimeout(() => setCopied(false), 2000); }}
              style={{ background: '#16A34A', color: 'white', border: 'none', borderRadius: 8, padding: '8px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              {copied ? <CheckCircle size={14} /> : <Copy size={14} />} {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}