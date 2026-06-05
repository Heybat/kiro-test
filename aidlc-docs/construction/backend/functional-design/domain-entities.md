# Domain Entities — Backend

---

## Entity: User

Represents an administrator account. Only ADMIN role exists.

| Field | Type | Rules |
|---|---|---|
| id | integer | PK, auto-increment |
| email | string | Required, unique, valid email format, max 255 chars |
| password_hash | string | Required, bcrypt hash (cost 12), never returned in API responses |
| role | enum | Values: 'ADMIN'. Default: 'ADMIN' |
| created_at | datetime | Auto-set on create |
| updated_at | datetime | Auto-set on update |

**Invariants**:
- password_hash is NEVER exposed in any API response
- Only one role value exists: ADMIN (expandable in future)
- Email is case-insensitively unique (store lowercase)

---

## Entity: Event

Represents a schedulable event that attendees can register for.

| Field | Type | Rules |
|---|---|---|
| id | integer | PK, auto-increment |
| title | string | Required, max 255 chars |
| description | text | Required, max 5000 chars |
| location | string | Required, max 500 chars |
| start_date | datetime | Required, must be in future on create |
| end_date | datetime | Required, must be > start_date |
| registration_deadline | datetime | Required, must be < start_date |
| seat_limit | integer | Required, min 1, max 10000 |
| status | enum | Values: 'DRAFT', 'PUBLISHED', 'CLOSED'. Default: 'DRAFT' |
| deleted_at | datetime | Null = active, non-null = soft-deleted (paranoid) |
| created_at | datetime | Auto-set |
| updated_at | datetime | Auto-set |

**Derived / computed fields** (not stored, calculated on read):
- `registered_seats`: COUNT of Registrations with status='CONFIRMED' and event_id = this.id
- `remaining_seats`: seat_limit - registered_seats
- `is_fully_booked`: remaining_seats === 0
- `is_registration_open`: status === 'PUBLISHED' AND registration_deadline > NOW() AND remaining_seats > 0

**Invariants**:
- registration_deadline MUST be before start_date
- end_date MUST be after start_date
- seat_limit MUST be >= 1
- A soft-deleted event (deleted_at != null) is excluded from all public queries
- Status transitions: DRAFT → PUBLISHED → CLOSED (no reverse allowed via API)

---

## Entity: Registration

Represents a single attendee's confirmed spot at an event.

| Field | Type | Rules |
|---|---|---|
| id | integer | PK, auto-increment |
| registration_code | string | Unique, UUID v4, generated on creation, never editable |
| event_id | integer | FK → Event.id, Required |
| first_name | string | Required, max 100 chars |
| last_name | string | Required, max 100 chars |
| email | string | Required, valid email format, max 255 chars |
| phone | string | Required, max 30 chars, digits/spaces/+/-/() allowed |
| company | string | Optional, max 200 chars |
| notes | text | Optional, max 1000 chars |
| status | enum | Values: 'CONFIRMED', 'CANCELLED'. Default: 'CONFIRMED' |
| created_at | datetime | Auto-set |
| updated_at | datetime | Auto-set |

**Invariants**:
- registration_code is immutable after creation
- email + event_id combination must be unique among CONFIRMED registrations
- A CANCELLED registration does NOT free up a seat for double-booking detection (seat count queries only count CONFIRMED)
- status can only transition CONFIRMED → CANCELLED (never reversed via API)

---

## Relationships

```
User         (1) ---- (0..*)  [no direct relationship to events/registrations]
Event        (1) ---- (0..*)  Registration
Registration (*) ---- (1)     Event
```

- Event `hasMany` Registration (foreignKey: event_id)
- Registration `belongsTo` Event (foreignKey: event_id)
- No FK between User and Event/Registration (admins manage all events)

---

## Value Objects

### RegistrationConfirmation (response object, not persisted)
```
{
  registrationCode: string
  eventName: string
  eventDate: datetime
  eventLocation: string
  firstName: string
  lastName: string
  email: string
}
```

### DashboardStats (response object, not persisted)
```
{
  totalEvents: number          // all non-deleted events
  publishedEvents: number      // status = PUBLISHED, not deleted
  totalRegistrations: number   // all CONFIRMED registrations
  fullyBookedEvents: number    // PUBLISHED events where confirmed_count >= seat_limit
  availableSeats: number       // SUM(seat_limit - confirmed_count) across PUBLISHED events
}
```

### PaginatedResult<T> (generic response wrapper)
```
{
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
```
