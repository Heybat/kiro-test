# Logical Components — Backend

---

## Component Map

All components are in-process within a single Node.js application. No external services except SMTP and SQLite file.

```
┌─────────────────────────────────────────────────────────────────┐
│                     Express Application                          │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                  Middleware Chain                         │   │
│  │  Helmet │ CORS │ BodyParser │ RequestId │ Morgan         │   │
│  │  RateLimit │ Auth │ Role │ Validate                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌─────────────┐  ┌──────────────────┐  ┌───────────────────┐  │
│  │  Auth       │  │  Event           │  │  Registration     │  │
│  │  Controller │  │  Controller      │  │  Controller       │  │
│  └──────┬──────┘  └────────┬─────────┘  └────────┬──────────┘  │
│         │                  │                       │             │
│         ▼                  ▼                       ▼             │
│  ┌─────────────┐  ┌──────────────────┐  ┌───────────────────┐  │
│  │  User       │  │  Event           │  │  Registration     │  │
│  │  Repository │  │  Service         │  │  Service          │  │
│  └──────┬──────┘  └────────┬─────────┘  └────────┬──────────┘  │
│         │                  │                  ┌────┤             │
│         ▼                  ▼                  ▼    ▼             │
│  ┌─────────────┐  ┌──────────────────┐  ┌──────┐ ┌──────────┐  │
│  │  User       │  │  Event           │  │ Reg. │ │  Email   │  │
│  │  Model      │  │  Repository      │  │ Repo │ │  Service │  │
│  └─────────────┘  └────────┬─────────┘  └──┬───┘ └────┬─────┘  │
│                             │               │           │        │
│                             ▼               ▼           ▼        │
│                    ┌──────────────────────────┐   ┌──────────┐  │
│                    │   SQLite (via Sequelize)  │   │ Nodemailer│ │
│                    │   database.sqlite         │   │ (SMTP)   │  │
│                    └──────────────────────────┘   └──────────┘  │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Dashboard Controller                          │  │
│  │              (queries Event + Registration repositories)  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Global Error Middleware (last in chain)                   │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Logical Component Descriptions

### EnvConfig
- **Type**: Singleton module
- **Purpose**: Parse and validate all environment variables at startup using Zod
- **Fail behaviour**: Process exits if required vars missing
- **Location**: `src/config/env.ts`

### DatabaseConfig
- **Type**: Singleton module
- **Purpose**: Create and export the Sequelize instance pointing to SQLite
- **Concurrency note**: SQLite WAL mode enabled (`pragma journal_mode = WAL`) for improved concurrent read performance
- **Location**: `src/config/database.ts`

### Logger
- **Type**: Singleton Winston instance
- **Purpose**: Structured JSON logging across all modules
- **Location**: `src/config/logger.ts`

### EmailTransporter
- **Type**: Singleton Nodemailer transporter
- **Purpose**: SMTP connection pool, created once at startup
- **Location**: `src/config/email.ts`

### RequestIdMiddleware
- **Type**: Express middleware
- **Purpose**: Generate UUID per request, attach to `req.id` and `X-Request-Id` response header
- **Location**: `src/middleware/requestId.ts`

### AuthMiddleware
- **Type**: Express middleware
- **Purpose**: Extract and verify JWT from `Authorization: Bearer <token>` header
- **On failure**: 401 with `{ error: 'Unauthorized' }`
- **Location**: `src/middleware/auth.ts`

### RoleMiddleware
- **Type**: Express middleware factory `roleMiddleware('ADMIN')`
- **Purpose**: Check `req.user.role` against required role
- **On failure**: 403 with `{ error: 'Forbidden' }`
- **Location**: `src/middleware/role.ts`

### ValidateBody
- **Type**: Express middleware factory `validateBody(zodSchema)`
- **Purpose**: Parse request body against Zod schema; strip unknown fields
- **On failure**: 422 with `{ error: 'Validation failed', details: [...] }`
- **Location**: `src/middleware/validate.ts`

### RateLimitMiddleware
- **Type**: Two express-rate-limit instances (loginRateLimit, registrationRateLimit)
- **Purpose**: Prevent brute-force and submission abuse
- **Location**: `src/middleware/rateLimit.ts`

### ErrorMiddleware
- **Type**: Express error-handling middleware (4-arg: err, req, res, next)
- **Purpose**: Catch all thrown errors, map to HTTP responses, log internals, return safe messages
- **Location**: `src/middleware/error.ts`

### CustomErrors
- **Type**: Error class hierarchy
- **Classes**: `AppError` (base), `NotFoundError` (404), `BadRequestError` (400), `ConflictError` (409), `AuthError` (401), `ForbiddenError` (403), `ValidationError` (422)
- **Location**: `src/utils/errors.ts`

### RegistrationCodeGenerator
- **Type**: Pure utility function
- **Purpose**: Generate UUID v4 registration codes
- **PBT target**: Invariant (always UUID v4 format) and round-trip (parse → format)
- **Location**: `src/utils/registrationCode.ts`

### SeatCalculator
- **Type**: Pure utility function
- **Purpose**: `calculateRemainingSeats(seatLimit, confirmedCount): number`
- **PBT target**: Invariant (result always >= 0 for valid inputs)
- **Location**: `src/utils/seatCalculator.ts`

---

## External Dependencies

| Component | Type | Protocol | Timeout |
|---|---|---|---|
| SQLite file | Embedded DB | File I/O | N/A (local) |
| SMTP server | Email transport | TCP/SMTP | 10s (Nodemailer `connectionTimeout`) |
