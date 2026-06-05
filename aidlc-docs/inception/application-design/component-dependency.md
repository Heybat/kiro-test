# Component Dependencies — Event Registration Application

---

## Backend Dependency Map

```
Routes
  |-- AuthController
  |     |-- UserRepository (findByEmail)
  |     |-- bcrypt (compare)
  |     |-- jwt (sign)
  |
  |-- EventController
  |     |-- EventService
  |           |-- EventRepository
  |           |-- RegistrationRepository (seat counts for enrichment)
  |
  |-- RegistrationController
  |     |-- RegistrationService
  |           |-- EventRepository (findByIdWithLock)
  |           |-- RegistrationRepository (countConfirmed, existsByEmail, create)
  |           |-- EmailService
  |                 |-- Nodemailer transporter
  |
  |-- DashboardController
        |-- EventRepository (aggregate counts)
        |-- RegistrationRepository (aggregate counts)

Middleware (applied to all routes):
  |-- Helmet (all routes)
  |-- CORS (all routes)
  |-- RateLimitMiddleware (login + register routes)
  |-- AuthMiddleware (all /api/admin/* routes)
  |-- RoleMiddleware (all /api/admin/* routes)
  |-- ValidationMiddleware (routes with request bodies)
  |-- ErrorMiddleware (global — last middleware)
```

---

## Frontend Dependency Map

```
App.tsx
  |-- Router
  |     |-- PublicLayout
  |     |     |-- HomePage
  |     |     |-- EventsPage
  |     |     |     |-- EventCard
  |     |     |     |-- Pagination
  |     |     |     |-- EmptyState
  |     |     |-- EventDetailPage
  |     |     |     |-- RegistrationForm (React Hook Form)
  |     |     |     |     |-- registrationsApi
  |     |     |-- ConfirmationPage
  |     |
  |     |-- AdminLayout (wrapped in ProtectedRoute)
  |           |-- LoginPage
  |           |     |-- authApi
  |           |     |-- AuthContext
  |           |-- DashboardPage
  |           |     |-- dashboardApi
  |           |-- EventsManagementPage
  |           |     |-- eventsApi
  |           |     |-- Pagination
  |           |     |-- EmptyState
  |           |-- EventFormPage (create + edit)
  |           |     |-- eventsApi
  |           |-- RegistrationsPage
  |                 |-- registrationsApi
  |                 |-- Pagination
  |                 |-- EmptyState
  |
  |-- AuthContext (wraps entire app)
  |-- ToastProvider (wraps entire app)

Shared:
  |-- apiClient (used by all *Api modules)
  |-- ErrorBoundary (wraps each page)
```

---

## Key Dependency Rules

- Controllers depend on Services — never on Repositories directly (except AuthController for simplicity)
- Services depend on Repositories — never on Controllers or other Services directly (except RegistrationService → EmailService)
- Repositories depend on Sequelize Models only
- Middleware depends on no business layer — only req/res/next
- Frontend API modules depend only on apiClient — never on each other
- React pages depend on API modules and shared components — never directly on apiClient
