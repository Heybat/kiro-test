# User Stories — Event Registration Application

**Acceptance Criteria Format**:
- Complex stories (registration flow, auth, seat limits, email): Given/When/Then
- Simpler stories (view lists, dashboard): High-level bullet points

**Edge Cases**: Captured as acceptance criteria within the relevant story.

**Email Stories**: Separate stories for email notifications (distinct deliverables).

**Admin CRUD**: One story per operation per entity.

---

## PERSONA: Public Event Attendee

---

### US-001 — Browse Published Events

**As a** public attendee,
**I want to** see a list of all upcoming published events,
**So that** I can discover events I might want to attend.

**Covers**: FR-001, FR-004, FR-005, FR-007

**Acceptance Criteria**:
- Events page displays all events where status = PUBLISHED and start_date is in the future
- Each event card shows: title, description, event date, location, available seats, and registration status
- Events are sorted by start date ascending (soonest first) by default
- Pagination controls are present (page, pageSize)
- If no events are available, an empty state message is shown
- UI is responsive on mobile and desktop
- Dark mode follows OS preference

---

### US-002 — Search Events by Title

**As a** public attendee,
**I want to** search events by title,
**So that** I can quickly find a specific event I heard about.

**Covers**: FR-002

**Acceptance Criteria**:
- A search input is visible on the events page
- Search is case-insensitive and matches partial titles
- Results update as the user types (or on submit)
- If no results match, an empty state message is shown
- Search preserves pagination and sort order

---

### US-003 — Filter Events by Date

**As a** public attendee,
**I want to** filter events by date range,
**So that** I can find events happening when I am available.

**Covers**: FR-003

**Acceptance Criteria**:
- Date range filter inputs (from / to) are available on the events page
- Only events with start_date within the selected range are shown
- Filter can be combined with title search
- Clearing the filter restores the full list
- Invalid date ranges show a helpful message

---

### US-004 — View Event Details

**As a** public attendee,
**I want to** view the full details of an event,
**So that** I can decide whether to register.

**Covers**: FR-008, FR-009, FR-010, FR-011, FR-012

**Acceptance Criteria**:
- Clicking an event navigates to a dedicated detail page
- Detail page shows: title, full description, start date/time, end date/time, location, seat availability (total / registered / remaining), registration deadline
- A "Register" button is shown when seats are available and the deadline has not passed
- A "Fully Booked" indicator is shown when remaining seats = 0
- A "Registration Closed" indicator is shown when registration_deadline has passed
- A loading state is shown while data is fetched

---

### US-005 — Register for an Event

**As a** public attendee,
**I want to** fill in and submit a registration form,
**So that** I can secure my place at an event.

**Covers**: FR-013, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019

**Given** I am on the event detail page and seats are available and the deadline has not passed,
**When** I fill in all required fields (First Name, Last Name, Email, Phone) and submit,
**Then** my registration is saved with status = CONFIRMED and I am redirected to the confirmation screen.

**Given** I leave a required field empty,
**When** I attempt to submit,
**Then** client-side validation highlights the missing field and prevents submission.

**Given** I enter an invalid email format,
**When** I attempt to submit,
**Then** client-side validation shows an email format error.

**Given** my email is already registered for this event,
**When** I submit,
**Then** the server returns an error and the form shows "This email is already registered for this event."

**Given** the event has no remaining seats,
**When** I submit,
**Then** the server rejects the registration with "This event is fully booked."

**Given** the registration deadline has passed,
**When** I submit,
**Then** the server rejects the registration with "Registration for this event is closed."

**Given** two users submit simultaneously for the last available seat,
**When** both requests are processed,
**Then** exactly one succeeds and the other receives a "fully booked" error (no overbooking).

---

### US-006 — View Registration Confirmation Screen

**As a** public attendee,
**I want to** see a confirmation screen after registering,
**So that** I know my registration was successful and have my registration details.

**Covers**: FR-020, FR-021

**Acceptance Criteria**:
- After successful registration, a confirmation screen displays: registration code, event name, event date, event location, registrant first and last name
- The registration code is unique and human-readable
- A "Back to Events" or "View More Events" link is available
- The confirmation screen is accessible via the confirmation route

---

### US-007 — Receive Registration Confirmation Email

**As a** public attendee,
**I want to** receive a confirmation email after registering,
**So that** I have a record of my registration with all event details.

**Covers**: FR-022, FR-023, FR-045, FR-049

**Given** I successfully register for an event,
**When** the registration is saved,
**Then** a confirmation email is sent to the email address I provided.

**Given** the email contains: event name, event date, event location, registration code, my first name, last name, and email,
**Then** all fields are populated correctly.

**Given** the email service is unavailable,
**When** my registration is processed,
**Then** my registration still succeeds and the email failure is logged (non-blocking).

---

## PERSONA: Event Administrator

---

### US-008 — Admin Login

**As an** administrator,
**I want to** log in with my email and password,
**So that** I can access the admin panel securely.

**Covers**: FR-024, FR-025, FR-026, FR-027, FR-028, FR-029

**Given** I enter valid admin credentials,
**When** I submit the login form,
**Then** I receive a JWT token and am redirected to the admin dashboard.

**Given** I enter incorrect credentials,
**When** I submit,
**Then** an error message "Invalid email or password" is shown and no token is issued.

**Given** I exceed the rate limit for login attempts,
**When** I submit another attempt,
**Then** I receive a "Too many attempts, please try again later" message.

**Given** my JWT has expired,
**When** I make an authenticated request,
**Then** I am redirected to the login page.

---

### US-009 — View Admin Dashboard Statistics

**As an** administrator,
**I want to** see an overview of event and registration statistics,
**So that** I can monitor the state of the platform at a glance.

**Covers**: FR-043, FR-044

**Acceptance Criteria**:
- Dashboard displays: total events, published events, total registrations, fully booked events, total available seats
- Stats are fetched from GET /api/admin/dashboard/stats
- A loading state is shown while data is fetched
- If an error occurs, a toast notification is shown

---

### US-010 — Create an Event

**As an** administrator,
**I want to** create a new event with all required details,
**So that** it can be published for public registration.

**Covers**: FR-030

**Given** I fill in all required event fields (title, description, location, start_date, end_date, registration_deadline, seat_limit, status),
**When** I submit the create event form,
**Then** the event is saved to the database and I am redirected to the events list with a success toast.

**Given** I leave a required field empty,
**When** I attempt to submit,
**Then** validation highlights the missing field and submission is blocked.

**Given** I set status = DRAFT,
**Then** the event is not visible on the public events page.

---

### US-011 — Update an Event

**As an** administrator,
**I want to** edit an existing event's details,
**So that** I can correct mistakes or update information before the event.

**Covers**: FR-031

**Given** I navigate to the edit form for an existing event,
**When** I update one or more fields and submit,
**Then** the event is updated and a success toast is shown.

**Given** I change status from DRAFT to PUBLISHED,
**Then** the event becomes visible on the public events page immediately.

**Given** I submit with invalid data,
**Then** server-side validation returns descriptive errors and the form highlights them.

---

### US-012 — Delete an Event

**As an** administrator,
**I want to** delete an event,
**So that** cancelled or erroneous events are removed from the active list.

**Covers**: FR-032, FR-033

**Given** I click Delete on an event,
**When** I confirm the deletion,
**Then** the event is soft-deleted (deleted_at is set) and no longer appears in the admin events list by default.

**Given** the event has existing registrations,
**When** I delete it,
**Then** the event is soft-deleted and all registrations remain intact in the database.

**Given** I click Delete and then cancel the confirmation,
**Then** no changes are made.

---

### US-013 — View All Events (Admin)

**As an** administrator,
**I want to** see a list of all events regardless of status,
**So that** I can manage events in all lifecycle states.

**Covers**: FR-034, FR-035, FR-036

**Acceptance Criteria**:
- Admin events list shows all events: DRAFT, PUBLISHED, CLOSED
- Status badge is displayed per event
- List can be filtered by status
- Pagination is applied
- Soft-deleted events are hidden unless a "Show deleted" toggle is active

---

### US-014 — View All Registrations (Admin)

**As an** administrator,
**I want to** see all registrations across all events,
**So that** I can monitor and manage attendee registrations.

**Covers**: FR-037, FR-038, FR-039

**Acceptance Criteria**:
- Registrations list shows all registrations with pagination
- Columns include: registration code, event name, first name, last name, email, phone, status, created date
- Filter by event (dropdown) is available
- Search by name or email is available
- Sort by created date (default: newest first)

---

### US-015 — Cancel a Registration (Admin)

**As an** administrator,
**I want to** cancel a registration,
**So that** I can free up a seat or handle attendee requests.

**Covers**: FR-040

**Given** I click Cancel on a registration,
**When** I confirm the action,
**Then** the registration status is set to CANCELLED and the list refreshes.

**Given** the registration is already CANCELLED,
**Then** the Cancel button is disabled or hidden.

---

### US-016 — Resend Confirmation Email (Admin)

**As an** administrator,
**I want to** resend a confirmation email for a registration,
**So that** I can help attendees who did not receive their original email.

**Covers**: FR-041

**Given** I click Resend Email on a registration,
**When** the action completes,
**Then** the confirmation email is sent again and a success toast is shown.

**Given** the email service fails,
**Then** an error toast is shown and the failure is logged.

---

### US-017 — Receive Admin Notification: New Registration

**As an** administrator,
**I want to** receive an email when a new registration is created,
**So that** I am kept informed of attendee activity without checking the dashboard.

**Covers**: FR-046, FR-048

**Given** a public attendee successfully registers for any event,
**When** the registration is saved,
**Then** a notification email is sent to the configured ADMIN_NOTIFICATION_EMAIL address.

**Given** the notification email contains: event name, registrant name, registrant email, registration code,
**Then** all fields are correctly populated.

---

### US-018 — Receive Admin Notification: Event Fully Booked

**As an** administrator,
**I want to** receive an email when an event becomes fully booked,
**So that** I can take action (e.g., open a waitlist or create another session).

**Covers**: FR-047, FR-048

**Given** a registration causes the confirmed count to equal the event's seat_limit,
**When** the registration is saved,
**Then** a "fully booked" notification email is sent to the configured ADMIN_NOTIFICATION_EMAIL.

**Given** the notification email contains: event name, event date, total registrations,
**Then** all fields are correctly populated.

---

## Requirements Traceability Matrix

| Requirement | Story |
|---|---|
| FR-001 | US-001 |
| FR-002 | US-002 |
| FR-003 | US-003 |
| FR-004 | US-001 |
| FR-005 | US-001 |
| FR-006 | US-001 |
| FR-007 | US-001 |
| FR-008 | US-004 |
| FR-009 | US-004 |
| FR-010 | US-004 |
| FR-011 | US-004 |
| FR-012 | US-004 |
| FR-013 | US-005 |
| FR-014 | US-005 |
| FR-015 | US-005 |
| FR-016 | US-005 |
| FR-017 | US-005 |
| FR-018 | US-005 |
| FR-019 | US-005 |
| FR-020 | US-006 |
| FR-021 | US-006 |
| FR-022 | US-007 |
| FR-023 | US-007 |
| FR-024 | US-008 |
| FR-025 | US-008 |
| FR-026 | US-008 |
| FR-027 | US-008 |
| FR-028 | US-008 |
| FR-029 | US-008 |
| FR-030 | US-010 |
| FR-031 | US-011 |
| FR-032 | US-012 |
| FR-033 | US-012 |
| FR-034 | US-013 |
| FR-035 | US-013 |
| FR-036 | US-013 |
| FR-037 | US-014 |
| FR-038 | US-014 |
| FR-039 | US-014 |
| FR-040 | US-015 |
| FR-041 | US-016 |
| FR-042 | N/A (no CSV export) |
| FR-043 | US-009 |
| FR-044 | US-009 |
| FR-045 | US-007 |
| FR-046 | US-017 |
| FR-047 | US-018 |
| FR-048 | US-017, US-018 |
| FR-049 | US-007 |

All 49 functional requirements are covered. FR-042 is intentionally not mapped (no CSV export per user decision).
