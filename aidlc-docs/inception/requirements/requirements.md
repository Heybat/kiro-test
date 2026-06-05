# Requirements Document — Event Registration Application

## Intent Analysis

| Field | Value |
|---|---|
| **Request Type** | New Project (Greenfield) |
| **Scope** | System-wide — full-stack application (frontend + backend + database + email + auth + Docker) |
| **Complexity** | Complex — multi-component, multi-layer, with auth, email, concurrency, and admin workflows |
| **Depth Level** | Comprehensive |

---

## 1. Technology Stack (Fixed — No Alternatives)

### Frontend
- React 19+
- Vite (build tool)
- Tailwind CSS 4 via `@tailwindcss/vite` official Vite plugin
- React Router (client-side routing)
- React Hook Form (form management)
- Native Fetch API (all HTTP requests — no axios or other HTTP libraries)
- TypeScript

### Backend
- Node.js + Express.js
- TypeScript
- JWT Authentication
- Sequelize ORM
- Nodemailer (email)
- Zod (input validation)
- Helmet (security headers)
- Rate limiting middleware
- CORS middleware

### Database
- SQLite (via Sequelize)
- Sequelize migrations and seeders

---

## 2. Deployment & Environment

- **Primary target**: Local development only
- **Start command**: `npm run start`
- **Docker**: Docker Compose for local development convenience (not production deployment)
- **Email provider**: SMTP via environment variables (configurable for Gmail, SendGrid, Mailgun, etc.)
- **Scale**: Small — up to a few hundred users and events

---

## 3. Functional Requirements

### 3.1 Public — Event Listing

| ID | Requirement |
|---|---|
| FR-001 | Display all published upcoming events on the home/events page |
| FR-002 | Search events by title (case-insensitive, partial match) |
| FR-003 | Filter events by date range |
| FR-004 | Each event card shows: title, description, event date, location, available seats, registration status |
| FR-005 | Events are sorted by start date ascending (soonest first) by default |
| FR-006 | Event listing supports pagination (page + pageSize query parameters) |
| FR-007 | Only events with status = PUBLISHED and start_date in the future are shown publicly |

### 3.2 Public — Event Details

| ID | Requirement |
|---|---|
| FR-008 | A dedicated event detail page shows full event information |
| FR-009 | Detail page displays: title, description, start date/time, end date/time, location, seat availability (total / registered / remaining), registration deadline |
| FR-010 | Detail page shows a Register button when seats are available and deadline has not passed |
| FR-011 | Detail page shows a "Fully Booked" indicator when no seats remain |
| FR-012 | Detail page shows a "Registration Closed" indicator when deadline has passed |

### 3.3 Public — Registration Form

| ID | Requirement |
|---|---|
| FR-013 | Registration form fields: First Name (required), Last Name (required), Email (required), Phone Number (required), Company (optional), Notes (optional) |
| FR-014 | Client-side validation: all required fields present, valid email format, valid phone format |
| FR-015 | Server-side validation mirrors client-side; reject invalid input with descriptive error messages |
| FR-016 | Prevent duplicate registrations: reject if the same email is already registered for the same event |
| FR-017 | Prevent registration when event seats are exhausted |
| FR-018 | Prevent registration when registration deadline has passed |
| FR-019 | Concurrency-safe seat reservation: use database-level locking or atomic decrement to prevent overbooking under concurrent submissions |

### 3.4 Public — Registration Confirmation

| ID | Requirement |
|---|---|
| FR-020 | On successful registration, generate a unique registration code (UUID or similar) |
| FR-021 | Display a confirmation screen with: registration code, event name, event date, event location, registrant name |
| FR-022 | Send a registration confirmation email to the registrant immediately after successful registration |
| FR-023 | Confirmation email contains: event name, event date, event location, registration code, participant first name, last name, email |

### 3.5 Admin — Authentication

| ID | Requirement |
|---|---|
| FR-024 | Admin login via POST /api/auth/login with email + password |
| FR-025 | Passwords hashed using bcrypt (adaptive hashing algorithm) |
| FR-026 | Successful login returns a JWT access token |
| FR-027 | JWT validated server-side on every protected request |
| FR-028 | Initial admin account created via database seeder (no self-registration endpoint) |
| FR-029 | Login endpoint protected with rate limiting (brute-force protection) |

### 3.6 Admin — Event Management (CRUD)

| ID | Requirement |
|---|---|
| FR-030 | Admin can create an event with: title, description, location, start_date, end_date, registration_deadline, seat_limit, status |
| FR-031 | Admin can update any field of an event |
| FR-032 | Admin can delete an event (soft delete — sets deleted_at, does not remove from database) |
| FR-033 | Deleting an event with registrations: soft-delete the event, leave registrations intact |
| FR-034 | Admin can view a list of all events (all statuses, including soft-deleted if requested) |
| FR-035 | Event statuses: DRAFT, PUBLISHED, CLOSED |
| FR-036 | Admin can filter events by status |

### 3.7 Admin — Registration Management

| ID | Requirement |
|---|---|
| FR-037 | Admin can view all registrations with pagination, sorting, and filtering |
| FR-038 | Admin can filter registrations by event |
| FR-039 | Admin can search registrations (by name or email) |
| FR-040 | Admin can cancel a registration (sets status = CANCELLED) |
| FR-041 | Admin can resend the confirmation email for any registration via POST /api/admin/registrations/:id/resend-email |
| FR-042 | No CSV export required |

### 3.8 Admin — Dashboard Statistics

| ID | Requirement |
|---|---|
| FR-043 | Dashboard displays: total events, published events, total registrations, fully booked events, total available seats |
| FR-044 | Statistics endpoint: GET /api/admin/dashboard/stats |

### 3.9 Email Notifications

| ID | Requirement |
|---|---|
| FR-045 | Send confirmation email to registrant on successful registration (see FR-023) |
| FR-046 | Send admin notification email when a new registration is created |
| FR-047 | Send admin notification email when an event becomes fully booked |
| FR-048 | Admin notification email recipient(s) configured via environment variable |
| FR-049 | Email sending failures must not block the registration response — handle asynchronously or with graceful error handling |

---

## 4. Non-Functional Requirements

### 4.1 Security (Extension: Security Baseline — Full Enforcement)

| ID | Requirement | Security Rule |
|---|---|---|
| NFR-S01 | All API input validated and sanitized using Zod schemas before processing | SECURITY-05 |
| NFR-S02 | Parameterized queries only — no raw SQL string concatenation | SECURITY-05 |
| NFR-S03 | Helmet middleware configured on all Express responses with full security header set | SECURITY-04 |
| NFR-S04 | CORS restricted to explicitly configured allowed origins (no wildcard on authenticated endpoints) | SECURITY-08 |
| NFR-S05 | JWT validated server-side on every protected request (signature, expiration, issuer) | SECURITY-08 |
| NFR-S06 | Admin-only routes protected by role-check middleware server-side | SECURITY-08 |
| NFR-S07 | Rate limiting on login endpoint and public registration endpoint | SECURITY-11, SECURITY-12 |
| NFR-S08 | Passwords hashed with bcrypt (min cost factor 12) | SECURITY-12 |
| NFR-S09 | No hardcoded credentials in source code; all secrets via environment variables | SECURITY-12 |
| NFR-S10 | Production error responses return generic messages — no stack traces, framework details, or internal paths exposed | SECURITY-09, SECURITY-15 |
| NFR-S11 | Global error handler at Express app entry point catches unhandled errors and returns safe responses | SECURITY-15 |
| NFR-S12 | Structured logging with Winston or Morgan; no PII or tokens in log output | SECURITY-03 |
| NFR-S13 | All dependencies use pinned exact versions; package-lock.json committed | SECURITY-10 |
| NFR-S14 | Docker base images use pinned digest or explicit version tags — no `latest` | SECURITY-10 |
| NFR-S15 | Authentication logic isolated in dedicated auth middleware module | SECURITY-11 |
| NFR-S16 | Object-level authorization: admin endpoints verify resource exists before operating | SECURITY-08 |
| NFR-S17 | Sessions/JWTs have defined expiration (configurable via env var, default 24h) | SECURITY-12 |
| NFR-S18 | HTTP security headers: CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy | SECURITY-04 |

### 4.2 Performance & Scalability

| ID | Requirement |
|---|---|
| NFR-P01 | API responses for list endpoints return within 500ms under normal load |
| NFR-P02 | Concurrent registration attempts for the same event must not result in overbooking (concurrency-safe seat reservation) |
| NFR-P03 | Database queries use appropriate indexes (event status + start_date, registration event_id + email) |

### 4.3 Usability & Accessibility

| ID | Requirement |
|---|---|
| NFR-U01 | All UI built exclusively with Tailwind CSS 4 |
| NFR-U02 | Mobile-responsive layout across all public and admin pages |
| NFR-U03 | Dark mode follows OS/system preference by default (prefers-color-scheme media query) |
| NFR-U04 | Loading states displayed during async operations |
| NFR-U05 | Toast notifications for success and error feedback |
| NFR-U06 | Empty state components on all list views |
| NFR-U07 | Error boundaries on all page-level React components |
| NFR-U08 | Accessible forms: proper labels, aria attributes, keyboard navigation support |

### 4.4 Developer Experience

| ID | Requirement |
|---|---|
| NFR-D01 | Environment variables documented in .env.example for both frontend and backend |
| NFR-D02 | README with local setup instructions (prerequisites, install, migrate, seed, run) |
| NFR-D03 | Docker Compose file for local development (backend + frontend + optional services) |
| NFR-D04 | Sequelize migrations for all schema changes (no raw SQLite file manipulation) |
| NFR-D05 | Sequelize seeders to populate initial admin account and sample event data |

### 4.5 Property-Based Testing (Extension: PBT — Partial Enforcement)

| ID | Requirement | PBT Rule |
|---|---|---|
| NFR-T01 | Use `fast-check` library for property-based testing (integrates with Vitest/Jest) | PBT-09 |
| NFR-T02 | Round-trip PBT for any serialization/deserialization operations (e.g., registration code generation, date parsing) | PBT-02 |
| NFR-T03 | Invariant PBT for pure business logic functions (e.g., seat availability calculation, registration code format) | PBT-03 |
| NFR-T04 | Domain-specific generators for registration and event data (respect business constraints) | PBT-07 |
| NFR-T05 | PBT runs with seed logging; failures produce minimal shrunk reproduction case | PBT-08 |
| NFR-T06 | PBT complements (does not replace) example-based tests | PBT-10 (advisory) |

---

## 5. Database Schema

### Users
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, auto-increment |
| email | STRING | UNIQUE, NOT NULL |
| password_hash | STRING | NOT NULL |
| role | ENUM('ADMIN') | NOT NULL, default 'ADMIN' |
| created_at | DATETIME | NOT NULL |
| updated_at | DATETIME | NOT NULL |

### Events
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, auto-increment |
| title | STRING | NOT NULL |
| description | TEXT | NOT NULL |
| location | STRING | NOT NULL |
| start_date | DATETIME | NOT NULL |
| end_date | DATETIME | NOT NULL |
| registration_deadline | DATETIME | NOT NULL |
| seat_limit | INTEGER | NOT NULL, > 0 |
| status | ENUM('DRAFT','PUBLISHED','CLOSED') | NOT NULL, default 'DRAFT' |
| deleted_at | DATETIME | NULL (soft delete) |
| created_at | DATETIME | NOT NULL |
| updated_at | DATETIME | NOT NULL |

### Registrations
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, auto-increment |
| registration_code | STRING | UNIQUE, NOT NULL |
| event_id | INTEGER | FK → Events.id, NOT NULL |
| first_name | STRING | NOT NULL |
| last_name | STRING | NOT NULL |
| email | STRING | NOT NULL |
| phone | STRING | NOT NULL |
| company | STRING | NULL |
| notes | TEXT | NULL |
| status | ENUM('CONFIRMED','CANCELLED') | NOT NULL, default 'CONFIRMED' |
| created_at | DATETIME | NOT NULL |
| updated_at | DATETIME | NOT NULL |

### Sequelize Relationships
- `Event.hasMany(Registration, { foreignKey: 'event_id' })`
- `Registration.belongsTo(Event, { foreignKey: 'event_id' })`

---

## 6. API Endpoints

### Public
| Method | Path | Description |
|---|---|---|
| GET | /api/events | List published upcoming events (paginated, filterable, sortable) |
| GET | /api/events/:id | Get single published event details |
| POST | /api/registrations | Submit a new registration |

### Authentication
| Method | Path | Description |
|---|---|---|
| POST | /api/auth/login | Admin login, returns JWT |

### Admin (JWT required + ADMIN role)
| Method | Path | Description |
|---|---|---|
| GET | /api/admin/events | List all events (all statuses) |
| POST | /api/admin/events | Create event |
| PUT | /api/admin/events/:id | Update event |
| DELETE | /api/admin/events/:id | Soft-delete event |
| GET | /api/admin/registrations | List all registrations (paginated, filterable) |
| GET | /api/admin/registrations/:id | Get single registration |
| DELETE | /api/admin/registrations/:id | Cancel registration |
| POST | /api/admin/registrations/:id/resend-email | Resend confirmation email |
| GET | /api/admin/dashboard/stats | Dashboard statistics |

---

## 7. Frontend Pages & Routes

### Public Pages
| Route | Page | Description |
|---|---|---|
| / | Home | Hero section + featured/upcoming events |
| /events | Events | Full event listing with search and filter |
| /events/:id | Event Details | Full event detail + registration form |
| /registration/confirmation | Registration Confirmation | Post-registration success screen |

### Admin Pages
| Route | Page | Description |
|---|---|---|
| /admin/login | Login | Admin authentication form |
| /admin/dashboard | Dashboard | Statistics overview |
| /admin/events | Events Management | Event list with CRUD actions |
| /admin/events/new | Event Form | Create new event |
| /admin/events/:id/edit | Event Form | Edit existing event |
| /admin/registrations | Registrations Management | Registration list with filters |

---

## 8. Backend Architecture

```
src/
├── config/          # Database, email, env config
├── controllers/     # Route handler logic
├── middleware/      # Auth, rate-limit, error, validation middleware
├── models/          # Sequelize model definitions
├── migrations/      # Sequelize migration files
├── seeders/         # Sequelize seeder files
├── routes/          # Express route definitions
├── services/        # Business logic layer
├── repositories/    # Data access layer (Sequelize queries)
├── utils/           # Shared utilities (registration code gen, etc.)
├── validators/      # Zod validation schemas
├── emails/          # Email templates and Nodemailer service
└── app.ts           # Express app entry point
```

---

## 9. Frontend Architecture

```
src/
├── components/      # Reusable UI components (Button, Modal, Toast, etc.)
├── pages/           # Page-level components
├── layouts/         # Shared layout wrappers (PublicLayout, AdminLayout)
├── routes/          # Route definitions and protected route guards
├── hooks/           # Custom React hooks
├── contexts/        # React contexts (AuthContext, ThemeContext)
├── services/        # API layer
│   ├── apiClient.ts       # Base fetch wrapper (JWT injection, timeout, error handling)
│   ├── authApi.ts         # Auth endpoints
│   ├── eventsApi.ts       # Events endpoints
│   ├── registrationsApi.ts # Registrations endpoints
│   └── dashboardApi.ts    # Dashboard endpoints
├── types/           # TypeScript type definitions
├── utils/           # Shared frontend utilities
└── App.tsx          # Root component with router setup
```

---

## 10. API Client Requirements

- Automatic JWT header injection for authenticated requests
- Centralized error handling (parse error responses, throw typed errors)
- Request timeout support (configurable, default 10s)
- Typed responses using TypeScript generics
- No third-party HTTP library — native Fetch API only

---

## 11. Seat Reservation Concurrency

- Use Sequelize transactions with `SERIALIZABLE` isolation level (or row-level locking) when processing registration
- Pattern: within a transaction — (1) lock the event row, (2) count current CONFIRMED registrations, (3) compare against seat_limit, (4) insert registration or reject
- This prevents two simultaneous requests from both seeing "1 seat left" and both succeeding

---

## 12. Admin Notification Emails

- On new registration: notify admin with registrant details and event name
- On event fully booked: notify admin with event name and total registrations
- Admin email address(es) configured via `ADMIN_NOTIFICATION_EMAIL` environment variable

---

## 13. Additional Requirements

| ID | Requirement |
|---|---|
| ADD-01 | Soft delete support on Events (deleted_at column; paranoid: true in Sequelize) |
| ADD-02 | Pagination on all admin list endpoints and public events endpoint (page, pageSize, total, totalPages in response) |
| ADD-03 | Sorting support on list endpoints (sortBy, sortOrder query params) |
| ADD-04 | Filtering support on list endpoints (by status, date range, event_id as appropriate) |
| ADD-05 | Environment variables for all secrets and configuration (.env.example provided) |
| ADD-06 | Docker Compose for local development |
| ADD-07 | README with prerequisites, install steps, migration, seed, and run instructions |
| ADD-08 | API documentation (inline JSDoc or separate markdown) |
| ADD-09 | TypeScript on both frontend and backend |
| ADD-10 | No CSV export functionality required |

---

## 14. Extension Compliance Summary

### Security Baseline (Enabled — Full)
All SECURITY-01 through SECURITY-15 rules apply as blocking constraints throughout design and code generation.

### Resiliency Baseline (Disabled)
Opted out by user. No resiliency rules enforced.

### Property-Based Testing (Enabled — Partial)
Rules PBT-02, PBT-03, PBT-07, PBT-08, PBT-09 enforced as blocking.
Rules PBT-01, PBT-04, PBT-05, PBT-06, PBT-10 are advisory (non-blocking).
Framework: `fast-check` (TypeScript, integrates with Vitest).
