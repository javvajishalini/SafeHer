-- Phase B: Safety Zones & Geofenced Alerts
CREATE TABLE IF NOT EXISTS safety_zones (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    zone_type VARCHAR(40) NOT NULL, -- SAFE_BUSINESS, POLICE_POST, INSTITUTIONAL_SECURITY, CAUTION_CORRIDOR, HIGH_RISK
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    radius_meters INTEGER NOT NULL DEFAULT 500,
    city VARCHAR(100),
    address VARCHAR(255),
    contact_phone VARCHAR(40),
    operating_hours VARCHAR(100),
    verified BOOLEAN NOT NULL DEFAULT TRUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_safety_zones_type ON safety_zones(zone_type);

