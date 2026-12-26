-- Phase C: Verified Volunteer Support Hub & Persisted Emergency Checklists
CREATE TABLE IF NOT EXISTS volunteer_responders (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    responder_type VARCHAR(40) NOT NULL, -- VERIFIED_VOLUNTEER, SAFE_BUSINESS, INSTITUTIONAL_SECURITY
    city VARCHAR(100),
    area VARCHAR(150),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    phone_number VARCHAR(40),
    email VARCHAR(120),
    badge_number VARCHAR(60),
    available BOOLEAN NOT NULL DEFAULT TRUE,
    verified BOOLEAN NOT NULL DEFAULT TRUE,
    operating_hours VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS emergency_checklist_items (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(60) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_volunteers_type ON volunteer_responders(responder_type);
CREATE INDEX IF NOT EXISTS idx_checklist_user ON emergency_checklist_items(user_id);

