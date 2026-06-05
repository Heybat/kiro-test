# Services Design — Event Registration Application

---

## Service Layer Overview

The backend uses a layered architecture:

```
HTTP Request
    |
    v
Route (Express Router)
    |
    v
Middleware Chain (RateLimit → Auth → Role → Validation)
    |
    v
Controller (HTTP in/out only)
    |
    v
Service (Business Logic)
    |
    v
Repository (Data Access — Sequelize)
    |
    v
Database (SQLite)
```

Email sending is a side-effect triggered from RegistrationService — it does not block the HTTP response.

---

## EventService

**Orchestrates**: EventRepository
**Role**: Enforces event business rules

Key orchestration:
- On create/update: validates start_date < end_date and registration_deadline < start_date
- On list (public): applies PUBLISHED + future date filter before delegating to repository
- On get-by-id (public): enriches Event with `registeredSeats` and `remainingSeats` counts from RegistrationRepository
- On soft-delete: delegates to EventRepository paranoid delete — does not touch registrations

---

## RegistrationService

**Orchestrates**: RegistrationRepository, EventRepository, EmailService
**Role**: The most critical service — ensures seat safety and triggers notifications

Registration flow:
1. Begin Sequelize transaction
2. Fetch event row with row-level lock (SELECT FOR UPDATE via EventRepository.findByIdWithLock)
3. Validate: event exists, status = PUBLISHED, deadline not passed
4. Count confirmed registrations within transaction (RegistrationRepository.countConfirmed)
5. Compare count vs event.seat_limit — reject if full
6. Check for duplicate email+eventId (RegistrationRepository.existsByEmailAndEvent)
7. Generate unique registration code
8. Insert registration record (status = CONFIRMED) within transaction
9. Commit transaction
10. Trigger emails asynchronously (fire-and-forget, non-blocking):
    - EmailService.sendConfirmationEmail
    - EmailService.sendAdminNewRegistrationNotification
    - If count + 1 === seat_limit: EmailService.sendAdminFullyBookedNotification
11. Return confirmation data to controller

---

## EmailService

**Orchestrates**: Nodemailer transporter
**Role**: Isolates all email concerns; failures never propagate to callers

Transporter config: SMTP from environment variables (host, port, user, pass).
All send methods are `async` and wrapped in try/catch — errors are logged (not thrown).
Email templates are loaded from `src/emails/` directory (HTML + text).

---

## AuthService (inline in AuthController)

Due to simplicity, auth logic lives directly in the controller with helper utilities:
- `bcrypt.compare` for password verification
- `jwt.sign` for token generation
- User fetched via UserRepository (findByEmail)
