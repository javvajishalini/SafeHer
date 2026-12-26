import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { contactService } from '../services/contact.service';
import { sosService, type SOSResponse, type SOSType } from '../services/sos.service';
import { journeyService, JourneyStatus, type Journey } from '../services/journey.service';
import { ActiveSOSScreen } from '../components/ActiveSOSScreen';
import { BlackBoxModal } from '../components/BlackBoxModal';
import {
  ShieldAlert,
  PhoneCall,
  MapPin,
  Navigation,
  BookOpen,
  Users,
  CheckCircle,
  Activity,
  Radio,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  Mic,
  Lightbulb,
  FileText,
  AlertTriangle,
  ExternalLink,
  Share2,
  Plus,
  EyeOff,
  Smartphone,
  Lock,
  Calculator,
  MicOff
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { success, error: toastError, warning, info } = useToast();
  const [activeCount, setActiveCount] = useState(0);
  const [contactsList, setContactsList] = useState<any[]>([]);
  const [selectedSosContactIds, setSelectedSosContactIds] = useState<number[]>([]);
  const [primaryContact, setPrimaryContact] = useState<string>('None configured');
  const [activeSOS, setActiveSOS] = useState<SOSResponse | null>(null);
  const [activeJourney, setActiveJourney] = useState<Journey | null>(null);
  const [blackBoxJourneyId, setBlackBoxJourneyId] = useState<number | null>(null);
  const [journeyCountdown, setJourneyCountdown] = useState<string>('');
  const [isJourneyOverdue, setIsJourneyOverdue] = useState<boolean>(false);
  const [isActivating, setIsActivating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string>('Ready');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [completingJourney, setCompletingJourney] = useState(false);
  const [isVoiceGuardActive, setIsVoiceGuardActive] = useState(false);
  const [isShakeGuardActive, setIsShakeGuardActive] = useState(false);
  const [showHiddenModal, setShowHiddenModal] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcSecretTaps, setCalcSecretTaps] = useState(0);

  const countdownTimerRef = useRef<number | null>(null);
  const pollingRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const shakeDataRef = useRef<{ lastX: number; lastY: number; lastZ: number; lastTime: number; shakeCount: number }>({
    lastX: 0, lastY: 0, lastZ: 0, lastTime: 0, shakeCount: 0
  });

  // Dynamic time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const fetchData = async () => {
    try {
      const contacts = await contactService.getAll();
      const active = contacts.filter((c: any) => c.isActive !== false);
      setContactsList(active);
      setSelectedSosContactIds(active.map((c: any) => c.id));
      setActiveCount(active.length);
      if (active.length > 0) {
        const sorted = [...active].sort((a: any, b: any) => (a.priority || 99) - (b.priority || 99));
        setPrimaryContact(`${sorted[0].name} (${sorted[0].relationship || 'Guardian'})`);
      }

      const activeIncident = await sosService.getActiveSOS();
      setActiveSOS(activeIncident || null);

      const journey = await journeyService.getActiveJourney();
      setActiveJourney(journey);
    } catch (e) {
      // quiet fail on initial load
    }
  };

  useEffect(() => {
    fetchData();
    // Real-time polling every 8s to update status without manual refresh
    pollingRef.current = window.setInterval(fetchData, 8000);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  // Journey countdown logic
  useEffect(() => {
    if (!activeJourney || !activeJourney.expectedArrivalAt) {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      return;
    }

    const tick = () => {
      const targetTime = new Date(activeJourney.expectedArrivalAt!).getTime();
      const now = Date.now();
      const diffMs = targetTime - now;

      if (diffMs <= 0) {
        setIsJourneyOverdue(true);
        const overdueSecs = Math.abs(Math.floor(diffMs / 1000));
        const m = Math.floor(overdueSecs / 60);
        const s = overdueSecs % 60;
        setJourneyCountdown(`+${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s} OVERDUE`);
      } else {
        setIsJourneyOverdue(false);
        const remSecs = Math.floor(diffMs / 1000);
        const m = Math.floor(remSecs / 60);
        const s = remSecs % 60;
        setJourneyCountdown(`${m < 10 ? '0' : ''}${m} : ${s < 10 ? '0' : ''}${s}`);
      }
    };

    tick();
    countdownTimerRef.current = window.setInterval(tick, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [activeJourney?.expectedArrivalAt]);

  const toggleSosContact = (id: number) => {
    setSelectedSosContactIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const triggerSOSMode = (type: SOSType = 'STANDARD', customMessage?: string) => {
    setShowConfirmModal(false);
    setIsActivating(true);
    setLocationStatus(`Acquiring GPS coordinates for ${type} SOS...`);

    const defaultMessages: Record<string, string> = {
      STANDARD: "EMERGENCY: User activated SOS distress beacon from SafeHer platform.",
      ONE_TOUCH: "EMERGENCY: One-touch emergency distress beacon activated.",
      SILENT: "COVERT ALERT: Silent SOS activated. User may be unable to speak or in immediate danger.",
      VOICE: "VOICE SOS: Hands-free distress phrase detected ('Help SafeHer'). Immediate response required.",
      SHAKE: "SHAKE SOS: Rapid physical distress shake detected on mobile device.",
      HIDDEN: "COVERT DISTRESS: Hidden SOS triggered via covert disguised interface.",
      IN_JOURNEY: "IN-JOURNEY DISTRESS: User activated emergency distress during active journey.",
      OVERDUE: "OVERDUE SOS: Journey safety deadline passed without confirmation."
    };

    const message = customMessage || defaultMessages[type] || defaultMessages.STANDARD;

    const payloadBase = {
      sosType: type,
      message,
      journeyId: (type === 'IN_JOURNEY' && activeJourney) ? activeJourney.id : undefined,
      emergencyContactIds: selectedSosContactIds.length > 0 ? selectedSosContactIds : undefined,
      contactIds: selectedSosContactIds.length > 0 ? selectedSosContactIds : undefined
    };

    const finalize = (result: SOSResponse) => {
      setActiveSOS(result);
      if (type === 'SILENT') {
        info("🤫 Silent SOS recorded. Check Emergency Dispatch Status for provider delivery results.");
      } else if (type === 'HIDDEN') {
        info("🔒 Hidden SOS recorded. Check Emergency Dispatch Status for provider delivery results.");
      } else {
        toastError(`🚨 ${type.replace('_', ' ')} SOS INCIDENT ACTIVE: Check Emergency Dispatch Status below for provider delivery confirmation.`);
      }
      fetchData();
      setIsActivating(false);
      setLocationStatus('Ready');
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            setLocationStatus('Coordinates locked. Sending SOS incident to server...');
            const result = await sosService.activateSOS({
              ...payloadBase,
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            });
            finalize(result);
          } catch (e: any) {
            toastError(e.response?.data?.error || "Failed to send SOS to server. Please call Emergency 112 immediately!");
            setIsActivating(false);
            setLocationStatus('Ready');
          }
        },
        async () => {
          try {
            setLocationStatus('Location unavailable. Sending SOS incident without GPS...');
            const result = await sosService.activateSOS(payloadBase);
            finalize(result);
          } catch (e: any) {
            toastError(e.response?.data?.error || "Failed to send SOS to server. Please call Emergency 112 immediately!");
            setIsActivating(false);
            setLocationStatus('Ready');
          }
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    } else {
      sosService.activateSOS(payloadBase)
        .then(finalize)
        .catch((e: any) => {
          toastError(e.response?.data?.error || "Failed to send SOS to server. Please call Emergency 112 immediately!");
          setIsActivating(false);
          setLocationStatus('Ready');
        });
    }
  };

  const triggerSOS = () => triggerSOSMode('ONE_TOUCH');

  // Voice SOS Keyword Detection
  const toggleVoiceGuard = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toastError("Speech Recognition is not supported in this browser. You can use the Voice SOS button directly.");
      return;
    }

    if (isVoiceGuardActive) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsVoiceGuardActive(false);
      info("Voice SOS Guard deactivated.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const last = event.results.length - 1;
        const transcript = (event.results[last][0].transcript || '').toLowerCase().trim();

        const keywords = ['help safeher', 'safeher help', 'safe her', 'help me', 'emergency', 'help help'];
        if (keywords.some(k => transcript.includes(k))) {
          warning(`🚨 Trigger phrase detected: "${transcript}". Dispatching Voice SOS!`);
          recognition.stop();
          recognitionRef.current = null;
          setIsVoiceGuardActive(false);
          triggerSOSMode('VOICE', `VOICE SOS: Hands-free voice trigger phrase detected ("${transcript}").`);
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          toastError("Microphone permission denied for Voice SOS Guard.");
          setIsVoiceGuardActive(false);
        }
      };

      recognition.onend = () => {
        if (recognitionRef.current && isVoiceGuardActive) {
          try { recognition.start(); } catch { }
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsVoiceGuardActive(true);
      success("🎙️ Voice SOS Guard active! Say 'Help SafeHer' or 'Help me' anytime to auto-trigger SOS.");
    } catch (err: any) {
      toastError("Failed to initialize speech recognition: " + err.message);
    }
  };

  // Shake SOS Detection
  const handleDeviceMotion = (event: DeviceMotionEvent) => {
    const current = event.accelerationIncludingGravity;
    if (!current || current.x == null || current.y == null || current.z == null) return;

    const now = Date.now();
    const data = shakeDataRef.current;
    if ((now - data.lastTime) > 100) {
      const diffTime = now - data.lastTime;
      data.lastTime = now;

      const speed = Math.abs(current.x + current.y + current.z - data.lastX - data.lastY - data.lastZ) / diffTime * 10000;

      if (speed > 800) {
        data.shakeCount += 1;
        if (data.shakeCount >= 3) {
          data.shakeCount = 0;
          window.removeEventListener('devicemotion', handleDeviceMotion);
          setIsShakeGuardActive(false);
          warning("📳 Rapid shake detected! Dispatching Shake SOS beacon.");
          triggerSOSMode('SHAKE', "SHAKE SOS ACTIVATED: User rapidly shook their mobile device.");
        }
      } else if (now - data.lastTime > 1500) {
        data.shakeCount = 0;
      }

      data.lastX = current.x;
      data.lastY = current.y;
      data.lastZ = current.z;
    }
  };

  const toggleShakeGuard = async () => {
    if (typeof window === 'undefined' || !window.DeviceMotionEvent) {
      toastError("Device motion sensor is not supported on this device/browser.");
      return;
    }

    if (isShakeGuardActive) {
      window.removeEventListener('devicemotion', handleDeviceMotion);
      setIsShakeGuardActive(false);
      info("Shake SOS Detection deactivated.");
      return;
    }

    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceMotionEvent as any).requestPermission();
        if (permissionState !== 'granted') {
          toastError("Device motion permission was not granted.");
          return;
        }
      } catch {
        toastError("Failed to request motion sensor permission.");
        return;
      }
    }

    window.addEventListener('devicemotion', handleDeviceMotion);
    setIsShakeGuardActive(true);
    success("📳 Shake SOS Detection active! Rapidly shaking your phone will auto-trigger SOS.");
  };

  // Hidden Calculator Logic
  const handleCalcPress = (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
      return;
    }
    if (val === '=') {
      if (calcDisplay === '911' || calcDisplay === '999' || calcDisplay === '0000') {
        setShowHiddenModal(false);
        setCalcDisplay('0');
        triggerSOSMode('HIDDEN', 'HIDDEN SOS: Secret distress code entered into covert calculator.');
        return;
      }
      try {
        // Safe evaluation of basic math
        const sanitized = calcDisplay.replace(/[^0-9+\-*/.]/g, '');
        // eslint-disable-next-line no-eval
        const result = Function(`'use strict'; return (${sanitized})`)();
        setCalcDisplay(String(result));
      } catch {
        setCalcDisplay('Error');
      }
      return;
    }

    setCalcDisplay(prev => (prev === '0' || prev === 'Error' ? val : prev + val));
  };

  const handleCalcHeaderTap = () => {
    const next = calcSecretTaps + 1;
    if (next >= 5) {
      setCalcSecretTaps(0);
      setShowHiddenModal(false);
      triggerSOSMode('HIDDEN', 'HIDDEN SOS: Covert 5-tap gesture triggered on disguised calculator screen.');
    } else {
      setCalcSecretTaps(next);
      setTimeout(() => setCalcSecretTaps(0), 2000);
    }
  };

  const handleCompleteActiveJourney = async () => {
    if (!activeJourney) return;
    setCompletingJourney(true);
    try {
      await journeyService.completeJourney(activeJourney.id, true);
      setActiveJourney(null);
      success("Safe arrival confirmed! Your emergency contacts have been notified.");
      fetchData();
    } catch (e) {
      toastError("Failed to complete journey.");
    } finally {
      setCompletingJourney(false);
    }
  };

  const handleShareJourney = async () => {
    if (!activeJourney) return;
    const trackUrl = activeJourney.trackingToken
      ? `${window.location.origin}/track/${activeJourney.trackingToken}`
      : (activeJourney.lastLocationUrl || window.location.href);
    const shareText = `SAFEHER SMART JOURNEY: I am traveling from ${activeJourney.startLocation?.address || 'Current Location'} to ${activeJourney.destination?.address || 'Destination'}. Status: ${activeJourney.status}. Live Reverse Tracking: ${trackUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SafeHer Smart Journey Live Status',
          text: shareText,
          url: trackUrl
        });
        success("Journey details shared.");
      } catch (err) { }
    } else {
      await navigator.clipboard.writeText(shareText);
      info("Live Reverse Tracking link copied to clipboard!");
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '2.5rem 1.5rem', maxWidth: '1280px', margin: '0 auto' }}>

      {/* Top Welcome & Safety Status Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '2.5rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--primary-soft)', color: 'var(--primary)', padding: '0.35rem 0.85rem', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.65rem', border: '1px solid var(--primary-border)' }}>
            <ShieldCheck size={15} /> SafeHer Personal Safety &amp; Emergency Hub
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.025em', margin: 0 }}>
            {getGreeting()}, {user?.fullName || 'User'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginTop: '0.35rem' }}>
            Your personal safety command center is active and monitoring in real time.
          </p>
        </div>

        {/* Real-Time Telemetry Bar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', background: 'var(--card-bg)', border: 'var(--glass-border)', padding: '0.55rem 1.15rem', borderRadius: '9999px', boxShadow: 'var(--glass-shadow)' }}>
            <span style={{
              width: '9px',
              height: '9px',
              borderRadius: '50%',
              backgroundColor: activeSOS ? 'var(--error)' : activeJourney ? (isJourneyOverdue ? 'var(--error)' : 'var(--info)') : 'var(--success)',
              display: 'inline-block',
              boxShadow: activeSOS ? '0 0 8px var(--error)' : activeJourney ? '0 0 8px var(--info)' : '0 0 8px var(--success)',
              animation: 'sosPulse 2s infinite'
            }}></span>
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.01em' }}>
              System: {activeSOS ? 'EMERGENCY BEACON ACTIVE' : activeJourney ? (isJourneyOverdue ? 'JOURNEY OVERDUE' : 'SMART JOURNEY IN TRANSIT') : 'PROTECTED & READY'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}>
              <span className="badge-dot"></span> GPS Online
            </span>
            <span className="badge badge-primary" style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}>
              <span className="badge-dot"></span> {activeCount} Armed Contacts
            </span>
            <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', fontSize: '0.75rem', padding: '0.25rem 0.65rem', border: '1px solid var(--accent-border)' }}>
              <Sparkles size={11} /> AI Shield Active
            </span>
          </div>
        </div>
      </div>

      {/* ─── 1. DEDICATED ACTIVE SOS SCREEN (Requirement 6) ────────────────── */}
      {activeSOS ? (
        <ActiveSOSScreen
          incident={activeSOS}
          onResolved={() => {
            setActiveSOS(null);
            fetchData();
          }}
        />
      ) : (
        /* PROMINENT SOS ACTIVATION BUTTON & HERO CARD (Requirement 1 & 5) */
        <div className="card" style={{
          marginBottom: '2rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          background: 'linear-gradient(180deg, var(--danger-soft) 0%, var(--card-bg) 100%)',
          border: '1px solid var(--danger-border)',
          padding: '3rem 2rem',
          borderRadius: '20px'
        }}>
          <div style={{ marginBottom: '1.5rem', maxWidth: '600px' }}>
            <span className="badge badge-danger" style={{ marginBottom: '0.75rem' }}>
              <Radio size={14} /> Instant Distress Beacon
            </span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              In Danger? Press The Emergency SOS Button
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
              One tap dispatches an urgent distress beacon with your live GPS coordinates to your primary emergency contacts and safety authorities.
            </p>
          </div>

          {/* LARGE EASY-TO-PRESS SOS BUTTON */}
          <button
            type="button"
            id="sos-main-btn"
            onClick={() => setShowConfirmModal(true)}
            disabled={isActivating}
            className="sos-emergency-btn"
            title="Press to trigger emergency distress signal"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <ShieldAlert size={38} />
              <span>{isActivating ? 'DISPATCHING...' : 'ACTIVATE SOS'}</span>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 500, letterSpacing: '0.5px', opacity: 0.9 }}>
              {isActivating ? locationStatus : 'Tap to instantly broadcast location & alert contacts'}
            </span>
          </button>

          {/* SECONDARY SOS MODE BUTTONS */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.35rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {/* Silent / Discreet SOS */}
            <button
              id="sos-silent-btn"
              type="button"
              disabled={isActivating}
              onClick={() => {
                if (!window.confirm("Activate SILENT SOS? This will quietly alert your emergency contacts without any loud alarm. Use this if making a visible distress signal could put you in more danger.")) return;
                triggerSOSMode('SILENT');
              }}
              title="Silent/Discreet SOS – no visible alarm, covert alert"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                border: '1px solid var(--accent-border)',
                borderRadius: '10px',
                padding: '0.68rem 1.2rem',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
                letterSpacing: '0.2px'
              }}
            >
              <EyeOff size={16} />
              Silent SOS
            </button>

            {/* Voice SOS */}
            <button
              id="sos-voice-btn"
              type="button"
              disabled={isActivating}
              onClick={() => {
                if (window.confirm("Activate VOICE SOS now? Click OK to broadcast hands-free voice distress alert.")) {
                  triggerSOSMode('VOICE', "VOICE SOS: Hands-free voice distress signal dispatched.");
                }
              }}
              title="Voice SOS – hands-free distress alert"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'var(--info-soft)',
                color: 'var(--info)',
                border: isVoiceGuardActive ? '1.5px solid var(--info)' : '1px solid var(--info-border)',
                borderRadius: '10px',
                padding: '0.68rem 1.2rem',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
                letterSpacing: '0.2px'
              }}
            >
              <Mic size={16} />
              Voice SOS
            </button>

            {/* Voice Guard Keyword Listener Toggle */}
            <button
              type="button"
              onClick={toggleVoiceGuard}
              title="Voice Guard continuously listens for 'Help SafeHer' keyword"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.45rem',
                background: isVoiceGuardActive ? 'var(--info-soft)' : 'var(--bg-secondary)',
                color: isVoiceGuardActive ? 'var(--info)' : 'var(--text-muted)',
                border: isVoiceGuardActive ? '1px solid var(--info-border)' : '1px solid var(--border-color)',
                borderRadius: '10px',
                padding: '0.68rem 1rem',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: isVoiceGuardActive ? 'var(--info)' : 'var(--text-muted)', display: 'inline-block' }}></span>
              {isVoiceGuardActive ? 'Voice Guard Active' : 'Listen for "Help"'}
            </button>

            {/* Shake SOS */}
            <button
              id="sos-shake-btn"
              type="button"
              disabled={isActivating}
              onClick={() => {
                if (window.confirm("Activate SHAKE SOS now? Click OK to broadcast physical shake distress alert.")) {
                  triggerSOSMode('SHAKE', "SHAKE SOS: Device motion distress alert dispatched.");
                }
              }}
              title="Shake SOS – physical motion distress signal"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'var(--warning-soft)',
                color: 'var(--warning)',
                border: isShakeGuardActive ? '1.5px solid var(--warning)' : '1px solid var(--warning-border)',
                borderRadius: '10px',
                padding: '0.68rem 1.2rem',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
                letterSpacing: '0.2px'
              }}
            >
              <Smartphone size={16} />
              Shake SOS
            </button>

            {/* Shake Guard Toggle */}
            <button
              type="button"
              onClick={toggleShakeGuard}
              title="Detect physical phone shake to auto-trigger SOS"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.45rem',
                background: isShakeGuardActive ? 'var(--warning-soft)' : 'var(--bg-secondary)',
                color: isShakeGuardActive ? 'var(--warning)' : 'var(--text-muted)',
                border: isShakeGuardActive ? '1px solid var(--warning-border)' : '1px solid var(--border-color)',
                borderRadius: '10px',
                padding: '0.68rem 1rem',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: isShakeGuardActive ? 'var(--warning)' : 'var(--text-muted)', display: 'inline-block' }}></span>
              {isShakeGuardActive ? 'Shake Guard Active' : 'Shake Sensor'}
            </button>

            {/* Hidden SOS (Covert Calculator) */}
            <button
              id="sos-hidden-btn"
              type="button"
              disabled={isActivating}
              onClick={() => setShowHiddenModal(true)}
              title="Hidden SOS – disguised covert interface"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'var(--primary-soft)',
                color: 'var(--primary)',
                border: '1px solid var(--primary-border)',
                borderRadius: '10px',
                padding: '0.68rem 1.2rem',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
                letterSpacing: '0.2px'
              }}
            >
              <Lock size={16} />
              Hidden SOS
            </button>

            {/* In-Journey SOS — shows when there's an active journey */}
            {activeJourney && (
              <button
                id="sos-journey-btn"
                type="button"
                disabled={isActivating}
                onClick={() => {
                  if (!window.confirm("Activate IN-JOURNEY SOS? This will immediately alert your emergency contacts with your current location and journey details.")) return;
                  triggerSOSMode('IN_JOURNEY');
                }}
                title="In-Journey Emergency SOS – attach to active Smart Journey"
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  background: 'var(--danger-soft)',
                  color: 'var(--error)',
                  border: '1px solid var(--danger-border)',
                  borderRadius: '10px',
                  padding: '0.68rem 1.2rem',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  letterSpacing: '0.2px'
                }}
              >
                <Navigation size={16} />
                In-Journey SOS
              </button>
            )}
          </div>
        </div>
      )}

      {/* ─── 2. SMART JOURNEY WIDGET ON DASHBOARD (Requirement 11, 12, 26) ──── */}
      {activeJourney ? (
        <div
          className="card animate-slide-up"
          style={{
            marginBottom: '2.5rem',
            padding: '2rem',
            border: isJourneyOverdue ? '1.5px solid var(--error)' : '1.5px solid var(--primary)',
            background: isJourneyOverdue
              ? 'linear-gradient(180deg, var(--danger-soft) 0%, var(--card-bg) 100%)'
              : 'linear-gradient(135deg, var(--primary-soft) 0%, var(--card-bg) 100%)',
            boxShadow: isJourneyOverdue ? 'var(--danger-glow)' : 'var(--card-hover-shadow)',
            borderRadius: '18px'
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{
                padding: '0.85rem',
                borderRadius: '12px',
                background: isJourneyOverdue ? 'var(--danger-soft)' : 'var(--primary-soft)',
                color: isJourneyOverdue ? 'var(--error)' : 'var(--primary)',
                border: isJourneyOverdue ? '1px solid var(--danger-border)' : '1px solid var(--primary-border)'
              }}>
                <Navigation size={28} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    padding: '0.2rem 0.65rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    background: isJourneyOverdue ? 'var(--danger)' : 'var(--success)',
                    color: 'white'
                  }}>
                    {isJourneyOverdue ? '⚠️ JOURNEY OVERDUE' : '🛡️ SMART JOURNEY ACTIVE'}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Safety Buffer: +{activeJourney.safetyBufferMinutes ?? 0}m
                  </span>
                </div>
                <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.2rem', margin: 0 }}>
                  {activeJourney.title}
                </h3>
              </div>
            </div>

            {/* REAL COUNTDOWN DISPLAY */}
            <div style={{
              textAlign: 'right',
              padding: '0.65rem 1.4rem',
              borderRadius: '12px',
              background: isJourneyOverdue ? 'var(--danger-soft)' : 'var(--primary-soft)',
              border: isJourneyOverdue ? '1px solid var(--danger-border)' : '1px solid var(--primary-border)'
            }}>
              <div style={{ fontSize: '0.75rem', color: isJourneyOverdue ? 'var(--error)' : 'var(--primary)', fontWeight: 800, textTransform: 'uppercase' }}>
                {isJourneyOverdue ? 'Overdue Elapsed' : '⏱ Time Remaining'}
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 900, fontFamily: 'monospace', color: isJourneyOverdue ? 'var(--error)' : 'var(--text-main)', letterSpacing: '1px' }}>
                {journeyCountdown}
              </div>
            </div>
          </div>

          {/* Journey Path Info */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            padding: '1.1rem 1.25rem',
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            marginBottom: '1.5rem'
          }}>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>📍 Current Location</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {activeJourney.startLocation?.address || 'En route'}
              </div>
              {activeJourney.lastLocationUpdate && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Last updated: {new Date(activeJourney.lastLocationUpdate).toLocaleTimeString()}
                </span>
              )}
            </div>

            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>🏁 Destination</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {activeJourney.destination?.address || 'Designated Stop'}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>👥 Guardians Watching</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {activeJourney.emergencyContacts && activeJourney.emergencyContacts.length > 0
                  ? activeJourney.emergencyContacts.map(c => c.name).join(', ')
                  : 'All Armed Contacts'}
              </div>
            </div>
          </div>

          {/* Active Journey Buttons: VIEW ROUTE, SHARE JOURNEY, END JOURNEY */}
          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <Link
              to="/journey"
              className="btn btn-primary"
              style={{
                width: 'auto',
                padding: '0.75rem 1.4rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                borderRadius: '8px'
              }}
            >
              <Navigation size={16} /> VIEW ROUTE
            </Link>

            <button
              type="button"
              onClick={handleShareJourney}
              className="btn"
              style={{
                width: 'auto',
                padding: '0.75rem 1.3rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                borderRadius: '8px',
                background: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-main)'
              }}
            >
              <Share2 size={16} /> SHARE REVERSE LINK
            </button>

            <button
              type="button"
              onClick={() => setBlackBoxJourneyId(activeJourney.id)}
              className="btn"
              style={{
                width: 'auto',
                padding: '0.75rem 1.3rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                borderRadius: '8px',
                background: 'var(--primary-soft)',
                border: '1px solid var(--primary-border)',
                color: 'var(--primary)'
              }}
            >
              <Activity size={16} /> DIGITAL BLACK BOX
            </button>

            <button
              type="button"
              onClick={handleCompleteActiveJourney}
              disabled={completingJourney}
              className="btn btn-success"
              style={{
                width: 'auto',
                padding: '0.75rem 1.5rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                borderRadius: '8px'
              }}
            >
              <CheckCircle size={16} /> END JOURNEY (ARRIVED SAFELY)
            </button>
          </div>
        </div>
      ) : (
        /* NO ACTIVE JOURNEY CARD (Requirement 12) */
        <div
          className="card"
          style={{
            marginBottom: '2.5rem',
            padding: '1.75rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.25rem',
            background: 'linear-gradient(135deg, var(--primary-soft) 0%, var(--card-bg) 100%)',
            border: '1px solid var(--primary-border)',
            borderRadius: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              padding: '0.85rem',
              borderRadius: '12px',
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              border: '1px solid var(--primary-border)'
            }}>
              <Navigation size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
                🛡️ Smart Journey
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.2rem 0 0' }}>
                No active Smart Journey
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Set up automated GPS tracking with an arrival countdown timer and safety buffer for your trips.
              </p>
            </div>
          </div>

          <Link
            to="/journey"
            className="btn btn-primary"
            style={{
              width: 'auto',
              padding: '0.8rem 1.6rem',
              fontWeight: 800,
              fontSize: '0.95rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              borderRadius: '10px'
            }}
          >
            <Plus size={18} /> CREATE SMART JOURNEY
          </Link>
        </div>
      )}

      {blackBoxJourneyId !== null && (
        <BlackBoxModal
          type="JOURNEY"
          targetId={blackBoxJourneyId}
          onClose={() => setBlackBoxJourneyId(null)}
        />
      )}

      {/* ─── SOS CONFIRMATION MODAL (Requirement 5) ────────────────────────── */}
      {showConfirmModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100vh',
          background: 'rgba(0,0,0,0.65)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '520px', padding: '2.5rem', textAlign: 'center', border: '2px solid var(--error)', borderRadius: '20px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--danger-soft)', color: 'var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', animation: 'pulse 1.5s infinite' }}>
              <AlertTriangle size={34} />
            </div>

            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--error)', marginBottom: '0.5rem' }}>
              Are you sure you want to activate SOS?
            </h3>
            <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Your selected emergency contacts will be notified immediately with your current real-time GPS coordinates and Google Maps distress link.
            </p>

            {/* Contacts To Notify Selector */}
            {contactsList.length > 0 ? (
              <div style={{ textAlign: 'left', marginBottom: '1.5rem', background: 'var(--bg-secondary)', padding: '1.1rem', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Contacts to alert ({selectedSosContactIds.length}/{contactsList.length} selected):
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.6rem', maxHeight: '130px', overflowY: 'auto' }}>
                  {contactsList.map(c => (
                    <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.88rem', cursor: 'pointer', padding: '0.2rem 0' }}>
                      <input
                        type="checkbox"
                        checked={selectedSosContactIds.includes(c.id)}
                        onChange={() => toggleSosContact(c.id)}
                        style={{ cursor: 'pointer' }}
                      />
                      <span><strong>{c.name}</strong> {c.relationship ? `(${c.relationship})` : ''} – {c.phoneNumber || c.email}</span>
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ marginBottom: '1.5rem', padding: '0.75rem', background: 'var(--danger-soft)', color: 'var(--error)', border: '1px solid var(--danger-border)', borderRadius: '8px', fontSize: '0.85rem' }}>
                ⚠️ No emergency contacts configured. SOS will be recorded and Universal Police (112) is available.
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="btn"
                style={{ width: 'auto', padding: '0.85rem 1.6rem', background: 'transparent', border: '1px solid var(--border-color)', fontWeight: 600 }}
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={triggerSOS}
                className="btn btn-danger"
                style={{ width: 'auto', padding: '0.85rem 2rem', fontWeight: 900, gap: '0.5rem' }}
              >
                <ShieldAlert size={18} /> ACTIVATE SOS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── COVERT HIDDEN SOS MODAL (Disguised Calculator Interface) ─────── */}
      {showHiddenModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100vh',
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '340px', padding: '1.5rem', background: '#18181b', color: '#f4f4f5', borderRadius: '24px', border: '1px solid #3f3f46', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>

            {/* Disguised Header: tapping 5 times triggers SOS secretly */}
            <div
              onClick={handleCalcHeaderTap}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', cursor: 'pointer', userSelect: 'none' }}
              title="Disguised mode: Tap header 5 times or enter 911= to covertly activate SOS"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#a1a1aa' }}>
                <Calculator size={15} />
                <span>Standard Calculator</span>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setShowHiddenModal(false); }}
                style={{ background: 'none', border: 'none', color: '#71717a', fontSize: '1rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Secret Hint bar for user */}
            <div style={{ background: '#27272a', borderRadius: '8px', padding: '0.4rem 0.6rem', fontSize: '0.72rem', color: '#a1a1aa', marginBottom: '0.85rem', textAlign: 'center' }}>
              🔒 <em>Covert trigger: Type <strong>911</strong> or <strong>999</strong> and press <strong>=</strong>, or tap header 5 times.</em>
            </div>

            {/* Calculator Display */}
            <div style={{ background: '#09090b', padding: '1.25rem 1rem', borderRadius: '14px', marginBottom: '1rem', textAlign: 'right', fontFamily: 'monospace', fontSize: '2rem', fontWeight: 700, color: '#fafafa', overflowX: 'auto', border: '1px solid #27272a' }}>
              {calcDisplay}
            </div>

            {/* Calculator Keypad */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
              {['C', '(', ')', '/'].map(k => (
                <button key={k} type="button" onClick={() => handleCalcPress(k)} style={{ padding: '0.9rem', fontSize: '1.1rem', fontWeight: 600, borderRadius: '12px', background: '#3f3f46', color: '#f4f4f5', border: 'none', cursor: 'pointer' }}>
                  {k}
                </button>
              ))}
              {['7', '8', '9', '*'].map(k => (
                <button key={k} type="button" onClick={() => handleCalcPress(k)} style={{ padding: '0.9rem', fontSize: '1.1rem', fontWeight: 600, borderRadius: '12px', background: k === '*' ? '#3f3f46' : '#27272a', color: '#f4f4f5', border: 'none', cursor: 'pointer' }}>
                  {k}
                </button>
              ))}
              {['4', '5', '6', '-'].map(k => (
                <button key={k} type="button" onClick={() => handleCalcPress(k)} style={{ padding: '0.9rem', fontSize: '1.1rem', fontWeight: 600, borderRadius: '12px', background: k === '-' ? '#3f3f46' : '#27272a', color: '#f4f4f5', border: 'none', cursor: 'pointer' }}>
                  {k}
                </button>
              ))}
              {['1', '2', '3', '+'].map(k => (
                <button key={k} type="button" onClick={() => handleCalcPress(k)} style={{ padding: '0.9rem', fontSize: '1.1rem', fontWeight: 600, borderRadius: '12px', background: k === '+' ? '#3f3f46' : '#27272a', color: '#f4f4f5', border: 'none', cursor: 'pointer' }}>
                  {k}
                </button>
              ))}
              {['0', '.', '=', 'SOS'].map(k => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    if (k === 'SOS') {
                      setShowHiddenModal(false);
                      triggerSOSMode('HIDDEN', 'HIDDEN SOS: Instant trigger from covert screen.');
                    } else {
                      handleCalcPress(k);
                    }
                  }}
                  style={{
                    padding: '0.9rem',
                    fontSize: '1rem',
                    fontWeight: 700,
                    borderRadius: '12px',
                    background: k === '=' ? '#1e3a5f' : (k === 'SOS' ? '#b91c1c' : '#27272a'),
                    color: '#ffffff',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* QUICK HELPLINES BAR */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PhoneCall size={18} color="var(--primary)" /> Emergency Helplines
          </h3>
          <Link to="/emergency-services" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
            View All Services →
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <a href="tel:112" className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--error)', textDecoration: 'none' }}>
            <div style={{ background: 'var(--danger-soft)', padding: '0.75rem', borderRadius: '12px', color: 'var(--error)' }}>
              <ShieldAlert size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>National Emergency</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>112</div>
            </div>
          </a>

          <a href="tel:1091" className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--accent)', textDecoration: 'none' }}>
            <div style={{ background: 'var(--accent-soft)', padding: '0.75rem', borderRadius: '12px', color: 'var(--accent)' }}>
              <PhoneCall size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Women Helpline</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>1091</div>
            </div>
          </a>

          <a href="tel:108" className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--success)', textDecoration: 'none' }}>
            <div style={{ background: 'var(--success-soft)', padding: '0.75rem', borderRadius: '12px', color: 'var(--success)' }}>
              <Activity size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Ambulance Response</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>108</div>
            </div>
          </a>
        </div>
      </div>

      {/* CORE PLATFORM MODULES GRID */}
      <div>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1.25rem' }}>
          Personal Safety Suite &amp; Tools
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>

          {/* 1. Trusted Contacts */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--primary-soft)', color: 'var(--primary)', border: '1px solid var(--primary-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <Users size={22} />
                </div>
                <span className="badge badge-primary">{activeCount} Configured</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>Emergency Contacts</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Primary: <strong>{primaryContact}</strong>. Manage family members and trusted guardians alerted during SOS.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/emergency-contacts" className="btn btn-primary" style={{ fontSize: '0.9rem', gap: '0.4rem' }}>
                Manage Contacts <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 2. Smart Journey */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--info-soft)', color: 'var(--info)', border: '1px solid var(--info-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <Navigation size={22} />
                </div>
                <span className="badge" style={{ background: 'var(--info-soft)', color: 'var(--info)', border: '1px solid var(--info-border)' }}>GPS Guardian</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>Smart Journey</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Real-time route display, arrival countdown timers, and automatic overdue safety alert dispatch.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/journey" className="btn" style={{ background: 'var(--info-soft)', color: 'var(--info)', border: '1px solid var(--info-border)', fontSize: '0.9rem', gap: '0.4rem' }}>
                Smart Journey Center <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 3. SOS Incident History */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--danger-soft)', color: 'var(--error)', border: '1px solid var(--danger-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <Radio size={22} />
                </div>
                <span className="badge badge-danger">Audit Log</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>SOS History &amp; Alerts</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Review past emergency distress signals, GPS coordinates, timestamps, and notification delivery logs.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/sos-history" className="btn" style={{ background: 'var(--danger-soft)', color: 'var(--error)', border: '1px solid var(--danger-border)', fontSize: '0.9rem', gap: '0.4rem' }}>
                View SOS History <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 4. Safety Diary */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--success-soft)', color: 'var(--success)', border: '1px solid var(--success-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <BookOpen size={22} />
                </div>
                <span className="badge badge-success">Encrypted</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>Safety Diary</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Privately log incidents, suspicious encounters, dates, locations, and personal observations.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/diary" className="btn" style={{ background: 'var(--success-soft)', color: 'var(--success)', border: '1px solid var(--success-border)', fontSize: '0.9rem', gap: '0.4rem' }}>
                Open Safety Diary <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 5. AI Safety Assistant */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <Sparkles size={22} />
                </div>
                <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)' }}>Gemini AI</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>AI Safety Assistant</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                24/7 intelligent companion for real-time safety advice, risk assessment, and legal emergency guidance.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/ai-assistant" className="btn" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)', fontSize: '0.9rem', gap: '0.4rem' }}>
                Chat with AI Assistant <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 6. Fake Call */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <PhoneCall size={22} />
                </div>
                <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)' }}>Discreet Escape</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>Discreet Fake Call</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Schedule or immediately trigger an incoming call simulation with realistic voice audio to exit unsafe situations.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/fake-call" className="btn" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)', fontSize: '0.9rem', gap: '0.4rem' }}>
                Simulate Call <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 7. Audio Recording */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--primary-soft)', color: 'var(--primary)', border: '1px solid var(--primary-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <Mic size={22} />
                </div>
                <span className="badge badge-primary">Evidence</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>Audio Evidence Recorder</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Capture ambient voice evidence using MediaRecorder with live playback and file export.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/audio-recording" className="btn btn-secondary" style={{ fontSize: '0.9rem', gap: '0.4rem' }}>
                Record Audio <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 8. Incident Reports */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--primary-soft)', color: 'var(--primary)', border: '1px solid var(--primary-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <FileText size={22} />
                </div>
                <span className="badge badge-primary">Reporting</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>Incident Reporting</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                File detailed safety reports with categories, location tags, and track review status.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/reports" className="btn btn-primary" style={{ fontSize: '0.9rem', gap: '0.4rem' }}>
                File / View Reports <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 9. Safety Tips */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--warning-soft)', color: 'var(--warning)', border: '1px solid var(--warning-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <Lightbulb size={22} />
                </div>
                <span className="badge badge-warning">Guidance</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>Safety Tips &amp; Guides</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Expert recommendations for personal safety, digital privacy, transit, and travel.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/safety-tips" className="btn" style={{ background: 'var(--warning-soft)', color: 'var(--warning)', border: '1px solid var(--warning-border)', fontSize: '0.9rem', gap: '0.4rem' }}>
                Read Safety Tips <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 10. Volunteer Support Hub & Checklists */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--success-soft)', color: 'var(--success)', border: '1px solid var(--success-border)', padding: '0.75rem', borderRadius: '12px' }}>
                  <ShieldCheck size={22} />
                </div>
                <span className="badge badge-success">Network</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>Volunteer Support Hub</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Dispatch pings to verified volunteers, safe businesses, institutional security, and manage emergency checklists.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/support-hub" className="btn btn-success" style={{ fontSize: '0.9rem', gap: '0.4rem' }}>
                Open Support Hub <ArrowRight size={15} />
              </Link>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
