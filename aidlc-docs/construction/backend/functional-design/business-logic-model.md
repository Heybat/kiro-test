# Business Logic Model — Backend

---

## BLM-01: Registration Creation Flow (Critical Path)

This is the most important and complex flow in the system. It must be atomic and concurrency-safe.

```
INPUT: RegistrationCreateDto {
  eventId, firstName, lastName, email, phone, company?, notes?
}

STEP 1 — Pre-transaction validation (fast fails before locking)
  a. Validate input with Zod schema (BR-VALID-01)
  b. Verify event exists and is not soft-deleted
  c. If event not found → 404 Not Found

STEP 2 — Begin Sequelize transaction (SERIALIZABLE or use SELECT FOR UPDATE)

STEP 3 — Lock event row
  a. SELECT * FROM Events WHERE id = eventId FOR UPDATE (within transaction)
  b. Re-read event data with lock held

STEP 4 — Business rule checks (within transaction, with locked event)
  a. event.status !== 'PUBLISHED' → 400 "Event is not open for registration"
  b. event.registration_deadline < NOW() → 400 "Registration deadline has passed"
  c. COUNT(Registrations WHERE event_id=eventId AND status='CONFIRMED')
     >= event.seat_limit → 400 "Event is fully booked"
  d. EXISTS(Registrations WHERE event_id=eventId AND email=email AND status='CONFIRMED')
     → 409 "This email is already registered for this event"

STEP 5 — Create registration
  a. Generate registration_code = uuidv4()
  b. INSERT into Registrations (all fields, status='CONFIRMED')

STEP 6 — Check fully booked threshold
  a. confirmedCount + 1 === event.seat_limit → set fullyBooked = true

STEP 7 — Commit transaction

STEP 8 — Fire-and-forget emails (outside transaction, non-blocking)
  a. EmailService.sendConfirmationEmail(registration, event)
  b. EmailService.sendAdminNewRegistrationNotification(registration, event)
  c. if fullyBooked: EmailService.sendAdminFullyBookedNotification(event)

STEP 9 — Return RegistrationConfirmation to controller
  { registrationCode, eventName, eventDate, eventLocation, firstName, lastName, email }

ERROR HANDLING:
  - Any error within the transaction → ROLLBACK → re-throw appropriate HTTP error
  - Email failures → logged only, never surface to caller
  - Sequelize UniqueConstraintError on registration_code → extremely rare UUID collision → retry once
```

---

## BLM-02: Public Event Listing Flow

```
INPUT: { page, pageSize, search?, dateFrom?, dateTo?, sortBy?, sortOrder? }

STEP 1 — Apply defaults (BR-PAGINATION-01)
  page = max(1, page ?? 1)
  pageSize = min(100, max(1, pageSize ?? 10))
  sortBy = sortBy ?? 'start_date'
  sortOrder = sortOrder ?? 'asc'

STEP 2 — Build WHERE clause
  status = 'PUBLISHED'
  start_date > NOW()
  deleted_at IS NULL
  IF search: title ILIKE '%search%'
  IF dateFrom: start_date >= dateFrom
  IF dateTo: start_date <= dateTo

STEP 3 — Execute findAndCountAll with OFFSET/LIMIT

STEP 4 — Enrich each event with seat counts
  For each event: count CONFIRMED registrations

STEP 5 — Build paginated response
  { data: enrichedEvents, total, page, pageSize, totalPages }
```

---

## BLM-03: Event Detail (Public)

```
INPUT: eventId

STEP 1 — Find event WHERE id=eventId AND status='PUBLISHED' AND deleted_at IS NULL
  If not found → 404

STEP 2 — Count confirmed registrations for event
  registeredSeats = COUNT(Registrations WHERE event_id=eventId AND status='CONFIRMED')

STEP 3 — Compute derived fields
  remainingSeats = event.seat_limit - registeredSeats
  isFullyBooked = remainingSeats <= 0
  isRegistrationOpen = status='PUBLISHED'
    AND registration_deadline > NOW()
    AND remainingSeats > 0

STEP 4 — Return enriched event
```

---

## BLM-04: Admin Event Soft-Delete

```
INPUT: eventId (admin authenticated)

STEP 1 — Find event by ID (including already soft-deleted → 404 if not found)
STEP 2 — Call Sequelize paranoid destroy() → sets deleted_at = NOW()
STEP 3 — Registrations for this event remain UNTOUCHED
STEP 4 — Return 200 { message: "Event deleted" }
```

---

## BLM-05: Admin Cancel Registration

```
INPUT: registrationId (admin authenticated)

STEP 1 — Find registration by ID → 404 if not found
STEP 2 — If already CANCELLED → 400 "Registration already cancelled"
STEP 3 — Update status = 'CANCELLED'
STEP 4 — Return 200 { message: "Registration cancelled" }

NOTE: Cancelling does NOT delete the registration row.
NOTE: The freed seat becomes available immediately (seat count only counts CONFIRMED).
```

---

## BLM-06: Resend Confirmation Email (Admin)

```
INPUT: registrationId (admin authenticated)

STEP 1 — Find registration with associated event → 404 if not found
STEP 2 — Trigger EmailService.sendConfirmationEmail(registration, event)
STEP 3 — Return 200 { message: "Confirmation email resent" }
  (email failure → 500 with generic message; failure is also logged)
```

---

## BLM-07: Dashboard Statistics

```
QUERY 1: Total events (non-deleted)
  SELECT COUNT(*) FROM Events WHERE deleted_at IS NULL

QUERY 2: Published events (non-deleted)
  SELECT COUNT(*) FROM Events WHERE status='PUBLISHED' AND deleted_at IS NULL

QUERY 3: Total confirmed registrations
  SELECT COUNT(*) FROM Registrations WHERE status='CONFIRMED'

QUERY 4: Fully booked events
  SELECT COUNT(*) FROM Events e WHERE deleted_at IS NULL AND status='PUBLISHED'
    AND (SELECT COUNT(*) FROM Registrations r
         WHERE r.event_id=e.id AND r.status='CONFIRMED') >= e.seat_limit

QUERY 5: Total available seats
  SELECT SUM(e.seat_limit - confirmed_counts) FROM ...
  (computed as: SUM(seat_limit) - SUM(confirmed) for PUBLISHED non-deleted events)

Return: { totalEvents, publishedEvents, totalRegistrations, fullyBookedEvents, availableSeats }
```

---

## BLM-08: Email Template Rendering

```
Each email type has:
  - HTML template file: src/emails/templates/{name}.html
  - Subject line constant

Template data injection uses simple string interpolation or a lightweight
template engine (e.g., handlebars or mustache) — NO user-provided content
is rendered as HTML without escaping (XSS prevention).

Email types:
  1. registration-confirmation.html
     Data: { eventName, eventDate, eventLocation, registrationCode,
             firstName, lastName, email }

  2. admin-new-registration.html
     Data: { eventName, registrantName, registrantEmail, registrationCode,
             registeredAt }

  3. admin-fully-booked.html
     Data: { eventName, eventDate, totalRegistrations }
```

---

## BLM-09: Registration Code Generation

```
Algorithm:
  1. Generate UUID v4 using 'uuid' library
  2. Unique constraint on registration_code column in DB enforces uniqueness
  3. On (extremely rare) collision: catch UniqueConstraintError, retry once
  4. Format: standard UUID string e.g. "550e8400-e29b-41d4-a716-446655440000"

PBT Target (PBT-02, PBT-03):
  - Round-trip: parse(format(code)) === code
  - Invariant: generated code always matches UUID v4 regex pattern
  - Invariant: generateRegistrationCode() always produces a unique value
    (tested with fc.property over 1000 iterations)
```
