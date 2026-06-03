// src/pages/CustomerTracking.js
import React, { useState } from 'react';
import { trackShipment } from '../utils/api';
import { Search, Package, CheckCircle, Clock, Truck, MapPin } from 'lucide-react';

const STATUS_STEPS = ['Shipment Received', 'In Transit', 'Out for Delivery', 'Delivered'];

const getStatusBadge = (status) => {
  const map = {
    'Shipment Received': 'badge-received',
    'In Transit': 'badge-transit',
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
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #EFF6FF 0%, #F0FDF4 100%)', padding: '40px 20px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{ background: '#2563EB', borderRadius: 12, padding: 10 }}>
            <Package size={28} color="white" />
          </div>
          <span style={{ fontSize: 28, fontWeight: 800, color: '#111827' }}>Patliputra</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: '#111827', marginBottom: 8 }}>
          Track Your Shipment
        </h1>
        <p style={{ color: '#6B7280', fontSize: 16 }}>Enter your tracking ID to get real-time updates</p>
      </div>

      {/* Search Box */}
      <div style={{ maxWidth: 600, margin: '0 auto 32px' }}>
        <form onSubmit={handleTrack}>
          <div style={{ display: 'flex', gap: 12, background: 'white', padding: 8, borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Enter Tracking ID (e.g. SHIP20240001)"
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
        <div style={{ maxWidth: 600, margin: '0 auto 24px', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12, padding: '14px 18px', color: '#DC2626', fontSize: 14, fontWeight: 500 }}>
          ⚠️ {error}
        </div>
      )}

      {/* Result */}
      {shipment && (
        <div style={{ maxWidth: 600, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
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
                      <p className="timeline-time">{new Date(log.UpdatedAt).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer Links */}
      <div style={{ textAlign: 'center', marginTop: 40, display: 'flex', justifyContent: 'center', gap: 24 }}>
        <a href="/staff/login" style={{ color: '#2563EB', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>Staff Portal →</a>
        <a href="/admin/login" style={{ color: '#7C3AED', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>Admin Panel →</a>
      </div>
    </div>
  );
}
