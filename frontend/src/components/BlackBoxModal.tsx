import React, { useEffect, useState } from 'react';
import {
  type BlackBoxData,
  journeyService
} from '../services/journey.service';
import { sosService } from '../services/sos.service';
import { LiveJourneyMap } from './LiveJourneyMap';
import { useToast } from '../context/ToastContext';
import {
  ShieldAlert,
  MapPin,
  Clock,
  Navigation,
  Copy,
  ExternalLink,
  X,
  Activity,
  History,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface BlackBoxModalProps {
  type: 'JOURNEY' | 'SOS';
  targetId: number;
  onClose: () => void;
}

export const BlackBoxModal: React.FC<BlackBoxModalProps> = ({ type, targetId, onClose }) => {
  const { success, error: toastError } = useToast();
  const [data, setData] = useState<BlackBoxData | null>(null);
  const [loading, setLoading] = useState(true);
  const [trailOrder, setTrailOrder] = useState<'REVERSE' | 'CHRONOLOGICAL'>('REVERSE');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = type === 'JOURNEY'
          ? await journeyService.getBlackBox(targetId)
          : await sosService.getBlackBox(targetId);
        if (active) setData(res);
      } catch (err: any) {
        if (active) {
          toastError(err.response?.data?.message || 'Unable to load Emergency Digital Black Box');
          onClose();
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [type, targetId]);

  const copyTrackingLink = () => {
    if (!data?.trackingToken) return;
    const url = `${window.location.origin}/track/${data.trackingToken}`;
    navigator.clipboard.writeText(url);
    success('Guardian Reverse Tracking link copied to clipboard.');
  };

  const displayedBreadcrumbs = data
    ? (trailOrder === 'REVERSE' ? data.reversedTrail : data.breadcrumbs)
    : [];

  const categoryColor = (cat: string) => {
    switch (cat) {
      case 'SOS': return { bg: 'var(--danger-soft)', color: 'var(--error)', border: 'var(--danger-border)' };
      case 'GPS': return { bg: 'var(--info-soft)', color: 'var(--info)', border: 'var(--info-border)' };
      case 'NOTIFICATION': return { bg: 'var(--success-soft)', color: 'var(--success)', border: 'var(--success-border)' };
      default: return { bg: 'var(--primary-soft)', color: 'var(--primary)', border: 'var(--primary-border)' };
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 23, 42, 0.72)',
      backdropFilter: 'blur(6px)',
      zIndex: 1200,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.25rem'
    }}>
      <div className="card animate-slide-up" style={{
        width: '100%',
        maxWidth: '920px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '2rem',
        borderRadius: '18px',
        border: '1px solid var(--primary-border)'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.2rem 0.7rem', borderRadius: '9999px', background: 'var(--primary-soft)', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.45rem' }}>
              <Activity size={13} /> Emergency Digital Black Box
            </div>
            <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {loading ? 'Reconstructing Telemetry...' : data?.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Digital Black Box"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.5rem', cursor: 'pointer', color: 'var(--text-main)' }}
          >
            <X size={20} />
          </button>
        </div>

        {loading || !data ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Reconstructing Last Safe Moment, GPS breadcrumbs, and alert audit trail...
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Last Safe Moment Reconstruction */}
            <div style={{
              background: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              borderLeft: '4px solid var(--error)',
              borderRadius: '12px',
              padding: '1.2rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: 'var(--error)', fontSize: '1rem' }}>
                  <AlertTriangle size={18} /> Last Safe Moment Reconstruction
                </div>
                {data.lastSafeMoment?.mapsUrl && (
                  <a
                    href={data.lastSafeMoment.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                    style={{ width: 'auto', padding: '0.35rem 0.85rem', fontSize: '0.82rem', background: 'var(--card-bg)', color: 'var(--primary)', border: '1px solid var(--primary-border)', gap: '0.35rem', fontWeight: 700 }}
                  >
                    <ExternalLink size={14} /> Open Verified Point
                  </a>
                )}
              </div>
              <p style={{ margin: '0 0 0.5rem', fontSize: '0.92rem', color: 'var(--text-main)', fontWeight: 600 }}>
                {data.lastSafeMoment?.summary}
              </p>
              {data.lastSafeMoment?.latitude != null && data.lastSafeMoment?.longitude != null && (
                <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  <span><strong>Coordinates:</strong> {data.lastSafeMoment.latitude.toFixed(6)}, {data.lastSafeMoment.longitude.toFixed(6)}</span>
                  {data.lastSafeMoment.accuracy != null && <span><strong>Accuracy:</strong> ±{Math.round(data.lastSafeMoment.accuracy)}m</span>}
                  {data.lastSafeMoment.timestamp && <span><strong>Timestamp:</strong> {new Date(data.lastSafeMoment.timestamp).toLocaleString()}</span>}
                </div>
              )}
            </div>

            {/* Shareable Reverse Tracking Link */}
            {data.trackingToken && (
              <div style={{
                background: 'var(--primary-soft)',
                border: '1px solid var(--primary-border)',
                borderRadius: '12px',
                padding: '1rem 1.2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase' }}>
                    Guardian Reverse Tracking Link
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                    {window.location.origin}/track/{data.trackingToken}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={copyTrackingLink}
                    className="btn btn-primary"
                    style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.85rem', gap: '0.35rem' }}
                  >
                    <Copy size={14} /> Copy Link
                  </button>
                  <a
                    href={`/track/${data.trackingToken}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                    style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.85rem', background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-main)', gap: '0.35rem' }}
                  >
                    <ExternalLink size={14} /> Preview
                  </a>
                </div>
              </div>
            )}

            {/* Breadcrumb Trail Map */}
            {data.breadcrumbs.length > 0 && (
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.65rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Navigation size={16} color="var(--primary)" /> Recorded Telemetry Trail ({data.breadcrumbs.length} fixes)
                </h3>
                <LiveJourneyMap
                  breadcrumbs={data.breadcrumbs}
                  currentCoords={
                    data.lastSafeMoment?.latitude != null && data.lastSafeMoment?.longitude != null
                      ? [data.lastSafeMoment.latitude, data.lastSafeMoment.longitude]
                      : undefined
                  }
                  height="260px"
                />
              </div>
            )}

            {/* Reversed / Chronological Breadcrumb History */}
            <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '1.15rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
                <h3 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <History size={16} color="var(--primary)" /> Reverse Tracking Breadcrumbs
                </h3>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => setTrailOrder('REVERSE')}
                    className="btn"
                    style={{
                      width: 'auto', padding: '0.3rem 0.7rem', fontSize: '0.78rem', fontWeight: 700,
                      background: trailOrder === 'REVERSE' ? 'var(--primary)' : 'var(--card-bg)',
                      color: trailOrder === 'REVERSE' ? 'white' : 'var(--text-main)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    Reverse (Latest First)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrailOrder('CHRONOLOGICAL')}
                    className="btn"
                    style={{
                      width: 'auto', padding: '0.3rem 0.7rem', fontSize: '0.78rem', fontWeight: 700,
                      background: trailOrder === 'CHRONOLOGICAL' ? 'var(--primary)' : 'var(--card-bg)',
                      color: trailOrder === 'CHRONOLOGICAL' ? 'white' : 'var(--text-main)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    Chronological
                  </button>
                </div>
              </div>

              {displayedBreadcrumbs.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  No GPS breadcrumbs captured yet for this session.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '210px', overflowY: 'auto' }}>
                  {displayedBreadcrumbs.map((b) => (
                    <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', background: 'var(--card-bg)', padding: '0.6rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.84rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MapPin size={14} color="var(--error)" />
                        <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{b.latitude.toFixed(5)}, {b.longitude.toFixed(5)}</span>
                        {b.note && <span style={{ color: 'var(--text-muted)' }}>— {b.note}</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{new Date(b.recordedAt).toLocaleString()}</span>
                        <a href={b.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.78rem', textDecoration: 'none' }}>
                          Maps ↗
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Unified Digital Black Box Event Timeline */}
            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Clock size={16} color="var(--primary)" /> Immutable Forensic Audit Timeline ({data.timeline.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '240px', overflowY: 'auto' }}>
                {data.timeline.map((ev, idx) => {
                  const palette = categoryColor(ev.category);
                  return (
                    <div key={`${ev.category}-${idx}`} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      padding: '0.7rem 0.9rem',
                      borderRadius: '10px',
                      background: 'var(--card-bg)',
                      border: `1px solid ${palette.border}`
                    }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ padding: '0.12rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 800, background: palette.bg, color: palette.color }}>
                            {ev.category}
                          </span>
                          <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{ev.title}</strong>
                          {ev.status && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>[{ev.status}]</span>}
                        </div>
                        {ev.detail && <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{ev.detail}</div>}
                      </div>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {ev.timestamp ? new Date(ev.timestamp).toLocaleString() : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

