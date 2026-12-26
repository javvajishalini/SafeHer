import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  volunteerService,
  type VolunteerResponder,
  type EmergencyChecklistItem
} from '../services/volunteer.service';
import { safetyZoneService, type SafetyZone } from '../services/safetyzone.service';
import { useToast } from '../context/ToastContext';
import {
  Users,
  ShieldCheck,
  Building2,
  PhoneCall,
  Navigation,
  MapPin,
  CheckSquare,
  Square,
  Plus,
  Send,
  Lock,
  Mic,
  Activity,
  ShieldAlert
} from 'lucide-react';

export const SupportHub: React.FC = () => {
  const { success, error: toastError, info } = useToast();
  const [responders, setResponders] = useState<VolunteerResponder[]>([]);
  const [zones, setZones] = useState<SafetyZone[]>([]);
  const [checklists, setChecklists] = useState<EmergencyChecklistItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'VERIFIED_VOLUNTEER' | 'SAFE_BUSINESS' | 'INSTITUTIONAL_SECURITY'>('ALL');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [dispatchingId, setDispatchingId] = useState<number | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Transit');

  const loadData = async (coords?: { lat: number; lng: number } | null, filter: string = typeFilter) => {
    setLoading(true);
    try {
      const [respList, zoneList, checklistItems] = await Promise.all([
        volunteerService.listResponders(filter, coords?.lat, coords?.lng),
        safetyZoneService.listZones(),
        volunteerService.getChecklists()
      ]);
      setResponders(respList);
      setZones(zoneList);
      setChecklists(checklistItems);
    } catch (err) {
      toastError('Failed to load Community Support Hub data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserCoords(coords);
          loadData(coords, typeFilter);
        },
        () => loadData(null, typeFilter),
        { timeout: 6000 }
      );
    } else {
      loadData(null, typeFilter);
    }
  }, []);

  useEffect(() => {
    loadData(userCoords, typeFilter);
  }, [typeFilter]);

  const handleDispatchPing = async (responder: VolunteerResponder) => {
    if (!window.confirm(`Send immediate assistance ping to ${responder.fullName}?`)) return;
    setDispatchingId(responder.id);
    try {
      const res = await volunteerService.dispatchPing(responder.id, {
        latitude: userCoords?.lat,
        longitude: userCoords?.lng,
        message: 'SafeHer community responder assistance requested via Support Hub.'
      });
      success(res.message);
    } catch (err) {
      toastError('Unable to send community ping.');
    } finally {
      setDispatchingId(null);
    }
  };

  const handleToggleChecklist = async (id: number) => {
    try {
      const updated = await volunteerService.toggleChecklistItem(id);
      setChecklists((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      toastError('Could not update checklist item.');
    }
  };

  const handleAddChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const created = await volunteerService.addChecklistItem(newTaskTitle.trim(), newTaskCategory);
      setChecklists((prev) => [...prev, created]);
      setNewTaskTitle('');
      success('Checklist item saved.');
    } catch (err) {
      toastError('Failed to save checklist item.');
    }
  };

  const typeBadge = (t: string) => {
    switch (t) {
      case 'SAFE_BUSINESS':
        return { label: 'Safe Business Refuge', bg: 'var(--success-soft)', color: 'var(--success)', border: 'var(--success-border)', icon: <Building2 size={13} /> };
      case 'INSTITUTIONAL_SECURITY':
        return { label: 'Institutional Security', bg: 'var(--primary-soft)', color: 'var(--primary)', border: 'var(--primary-border)', icon: <ShieldCheck size={13} /> };
      default:
        return { label: 'Verified Volunteer', bg: 'var(--accent-soft)', color: 'var(--accent)', border: 'var(--accent-border)', icon: <Users size={13} /> };
    }
  };

  const completedCount = checklists.filter((c) => c.completed).length;

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '1200px', padding: '2.5rem 1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.25rem 0.8rem', borderRadius: '9999px', background: 'var(--primary-soft)', color: 'var(--primary)', border: '1px solid var(--primary-border)', fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.55rem' }}>
            <ShieldCheck size={14} /> Community Safety &amp; Preparedness Hub
          </div>
          <h1 style={{ margin: 0, fontSize: '2.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Volunteer Network, Safe Havens &amp; Readiness
          </h1>
          <p style={{ margin: '0.4rem 0 0', color: 'var(--text-muted)', fontSize: '0.98rem' }}>
            Locate nearby verified volunteers, 24x7 safe businesses, institutional security desks, and manage your emergency readiness checklists.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/journey" className="btn btn-primary" style={{ width: 'auto', padding: '0.7rem 1.25rem', gap: '0.4rem' }}>
            <Navigation size={16} /> Open Smart Journey Map
          </Link>
          <a href="tel:112" className="btn btn-danger" style={{ width: 'auto', padding: '0.7rem 1.25rem', gap: '0.4rem' }}>
            <PhoneCall size={16} /> Dial 112 Police
          </a>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
        {[
          { key: 'ALL', label: 'All Verified Responders' },
          { key: 'VERIFIED_VOLUNTEER', label: 'Verified Volunteers' },
          { key: 'SAFE_BUSINESS', label: 'Safe Businesses' },
          { key: 'INSTITUTIONAL_SECURITY', label: 'Institutional Security' }
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setTypeFilter(f.key as typeof typeFilter)}
            className="btn"
            style={{
              width: 'auto',
              padding: '0.5rem 1rem',
              fontSize: '0.85rem',
              fontWeight: 700,
              background: typeFilter === f.key ? 'var(--primary)' : 'var(--card-bg)',
              color: typeFilter === f.key ? 'white' : 'var(--text-main)',
              border: '1px solid var(--border-color)'
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Two-Column Core Workspace */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.75rem', alignItems: 'start' }}>

        {/* Column 1: Nearby Responders & Dispatch */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Verified Responders &amp; Safe Refuges ({responders.length})
          </h2>

          {loading ? (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading verified network...
            </div>
          ) : (
            responders.map((r) => {
              const badge = typeBadge(r.responderType);
              return (
                <div key={r.id} className="card" style={{ padding: '1.35rem', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                      padding: '0.18rem 0.65rem', borderRadius: '9999px',
                      background: badge.bg, color: badge.color, border: `1px solid ${badge.border}`,
                      fontSize: '0.74rem', fontWeight: 800
                    }}>
                      {badge.icon} {badge.label}
                    </span>
                    {r.distanceKm != null && (
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
                        {r.distanceKm} km away
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.08rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    {r.fullName}
                  </h3>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={14} color="var(--primary)" />
                    <span>{r.area || 'Verified Location'}{r.city ? `, ${r.city}` : ''} • Hours: {r.operatingHours || '24/7'}</span>
                  </div>
                  {r.notes && (
                    <p style={{ margin: '0 0 0.9rem', fontSize: '0.85rem', color: 'var(--text-main)' }}>{r.notes}</p>
                  )}

                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => handleDispatchPing(r)}
                      disabled={dispatchingId === r.id}
                      className="btn btn-danger"
                      style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.84rem', gap: '0.35rem', fontWeight: 700 }}
                    >
                      <Send size={14} /> {dispatchingId === r.id ? 'Sending...' : 'Request Assistance Ping'}
                    </button>
                    {r.phoneNumber && (
                      <a
                        href={`tel:${r.phoneNumber}`}
                        className="btn"
                        style={{ width: 'auto', padding: '0.5rem 0.95rem', fontSize: '0.84rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-main)', gap: '0.35rem', fontWeight: 700 }}
                      >
                        <PhoneCall size={14} color="var(--success)" /> Call
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Column 2: Persisted Emergency Checklists + Evidence Vault + Zone Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Emergency Readiness Checklist */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Emergency Readiness Checklist
              </h2>
              <span className="badge badge-primary">
                {completedCount}/{checklists.length} Ready
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '1rem' }}>
              {checklists.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggleChecklist(item.id)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: '0.65rem', textAlign: 'left',
                    padding: '0.65rem 0.85rem', borderRadius: '10px', cursor: 'pointer',
                    background: item.completed ? 'var(--success-soft)' : 'var(--bg-secondary)',
                    border: item.completed ? '1px solid var(--success-border)' : '1px solid var(--border-color)',
                    color: 'var(--text-main)'
                  }}
                >
                  {item.completed ? <CheckSquare size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} /> : <Square size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />}
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, textDecoration: item.completed ? 'line-through' : 'none' }}>
                      {item.title}
                    </div>
                    <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 700 }}>{item.category}</span>
                  </div>
                </button>
              ))}
            </div>

            <form onSubmit={handleAddChecklist} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add custom safety step..."
                className="input-field"
                style={{ flex: 1, minWidth: '180px' }}
              />
              <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '0.6rem 1rem', gap: '0.35rem' }}>
                <Plus size={15} /> Add
              </button>
            </form>
          </div>

          {/* Evidence Vault & Privacy Controls Quick Access */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Secure Evidence Vault &amp; Privacy Controls
            </h2>
            <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Access your tamper-evident Audio Evidence Vault, Digital Black Box history, and personal GPS sharing controls.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.65rem' }}>
              <Link to="/audio-recording" className="btn" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-main)', gap: '0.45rem', justifyContent: 'flex-start' }}>
                <Mic size={16} color="var(--error)" /> Audio Evidence Vault
              </Link>
              <Link to="/sos-history" className="btn" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-main)', gap: '0.45rem', justifyContent: 'flex-start' }}>
                <Activity size={16} color="var(--primary)" /> SOS Digital Black Box
              </Link>
              <Link to="/profile" className="btn" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-main)', gap: '0.45rem', justifyContent: 'flex-start' }}>
                <Lock size={16} color="var(--primary)" /> Privacy &amp; Profile
              </Link>
              <Link to="/reports" className="btn" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-main)', gap: '0.45rem', justifyContent: 'flex-start' }}>
                <ShieldAlert size={16} color="var(--warning)" /> Incident Reports
              </Link>
            </div>
          </div>

          {/* Registered Safety Zones Summary */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Monitored Geofenced Zones ({zones.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: '220px', overflowY: 'auto' }}>
              {zones.map((z) => {
                const isCaution = z.zoneType === 'CAUTION_CORRIDOR' || z.zoneType === 'HIGH_RISK';
                return (
                  <div key={z.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', padding: '0.5rem 0.75rem', borderRadius: '8px', background: isCaution ? 'var(--danger-soft)' : 'var(--bg-secondary)', border: isCaution ? '1px solid var(--danger-border)' : '1px solid var(--border-color)' }}>
                    <span style={{ fontWeight: 700, color: isCaution ? 'var(--error)' : 'var(--text-main)' }}>
                      {isCaution ? '⚠️' : '🛡️'} {z.name}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {z.city} ({z.radiusMeters}m)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

