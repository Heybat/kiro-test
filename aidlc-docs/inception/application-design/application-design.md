# Application Design — Event Registration Application

This document consolidates all application design artifacts.

---

## 1. Architecture Overview

Two-unit full-stack application:

- **Unit 1 — Backend**: Node.js + Express + TypeScript + Sequelize + SQLite
- **Unit 2 — Frontend**: React 19 + Vite + TypeScript + Tailwind CSS 4

Units communicate over HTTP (REST API). The backend exposes public and admin endpoints; the frontend consumes them via a typed API client using the native Fetch API.

---

## 2. Components

See: [components.md](components.md)

**Backend components (14)**:
AuthController, EventController, RegistrationController, DashboardController, EventService, RegistrationService, EmailService, EventRepository, RegistrationRepository, AuthMiddleware, RoleMiddleware, RateLimitMiddleware, ValidationMiddleware, ErrorMiddleware

**Frontend components (11)**:
ApiClient, AuthContext, ProtectedRoute, PublicLayout, AdminLayout, EventCard, RegistrationForm, ToastProvider/useToast, Pagination, EmptyState, ErrorBoundary

---

## 3. Component Methods

See: [component-methods.md](component-methods.md)

Key method signatures defined for all controllers, services, repositories, and frontend API modules.

---

## 4. Service Layer

See: [services.md](services.md)

**Critical flow — RegistrationService.createRegistration**:
1. Begin transaction
2. Lock event row (SELECT FOR UPDATE)
3. Validate event status, deadline
4. Count confirmed registrations within transaction
5. Reject if seats exhausted
6. Check duplicate email+event
7. Generate registration code + insert
8. Commit
9. Fire-and-forget emails (non-blocking)

---

## 5. Component Dependencies

See: [component-dependency.md](component-dependency.md)

Layered architecture: Route → Middleware → Controller → Service → Repository → Model

Key rules:
- Controllers never call Repositories directly (except AuthController)
- Services never call other Services (except RegistrationService → EmailService)
- Frontend pages never call apiClient directly — always via typed API modules

---

## 6. Security Architecture (SECURITY baseline)

- All routes: Helmet headers, CORS with explicit origin
- Admin routes: AuthMiddleware (JWT) + RoleMiddleware (ADMIN role)
- Login + registration: RateLimitMiddleware
- All request bodies: ValidationMiddleware (Zod)
- Global error handler: no stack traces in responses
- Passwords: bcrypt (cost 12)
- JWT: signed with secret from env, expiry configurable (default 24h)

---

## 7. Data Flow Diagram (Text)

```
Public Registration Flow:
Browser -> POST /api/registrations
        -> ValidationMiddleware (Zod)
        -> RegistrationController.register
        -> RegistrationService.createRegistration
           -> Transaction START
           -> EventRepository.findByIdWithLock
           -> RegistrationRepository.countConfirmed (in txn)
           -> RegistrationRepository.existsByEmailAndEvent
           -> RegistrationRepository.create (in txn)
           -> Transaction COMMIT
           -> EmailService.sendConfirmationEmail (async)
           -> EmailService.sendAdminNewRegistrationNotification (async)
        -> 201 { registrationCode, eventName, ... }

Admin Auth Flow:
Browser -> POST /api/auth/login
        -> RateLimitMiddleware
        -> ValidationMiddleware
        -> AuthController.login
        -> UserRepository.findByEmail
        -> bcrypt.compare
        -> jwt.sign
        -> 200 { token }
```
