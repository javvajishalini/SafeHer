import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { journeyService, type ReverseTrackingData } from '../services/journey.service';
import { LiveJourneyMap } from '../components/LiveJourneyMap';
import {
  Navigation,
  MapPin,
  Clock,
  RefreshCw,
  AlertTriangle,
  ExternalLink,
  History,
  ShieldCheck,
  PhoneCall
} from 'lucide-react';

export const GuardianTrackPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<ReverseTrackingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTelemetry = async () => {
    if (!token) return;
    try {
      const res = await journeyService.getReverseTracking(token);
      setData(res);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Reverse tracking link is invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTelemetry();
    const timer = setInterval(loadTelemetry, 20000);
    return () => clearInterval(timer);
  }, [token]);

  if (loading) {
    return (
      <div className="container" style={{ maxWidth: '920px', padding: '4rem 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>Loading Guardian Reverse Tracking telemetry...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container" style={{ maxWidth: '640px', padding: '4rem 1.5rem' }}>
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', border: '1px solid var(--danger-border)' }}>
          <AlertTriangle size={40} color="var(--error)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ margin: '0 0 0.5rem', color: 'var(--text-main)' }}>Tracking Session Unavailable</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{error}</p>
          <Link to="/" className="btn btn-primary" style={{ width: 'auto', padding: '0.75rem 1.5rem' }}>
            Go to SafeHer Home
          </Link>
        </div>
      </div>
    );
  }

  const isOverdue = data.status === 'OVERDUE';

  return (
    <div className="container" style={{ maxWidth: '980px', padding: '2.5rem 1.5rem' }}>
      <div className="card" style={{
        padding: '2rem',
        border: isOverdue ? '2px solid var(--error)' : '1px solid var(--primary-border)',
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.22rem 0.75rem', borderRadius: '9999px', background: isOverdue ? 'var(--danger-soft)' : 'var(--primary-soft)', color: isOverdue ? 'var(--error)' : 'var(--primary)', fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              <ShieldCheck size={14} /> Guardian Reverse Tracking • {data.status}
            </div>
            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {data.title}
            </h1>
            <p style={{ margin: '0.35rem 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              From <strong>{data.startLocation?.address || 'Origin'}</strong> to <strong>{data.destination?.address || 'Destination'}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={loadTelemetry}
              className="btn"
              style={{ width: 'auto', padding: '0.55rem 1rem', background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-main)', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 700 }}
            >
              <RefreshCw size={14} /> Refresh Live Fix
            </button>
            <a
              href="tel:112"
              className="btn btn-danger"
              style={{ width: 'auto', padding: '0.55rem 1rem', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 700 }}
            >
              <PhoneCall size={14} /> Call Police (112)
            </a>
          </div>
        </div>

        {/* Last Safe Moment */}
        {data.lastSafeMoment && (
          <div style={{
            background: isOverdue ? 'var(--danger-soft)' : 'var(--bg-secondary)',
            border: isOverdue ? '1px solid var(--danger-border)' : '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            marginBottom: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <strong style={{ color: isOverdue ? 'var(--error)' : 'var(--primary)', fontSize: '0.95rem' }}>
                Last Safe Moment Reconstruction
              </strong>
              {data.lastSafeMoment.mapsUrl && (
                <a href={data.lastSafeMoment.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <ExternalLink size={14} /> Open in Google Maps
                </a>
              )}
            </div>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem', color: 'var(--text-main)' }}>
              {data.lastSafeMoment.summary}
              {data.lastSafeMoment.timestamp ? ` (${new Date(data.lastSafeMoment.timestamp).toLocaleString()})` : ''}
            </p>
          </div>
        )}

        <LiveJourneyMap
          startCoords={data.startLocation?.latitude && data.startLocation?.longitude ? [data.startLocation.latitude, data.startLocation.longitude] : undefined}
          destCoords={data.destination?.latitude && data.destination?.longitude ? [data.destination.latitude, data.destination.longitude] : undefined}
          currentCoords={data.lastLatitude && data.lastLongitude ? [data.lastLatitude, data.lastLongitude] : undefined}
          breadcrumbs={data.breadcrumbs}
          startAddress={data.startLocation?.address}
          destAddress={data.destination?.address}
          height="360px"
        />
      </div>

      {/* Reverse Breadcrumb Trail */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <History size={18} color="var(--primary)" /> Reversed GPS Trail (Most Recent Checkpoints First)
        </h2>
        {data.reversedTrail.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No GPS telemetry breadcrumbs have been transmitted yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {data.reversedTrail.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', padding: '0.7rem 1rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.9rem' }}>
                  <MapPin size={16} color="var(--error)" />
                  <strong style={{ color: 'var(--text-main)' }}>{item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}</strong>
                  {item.note && <span style={{ color: 'var(--text-muted)' }}>— {item.note}</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', fontSize: '0.82rem' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={13} /> {new Date(item.recordedAt).toLocaleString()}
                  </span>
                  <a href={item.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>
                    Google Maps ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

