import React, { useState, useRef, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { audioService, type AudioRecordingRecord } from '../services/audio.service';
import {
  Mic,
  Square,
  Download,
  Trash2,
  Volume2,
  AlertCircle,
  Loader2,
  ShieldCheck
} from 'lucide-react';

interface AudioItem extends AudioRecordingRecord {
  objectUrl?: string;
}

export const AudioRecording: React.FC = () => {
  const { success, error: toastError, info } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordings, setRecordings] = useState<AudioItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const durationRef = useRef<number>(0);
  const objectUrlsRef = useRef<string[]>([]);

  const loadVault = async () => {
    setLoadingList(true);
    try {
      const list = await audioService.listRecordings();
      const hydrated = await Promise.all(
        list.map(async (rec) => {
          try {
            const url = await audioService.fetchAudioObjectUrl(rec.id);
            objectUrlsRef.current.push(url);
            return { ...rec, objectUrl: url };
          } catch {
            return rec;
          }
        })
      );
      setRecordings(hydrated);
    } catch {
      toastError('Failed to load saved audio evidence vault.');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadVault();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const startRecording = async () => {
    setError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const msg = 'Microphone recording is not supported in your browser.';
      setError(msg);
      toastError(msg);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      durationRef.current = 0;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const capturedDuration = durationRef.current;
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const localUrl = URL.createObjectURL(audioBlob);
        objectUrlsRef.current.push(localUrl);
        stream.getTracks().forEach((track) => track.stop());

        setRecordingDuration(0);
        setSaving(true);
        try {
          const saved = await audioService.uploadRecording(audioBlob, capturedDuration);
          setRecordings((prev) => [{ ...saved, objectUrl: localUrl }, ...prev]);
          success('Audio evidence encrypted and saved to your SafeHer Vault.');
        } catch (err: any) {
          const msg = err.response?.data?.error || 'Could not upload audio to server vault. Local playback remains available for export.';
          setError(msg);
          toastError(msg);
          setRecordings((prev) => [
            {
              id: -Date.now(),
              userId: 0,
              filename: `Local-Unsynced-${Date.now()}.webm`,
              durationSeconds: capturedDuration,
              fileSizeBytes: audioBlob.size,
              mimeType: 'audio/webm',
              createdAt: new Date().toISOString(),
              objectUrl: localUrl
            },
            ...prev
          ]);
        } finally {
          setSaving(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);
      info('Microphone recording active. Capturing evidence audio...');

      timerRef.current = window.setInterval(() => {
        durationRef.current += 1;
        setRecordingDuration(durationRef.current);
      }, 1000);
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        const msg = 'Microphone permission was denied. Please allow microphone access in your browser settings.';
        setError(msg);
        toastError(msg);
      } else {
        const msg = 'Failed to access microphone: ' + err.message;
        setError(msg);
        toastError(msg);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleDelete = async (rec: AudioItem) => {
    if (!window.confirm(`Delete audio recording "${rec.filename}"?`)) return;
    if (rec.id > 0) {
      try {
        await audioService.deleteRecording(rec.id);
      } catch {
        toastError('Failed to delete audio recording from server.');
        return;
      }
    }
    if (rec.objectUrl) {
      URL.revokeObjectURL(rec.objectUrl);
    }
    setRecordings((prev) => prev.filter((r) => r.id !== rec.id));
    info('Audio recording deleted.');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '850px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)', padding: '0.6rem', borderRadius: '12px' }}>
            <Mic size={26} />
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
            Audio Evidence Vault
          </h1>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '0.35rem' }}>
          Capture ambient voice evidence, persist recordings securely in your private SafeHer Vault, stream playback, or export `.webm` files.
        </p>
      </div>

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

      {/* Main Recorder Controls Card */}
      <div className="card" style={{
        padding: '3rem 2rem',
        textAlign: 'center',
        border: isRecording ? '2px solid var(--error)' : '1px solid var(--border-color)',
        background: isRecording ? 'var(--danger-soft)' : undefined,
        marginBottom: '2.5rem'
      }}>
        {isRecording ? (
          <div>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'var(--danger)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
              animation: 'sosPulse 1.5s infinite'
            }}>
              <Mic size={36} />
            </div>

            <div style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--error)', fontFamily: 'monospace', letterSpacing: '2px', marginBottom: '0.5rem' }}>
              {formatTime(recordingDuration)}
            </div>

            <span className="badge badge-danger" style={{ marginBottom: '2rem' }}>
              ● RECORDING IN PROGRESS
            </span>

            <div>
              <button
                onClick={stopRecording}
                className="btn btn-danger"
                style={{ width: 'auto', padding: '1rem 2.5rem', fontSize: '1.1rem', gap: '0.5rem', margin: '0 auto' }}
              >
                <Square size={20} /> Stop &amp; Save to Vault
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              {saving ? <Loader2 size={32} className="animate-spin" /> : <Volume2 size={34} />}
            </div>

            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              {saving ? 'Uploading to Secure Evidence Vault...' : 'Start Emergency Audio Capture'}
            </h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 2rem', fontSize: '0.95rem' }}>
              Requires microphone consent. Clips are persisted in your private SafeHer Evidence Vault (accessible only by your account) and exportable anytime.
            </p>

            <button
              onClick={startRecording}
              disabled={saving}
              className="btn btn-primary"
              style={{ width: 'auto', padding: '1rem 2.5rem', fontSize: '1.1rem', gap: '0.5rem', margin: '0 auto' }}
            >
              <Mic size={20} /> Start Audio Recording
            </button>
          </div>
        )}
      </div>

      {/* Captured Audio Recordings List */}
      <div>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} color="var(--primary)" /> Vaulted Evidence Recordings ({recordings.length})
        </h3>

        {loadingList ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Loading vaulted audio recordings...
          </div>
        ) : recordings.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No audio recordings saved in your Evidence Vault yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recordings.map((rec) => (
              <div key={rec.id} className="card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                    {rec.filename}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {new Date(rec.createdAt).toLocaleString()}
                    {rec.durationSeconds != null ? ` • ${formatTime(rec.durationSeconds)}` : ''}
                    {rec.fileSizeBytes != null ? ` • ${(rec.fileSizeBytes / 1024).toFixed(1)} KB` : ''}
                  </div>
                </div>

                <div style={{ flex: 1, minWidth: '240px', maxWidth: '400px' }}>
                  {rec.objectUrl ? (
                    <audio controls src={rec.objectUrl} style={{ width: '100%', height: '40px' }} />
                  ) : (
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Audio stream unavailable</span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {rec.objectUrl && (
                    <a
                      href={rec.objectUrl}
                      download={rec.filename}
                      className="btn"
                      style={{ width: 'auto', padding: '0.5rem 0.85rem', fontSize: '0.85rem', gap: '0.35rem', background: 'var(--primary-soft)', color: 'var(--primary)', border: '1px solid var(--primary-border)' }}
                      title="Download audio recording"
                    >
                      <Download size={16} /> Export
                    </a>
                  )}

                  <button
                    onClick={() => handleDelete(rec)}
                    className="btn"
                    style={{ width: 'auto', padding: '0.5rem 0.85rem', background: 'transparent', color: 'var(--error)', border: '1px solid var(--danger-border)' }}
                    title="Delete recording"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
