# SafeHer – AI-Powered Women Safety Application

SafeHer is a full-stack personal safety platform built with **React + TypeScript + Vite** on the frontend and **Java 17+ / Spring Boot 3.2 + PostgreSQL (with H2 local dev fallback)** on the backend.

---

## Core Implemented Features

1. **Multi-Mode SOS Dispatch System:**
   - **One-Touch / Standard SOS** with interactive contact selection and live Active SOS Command Screen
   - **Silent SOS** (covert trigger with zero audible alarm)
   - **Voice SOS** (`"Help SafeHer"` keyword detection via Web Speech API)
   - **Shake SOS** (physical accelerometer shake threshold via `DeviceMotionEvent`)
   - **Hidden SOS** (disguised calculator overlay supporting covert `911=`, `999=`, and 5x header tap triggers)
   - **In-Journey SOS** (linked automatically to active Smart Journey origin, destination, and deadline)
   - **Overdue SOS** (backend scheduled check dispatching automated alerts once expected arrival + safety buffer expires)
2. **Smart Journey Registration & Safe Route Planning:**
   - Real road routing via Leaflet + OpenStreetMap + OSRM
   - **Safe Route Corridor Assessment** (`GET /api/safety-zones/route-score`) evaluating verified safe businesses, police posts, institutional security desks, and caution corridors
   - **Safety Zone Geofence Alerts** (`GET /api/safety-zones/check`) during active GPS tracking
3. **Emergency Digital Black Box, Last Safe Moment & Guardian Reverse Tracking:**
   - Stores chronological GPS breadcrumbs (`V5`) across journey start, live updates, and SOS triggers
   - Reconstructs **Last Safe Moment** prior to distress and provides a unified audit timeline (`GET /api/journeys/{id}/black-box`, `GET /api/sos/{id}/black-box`)
   - Shareable read-only **Guardian Reverse Tracking** view (`/track/:token`, `GET /api/journeys/track/{token}`)
4. **Volunteer Support Hub & Emergency Checklists:**
   - Directory and proximity sorting of verified volunteers, 24x7 safe businesses, and institutional security posts (`GET /api/volunteers`) with logged assistance ping dispatch (`POST /api/volunteers/dispatch`)
   - Persisted per-user Emergency Readiness Checklists (`GET/POST /api/volunteers/checklists`, `PATCH /api/volunteers/checklists/{id}/toggle`)
5. **Private Safety Tools & Admin Console:**
   - **Audio Evidence Vault:** Server-persisted audio recordings (`V8`, `GET/POST/DELETE /api/audio`, authenticated streaming `/api/audio/{id}/file`)
   - **Private Safety Diary** (`CRUD` + search + risk filters) & **AI Safety Insights / Chat** (Gemini + rule-based safety fallback)
   - **Incident Reporting**, **Discreet Fake Call**, **Trusted Emergency Contacts**, **Notification Audit Logs**, and **Role-Guarded Admin Console** (`/admin/dashboard`)

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, Axios, Lucide Icons, Leaflet
- **Backend:** Java, Spring Boot 3.2.3, Spring Security (JWT + BCrypt), Spring Data JPA, Flyway (`V1`–`V8`)
- **Database:** PostgreSQL in production (`FLYWAY_ENABLED=true`), H2 (`MODE=PostgreSQL`) by default for instant local development
- **External Integrations (configurable via `.env`):** Twilio SMS, SMTP Email, Google Gemini AI, OpenStreetMap/OSRM

---

## Environment Configuration

Copy `.env.example` to `.env` and fill credentials for production providers:

| Variable | Description | Default / Local Mode |
| :--- | :--- | :--- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `FLYWAY_ENABLED` | PostgreSQL JDBC connection and Flyway (`true` for Postgres) | H2 in-memory (`FLYWAY_ENABLED=false`) |
| `JWT_SECRET`, `JWT_EXPIRATION` | HMAC-SHA256 signing secret & expiration (ms) | Built-in dev secret / `86400000` |
| `FRONTEND_URL` | Allowed CORS origin | `http://localhost:5173` |
| `SMS_ENABLED`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` | Twilio SMS dispatch for SOS & Journey alerts | `SMS_ENABLED=false` |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP email notification delivery | Unconfigured (logged as failed/simulated) |
| `AI_ENABLED`, `AI_API_KEY`, `AI_MODEL` | Google Gemini API for AI Safety Assistant | `AI_ENABLED=false` (local safety fallback) |

---

## Running Locally

### 1. Backend (`http://localhost:8080`)
```bash
cd backend
mvn spring-boot:run
```
- Health check: `GET http://localhost:8080/api/health`
- Automated tests: `cd backend && mvn test`

### 2. Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```
- Production build: `cd frontend && npm run build`

### Seeded Local Accounts (`DataInitializer`)
- **User:** `demo@safeher.com` / `Password123!`
- **Admin:** `admin@safeher.com` / `Admin123!`
