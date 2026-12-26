-- Store encrypted/vaulted audio evidence bytes cleanly in audio_recordings
ALTER TABLE audio_recordings
    ADD COLUMN IF NOT EXISTS audio_data BYTEA;

