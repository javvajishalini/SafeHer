import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { LiveJourneyMap } from '../components/LiveJourneyMap';
import { journeyService, type Journey } from '../services/journey.service';
import { safetyZoneService, type SafetyZoneCheckResult } from '../services/safetyzone.service';
import {
  MapPin,
  Share2,
  Copy,
  ExternalLink,
  Check,
  ShieldCheck,
  Navigation,
  RefreshCw,
  AlertCircle,
  PhoneCall
} from 'lucide-react';

export const LocationShare: React.FC = () => {
  const { success, error: toastError, info } = useToast();
  const [coords, setCoords] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [timestamp, setTimestamp] = useState<string | null>(null);
  const [zoneCheck, setZoneCheck] = useState<SafetyZoneCheckResult | null>(null);
  const [activeJourney, setActiveJourney] = useState<Journey | null>(null);

  useEffect(() => {
    journeyService.getActiveJourney().then(setActiveJourney).catch(() => {});
  }, []);

  const acquireLocation = () => {
    setLoading(true);
    setError('');
    setCopied(false);

    if (!navigator.geolocation) {
      const msg = 'Geolocation is not supported by your current browser.';
      setError(msg);
      toastError(msg);
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({
          lat,
          lng,
          accuracy: pos.coords.accuracy
        });
        setTimestamp(new Date().toLocaleTimeString());
        setLoading(false);
        success(`GPS coordinates locked (accuracy: ±${Math.round(pos.coords.accuracy)}m).`);
        safetyZoneService.checkProximity(lat, lng).then(setZoneCheck).catch(() => {});
      },
      (err) => {
        setLoading(false);
        let msg = 'Location request timed out. Please try again.';
        if (err.code === 1) {
          msg = 'Location access was denied. Please allow location permissions in your browser settings.';
        } else if (err.code === 2) {
          msg = 'Position unavailable. Please ensure GPS / Location Services are enabled on your device.';
        }
        setError(msg);
        toastError(msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const mapsUrl = coords ? `https://www.google.com/maps?q=${coords.lat},${coords.lng}` : '';
  const reverseTrackUrl = activeJourney?.trackingToken
    ? `${window.location.origin}/track/${activeJourney.trackingToken}`
    : '';
  const shareText = coords
    ? `🚨 SafeHer Live Location Update:\nI am sharing my current location for safety.\n📍 Coordinates: ${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}\n🗺️ Map: ${mapsUrl}${reverseTrackUrl ? `\n🛡️ Live Reverse Tracking: ${reverseTrackUrl}` : ''}`
    : '';

  const handleCopy = () => {
    if (!mapsUrl) return;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    success('Google Maps live location link copied to clipboard.');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShare = async () => {
    if (!coords) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My SafeHer Location',
          text: shareText,
          url: reverseTrackUrl || mapsUrl
        });
        info('Location shared successfully.');
      } catch {
        handleCopy();
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '880px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ background: 'var(--success-soft)', color: 'var(--success)', border: '1px solid var(--success-border)', padding: '0.6rem', borderRadius: '12px' }}>
            <MapPin size={26} />
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
            Secure Location Sharing
          </h1>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '0.35rem' }}>
          Acquire your high-accuracy GPS coordinates on demand, view nearby verified Safe Havens, and share live tracking links with trusted guardians.
        </p>
      </div>

      {/* Privacy Notice */}
      <div style={{
        background: 'var(--success-soft)',
        border: '1px solid var(--success-border)',
        borderRadius: '14px',
        padding: '1rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '0.9rem'
      }}>
        <ShieldCheck size={20} color="var(--success)" style={{ flexShrink: 0 }} />
        <span>
          <strong>Privacy Guarantee:</strong> SafeHer never silently tracks your background location. Location is only queried when you explicitly press the button below or start a Smart Journey.
        </span>
      </div>

      {/* Active Smart Journey Reverse Tracking Banner */}
      {activeJourney?.trackingToken && (
        <div style={{
          background: 'var(--primary-soft)',
          border: '1px solid var(--primary-border)',
          borderRadius: '14px',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase' }}>
              Active Smart Journey Reverse Tracking ({activeJourney.title})
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
              {reverseTrackUrl}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(reverseTrackUrl);
                success('Guardian Reverse Tracking link copied!');
              }}
              className="btn btn-primary"
              style={{ width: 'auto', padding: '0.45rem 0.9rem', fontSize: '0.82rem', gap: '0.35rem' }}
            >
              <Copy size={14} /> Copy Reverse Link
            </button>
            <Link
              to={`/track/${activeJourney.trackingToken}`}
              className="btn"
              style={{ width: 'auto', padding: '0.45rem 0.9rem', fontSize: '0.82rem', background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-main)' }}
            >
              Open Live View
            </Link>
          </div>
        </div>
      )}

      {error && (
        <div style={{
          background: 'var(--danger-soft)',
          color: 'var(--error)',
          border: '1px solid var(--danger-border)',
          padding: '1rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Coordinate Card */}
      <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
        {coords ? (
          <div>
            <span className="badge badge-success" style={{ marginBottom: '1rem' }}>
              GPS Location Locked • {timestamp}
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', margin: '1.5rem 0' }}>
              <div style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: '16px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Latitude</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.25rem' }}>
                  {coords.lat.toFixed(6)}°
                </div>
              </div>

              <div style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: '16px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Longitude</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.25rem' }}>
                  {coords.lng.toFixed(6)}°
                </div>
              </div>

              <div style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: '16px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Accuracy Radius</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--success)', marginTop: '0.25rem' }}>
                  ±{Math.round(coords.accuracy || 10)} meters
                </div>
              </div>
            </div>

            {/* Interactive Map with Nearby Safety Zones */}
            <div style={{ margin: '1.5rem 0', textAlign: 'left' }}>
              <LiveJourneyMap
                currentCoords={[coords.lat, coords.lng]}
                showSafetyZones={true}
                height="280px"
              />
            </div>

            {/* Geofence Proximity & Nearby Safe Havens */}
            {zoneCheck && (zoneCheck.insideZones.length > 0 || zoneCheck.nearbySafeHavens.length > 0) && (
              <div style={{
                textAlign: 'left',
                marginBottom: '1.5rem',
                padding: '1rem 1.2rem',
                borderRadius: '12px',
                background: zoneCheck.alertLevel === 'CAUTION' ? 'var(--danger-soft)' : 'var(--bg-secondary)',
                border: zoneCheck.alertLevel === 'CAUTION' ? '1px solid var(--danger-border)' : '1px solid var(--border-color)'
              }}>
                <strong style={{ display: 'block', marginBottom: '0.5rem', color: zoneCheck.alertLevel === 'CAUTION' ? 'var(--error)' : 'var(--text-main)' }}>
                  {zoneCheck.alertLevel === 'CAUTION'
                    ? `⚠️ Caution Corridor Detected: ${zoneCheck.cautionAlerts.map((z) => z.name).join(', ')}`
                    : '🛡️ Nearby Verified Safe Havens & Security Desks'}
                </strong>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  {zoneCheck.nearbySafeHavens.map((h) => (
                    <div key={h.id} style={{ fontSize: '0.82rem', background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.45rem 0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span><strong>{h.name}</strong> ({h.distanceMeters}m)</span>
                      {h.contactPhone && (
                        <a href={`tel:${h.contactPhone}`} style={{ color: 'var(--primary)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                          <PhoneCall size={12} /> {h.contactPhone}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
              <button
                onClick={handleShare}
                className="btn btn-primary"
                style={{ width: 'auto', padding: '0.85rem 1.75rem', gap: '0.5rem' }}
              >
                <Share2 size={18} /> Share Live Location
              </button>

              <button
                onClick={handleCopy}
                className="btn"
                style={{ width: 'auto', padding: '0.85rem 1.75rem', gap: '0.5rem', background: 'var(--card-bg)', border: 'var(--glass-border)' }}
              >
                {copied ? <Check size={18} color="var(--success)" /> : <Copy size={18} />}
                {copied ? 'Copied to Clipboard!' : 'Copy Location Link'}
              </button>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ width: 'auto', padding: '0.85rem 1.75rem', gap: '0.5rem' }}
              >
                <ExternalLink size={18} /> Open in Google Maps
              </a>

              <button
                onClick={acquireLocation}
                className="btn"
                style={{ width: 'auto', padding: '0.85rem 1.25rem', background: 'transparent', border: '1px solid var(--border-color)' }}
                title="Refresh Coordinates"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div style={{ padding: '2rem 1rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--success-soft)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <Navigation size={32} />
            </div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Ready to Acquire Real-Time Location
            </h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 2rem', fontSize: '0.95rem' }}>
              Click the button below to fetch high-precision GPS coordinates, check nearby Safe Havens, and share your live map link.
            </p>

            <button
              onClick={acquireLocation}
              disabled={loading}
              className="btn btn-primary"
              style={{ width: 'auto', padding: '1rem 2.5rem', fontSize: '1.1rem', gap: '0.5rem', margin: '0 auto' }}
            >
              <Navigation size={20} />
              {loading ? 'Acquiring GPS Fix...' : 'Get My Current Location'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
