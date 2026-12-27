# SafeHer: An Intelligent AI-Driven Women Safety Platform with Smart Journey Monitoring and Proactive Emergency Response

**Academic Institution:** G. Pulla Reddy Engineering College (Autonomous), Kurnool — Department of Computer Science and Engineering (VII Semester Project Work, Batch CSE - B)  
**Team Members (per `docs/abstract.docx`):**
- `239X1A0504` — B. Usha Lalitha
- `249X5A05U1` — J. Shalini
- `239X1A0527` — G. Deekshitha

---

## 1. Project Title and Abstract

### Project Title
**SafeHer: An Intelligent AI-Driven Women Safety Platform with Smart Journey Monitoring and Proactive Emergency Response**

### Abstract (Authoritative Summary from `docs/abstract.docx` & Implemented System)
Women's safety remains a critical societal challenge due to incidents of harassment, stalking, assault, and unsafe transit conditions. Existing safety tools predominantly offer reactive panic buttons and manual location sharing, with limited support for proactive journey timeout detection, structured multi-mode SOS triggers, forensic timeline reconstruction, community response, and secure evidence retention.

SafeHer addresses these gaps as a full-stack web platform (built first on React + Spring Boot + PostgreSQL/H2 so future Android clients can reuse the same REST APIs). The implemented platform delivers:
- **Smart Journey Monitoring** with expected arrival deadlines, safety buffer calculation, periodic GPS telemetry, real road routing (OSRM/Leaflet), and backend scheduled overdue SOS detection.
- **Multi-Mode SOS Dispatch** supporting **One-Touch / Standard**, **Silent**, **Voice** (`"Help SafeHer"`), **Shake** (`DeviceMotionEvent`), **Hidden** (disguised calculator interface), **In-Journey**, and automatic **Overdue** triggers.
- **Safe Route Planning & Safety Zone Alerts** using Haversine corridor scoring and geofenced safe havens (police posts, safe businesses, institutional security desks) and caution corridors.
- **Emergency Digital Black Box, Last Safe Moment Reconstruction & Guardian Reverse Tracking** capturing GPS breadcrumbs and generating read-only guardian tracking links (`/track/:token`).
- **Volunteer Support Hub & Emergency Checklists**, **Audio Evidence Vault**, **Private Safety Diary**, **Incident Reporting**, **Fake Call Simulator**, **AI Safety Assistant & Diary Insights** (Google Gemini REST integration with rule-based fallback), and an **Admin Console**.

---

## 2. Introduction and Motivation

Personal safety during solo commuting, night travel, or unfamiliar routes demands more than a single reactive button:
1. Victims under coercion or physical struggle often cannot unlock a phone and tap a conspicuous red button — motivating **Silent**, **Voice**, **Shake**, and **Hidden (calculator)** SOS triggers.
2. When a traveler is incapacitated before triggering SOS, guardians need **proactive timeout detection** (Smart Journey overdue escalation) and **Last Safe Moment Reconstruction** rather than waiting indefinitely.
3. Post-incident investigation and personal protection require tamper-resistant timelines (**Emergency Digital Black Box**), saved audio clips (**Audio Evidence Vault**), and private incident logs (**Safety Diary**).

---

## 3. Problem Statement

Conventional personal safety solutions fail in three scenarios:
- **Reactive-Only Triggers:** No backend deadline monitoring exists if a user disappears mid-journey without pressing SOS.
- **Single-Point Panic UX:** Only one visible button is offered, which fails during covert threats or hands-free emergencies.
- **Disconnected Telemetry & Evidence:** GPS fixes, notifications, journey state, and audio evidence are rarely unified into a chronological audit record or coupled with proactive route risk assessment.

---

## 4. Objectives

1. Build a responsive, accessible web platform using **React 19 + TypeScript** backed by **Spring Boot 3.2.3** REST APIs and **PostgreSQL** (`Flyway V1–V8`, with H2 PostgreSQL-mode fallback for local runs).
2. Implement **Multi-Mode SOS** (`ONE_TOUCH`/`STANDARD`, `SILENT`, `VOICE`, `SHAKE`, `HIDDEN`, `IN_JOURNEY`, `OVERDUE`) with persistent incident logging and provider delivery audit (`notifications` table).
3. Provide **Smart Journey Monitoring** with real road routing, live countdown persistence, periodic GPS breadcrumbs, and server-side `@Scheduled` overdue alert dispatch.
4. Provide **Safe Route Planning** and geofenced **Safety Zone Alerts** around police posts, safe businesses, institutional security desks, and caution corridors.
5. Enable **Digital Black Box** timeline reconstruction, **Last Safe Moment** identification, and token-based **Guardian Reverse Tracking**.
6. Integrate **AI Safety Assistant & Diary Analysis** (Gemini REST API when enabled + rule-based fallback), **Audio Evidence Vault**, **Volunteer Support Hub**, and **Role-Based Admin Oversight**.

---

## 5. Existing System and Limitations

| Aspect | Existing Systems | Limitations |
| :--- | :--- | :--- |
| Alert Trigger | Single on-screen SOS button | Fails when phone screen must stay discreet or hands-free |
| Trip Monitoring | Static manual WhatsApp/Maps sharing | No automated overdue escalation if user cannot reach arrival confirmation |
| Telemetry Trail | Latest coordinate only | Loses movement trail and pre-incident "Last Safe Moment" |
| Provider Audit | Blind "Alert Sent" UI messages | Does not persist per-channel (`SMS` / `EMAIL`) provider success vs failure |
| Evidence & Logs | Local unorganized notes/recordings | No unified diary, incident workflow, or user-isolated audio vault |

---

## 6. Proposed System and Advantages

SafeHer introduces a modular, API-first architecture:
- **Multi-Mode Distress Activation:** Seven distinct `SOSType` modes persisted in `sos_incidents`.
- **Backend Overdue Escalation (`@Scheduled`):** Runs every 60 seconds independently of whether the user's browser stays open.
- **Forensic Digital Black Box & Reverse Tracking:** Reconstructs pre-distress GPS breadcrumbs and exposes a shareable read-only guardian link (`/track/:token`) without leaking user credentials or private diaries.
- **Geofenced Route Assessment:** Scores routes against verified safe havens and caution corridors via Haversine distance calculations.
- **Honest Notification Auditing:** Records `PENDING`, `SENT`, or `FAILED` status with exact Twilio HTTP or SMTP errors per recipient.

---

## 7. Complete Technology Stack (Verified from `pom.xml` & `package.json`)

| Layer | Technology / Library | Exact Version in Repo | Purpose |
| :--- | :--- | :--- | :--- |
| Frontend Runtime | React (`react`, `react-dom`) | `^19.2.8` | Component-based SPA UI |
| Frontend Language | TypeScript | `~6.0.2` | Static typing |
| Build & Dev Tool | Vite + `@vitejs/plugin-react` | `^8.2.2` / `^6.1.0` | Fast HMR dev server & bundler |
| Routing | `react-router-dom` | `^7.18.2` | Client-side routing & protected routes |
| HTTP Client | `axios` | `^1.20.0` | JWT-attaching REST API client (`api.ts`) |
| UI Icons | `lucide-react` | `^1.34.0` | Vector iconography |
| Linter | `oxlint` | `^1.79.0` | Frontend static linting |
| Mapping & Routing | Leaflet + Carto/OSM + OSRM | Loaded via `index.html` + public OSRM API | Map rendering, geocoding (Nominatim), road routes |
| Backend Framework | Spring Boot (`spring-boot-starter-parent`) | `3.2.3` | Web, JPA, Security, Validation, Mail |
| Language / JVM | Java | `17` (`java.version` in `pom.xml`) | Backend runtime target |
| Database (Prod / Dev) | PostgreSQL driver + H2 in-memory | Spring-managed (`postgresql`, `h2`) | Persistence (`H2 MODE=PostgreSQL` locally) |
| Schema Migrations | Flyway (`flyway-core`, `flyway-database-postgresql`) | `10.10.0` | Versioned DDL migrations `V1`–`V8` |
| Auth Tokens | JJWT (`jjwt-api`, `jjwt-impl`, `jjwt-jackson`) | `0.11.5` | HMAC-SHA256 JWT generation & validation |
| API Docs | `springdoc-openapi-starter-webmvc-ui` | `2.3.0` | Swagger UI (`/swagger-ui.html`) |
| External Providers | Twilio REST API, JavaMail SMTP, Gemini `v1beta` | Built-in `java.net.http` / `RestTemplate` | SMS, Email, Cloud AI (env-configured) |
| Testing | JUnit 5, Spring Boot Test, Spring Security Test, MockMvc | Spring Boot `3.2.3` BOM | Backend integration test suite (44 tests) |

---

## 8. Frontend Architecture and Folder Structure

```text
frontend/
├── index.html                        # Entry HTML + Leaflet CDN script/styles
├── package.json                      # Vite, React 19, TypeScript, Axios, Lucide
├── tsconfig.app.json                 # TypeScript configuration
└── src/
    ├── App.tsx                       # Router setup (public + ProtectedRoute pages)
    ├── index.css                     # Classic Navy & Crimson design tokens + dark mode
    ├── context/
    │   ├── AuthContext.tsx           # JWT & user state in localStorage
    │   ├── useAuth.ts                # Auth context hook
    │   └── ToastContext.tsx          # Global toast notifications
    ├── constants/
    │   └── sosTypes.ts               # SOSType metadata & trigger descriptions
    ├── services/                     # 15 Axios API service wrappers
    │   ├── api.ts                    # Base URL http://localhost:8080/api + JWT/401 interceptors
    │   ├── auth.service.ts           # /auth/login, /auth/register
    │   ├── sos.service.ts            # /sos endpoints + /sos/{id}/black-box
    │   ├── journey.service.ts        # /journeys CRUD, start, location, black-box, /track/{token}
    │   ├── safetyzone.service.ts     # /safety-zones, /check, /route-score
    │   ├── volunteer.service.ts      # /volunteers, /dispatch, /checklists
    │   ├── audio.service.ts          # /audio multipart upload, blob streaming, delete
    │   ├── contact.service.ts        # /contacts CRUD & active status toggle
    │   ├── diary.service.ts          # /diary CRUD & search
    │   ├── report.service.ts         # /reports submission & admin moderation
    │   ├── ai.service.ts             # /ai/chat & /ai/analyze-diary
    │   ├── notification.service.ts   # /notifications history & SOS/Journey logs
    │   ├── safetytip.service.ts      # /safety-tips
    │   ├── user.service.ts           # /users/me, change-password
    │   └── admin.service.ts          # /admin/dashboard, users, sos, reports
    ├── components/
    │   ├── Navbar.tsx, Footer.tsx, ProtectedRoute.tsx, ScrollToTop.tsx
    │   ├── ActiveSOSScreen.tsx       # Live emergency beacon UI, helplines, logs, Black Box
    │   ├── BlackBoxModal.tsx         # Last Safe Moment, trail map, forensic timeline
    │   ├── LiveJourneyMap.tsx        # Leaflet map + OSRM route + breadcrumbs + safety zones
    │   ├── ContactForm.tsx, ContactList.tsx
    │   └── journey/ (JourneyForm.tsx, JourneyList.tsx)
    └── pages/                        # 17 page modules (Landing, Login, Register, Dashboard,
                                      # JourneyPage, GuardianTrackPage, SOSHistory, LocationShare,
                                      # SupportHub, AudioRecording, SafetyDiary, SafetyInsights,
                                      # AIAssistant, FakeCall, IncidentReports, EmergencyContacts,
                                      # EmergencyServices, SafetyTips, Profile, AdminDashboard)
```

---

## 9. Backend Architecture and Folder Structure

```text
backend/src/main/
├── resources/
│   ├── application.yml               # H2/PostgreSQL datasource, Flyway, JWT, SMTP, Twilio, Gemini
│   └── db/migration/                 # Flyway SQL migrations V1 through V8
└── java/com/safeher/
    ├── SafeHerApplication.java       # @SpringBootApplication + @EnableScheduling
    ├── config/
    │   ├── SecurityConfig.java       # Stateless JWT filter chain, BCrypt, CORS, route rules
    │   ├── DataInitializer.java      # Seeds demo/admin users, contacts, tips, zones, volunteers
    │   └── GlobalExceptionHandler.java # Uniform JSON responses (400, 401, 403, 404, 500)
    ├── security/
    │   ├── JwtService.java           # HS256 JWT generation & claim extraction
    │   ├── JwtAuthenticationFilter.java # Validates Bearer token per request
    │   ├── UserDetailsImpl.java & UserDetailsServiceImpl.java
    ├── controller/                   # 14 REST controllers + 1 consolidated stub
    │   ├── AuthController, UserController, EmergencyContactController
    │   ├── SOSController, JourneyController, SafetyZoneController, VolunteerController
    │   ├── NotificationController, DiaryController, ReportController, AudioController
    │   ├── AIController, SafetyTipController, AdminController, HealthController
    ├── service/                      # Business logic layer (14 services)
    │   ├── AuthService, UserService, EmergencyContactService
    │   ├── SOSService, JourneyService, BlackBoxService, SafetyZoneService
    │   ├── NotificationService, DiaryService, IncidentReportService
    │   ├── AIChatService, AIAnalysisService, SafetyTipService, AdminService
    ├── repository/                   # 16 Spring Data JPA repositories
    ├── model/                        # 21 JPA entities, embeddables & enums
    └── dto/                          # Request/Response POJOs & validation annotations
```

---

## 10. Database Design, Tables, Relationships and Fields

Managed via Flyway migrations (`V1`–`V8`):

| Table | Key Columns | Relationships & Constraints |
| :--- | :--- | :--- |
| `users` | `id`, `full_name`, `email` (UNIQUE), `phone_number`, `password`, `role` (`USER`/`ADMIN`), `account_status` | Root owner of contacts, SOS, journeys, diary, reports, AI, audio |
| `emergency_contacts` | `id`, `user_id`, `name`, `phone_number`, `email`, `relationship`, `priority`, `is_active` | FK `user_id -> users(id)` (`ON DELETE CASCADE`) |
| `sos_incidents` | `id`, `user_id`, `latitude`, `longitude`, `accuracy`, `address`, `timestamp`, `sos_type` (`V3/V4`), `journey_id` (`V3`), `status`, `message`, `resolved_at` | FK `user_id -> users(id)`; optional FK `journey_id -> journeys(id)` |
| `sos_incident_contacts` (`V2`) | `sos_id`, `contact_id` | Composite PK; many-to-many join between `sos_incidents` and `emergency_contacts` |
| `journeys` | `id`, `user_id`, `title`, `start_*`, `dest_*`, `journey_date`, `planned_start_time`, `expected_arrival_time`, `safety_buffer_minutes` (`V2`), `expected_arrival_at` (`V2`), `overdue_alert_sent` (`V2`), `last_latitude`, `last_longitude`, `last_location_update` (`V2`), `tracking_token` (`V5`, UNIQUE), `status` | FK `user_id -> users(id)` (`ON DELETE CASCADE`) |
| `smart_journey_contacts` (`V2`) | `journey_id`, `contact_id` | Composite PK; many-to-many join between `journeys` and `emergency_contacts` |
| `journey_breadcrumbs` (`V5`) | `id`, `journey_id`, `user_id`, `latitude`, `longitude`, `accuracy`, `note`, `recorded_at` | FK `journey_id -> journeys(id)` (`ON DELETE CASCADE`) |
| `safety_zones` (`V6`) | `id`, `name`, `zone_type`, `latitude`, `longitude`, `radius_meters`, `city`, `address`, `contact_phone`, `operating_hours`, `verified` | Spatial geofence circles (`SAFE_BUSINESS`, `POLICE_POST`, `INSTITUTIONAL_SECURITY`, `CAUTION_CORRIDOR`, `HIGH_RISK`) |
| `volunteer_responders` (`V7`) | `id`, `full_name`, `responder_type`, `city`, `area`, `latitude`, `longitude`, `phone_number`, `email`, `badge_number`, `available`, `verified` | Community support directory |
| `emergency_checklist_items` (`V7`) | `id`, `user_id`, `title`, `category`, `completed`, `updated_at` | FK `user_id -> users(id)` (`ON DELETE CASCADE`) |
| `notifications` | `id`, `user_id`, `type`, `title`, `message`, `status`, `recipient`, `provider` (`V2`), `error_message`, `related_sos_id`, `related_journey_id` (`V2`), `related_contact_id` (`V2`), `sent_at` | Audit trail for SMS, Email, and Community Pings |
| `safety_diary_entries` | `id`, `user_id`, `title`, `description`, `location_*`, `incident_date`, `incident_time`, `incident_type`, `risk_level` | FK `user_id -> users(id)` |
| `incident_reports` | `id`, `user_id`, `incident_type`, `description`, `location_*`, `incident_date`, `incident_time`, `status`, `admin_notes` | FK `user_id -> users(id)` |
| `ai_analyses`, `ai_conversations`, `ai_messages` | Analysis summary/patterns/recommendations + chat history | `ai_messages.conversation_id -> ai_conversations(id)` |
| `audio_recordings` | `id`, `user_id`, `filename`, `duration_seconds`, `file_size_bytes`, `mime_type`, `sos_incident_id`, `audio_data` (`BYTEA`, `V8`) | FK `user_id -> users(id)`, optional `sos_incident_id` |
| `safety_tips`, `audit_logs` | Guidance articles + audit table (`audit_logs` table/entity present) | Public active safety tips |

---

## 11. Complete Module-Wise Explanation

1. **Authentication & User Profile (`AuthController`, `UserController`):** Handles signup, BCrypt password hashing, JWT issuance, profile editing, password change, and account deletion.
2. **Emergency Contacts (`EmergencyContactController`):** CRUD + priority ordering + active/inactive toggle for guardians alerted during SOS or Smart Journeys.
3. **Multi-Mode SOS (`SOSController`, `SOSService`):** Captures coordinates, links to active/overdue journey if present, persists `SOSType` (`ONE_TOUCH`, `STANDARD`, `SILENT`, `VOICE`, `SHAKE`, `HIDDEN`, `IN_JOURNEY`, `OVERDUE`), records a telemetry breadcrumb, and triggers `NotificationService`.
4. **Smart Journey Monitoring (`JourneyController`, `JourneyService`):** Manages `PLANNED -> ACTIVE -> COMPLETED / OVERDUE / CANCELLED` lifecycle, calculates `expectedArrivalAt = startedAt + duration + safetyBuffer`, schedules 60s overdue checks, and sends safe-arrival or overdue alerts.
5. **Emergency Digital Black Box & Reverse Tracking (`BlackBoxService`):** Reconstructs `LastSafeMoment` from pre-distress `JourneyBreadcrumb` fixes, builds reversed/chronological trails, merges journey/GPS/SOS/notification events, and serves `/api/journeys/track/{token}` publicly by random 24-char token.
6. **Safe Route Planning & Safety Zone Alerts (`SafetyZoneController`, `SafetyZoneService`):** Evaluates Haversine proximity against geofenced zones (`CAUTION` vs `SAFE_HAVEN`) and scores 5-point planned corridors.
7. **Volunteer Support Hub & Checklists (`VolunteerController`):** Proximity-sorts seeded responders, logs `COMMUNITY_PING` notifications on dispatch, and persists per-user readiness checklist toggles.
8. **Audio Evidence Vault (`AudioController`):** Uploads multipart `.webm` blobs (`BYTEA`), streams audio bytes back to the authenticated owner, and deletes clips.
9. **Safety Diary, Incident Reports & Admin Console (`DiaryController`, `ReportController`, `AdminController`):** Personal incident logging, search/risk filtering, formal reporting with status moderation, and admin statistics.
10. **AI Assistant & Insights (`AIController`, `AIChatService`, `AIAnalysisService`):** Conversational safety guidance and diary pattern extraction via Gemini `v1beta` REST or local fallback.
11. **Discreet Tools (`FakeCall.tsx`, `LocationShare.tsx`, `EmergencyServices.tsx`, `SafetyTips.tsx`):** Browser-based incoming call simulation, on-demand GPS sharing with geofence overlay, and emergency helplines directory (`112`, `181`, `1091`, `108`, `1098`, `14416`).

---

## 12. Authentication and Authorization Workflow

1. User submits `/api/auth/register` or `/api/auth/login`.
2. `AuthService` validates credentials via Spring `AuthenticationManager` + `BCryptPasswordEncoder` (and hashes passwords on registration).
3. `JwtService` issues an HS256 JWT containing the user's email (`sub`) and configured expiration (`86400000` ms = 24 hours).
4. Frontend `api.ts` attaches `Authorization: Bearer <token>` on every Axios request and clears `localStorage` on `401`.
5. `JwtAuthenticationFilter` parses the Bearer token once per request and populates `SecurityContextHolder` with `UserDetailsImpl` (`id`, `email`, `ROLE_USER` / `ROLE_ADMIN`).
6. `SecurityConfig` sets `SessionCreationPolicy.STATELESS`, permits `/api/auth/**`, `/api/health`, `/swagger-ui/**`, `/api/safety-tips/**`, `/api/emergency-services/**`, `/api/journeys/track/**`, and `GET /api/safety-zones/**`, restricts `/api/admin/**` to `ROLE_ADMIN`, and requires authentication for all other endpoints. Service queries (`findByIdAndUserId`) enforce strict record ownership.

---

## 13. API Endpoints Reference

| Controller | Method & Path | Auth | Request / Params | Response |
| :--- | :--- | :--- | :--- | :--- |
| `HealthController` | `GET /api/health` | Public | None | `{"status":"UP","service":"SafeHer Backend API"}` |
| `AuthController` | `POST /api/auth/register`, `POST /api/auth/login` | Public | `RegisterRequest` / `LoginRequest` | `AuthResponse` (`token`, `id`, `fullName`, `email`, `role`) |
| `UserController` | `GET/PUT/DELETE /api/users/me`, `POST /api/users/change-password` | User | `UpdateProfileRequest`, `ChangePasswordRequest` | `UserProfileResponse` / `200` / `204` |
| `EmergencyContactController` | `GET/POST /api/contacts`, `GET/PUT/DELETE /api/contacts/{id}`, `PATCH /api/contacts/{id}/status` | User | `EmergencyContactRequest`, `{isActive}` | `EmergencyContactResponse` list/item |
| `SOSController` | `POST /api/sos`, `GET /api/sos/active`, `GET /api/sos/history`, `GET /api/sos/{id}`, `POST/PATCH /api/sos/{id}/resolve|cancel`, `GET /api/sos/{id}/black-box` | User | `SOSRequest` (`latitude`, `longitude`, `accuracy`, `sosType`, `journeyId`, `emergencyContactIds`) | `SOSResponse` / `BlackBoxResponse` |
| `JourneyController` | `GET/POST /api/journeys`, `GET /api/journeys/active`, `GET/PUT /api/journeys/{id}`, `POST /api/journeys/{id}/start|location|complete|cancel`, `GET /api/journeys/{id}/black-box` | User | `CreateJourneyRequest`, `JourneyLocationUpdateRequest` | `JourneyResponse` / `BlackBoxResponse` |
| `JourneyController` | `GET /api/journeys/track/{token}` | Public | Path `token` | `ReverseTrackingResponse` |
| `SafetyZoneController` | `GET /api/safety-zones`, `GET /api/safety-zones/check`, `GET /api/safety-zones/route-score`, `POST /api/safety-zones` | GET Public / POST User | `type`, `lat`/`lng`, `startLat`/`startLng`/`destLat`/`destLng` | Zone list / proximity map / score map |
| `VolunteerController` | `GET /api/volunteers`, `POST /api/volunteers/register`, `POST /api/volunteers/dispatch`, `GET/POST /api/volunteers/checklists`, `PATCH /api/volunteers/checklists/{id}/toggle` | User | `type`, `lat`/`lng`, `{responderId}`, `{title,category}` | Responders, dispatch map, checklist items |
| `AudioController` | `GET/POST /api/audio`, `GET /api/audio/{id}/file`, `DELETE /api/audio/{id}` | User | Multipart `file`, `durationSeconds` | `AudioRecording` metadata / binary stream |
| `DiaryController` | `GET/POST /api/diary`, `GET/PUT/DELETE /api/diary/{id}`, `GET /api/diary/search?q=` | User | `DiaryRequest` | `DiaryResponse` list/item |
| `ReportController` | `GET/POST /api/reports`, `GET /api/reports/{id}`, `GET /api/reports/admin/all`, `PATCH /api/reports/admin/{id}/status` | User *(Note: admin paths here lack `hasRole("ADMIN")` in `SecurityConfig`)* | `IncidentReportRequest`, `{status, adminNotes}` | `IncidentReportResponse` |
| `AIController` | `POST /api/ai/chat`, `GET /api/ai/chat/conversations`, `POST /api/ai/analyze-diary` | User | `AIAssistantRequest` (`message`, `conversationId`) | `AIAssistantResponse` / `AIAnalysis` |
| `NotificationController` | `GET /api/notifications`, `GET /api/notifications/sos/{sosId}`, `GET /api/notifications/journey/{journeyId}` | User | Path ID | `Notification` audit list |
| `SafetyTipController` | `GET /api/safety-tips`, `GET/POST/PUT/DELETE /api/safety-tips/admin` | GET Public | `category`, `SafetyTip` | `SafetyTip` list/item |
| `AdminController` | `GET /api/admin/dashboard|users|sos|reports|journeys/active`, `PATCH /api/admin/users/{id}/status` | `ROLE_ADMIN` | `{status}` | Admin dashboard DTOs/maps |

---

## 14. Complete User Workflow

1. **Onboarding:** User registers or logs in -> configures trusted contacts in `EmergencyContacts` -> optionally completes `Emergency Readiness Checklist` in `SupportHub`.
2. **Pre-Trip Safety Planning:** User opens `JourneyPage` -> selects start & destination on interactive map -> views real OSRM road route and **Safe Route Corridor Score** -> assigns guardians and safety buffer -> clicks **Start Journey**.
3. **Active Transit Monitoring:** App starts live countdown and pings GPS every ~25s (`POST /api/journeys/{id}/location`) -> backend logs `JourneyBreadcrumb` fixes -> frontend checks geofences (`CAUTION` vs `SAFE_HAVEN`) -> user shares `/track/{token}` Reverse Tracking link with guardians.
4. **Distress or Overdue Event:**
   - **Normal Arrival:** User taps **I Have Arrived Safely** -> backend marks `COMPLETED` and notifies contacts.
   - **SOS Trigger:** User activates One-Touch, Silent, Voice, Shake, Hidden, or In-Journey SOS -> backend creates `SOSIncident` linked to active journey, logs breadcrumb, dispatches SMS/Email alerts, opens `ActiveSOSScreen`.
   - **Timeout Without Arrival:** `@Scheduled` job detects expired `expectedArrivalAt` -> marks `OVERDUE`, creates `OVERDUE` `SOSIncident`, dispatches alerts with last GPS + `/track/{token}` link.
5. **Post-Incident Audit:** User or guardian inspects **Emergency Digital Black Box** (`LastSafeMoment` + reversed trail + timeline), downloads vaulted audio from **Audio Evidence Vault**, or files a formal **Incident Report**.

---

## 15. System Architecture Diagram

```mermaid
flowchart LR
    U["User / Guardian Browser<br/>React 19 + TypeScript + Vite"] -->|HTTPS/REST + Bearer JWT| SC["Spring Security<br/>JwtAuthenticationFilter + CORS"]
    SC --> CTRL["Spring Boot Controllers<br/>(Auth, SOS, Journey, Zones, Volunteers, Audio, AI, Admin)"]
    CTRL --> SVC["Service Layer + @Scheduled Overdue Monitor<br/>(SOS, Journey, BlackBox, SafetyZone, Notification, AI)"]
    SVC --> JPA["Spring Data JPA + Flyway V1-V8"]
    JPA --> DB[("PostgreSQL (Prod)<br/>H2 MODE=PostgreSQL (Local)")]
    SVC -->|REST JSON| GEM["Google Gemini v1beta<br/>(Fallback when disabled)"]
    SVC -->|HTTPS Form| TW["Twilio SMS REST API<br/>(Audited FAILED when unconfigured)"]
    SVC -->|SMTP| MAIL["JavaMailSender SMTP<br/>(Audited FAILED when unconfigured)"]
    U -->|Client Map/Route| OSM["OpenStreetMap / OSRM / Nominatim"]
```

---

## 16. Data Flow Diagram (Level 1)

```mermaid
flowchart TD
    User((User)) -->|1. Credentials| Auth[1.0 Auth & JWT Engine]
    Auth -->|User Record| DB[(PostgreSQL / H2 DB)]
    User -->|2. Journey Plan & Live GPS| JM[2.0 Smart Journey & Geofence]
    JM -->|Breadcrumbs & Zone Check| DB
    User -->|3. Multi-Mode SOS Trigger| SOS[3.0 SOS & Digital Black Box]
    JM -->|Overdue / Active Context| SOS
    SOS -->|Incident + Audit Logs| DB
    SOS -->|4. Alert Dispatch| Notif[4.0 Notification Service]
    Notif -->|Twilio SMS / SMTP Email| Guardians((Emergency Contacts))
    Guardian((Public Guardian)) -->|Tracking Token| SOS
    User -->|Diary & Voice Evidence| Vault[5.0 Diary, Audio Vault & AI Insights]
    Vault --> DB
```

---

## 17. Use-Case Diagram

```mermaid
flowchart LR
    Citizen(["Registered User"])
    Guardian(["Emergency Contact / Guardian"])
    Admin(["Administrator"])

    subgraph SafeHer Platform
        UC1["Register / Login & Profile"]
        UC2["Manage Emergency Contacts"]
        UC3["Trigger Multi-Mode SOS<br/>(One-Touch, Silent, Voice, Shake, Hidden)"]
        UC4["Plan & Track Smart Journey"]
        UC5["View Safe Route Score & Zone Alerts"]
        UC6["Inspect Digital Black Box & Last Safe Moment"]
        UC7["Track via Guardian Reverse Link (/track/:token)"]
        UC8["Ping Volunteers & Manage Checklists"]
        UC9["Record & Stream Audio Evidence Vault"]
        UC10["Write Safety Diary & Run AI Insights / Chat"]
        UC11["Moderate Users, SOS & Incident Reports"]
    end

    Citizen --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6 & UC8 & UC9 & UC10
    Guardian --> UC7
    Admin --> UC11
```

---

## 18. Sequence Diagram for Emergency SOS

```mermaid
sequenceDiagram
    actor U as User (Browser)
    participant UI as Dashboard / Journey UI
    participant JWT as SecurityFilter + SOSController
    participant SOS as SOSService
    participant DB as PostgreSQL / H2
    participant N as NotificationService

    U->>UI: Activates SOS (One-Touch / Silent / Voice / Shake / Hidden)
    UI->>UI: Request browser Geolocation (fallback without GPS if denied)
    UI->>JWT: POST /api/sos (Bearer JWT + coords + sosType)
    JWT->>SOS: activateSOS(userId, request)
    SOS->>DB: Check active/overdue Journey & resolve EmergencyContacts
    SOS->>DB: Save SOSIncident & JourneyBreadcrumb (if active journey)
    SOS->>N: sendSOSNotifications(userId, incident, contacts, journey)
    N->>N: Dispatch Twilio SMS & SMTP Email (or record FAILED reason)
    N->>DB: Persist Notification audit rows (SENT / FAILED)
    SOS-->>UI: 201 Created (SOSResponse)
    UI->>UI: Render ActiveSOSScreen & poll Notification logs
```

---

## 19. AI/ML Approach, Dataset, Algorithm and Implementation Status

**Honest Verification Based on Source Code Inspection:**
- **No locally trained ML dataset or custom Python/FastAPI ML model exists in this repository.** (The `ai-service/` folder mentioned in early `README.md` / `docs/architecture.md` scaffolding does not exist in the codebase.)
- **Actual Implemented AI Architecture:**
  1. **AI Safety Assistant (`AIChatService.java`):** Persists multi-turn `AIConversation` and `AIMessage` history in PostgreSQL/H2. When `ai.enabled=true` and `ai.api.key` is configured, it sends structured system instructions + conversation history via `RestTemplate` to **Google Gemini REST API (`gemini-2.0-flash`, `v1beta`)**. When unconfigured (`ai.enabled=false`), it returns a deterministic availability notice.
  2. **AI Diary Pattern Analysis (`AIAnalysisService.java`):** Extracts user `SafetyDiaryEntry` logs (`date`, `type`, `riskLevel`, `title`, `description`) and requests structured JSON (`summary`, `patterns`, `recommendations`) from Gemini when enabled; when unconfigured, it executes a **`RULE_BASED_FALLBACK`** provider producing structured safety guidance and stores the record in `ai_analyses`.
  3. **Algorithmic Geospatial Logic (`SafetyZoneService.java`):** Uses the **Haversine spherical distance formula** and a **5-point route corridor sampling heuristic** to score route safety (`25–98`) and trigger geofence proximity alerts (`CAUTION` vs `SAFE_HAVEN`).

---

## 20. Security and Privacy Measures

- **Password Hashing:** `BCryptPasswordEncoder` in `SecurityConfig` + `AuthService`.
- **Stateless Authentication:** HS256 JWT (`JwtService`, `0.11.5`) validated per request via `JwtAuthenticationFilter`.
- **Resource Ownership Enforcement:** Service/repository methods (`findByIdAndUserId`) isolate contacts, SOS records, journeys, Black Box logs, diary entries, notifications, checklist items, and audio vault recordings per authenticated user.
- **Public Token Isolation:** `GET /api/journeys/track/{token}` exposes only route/breadcrumb telemetry (`ReverseTrackingResponse`) using an unguessable 24-character random token, without exposing emails, phone numbers, diaries, or account fields.
- **External Secret Hygiene:** API keys and credentials (`TWILIO_*`, `MAIL_*`, `AI_API_KEY`, `DB_PASSWORD`, `JWT_SECRET`) are externalized via environment variables in `application.yml` and `.env.example`.
- **Known Gaps Identified During Audit (Requires Future Hardening):**
  1. `ReportController`'s `/api/reports/admin/**` and `SafetyTipController`'s `/api/safety-tips/admin/**` are not covered by `.requestMatchers("/api/admin/**").hasRole("ADMIN")` in `SecurityConfig.java`.
  2. No API rate limiting (`Bucket4j`/gateway throttle) is configured on auth or SOS endpoints.
  3. Dev fallback `jwt.secret` exists in `application.yml` if `JWT_SECRET` env var is unset.

---

## 21. Testing Performed and Results

### Automated Backend Integration Tests (`mvn test` — H2 `MODE=PostgreSQL` test database)
- **Result:** **44 tests run, 0 failures, 0 errors, 0 skipped** across 8 test classes:
  - `AuthIntegrationTest` (6 tests): Signup, duplicate email rejection, login, protected route access, invalid password rejection.
  - `UserControllerTest` (4 tests): Profile fetch/update, password change, unauthorized rejection.
  - `SOSIntegrationTest` (16 tests): All SOS modes (`ONE_TOUCH`, `STANDARD`, `SILENT`, `VOICE`, `SHAKE`, `HIDDEN`, `IN_JOURNEY`), contact selection, missing GPS fallback, active journey linking, resolve/cancel lifecycle, ownership checks.
  - `JourneyIntegrationTest` (14 tests): Journey create/start/update/complete/cancel, location pings, `@Scheduled` overdue detection, duplicate overdue-alert prevention.
  - `BlackBoxIntegrationTest` (1 test): Breadcrumb capture, Last Safe Moment reconstruction, reversed trail, public reverse tracking, ownership isolation.
  - `SafetyZoneIntegrationTest` (1 test): Seeded zone retrieval, caution/safe-haven proximity detection, corridor score, auth check on zone creation.
  - `VolunteerHubIntegrationTest` (1 test): Proximity-sorted responders, community ping notification audit, checklist seeding/add/toggle.
  - `AudioVaultIntegrationTest` (1 test): Multipart upload, metadata listing, binary streaming, cross-user `404` isolation, deletion.

### Frontend Build & Live Verification
- **Production Build:** `cd frontend && npm run build` (`tsc -b && vite build`) succeeded with `0` TypeScript errors.
- **Linter:** `oxlint` passed with `0` errors across 51 files.
- **Live HTTP Endpoint Verification (`http://localhost:8080`) & Headless Microsoft Edge Screenshots (`http://localhost:5173`):** Confirmed live rendering and API responses for auth, dashboard, journey, support hub, safety zones, diary, reports, AI endpoints, notifications, and admin stats.
- **Mocked / Environment-Dependent Limitations:** Automated tests run against H2 in-memory storage; external Twilio SMS, SMTP Email, and Google Gemini live transport were not executed with production credentials.

---

## 22. Screens and Functionalities Already Available

17 React pages wired in `App.tsx`:
`LandingPage`, `Login`, `Register`, `Dashboard`, `JourneyPage`, `GuardianTrackPage` (`/track/:token`), `SOSHistory`, `LocationShare`, `SupportHub` (`/support-hub`), `AudioRecording`, `SafetyDiary`, `SafetyInsights`, `AIAssistant`, `FakeCall`, `IncidentReports`, `EmergencyContacts`, `EmergencyServices`, `SafetyTips`, `Profile`, `AdminDashboard` (plus `ActiveSOSScreen` & `BlackBoxModal` components).

---

## 23. Current Implementation Progress

- **Backend REST APIs & Persistence:** Core platform modules, Flyway `V1`–`V8`, and 44 automated tests are implemented and passing on local H2.
- **Frontend SPA & Interactive Maps:** Complete Classic Navy/Crimson UI with dark mode toggle, Leaflet routing, multi-mode SOS, Black Box modal, Support Hub, and Audio Vault.
- **External Integrations:** Implemented in code with env-var toggles (`SMS_ENABLED`, `AI_ENABLED`, `MAIL_USERNAME`, `FLYWAY_ENABLED`), currently running in local fallback/audit mode without live credentials.

---

## 24. Limitations and Unfinished Features

1. **PostgreSQL & Flyway Execution:** Local development runs on H2 (`FLYWAY_ENABLED=false`); live PostgreSQL migration execution (`V1`–`V8`) must be verified against an actual PostgreSQL instance.
2. **External Provider Credentials:** Twilio SMS, SMTP Email, and Google Gemini require API keys/app passwords; without them, notifications log `FAILED` and AI analysis uses `RULE_BASED_FALLBACK`.
3. **Android Native App & Dedicated FastAPI ML Pipeline:** Referenced as future phases in `docs/abstract.docx` and `docs/development-phases.md`; not yet built.
4. **Hardware Sensor Dependencies:** `Voice SOS` (Web Speech API), `Shake SOS` (`DeviceMotionEvent`), `AudioRecording` (`MediaRecorder`), and `LocationShare` (`Geolocation`) depend on browser support and user permissions.
5. **Minor Audit Items Observed:** `/api/reports/admin/**` and `/api/safety-tips/admin/**` need `ADMIN` role enforcement in `SecurityConfig`; `Register.tsx` redirects to `/dashboard` before `AuthContext` populates `user`; `AuthContext` initializes `user` inside `useEffect` (so hard-refreshing a protected URL briefly redirects to `/login`); `audit_logs` table exists in schema without active controller endpoints.

---

## 25. Future Enhancements

1. Enforce `hasRole("ADMIN")` on `/api/reports/admin/**` and `/api/safety-tips/admin/**` and add auth/SOS rate limiting.
2. Connect live Twilio, SMTP, Gemini, and PostgreSQL production credentials in staging/deployment.
3. Develop a Kotlin/React Native Android client consuming the existing Spring Boot REST endpoints for reliable background GPS tracking and hardware shake detection.
4. Train/integrate a custom ML risk-scoring model on historical geospatial crime/lighting datasets to augment the current Haversine heuristic.

---

## 26. Individual and Team Contribution Suggestions (For Team & Guide Confirmation)

*(Derived from the three team members listed in `docs/abstract.docx`; please confirm exact ownership split with your project guide prior to Review 1 presentation)*:

| Student Roll No & Name | Suggested Contribution Scope *(Confirm with Team/Guide)* |
| :--- | :--- |
| `239X1A0504` — **B. Usha Lalitha** | Frontend UI architecture, React Router, Classic Navy/Crimson theme, Multi-Mode SOS triggers, Dashboard, Fake Call & Safety Diary UI |
| `249X5A05U1` — **J. Shalini** | Backend Spring Boot APIs, JWT Security, PostgreSQL/Flyway schemas (`V1–V8`), Smart Journey overdue scheduler, Black Box & Integration Tests |
| `239X1A0527` — **G. Deekshitha** | Geospatial Leaflet/OSRM integration, Safe Route scoring & Safety Zones, Volunteer Support Hub, Audio Evidence Vault, AI Assistant integration & Documentation |

