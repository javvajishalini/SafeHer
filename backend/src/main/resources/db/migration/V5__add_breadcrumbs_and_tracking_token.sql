-- SafeHer Database Schema v5
-- Add GPS breadcrumbs trail and reverse-tracking token for Smart Journeys

ALTER TABLE journeys ADD COLUMN IF NOT EXISTS tracking_token VARCHAR(64);
CREATE UNIQUE INDEX IF NOT EXISTS idx_journeys_tracking_token ON journeys(tracking_token);

CREATE TABLE IF NOT EXISTS journey_breadcrumbs (
    id BIGSERIAL PRIMARY KEY,
    journey_id BIGINT NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    accuracy DOUBLE PRECISION,
    note VARCHAR(255),
    recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_breadcrumbs_journey_recorded ON journey_breadcrumbs(journey_id, recorded_at);

