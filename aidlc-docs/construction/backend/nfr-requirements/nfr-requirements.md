# NFR Requirements — Backend

---

## 1. Performance

| ID | Requirement | Target |
|---|---|---|
| NFR-PERF-01 | API response time for list endpoints (events, registrations) | < 500ms at p95 under normal load |
| NFR-PERF-02 | Registration submission response time | < 800ms (includes transaction + email fire-and-forget trigger) |
| NFR-PERF-03 | Auth endpoint (login) response time | < 300ms |
| NFR-PERF-04 | Dashboard stats response time | < 500ms |
| NFR-PERF-05 | Concurrent registrations for same event | Supports at least 10 simultaneous requests without overbooking |
| NFR-PERF-06 | Database indexes required | `Events(status, start_date)`, `Events(deleted_at)`, `Registrations(event_id, status)`, `Registrations(event_id, email, status)` |

---

## 2. Scalability

| ID | Requirement |
|---|---|
| NFR-SCALE-01 | Target scale: small — hundreds of users and events; SQLite is sufficient |
| NFR-SCALE-02 | No horizontal scaling required; single-process Node.js is acceptable |
| NFR-SCALE-03 | Pagination enforced on all list endpoints to prevent unbounded query results (max pageSize 100) |
| NFR-SCALE-04 | Email sending is asynchronous (fire-and-forget) — does not block request processing |

---

## 3. Availability

| ID | Requirement |
|---|---|
| NFR-AVAIL-01 | Local development target — no uptime SLA required |
| NFR-AVAIL-02 | Process-level crash recovery: uncaught exceptions are caught by global error handler, logged, and return 500 (process does not crash) |
| NFR-AVAIL-03 | Database file (`database.sqlite`) is persistent across restarts |
| NFR-AVAIL-04 | SMTP unavailability does not cause API downtime (email failures are non-blocking) |

---

## 4. Security (Security Baseline — Full Enforcement)

| ID | Requirement | SECURITY Rule |
|---|---|---|
| NFR-SEC-01 | All HTTP responses include Helmet security headers: CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy | SECURITY-04 |
| NFR-SEC-02 | Input validation on every endpoint using Zod — type, length, format, sanitization | SECURITY-05 |
| NFR-SEC-03 | Parameterized queries only via Sequelize ORM — no raw SQL string interpolation | SECURITY-05 |
| NFR-SEC-04 | CORS restricted to `CORS_ORIGIN` env var value — never wildcard on authenticated endpoints | SECURITY-08 |
| NFR-SEC-05 | JWT validated (signature + expiry + issuer) on every admin request | SECURITY-08 |
| NFR-SEC-06 | Admin role checked server-side on every `/api/admin/*` route | SECURITY-08 |
| NFR-SEC-07 | Rate limiting: login endpoint max 10 req/15min/IP; registration endpoint max 20 req/15min/IP | SECURITY-11, SECURITY-12 |
| NFR-SEC-08 | Passwords hashed with bcrypt, cost factor 12 | SECURITY-12 |
| NFR-SEC-09 | No secrets, credentials, or PII in log output | SECURITY-03 |
| NFR-SEC-10 | All secrets loaded from environment variables (JWT_SECRET, SMTP_*, DB path) | SECURITY-12 |
| NFR-SEC-11 | Production error responses: generic message only — no stack traces, paths, or framework info | SECURITY-09, SECURITY-15 |
| NFR-SEC-12 | Global error handler at `app.ts` entry point — catches all unhandled errors | SECURITY-15 |
| NFR-SEC-13 | All npm dependencies pinned to exact versions; `package-lock.json` committed | SECURITY-10 |
| NFR-SEC-14 | Docker base image uses pinned version tag (e.g., `node:20.11.1-alpine`) — no `latest` | SECURITY-10 |
| NFR-SEC-15 | Auth logic isolated in `src/middleware/auth.ts` module | SECURITY-11 |

**Security Compliance Summary (at this stage):**

| Rule | Status | Notes |
|---|---|---|
| SECURITY-01 | N/A | SQLite local file — no cloud storage encryption controls applicable |
| SECURITY-02 | N/A | No load balancer or API gateway in local-dev deployment |
| SECURITY-03 | Compliant | Winston structured logging, no PII in logs (NFR-SEC-09) |
| SECURITY-04 | Compliant | Helmet middleware covers all required headers (NFR-SEC-01) |
| SECURITY-05 | Compliant | Zod validation + Sequelize parameterized queries (NFR-SEC-02, NFR-SEC-03) |
| SECURITY-06 | N/A | No IAM policies — local application, no cloud roles |
| SECURITY-07 | N/A | No cloud network config — local-dev Docker only |
| SECURITY-08 | Compliant | JWT auth + role check + CORS config (NFR-SEC-04, NFR-SEC-05, NFR-SEC-06) |
| SECURITY-09 | Compliant | Generic error responses, no default credentials (NFR-SEC-11) |
| SECURITY-10 | Compliant | Pinned deps, lock file, pinned Docker image (NFR-SEC-13, NFR-SEC-14) |
| SECURITY-11 | Compliant | Rate limiting + auth isolation (NFR-SEC-07, NFR-SEC-15) |
| SECURITY-12 | Compliant | bcrypt + JWT expiry + no hardcoded creds (NFR-SEC-08, NFR-SEC-10) |
| SECURITY-13 | Compliant | No unsafe deserialization; Sequelize handles DB safety |
| SECURITY-14 | N/A | No cloud alerting/monitoring infra — local dev only |
| SECURITY-15 | Compliant | Global error handler, fail-closed, resource cleanup in transactions (NFR-SEC-12) |

---

## 5. Reliability & Error Handling

| ID | Requirement |
|---|---|
| NFR-REL-01 | All Sequelize operations wrapped in try/catch with proper transaction rollback on failure |
| NFR-REL-02 | All external calls (email SMTP) have explicit timeouts (default: 10s) |
| NFR-REL-03 | Email sending errors are caught, logged as warnings, and never re-thrown to callers |
| NFR-REL-04 | Transaction rollback on any error during registration creation — no partial writes |
| NFR-REL-05 | Unhandled promise rejections and uncaught exceptions are caught by global error handler |
| NFR-REL-06 | All HTTP 4xx errors include a structured JSON body: `{ error: string, details?: object }` |
| NFR-REL-07 | HTTP 500 errors return only: `{ error: "Internal server error" }` |

---

## 6. Maintainability & Observability

| ID | Requirement |
|---|---|
| NFR-MAINT-01 | Structured logging with Winston: level, timestamp, message, requestId on every log entry |
| NFR-MAINT-02 | Request ID generated per request (UUID) and attached to all log entries for that request |
| NFR-MAINT-03 | Log levels: `error` for exceptions, `warn` for email failures and business rejections, `info` for request/response, `debug` for dev |
| NFR-MAINT-04 | Environment-based log level: `LOG_LEVEL` env var; defaults to `info` in production, `debug` in development |
| NFR-MAINT-05 | All Sequelize migration files present for schema changes — no direct DB manipulation |
| NFR-MAINT-06 | `.env.example` documents all required environment variables with descriptions |

---

## 7. Testing (PBT — Partial Enforcement)

| ID | Requirement | PBT Rule |
|---|---|---|
| NFR-TEST-01 | Unit tests for all service and utility functions using Vitest | — |
| NFR-TEST-02 | Integration tests for all API endpoints using Supertest | — |
| NFR-TEST-03 | `fast-check` library selected for property-based testing | PBT-09 |
| NFR-TEST-04 | PBT round-trip test: `parseRegistrationCode(generateRegistrationCode())` matches UUID v4 pattern | PBT-02 |
| NFR-TEST-05 | PBT invariant test: `calculateRemainingSeats(seatLimit, confirmedCount)` never returns negative | PBT-03 |
| NFR-TEST-06 | PBT invariant test: `generateRegistrationCode()` always produces UUID v4 format string | PBT-03 |
| NFR-TEST-07 | Domain-specific generators: valid Event (future dates, valid status), valid Registration (valid email, phone) | PBT-07 |
| NFR-TEST-08 | PBT runs include seed logging in test output for reproducibility | PBT-08 |
| NFR-TEST-09 | PBT integrated into CI test run (not a separate step) | PBT-08 |
