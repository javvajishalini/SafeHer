import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  ShieldAlert, 
  Users, 
  MapPin, 
  BookOpen, 
  Sparkles, 
  PhoneCall, 
  Mic, 
  Phone, 
  Lightbulb, 
  Lock, 
  CheckCircle2, 
  ArrowRight,
  Radio,
  FileCheck
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="animate-fade-in" style={{ width: '100%' }}>
      
      {/* HERO SECTION */}
      <section style={{ 
        padding: '5rem 1.5rem 4rem', 
        maxWidth: '1200px', 
        margin: '0 auto', 
        textAlign: 'center',
        position: 'relative'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--primary-soft)', color: 'var(--primary)', border: '1px solid var(--primary-border)', padding: '0.4rem 1rem', borderRadius: '9999px', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1.5rem' }}>
          <Sparkles size={16} /> AI-Powered Women Safety Platform
        </div>

        <h1 style={{ 
          fontSize: 'clamp(2.5rem, 5vw, 4rem)', 
          fontWeight: 800, 
          letterSpacing: '-1px', 
          lineHeight: 1.15, 
          color: 'var(--text-main)',
          maxWidth: '900px',
          margin: '0 auto 1.5rem'
        }}>
          Your Safety. Your Power. <br />
          <span style={{ 
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--info) 100%)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent' 
          }}>
            Your Support.
          </span>
        </h1>

        <p style={{ 
          fontSize: '1.2rem', 
          color: 'var(--text-muted)', 
          maxWidth: '720px', 
          margin: '0 auto 2.5rem',
          lineHeight: 1.6
        }}>
          SafeHer brings emergency assistance, trusted contacts, location sharing, intelligent AI safety insights, and essential protection tools together into one secure, privacy-first platform.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link 
            to="/register" 
            className="btn btn-primary" 
            style={{ width: 'auto', padding: '1rem 2.5rem', fontSize: '1.1rem', gap: '0.5rem' }}
          >
            Get Started Free <ArrowRight size={18} />
          </Link>
          <a 
            href="#features" 
            className="btn" 
            style={{ 
              width: 'auto', 
              padding: '1rem 2rem', 
              fontSize: '1.1rem', 
              background: 'var(--card-bg)', 
              border: 'var(--glass-border)',
              color: 'var(--text-main)'
            }}
          >
            Explore Features
          </a>
        </div>

        {/* Hero Visual Card Showcase */}
        <div style={{ marginTop: '4rem' }}>
          <div className="card" style={{ 
            maxWidth: '960px', 
            margin: '0 auto', 
            padding: '2rem', 
            border: '1px solid var(--primary-border)',
            boxShadow: 'var(--card-hover-shadow)'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', textAlign: 'left' }}>
              <div style={{ padding: '1.1rem', background: 'var(--danger-soft)', borderRadius: '14px', border: '1px solid var(--danger-border)' }}>
                <div style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                  <ShieldAlert size={20} /> Instant SOS Beacon
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  1-tap emergency dispatch with real-time GPS coordinates.
                </p>
              </div>

              <div style={{ padding: '1.1rem', background: 'var(--primary-soft)', borderRadius: '14px', border: '1px solid var(--primary-border)' }}>
                <div style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                  <Users size={20} /> Priority Safety Circle
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  Multi-tier emergency responder notification order.
                </p>
              </div>

              <div style={{ padding: '1.1rem', background: 'var(--accent-soft)', borderRadius: '14px', border: '1px solid var(--accent-border)' }}>
                <div style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                  <Sparkles size={20} /> AI Safety Guardian
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  Real-time safety guidance and pattern recognition analysis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section id="features" style={{ padding: '5rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Comprehensive Protection</span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Every Tool You Need for Total Peace of Mind
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0.5rem auto 0' }}>
            Built with cutting-edge tech, accessible anywhere from any mobile browser or desktop.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          
          {/* Feature 1: SOS */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--danger-soft)', color: 'var(--error)', border: '1px solid var(--danger-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <ShieldAlert size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>Emergency SOS Dispatch</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              A high-visibility SOS beacon that immediately broadcasts your situation, status, and precise coordinates to your trusted responders.
            </p>
          </div>

          {/* Feature 2: Contacts */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary-soft)', color: 'var(--primary)', border: '1px solid var(--primary-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Users size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>Trusted Contacts Network</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Organize your family, close friends, and guardians with priority responder rankings, 1-click calls, and toggle availability.
            </p>
          </div>

          {/* Feature 3: Location */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--success-soft)', color: 'var(--success)', border: '1px solid var(--success-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <MapPin size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>Live Location Sharing</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Generate instant Google Maps links and share your coordinates with trusted contacts via native device share or clipboard copy.
            </p>
          </div>

          {/* Feature 4: Safety Diary */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--warning-soft)', color: 'var(--warning)', border: '1px solid var(--warning-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <BookOpen size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>Private Safety Diary</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Privately log incidents of harassment, stalking, unsafe routes, or threats with timestamps, risk levels, and encrypted privacy.
            </p>
          </div>

          {/* Feature 5: AI Insights */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Sparkles size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>AI Safety Insights</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Intelligent processing evaluates recorded diary patterns, recurrent contexts, and suggests proactive precautions with zero crime-prediction claims.
            </p>
          </div>

          {/* Feature 6: AI Assistant */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--info-soft)', color: 'var(--info)', border: '1px solid var(--info-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Sparkles size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>AI Safety Assistant</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Interactive 24/7 AI chat offering verified safety strategies, de-escalation tips, travel security advice, and immediate helplines.
            </p>
          </div>

          {/* Feature 7: Fake Call */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <PhoneCall size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>Fake Call Simulator</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Discreetly schedule a simulated incoming phone call from Mom, Dad, or Police with customizable delays to safely exit awkward situations.
            </p>
          </div>

          {/* Feature 8: Audio Recording */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary-soft)', color: 'var(--primary)', border: '1px solid var(--primary-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Mic size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>Audio Evidence Recording</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Capture clear audio evidence using high-fidelity MediaRecorder with live timer, in-browser playback, and local file export.
            </p>
          </div>

          {/* Feature 9: Helplines */}
          <div className="card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--info-soft)', color: 'var(--info)', border: '1px solid var(--info-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Phone size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>Emergency Helplines Directory</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Direct access to National Emergency (112), Women Helpline (181), Medical (108), and Childline with 1-tap dial action.
            </p>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' }}>
          <span className="badge badge-success" style={{ marginBottom: '0.75rem' }}>Simple &amp; Seamless</span>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '3rem' }}>
            How SafeHer Protects You in 4 Steps
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', textAlign: 'left' }}>
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.75rem' }}>01</div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Create Your Account</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Sign up securely with encrypted credentials in under 30 seconds.
              </p>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.75rem' }}>02</div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Add Trusted Contacts</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Set your primary responders to be notified the second emergency beacon triggers.
              </p>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.75rem' }}>03</div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Use Daily Safety Tools</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Track journeys, log unsafe incidents in your private diary, and consult the AI assistant.
              </p>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--error)', marginBottom: '0.75rem' }}>04</div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Instant SOS when in Danger</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                One tap dispatches live location and status alerts to contacts and emergency services.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRIVACY & SECURITY SECTION */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: '1000px', margin: '0 auto' }}>
        <div className="card" style={{ padding: '3rem', border: '1.5px solid var(--success-border)', background: 'var(--success-soft)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ background: 'var(--card-bg)', color: 'var(--success)', border: '1px solid var(--success-border)', padding: '0.75rem', borderRadius: '12px' }}>
              <Lock size={28} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                Privacy &amp; Data Security First
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
                Your data is strictly yours. We enforce bank-grade security and ethical data handling.
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <CheckCircle2 size={20} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                <strong>No Silent Tracking:</strong> Location access is only requested upon explicit user initiation.
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <CheckCircle2 size={20} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                <strong>Private Diary Encryption:</strong> Other users or unverified entities cannot access your entries.
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <CheckCircle2 size={20} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                <strong>Consent for AI:</strong> Information is only processed by the AI engine with your explicit permission.
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <CheckCircle2 size={20} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                <strong>Secure Authentication:</strong> BCrypt password hashing and JWT role-based access control.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section style={{ padding: '4rem 1.5rem 6rem', textAlign: 'center' }}>
        <div className="card" style={{ 
          maxWidth: '800px', 
          margin: '0 auto', 
          padding: '4rem 2rem',
          background: 'var(--primary-gradient)',
          color: '#ffffff',
          border: 'none'
        }}>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '1rem', color: '#ffffff' }}>
            Take Control of Your Safety Today
          </h2>
          <p style={{ fontSize: '1.15rem', opacity: 0.92, maxWidth: '550px', margin: '0 auto 2rem', color: '#ffffff' }}>
            Join SafeHer and equip yourself with an intelligent personal safety system.
          </p>
          <Link 
            to="/register" 
            className="btn" 
            style={{ 
              background: '#ffffff', 
              color: '#1e3a5f', 
              width: 'auto', 
              padding: '1rem 2.5rem', 
              fontSize: '1.1rem', 
              fontWeight: 700,
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.22)'
            }}
          >
            Create Your Free Account
          </Link>
        </div>
      </section>

    </div>
  );
};
