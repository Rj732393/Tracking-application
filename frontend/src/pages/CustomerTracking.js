// src/pages/CustomerTracking.js
import React, { useState } from 'react';
import { trackShipment } from '../utils/api';
import { Search, Package, CheckCircle, Clock, Truck, MapPin } from 'lucide-react';

const STATUS_STEPS = ['Shipment Received', 'In Transit', 'Shipment Received at Warehouse', 'Out for Delivery', 'Delivered'];

const getStatusBadge = (status) => {
  const map = {
    'Shipment Received': 'badge-received',
    'In Transit': 'badge-transit',
    'Shipment Received at Warehouse': 'badge-warehouse',
    'Out for Delivery': 'badge-out',
    'Delivered': 'badge-delivered',
    'Failed Delivery': 'badge-failed',
    'Returned': 'badge-returned',
  };
  return map[status] || 'badge-received';
};

const StatusIcon = ({ status }) => {
  if (status === 'Delivered') return <CheckCircle size={14} />;
  if (status === 'In Transit') return <Truck size={14} />;
  if (status === 'Out for Delivery') return <MapPin size={14} />;
  return <Package size={14} />;
};

// ─── Left Side Services Data ───────────────────────────────────────────────
const SERVICES = [
  { icon: '🚚', title: 'Express Delivery', desc: 'Same-day & next-day delivery across Bihar', bg: '#EAF3DE', color: '#3B6D11' },
  { icon: '🏭', title: 'Warehousing', desc: 'Secure storage with inventory management', bg: '#E6F1FB', color: '#185FA5' },
  { icon: '📦', title: 'Bulk Freight', desc: 'Heavy load transport with tracking & safety', bg: '#FAEEDA', color: '#854F0B' },
];

// ─── Right Side USPs Data ──────────────────────────────────────────────────
const USPS = [
  { icon: '📍', title: 'Pan-Bihar Network', desc: '38+ districts covered with last-mile delivery', bg: '#EEEDFE', color: '#534AB7' },
  { icon: '🛡️', title: 'Insured Shipments', desc: 'Full coverage on all parcels up to ₹1 lakh', bg: '#E1F5EE', color: '#0F6E56' },
  { icon: '🕐', title: '24/7 Support', desc: 'Round-the-clock helpline in Hindi & English', bg: '#EAF3DE', color: '#3B6D11' },
];

const ServiceCard = ({ icon, title, desc, bg, color }) => (
  <div style={{
    background: 'white',
    border: '1px solid #F3F4F6',
    borderRadius: 12,
    padding: '12px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  }}>
    <div style={{
      width: 36, height: 36, borderRadius: 8,
      background: bg, display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: 18,
    }}>
      {icon}
    </div>
    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>{title}</p>
    <p style={{ margin: 0, fontSize: 11, color: '#6B7280', lineHeight: 1.5 }}>{desc}</p>
  </div>
);

export default function CustomerTracking() {
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    setLoading(true);
    setError('');
    setShipment(null);

    try {
      const res = await trackShipment(trackingId.trim());
      setShipment(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Shipment not found. Please check your tracking ID.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = shipment ? STATUS_STEPS.indexOf(shipment.currentStatus) : -1;

  return (
    <div
    style={{
      minHeight: '100vh',
      backgroundImage: "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/tracking-bg.png')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', padding: '20px'}}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{ background: '#2563EB', borderRadius: 12, padding: 10 }}>
            <Package size={28} color="white" />
          </div>
          <span style={{ fontSize: 28, fontWeight: 800, color: '#111827' }}>Patliputra Logistics Services LLP</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: '#111827', marginBottom: 8 }}>
          Track Your Shipment
        </h1>
        <p style={{ color: '#041434', fontSize: 16 }}>Enter your tracking ID to get real-time updates</p>
      </div>

      {/* ─── 3-Column Layout ─────────────────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '220px 1fr 220px',
        gap: 24,
        maxWidth: 1100,
        margin: '0 auto',
        alignItems: 'start',
      }}>

        {/* ── LEFT: Services ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#9CA3AF' }}>
            Our Services
          </p>
          {SERVICES.map((s) => (
            <ServiceCard key={s.title} {...s} />
          ))}
        </div>

        {/* ── CENTER: Tracking Form + Results ── */}
        <div>

          {/* Search Box */}
          <div style={{ marginBottom: 24 }}>
            <form onSubmit={handleTrack}>
              <div style={{ display: 'flex', gap: 12, background: 'white', padding: 8, borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter Tracking ID"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
                  style={{ border: 'none', boxShadow: 'none', fontSize: 15 }}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ whiteSpace: 'nowrap', borderRadius: 10, minWidth: 110 }}
                >
                  {loading ? <div className="spinner" style={{ width: 20, height: 20 }} /> : <><Search size={16} /> Track</>}
                </button>
              </div>
            </form>
          </div>

          {/* Error */}
          {error && (
            <div style={{ marginBottom: 24, background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12, padding: '14px 18px', color: '#DC2626', fontSize: 14, fontWeight: 500 }}>
              ⚠️ {error}
            </div>
          )}

          {/* Result */}
          {shipment && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Shipment Info */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <p style={{ fontSize: 12, color: '#6B7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tracking ID</p>
                    <p style={{ fontSize: 20, fontWeight: 800, fontFamily: 'JetBrains Mono, monospace', color: '#2563EB' }}>{shipment.trackingId}</p>
                  </div>
                  <span className={`badge ${getStatusBadge(shipment.currentStatus)}`} style={{ fontSize: 13 }}>
                    <StatusIcon status={shipment.currentStatus} />
                    {shipment.currentStatus}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ background: '#F9FAFB', borderRadius: 8, padding: '10px 12px' }}>
                    <p style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase' }}>Receiver</p>
                    <p style={{ fontWeight: 600, fontSize: 14 }}>{shipment.receiverName}</p>
                    <p style={{ fontSize: 12, color: '#6B7280' }}>{shipment.receiverAddress}</p>
                  </div>
                  {shipment.description && (
                    <div style={{ background: '#F9FAFB', borderRadius: 8, padding: '10px 12px' }}>
                      <p style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase' }}>Contents</p>
                      <p style={{ fontWeight: 600, fontSize: 14 }}>{shipment.description}</p>
                      {shipment.weight && <p style={{ fontSize: 12, color: '#6B7280' }}>{shipment.weight} kg</p>}
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Steps */}
              <div className="card">
                <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Delivery Progress</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 16, left: '12%', right: '12%', height: 2, background: '#E5E7EB', zIndex: 0 }} />
                  {STATUS_STEPS.map((step, i) => {
                    const done = i < currentStepIdx;
                    const active = i === currentStepIdx;
                    return (
                      <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 1, flex: 1 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: done || active ? (active ? '#2563EB' : '#22C55E') : '#E5E7EB',
                          color: done || active ? 'white' : '#9CA3AF',
                          fontWeight: 700, fontSize: 13,
                          boxShadow: active ? '0 0 0 4px rgba(37,99,235,0.15)' : 'none',
                        }}>
                          {done ? '✓' : i + 1}
                        </div>
                        <p style={{ fontSize: 11, textAlign: 'center', color: active ? '#2563EB' : done ? '#16A34A' : '#9CA3AF', fontWeight: active || done ? 700 : 500 }}>
                          {step.replace('Shipment ', '')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Timeline */}
              {shipment.timeline?.length > 0 && (
                <div className="card">
                  <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Status History</h3>
                  <div className="timeline">
                    {shipment.timeline.map((log, i) => (
                      <div key={i} className="timeline-item">
                        {i < shipment.timeline.length - 1 && <div className="timeline-line done" />}
                        <div className="timeline-dot done">✓</div>
                        <div className="timeline-content">
                          <p className="timeline-title">{log.Status}</p>
                          {log.Remarks && <p style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>{log.Remarks}</p>}
                          <p className="timeline-time">
                            {new Date(log.UpdatedAt).toLocaleString('en-IN', {
                              timeZone: 'Asia/Kolkata',
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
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
            </div>
          )}
        </div>

        {/* ── RIGHT: Why Choose Us ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#9CA3AF' }}>
            Why Choose Us
          </p>
          {USPS.map((u) => (
            <ServiceCard key={u.title} {...u} />
          ))}
        </div>

      </div>
      {/* ─── End 3-Column Layout ─────────────────────────────────────────── */}

      {/* Footer Links */}
      <div style={{ textAlign: 'center', marginTop: 40, display: 'flex', justifyContent: 'center', gap: 24 }}>
        <a href="/staff/login" style={{ color: '#45ddeb', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>Staff Portal →</a>
        <a href="/admin/login" style={{ color: '#3aed43', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>Admin Panel →</a>
      </div>

    </div>
  );
}
