-- V4: Multi-Mode SOS Extensions from Abstract
-- Explicitly supports: ONE_TOUCH, STANDARD, SILENT, VOICE, SHAKE, HIDDEN, IN_JOURNEY, OVERDUE
COMMENT ON COLUMN sos_incidents.sos_type IS 'SOS Trigger Mode: ONE_TOUCH, STANDARD, SILENT, VOICE, SHAKE, HIDDEN, IN_JOURNEY, OVERDUE';

-- Ensure index exists on sos_type for fast filtering
CREATE INDEX IF NOT EXISTS idx_sos_incidents_type ON sos_incidents(sos_type);

