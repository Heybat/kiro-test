# Application Components — Event Registration Application

---

## Backend Components

### 1. AuthController
**Purpose**: Handle admin authentication requests.
**Responsibilities**:
- Accept login credentials, validate against the User model
- Issue signed JWT on successful authentication
- Reject with generic error on failure (no information leakage)

### 2. EventController
**Purpose**: Handle all event-related HTTP requests (public + admin).
**Responsibilities**:
- List published upcoming events (public, paginated, filterable, sortable)
- Get single event details (public)
- Admin CRUD: create, update, soft-delete, list all events

### 3. RegistrationController
**Purpose**: Handle registration submissions (public) and admin registration management.
**Responsibilities**:
- Accept and validate registration form data
- Delegate seat reservation to RegistrationService
- Return confirmation data or error response
- Admin: list, filter, cancel, resend email

### 4. DashboardController
**Purpose**: Serve admin dashboard statistics.
**Responsibilities**:
- Aggregate and return stats: total events, published, total registrations, fully booked, available seats

### 5. EventService
**Purpose**: Business logic layer for events.
**Responsibilities**:
- Enforce event status transitions
- Validate date consistency (start < end, deadline < start)
- Delegate persistence to EventRepository

### 6. RegistrationService
**Purpose**: Core business logic for registrations — the most critical component.
**Responsibilities**:
- Concurrency-safe seat reservation (transaction + lock)
- Duplicate registration detection
- Registration code generation
- Trigger email notifications (confirmation + admin alerts)
- Delegation to RegistrationRepository

### 7. EmailService
**Purpose**: Send transactional emails via Nodemailer.
**Responsibilities**:
- Send registration confirmation email to attendee
- Send new-registration admin notification
- Send fully-booked admin notification
- Load and render email templates
- Handle delivery failures gracefully (log, do not throw to caller)

### 8. EventRepository
**Purpose**: Data access layer for Events.
**Responsibilities**:
- Sequelize queries for event CRUD with soft-delete support
- Pagination, sorting, filtering helpers
- Seat count aggregation

### 9. RegistrationRepository
**Purpose**: Data access layer for Registrations.
**Responsibilities**:
- Sequelize queries for registration CRUD
- Count confirmed registrations per event (used in seat reservation)
- Duplicate check query

### 10. AuthMiddleware
**Purpose**: Validate JWT on protected routes.
**Responsibilities**:
- Extract Bearer token from Authorization header
- Verify signature, expiration, issuer
- Attach decoded user payload to request context
- Reject with 401 on invalid/missing token

### 11. RoleMiddleware
**Purpose**: Enforce ADMIN role on admin routes.
**Responsibilities**:
- Check authenticated user's role
- Reject with 403 if role is not ADMIN

### 12. RateLimitMiddleware
**Purpose**: Protect public endpoints from abuse.
**Responsibilities**:
- Apply rate limiting to POST /api/auth/login (brute-force protection)
- Apply rate limiting to POST /api/registrations (submission abuse protection)

### 13. ValidationMiddleware
**Purpose**: Validate request bodies using Zod schemas.
**Responsibilities**:
- Parse and validate request body against schema
- Return structured 422 error with field-level detail on failure

### 14. ErrorMiddleware
**Purpose**: Global error handler — catches all unhandled errors.
**Responsibilities**:
- Catch and log all errors (structured logging)
- Return generic error response (no stack traces, no internals)
- Handle Sequelize validation errors, JWT errors, Zod errors distinctly

---

## Frontend Components

### 15. ApiClient
**Purpose**: Base HTTP utility for all API calls.
**Responsibilities**:
- Attach JWT Bearer token to authenticated requests automatically
- Enforce request timeout (default 10s)
- Centralised error parsing (extract message from API error responses)
- Typed response generics

### 16. AuthContext
**Purpose**: React context for authentication state.
**Responsibilities**:
- Store JWT token and decoded user payload
- Expose login / logout actions
- Persist token to localStorage
- Provide `isAuthenticated` flag to consumers

### 17. ProtectedRoute
**Purpose**: Guard admin routes from unauthenticated access.
**Responsibilities**:
- Check AuthContext `isAuthenticated`
- Redirect to /admin/login if not authenticated

### 18. PublicLayout
**Purpose**: Shared layout wrapper for all public pages.
**Responsibilities**:
- Render navigation header, page content, footer
- Apply dark mode class based on OS preference

### 19. AdminLayout
**Purpose**: Shared layout wrapper for all admin pages.
**Responsibilities**:
- Render admin sidebar navigation
- Wrap content in authenticated context
- Handle logout action

### 20. EventCard
**Purpose**: Reusable card component for event listing.
**Responsibilities**:
- Display event summary (title, date, location, seats, status badge)
- Navigate to event detail on click

### 21. RegistrationForm
**Purpose**: Registration form component on event detail page.
**Responsibilities**:
- Manage form state with React Hook Form
- Client-side validation (required, email, phone)
- Submit to registrationsApi
- Show loading state during submission
- Display server-side errors inline

### 22. ToastProvider / useToast
**Purpose**: Application-wide toast notification system.
**Responsibilities**:
- Display success/error/info notifications
- Auto-dismiss after timeout
- Queue multiple notifications

### 23. Pagination
**Purpose**: Reusable pagination control.
**Responsibilities**:
- Render page controls (prev/next/page numbers)
- Emit page change events to parent

### 24. EmptyState
**Purpose**: Reusable empty state display.
**Responsibilities**:
- Render friendly message + icon when a list is empty

### 25. ErrorBoundary
**Purpose**: React error boundary for page-level crash recovery.
**Responsibilities**:
- Catch render errors in child tree
- Display fallback UI instead of blank/broken page
