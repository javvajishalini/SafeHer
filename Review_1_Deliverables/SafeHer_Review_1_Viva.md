# SafeHer — Review 1 Viva Preparation Guide (45 Questions & Answers)

Prepared specifically for **SafeHer: An Intelligent AI-Driven Women Safety Platform with Smart Journey Monitoring and Proactive Emergency Response** (B.Tech CSE Review 1).

---

## Section A: Project Overview & Motivation

**1. What is the main objective of SafeHer?**  
SafeHer aims to shift women's safety tools from purely reactive panic buttons to a proactive platform combining Smart Journey deadline monitoring, Multi-Mode SOS triggers, Safe Route assessment, forensic Digital Black Box trails, and AI-assisted guidance.

**2. How is SafeHer different from existing safety apps like emergency dialers or basic SOS apps?**  
Existing apps usually rely on a single visible panic button and manual GPS sharing. SafeHer adds server-side overdue journey escalation (works even if the phone loses connectivity mid-trip), stealth SOS triggers (`SILENT`, `HIDDEN`, `SHAKE`, `VOICE`), geofenced route scoring, and Last Safe Moment reconstruction.

**3. Who are the primary users (actors) of SafeHer?**  
1. **Registered Users (Women/Travelers):** Configure contacts, start Smart Journeys, trigger SOS, record audio evidence, write diaries, and chat with the AI assistant.  
2. **Trusted Guardians / Contacts:** Receive emergency alerts and open shareable Reverse Tracking links (`/track/:token`) without needing an account.  
3. **Administrators:** Monitor active emergencies, manage accounts, and moderate incident reports.

**4. Why build a web platform first when the abstract mentions an Android application?**  
Per `docs/architecture.md` and `docs/development-phases.md`, building the React SPA alongside a stateless Spring Boot REST API lets us validate all backend workflows, database models, and emergency logic first; an Android app in a later phase can reuse the exact same `/api/**` endpoints.

---

## Section B: Software Architecture

**5. What architectural pattern does SafeHer follow?**  
It uses a decoupled **Client–Server Layered REST Architecture**: a React + TypeScript Single Page Application communicates via Axios + JSON/JWT with a Spring Boot 3-tier backend (Controller -> Service -> Repository -> Database).

**6. Why is the backend divided into Controller, Service, and Repository layers?**  
- **Controllers** validate HTTP payloads and extract the authenticated user.  
- **Services** enforce business logic, ownership checks, transactions (`@Transactional`), and scheduled jobs.  
- **Repositories** abstract SQL queries through Spring Data JPA.  
This separation keeps code testable and maintainable.

**7. Does SafeHer currently run a separate Python FastAPI microservice?**  
No. While early scaffolding docs mentioned a separate `ai-service/`, the implemented codebase integrates Gemini REST calls and rule-based analysis directly inside Spring Boot (`AIChatService.java` and `AIAnalysisService.java`) to simplify deployment and reduce network hops.

---

## Section C: Frontend (React & TypeScript)

**8. Which frontend technologies and versions are used?**  
React `19.2.8`, TypeScript `~6.0.2`, Vite `8.2.2`, React Router DOM `7.18.2`, Axios `1.20.0`, Lucide React icons `1.34.0`, and Leaflet maps (`index.html`).

**9. How does the frontend attach the JWT token to API requests automatically?**  
`frontend/src/services/api.ts` configures an Axios request interceptor that reads `localStorage.getItem('token')` and sets `Authorization: Bearer <token>`, plus a response interceptor that clears storage and redirects to `/login` on `401 Unauthorized`.

**10. How are protected routes enforced in the React UI?**  
`<ProtectedRoute>` wraps authenticated pages in `App.tsx` and checks `isAuthenticated` from `AuthContext`, redirecting unauthenticated visitors to `/login`. Public routes like `/landing`, `/login`, `/register`, and `/track/:token` stay accessible without login.

**11. What happens in `Hidden SOS` mode on the Dashboard?**  
Clicking `Hidden SOS` opens a disguised Standard Calculator modal. If the user types `911=` or `999=` or taps the header 5 times, it quietly calls `POST /api/sos` with `sosType: "HIDDEN"` without displaying a loud alarm screen first.

**12. How do Voice SOS and Shake SOS work in the browser?**  
- `Voice SOS` uses the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) listening for `"help"` or `"Help SafeHer"`.  
- `Shake SOS` listens to `DeviceMotionEvent` accelerometer spikes above a rapid-motion threshold. Both also provide fallback UI controls for devices without sensors.

---

## Section D: Backend & Spring Boot

**13. Which Java and Spring Boot versions are used?**  
Java `17` target and Spring Boot `3.2.3` with Spring Web, Spring Data JPA, Spring Security, Bean Validation, JavaMail, and SpringDoc OpenAPI `2.3.0`.

**14. What does `@EnableScheduling` in `SafeHerApplication.java` enable?**  
It enables `JourneyService.checkOverdueJourneys()` (`@Scheduled(fixedRate = 60_000)`), which queries the database every 60 seconds for `ACTIVE` journeys whose `expectedArrivalAt` timestamp has passed.

**15. How does `GlobalExceptionHandler` handle errors consistently?**  
Annotated with `@RestControllerAdvice`, it catches `ResponseStatusException`, `MethodArgumentNotValidException` (400 validation messages), `HttpMessageNotReadableException` (400), `BadCredentialsException` (401), `AccessDeniedException` (403), `NoResourceFoundException` (404), and unhandled exceptions (500), returning structured JSON `{ status, error, timestamp }`.

**16. How does `DataInitializer` help during Review 1 demonstrations?**  
On startup (`CommandLineRunner`), it seeds a demo user (`demo@safeher.com` / `Password123!`), an admin user (`admin@safeher.com` / `Admin123!`), 2 contacts, 4 safety tips, 6 safety zones, and 5 volunteer/safe-haven responders if tables are empty.

---

## Section E: Database Design & Migrations

**17. Which databases does SafeHer support?**  
Production targets **PostgreSQL** with **Flyway `10.10.0`** migrations (`V1` through `V8`). For fast local development and automated testing without installing PostgreSQL, `application.yml` defaults to **H2 in-memory** configured in `MODE=PostgreSQL`.

**18. Why do we use Flyway migrations (`V1`–`V8`) instead of relying only on Hibernate `ddl-auto`?**  
Flyway tracks incremental, auditable SQL changes safely in production (e.g., adding `tracking_token`, `journey_breadcrumbs`, `safety_zones`, `volunteer_responders`, `audio_data BYTEA`) without risking destructive table drops.

**19. Name the main many-to-many relationships in the SafeHer database.**  
1. `smart_journey_contacts` links `journeys` and `emergency_contacts` (selecting which guardians watch a trip).  
2. `sos_incident_contacts` links `sos_incidents` and `emergency_contacts` (tracking which contacts were alerted per SOS).

**20. How are audio recordings persisted in the database?**  
`V8__add_audio_vault_data.sql` adds `audio_data BYTEA` to `audio_recordings`. `AudioRecording.java` marks `audioData` with `@JsonIgnore` so `GET /api/audio` returns fast metadata, while `GET /api/audio/{id}/file` streams raw bytes only to the authenticated owner.

---

## Section F: APIs & External Integrations

**21. How does SafeHer handle SMS and Email notifications?**  
`NotificationService.java` integrates **Twilio REST API** (using `java.net.http.HttpClient` + Basic Auth) and **JavaMail SMTP**. Every attempt creates a `Notification` row recording `SENT` or `FAILED` plus the exact provider error message so the UI never fakes delivery confirmation.

**22. How does SafeHer render routes and maps without a paid Google Maps billing key?**  
The frontend uses **Leaflet** with Carto/OpenStreetMap tiles, **Nominatim** for address search/reverse geocoding, and **OSRM** (`router.project-osrm.org`) for street-level driving routes and road ETA/distance calculation.

**23. What happens if Twilio or SMTP credentials are missing during our demo?**  
The SOS incident and journey are still saved safely (wrapped in `try/catch` so notifications never block SOS recording), and the `Notification` audit log transparently shows `FAILED` with the missing env variable explanation.

---

## Section G: Authentication, Authorization & Security

**24. How are user passwords secured?**  
Passwords are never stored in plaintext; `SecurityConfig` configures `BCryptPasswordEncoder` to salt and hash passwords before saving (`AuthService.register` and `UserService.changePassword`).

**25. How is JWT authentication structured?**  
`JwtService` signs tokens using HMAC-SHA256 (`SignatureAlgorithm.HS256`) with configurable expiration (`86400000` ms = 24 hours). Sessions are `SessionCreationPolicy.STATELESS`.

**26. How do you prevent one user from viewing another user's SOS history, diary, or audio files?**  
Every service/controller pulls `userDetails.getId()` from the validated JWT (`@AuthenticationPrincipal`) and queries repositories with owner filters such as `findByIdAndUserId(id, userId)`, returning `404 Not Found` if owned by someone else.

**27. Is the public Guardian Reverse Tracking endpoint (`/api/journeys/track/{token}`) a privacy risk?**  
It exposes only journey coordinates, route labels, `LastSafeMoment`, and breadcrumbs (`ReverseTrackingResponse`) keyed by a random 24-character UUID token—never user passwords, emails, phone numbers, diaries, or audio files.

**28. Did your security audit find any authorization gaps left to harden?**  
Yes: in `SecurityConfig.java`, `/api/admin/**` requires `hasRole("ADMIN")`, whereas `ReportController`'s `/api/reports/admin/**` and `SafetyTipController`'s `/api/safety-tips/admin/**` do not currently match `/api/admin/**` and should be explicitly restricted to `ADMIN`.

---

## Section H: GPS, Smart Journey, Black Box & Geofencing

**29. How is a Smart Journey's arrival deadline calculated?**  
In `JourneyService.startJourney`, `expectedArrivalAt = startedAt + expectedDurationMinutes + safetyBufferMinutes`. Both backend and frontend count down against this stored UTC `Instant`.

**30. Why is backend overdue detection crucial compared to a frontend `setTimeout`?**  
If the traveler's phone dies, loses browser focus, or closes the tab, a frontend timer stops. Because `expectedArrivalAt` is stored in the database and polled every 60s by `@Scheduled checkOverdueJourneys()`, the backend still detects the overdue journey and triggers alerts.

**31. How do you prevent duplicate overdue alerts for the same journey?**  
`Journey` stores `overdueAlertSent = false`. When `findOverdueJourneys(now)` finds an expired journey, `checkOverdueJourneys()` runs inside a `@Transactional` boundary, sets `status = OVERDUE` and `overdueAlertSent = true` before dispatching notifications, so subsequent 60-second ticks ignore it.

**32. How does "Last Safe Moment Reconstruction" work in `BlackBoxService`?**  
When an SOS or journey Black Box is requested, `reconstructLastSafeMoment` searches `journey_breadcrumbs` in reverse order for the latest non-SOS GPS breadcrumb recorded prior to (or at) the SOS trigger timestamp, falling back to `journey.lastLatitude/lastLongitude` or SOS coordinates if no prior breadcrumb exists.

**33. What algorithm powers Safety Zone Alerts and Safe Route Planning?**  
`SafetyZoneService` uses the **Haversine great-circle distance formula** (`R = 6,371,000 m`):
- For live proximity (`/check`), it measures distance from current `(lat, lng)` to each zone's center against `radiusMeters`.
- For route scoring (`/route-score`), it samples 5 points along the start-to-destination corridor, counts nearby Safe Havens vs Caution Corridors within 1.5 km, and computes a score between `25` and `98`.

---

## Section I: AI/ML Implementation Details

**34. Which AI model or algorithm is currently implemented in SafeHer?**  
SafeHer uses **Google Gemini REST API (`gemini-2.0-flash`)** for contextual safety chat (`AIChatService`) and diary pattern analysis (`AIAnalysisService`). When `AI_ENABLED=false` (no API key configured), `AIAnalysisService` uses a deterministic `RULE_BASED_FALLBACK`.

**35. Did you train a custom ML dataset for Review 1?**  
No. We explicitly avoided fabricating training datasets or accuracy metrics. Custom ML crime-prediction models are planned as a future enhancement once real geospatial safety datasets are integrated.

**36. How was the duplicate-message bug avoided in `AIChatService`?**  
`AIChatService` queries prior `AIMessage` conversation history **before** persisting the latest user message, then appends the new user message once in the Gemini `contents` payload.

---

## Section J: Testing, Limitations & Future Work

**37. How was the project tested?**  
We ran **8 Spring Boot `@SpringBootTest` + `MockMvc` integration suites (44 tests total, 0 failures)** against an H2 PostgreSQL-mode database, verified `tsc -b && vite build` (`0` errors), probed live REST endpoints on `http://localhost:8080`, and captured real screenshots of `http://localhost:5173` in headless Microsoft Edge.

**38. What happens if the user denies browser GPS permission during an SOS?**  
`Dashboard.tsx` catches the geolocation timeout/denial error and still sends `POST /api/sos` without coordinates (`latitude/longitude = null`). `NotificationService` explicitly alerts contacts that GPS permission was pending/unavailable rather than failing the SOS.

**39. What are the main current limitations of the prototype?**  
1. Runs on H2 in-memory locally unless PostgreSQL + `FLYWAY_ENABLED=true` are configured.  
2. External SMS/SMTP/Gemini require live API credentials.  
3. Web browser background GPS & accelerometer sensors stop if the mobile browser is backgrounded/killed (unlike a native Android foreground service).

**40. What are the planned future enhancements for Review 2 / Final Review?**  
Hardening admin route security + rate limiting, deploying with live PostgreSQL & Twilio/SMTP/Gemini keys, moving `AudioRecording` binary blobs to object storage (S3/MinIO), implementing `audit_logs` tracking, and building the native Android client.

---

## Section K: Project Coordinator & Individual Questions

**41. [Coordinator] What was YOUR individual contribution to this project?**  
*(Be prepared to walk through the exact module you built, show the controller/service/page file in the IDE, and explain how data flows from the React form to the JPA repository.)*

**42. [Coordinator] Show us where database schema changes are managed and how you verify no old data is lost.**  
Point to `backend/src/main/resources/db/migration/V1__init_schema.sql` through `V8__add_audio_vault_data.sql` and explain how incremental `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` migrations preserve existing rows.

**43. [Coordinator] If two emergency contacts are saved, what if one contact's email fails while the other succeeds?**  
`NotificationService` creates an individual `Notification` database record per channel per contact (`EMAIL`, `SMS`), wrapping each transport call in `try/catch` so one contact's failure does not block notifying the others.

**44. [Coordinator] Why does `README.md` or older docs mention MongoDB / FastAPI if the code uses PostgreSQL / Gemini?**  
Early planning templates (`docs/architecture.md`) drafted MongoDB + FastAPI, which were subsequently refactored in actual engineering commits (`pom.xml`, `V1`–`V8`, `AIChatService.java`) to PostgreSQL + Flyway + Spring Boot Gemini REST. `README.md` was updated accordingly to match the real codebase.

**45. [Coordinator] Can you demonstrate one end-to-end flow live right now?**  
Yes: sign in as `demo@safeher.com`, create & start a Smart Journey on `/journey`, copy the Reverse Tracking `/track/:token` URL, trigger an In-Journey SOS on `/dashboard`, inspect the Digital Black Box timeline, and verify notification audit logs on `/sos-history`.

