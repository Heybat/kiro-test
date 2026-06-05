# Business Rules — Backend

---

## BR-AUTH: Authentication Rules

| ID | Rule |
|---|---|
| BR-AUTH-01 | Login credentials must be validated against a stored bcrypt hash (cost factor >= 12) |
| BR-AUTH-02 | A successful login returns a signed JWT with payload: `{ userId, email, role }` |
| BR-AUTH-03 | JWT expiry is configurable via `JWT_EXPIRES_IN` env var; default is `24h` |
| BR-AUTH-04 | JWT secret must be a minimum of 32 characters, loaded from env var `JWT_SECRET` |
| BR-AUTH-05 | Login endpoint is rate-limited: max 10 attempts per 15-minute window per IP |
| BR-AUTH-06 | On failed login, always return generic message "Invalid email or password" — never indicate whether email exists |
| BR-AUTH-07 | All `/api/admin/*` routes require a valid, unexpired JWT with role = 'ADMIN' |

---

## BR-EVENT: Event Management Rules

| ID | Rule |
|---|---|
| BR-EVENT-01 | `end_date` must be strictly after `start_date` |
| BR-EVENT-02 | `registration_deadline` must be strictly before `start_date` |
| BR-EVENT-03 | `seat_limit` must be an integer >= 1 |
| BR-EVENT-04 | `start_date` should be in the future when creating a new event (warning, not block) |
| BR-EVENT-05 | Default event status on creation is 'DRAFT' |
| BR-EVENT-06 | Only events with `status = 'PUBLISHED'` AND `start_date > NOW()` AND `deleted_at IS NULL` appear in the public listing |
| BR-EVENT-07 | Event deletion is always a soft delete: sets `deleted_at = NOW()`, never removes the row |
| BR-EVENT-08 | Deleting an event with existing registrations is permitted; registrations remain intact |
| BR-EVENT-09 | Status transitions are not explicitly restricted by the API — any status value can be set by admin |
| BR-EVENT-10 | Public event listing is sorted by `start_date ASC` by default |

---

## BR-REG: Registration Rules

| ID | Rule |
|---|---|
| BR-REG-01 | Registration is only accepted when event `status = 'PUBLISHED'` |
| BR-REG-02 | Registration is rejected when `registration_deadline < NOW()` |
| BR-REG-03 | Registration is rejected when `confirmed_count >= seat_limit` (seats exhausted) |
| BR-REG-04 | Duplicate registrations are rejected: same `email` + `event_id` combination with status = 'CONFIRMED' already exists |
| BR-REG-05 | `registration_code` is generated as UUID v4, guaranteed unique via DB unique constraint |
| BR-REG-06 | Seat reservation uses a database transaction with row-level locking on the Event row to prevent overbooking under concurrency |
| BR-REG-07 | Transaction isolation: the confirmed_count check and registration insert must occur atomically |
| BR-REG-08 | Default registration status on creation is 'CONFIRMED' |
| BR-REG-09 | Admin-initiated cancellation sets `status = 'CANCELLED'`; no public cancellation endpoint |
| BR-REG-10 | A CANCELLED registration does not count toward seat usage |
| BR-REG-11 | Registration form accepts: first_name, last_name, email, phone (required); company, notes (optional) |
| BR-REG-12 | Phone validation: must match pattern — digits, spaces, +, -, ( ) characters; min 7 chars, max 30 chars |
| BR-REG-13 | Email validation: standard RFC 5321 format |

---

## BR-EMAIL: Email Notification Rules

| ID | Rule |
|---|---|
| BR-EMAIL-01 | A confirmation email is sent to the registrant after every successful registration |
| BR-EMAIL-02 | An admin notification email is sent to `ADMIN_NOTIFICATION_EMAIL` env var after every new registration |
| BR-EMAIL-03 | An "event fully booked" admin notification is sent when `confirmed_count` reaches `seat_limit` after a new registration |
| BR-EMAIL-04 | Email sending is fire-and-forget: failures are logged but never propagate to the HTTP response |
| BR-EMAIL-05 | SMTP credentials are loaded entirely from env vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` |
| BR-EMAIL-06 | Email templates are HTML with a plain-text fallback |
| BR-EMAIL-07 | Resend email (admin action) re-sends the original confirmation email to the registrant |

---

## BR-VALID: Input Validation Rules

| ID | Rule |
|---|---|
| BR-VALID-01 | All request bodies are validated with Zod schemas before reaching controllers |
| BR-VALID-02 | Validation failures return HTTP 422 with a structured error body: `{ errors: [{ field, message }] }` |
| BR-VALID-03 | String inputs have explicit max-length constraints (enforced at Zod schema level) |
| BR-VALID-04 | Request body size limit: 100kb (Express bodyParser config) |
| BR-VALID-05 | Unknown/extra fields in request bodies are stripped (Zod `.strip()` behavior) |

---

## BR-PAGINATION: Pagination & Sorting Rules

| ID | Rule |
|---|---|
| BR-PAGINATION-01 | Default page = 1, default pageSize = 10, max pageSize = 100 |
| BR-PAGINATION-02 | All list responses include: `{ data, total, page, pageSize, totalPages }` |
| BR-PAGINATION-03 | `sortBy` defaults: events → `start_date`, registrations → `created_at` |
| BR-PAGINATION-04 | `sortOrder` values: `asc` or `desc`; default `asc` for events, `desc` for registrations |
| BR-PAGINATION-05 | Invalid pagination params (negative page, non-integer) return HTTP 422 |

---

## BR-SEC: Security Rules (from SECURITY extension)

| ID | Rule | SECURITY Ref |
|---|---|---|
| BR-SEC-01 | All database queries use Sequelize parameterized queries — no string interpolation | SECURITY-05 |
| BR-SEC-02 | Password hash never appears in any API response body | SECURITY-12 |
| BR-SEC-03 | JWT secret loaded from env var, never hardcoded | SECURITY-12, SECURITY-09 |
| BR-SEC-04 | Error responses in production never contain stack traces or internal paths | SECURITY-09 |
| BR-SEC-05 | CORS `origin` is set from `CORS_ORIGIN` env var; no wildcard on authenticated endpoints | SECURITY-08 |
| BR-SEC-06 | Helmet sets: CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy | SECURITY-04 |
| BR-SEC-07 | Registration endpoint rate-limited: max 20 requests per 15 minutes per IP | SECURITY-11 |
