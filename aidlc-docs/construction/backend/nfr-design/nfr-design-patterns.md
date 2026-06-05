# NFR Design Patterns — Backend

---

## Pattern 1: Middleware Chain (Security + Validation)

Every Express route passes through a layered middleware chain. Order matters — security middleware runs before business logic.

```
Global (app-level, all routes):
  1. helmet()                    — Security headers (SECURITY-04)
  2. cors(corsOptions)           — Restrict origins (SECURITY-08)
  3. express.json({ limit:'100kb' })  — Body parsing + size limit (SECURITY-05)
  4. requestIdMiddleware         — Attach UUID request ID for log correlation
  5. morganMiddleware            — HTTP access logging (SECURITY-03)

Route-specific:
  6. rateLimitMiddleware         — Per-route rate limits (SECURITY-11, SECURITY-12)
  7. authMiddleware              — JWT validation (SECURITY-08) [admin routes only]
  8. roleMiddleware('ADMIN')     — Role check (SECURITY-08) [admin routes only]
  9. validateBody(zodSchema)     — Zod body validation (SECURITY-05)
  10. controller handler
  11. errorMiddleware            — Global error handler (SECURITY-15) [last, app-level]
```

**Implementation notes:**
- `helmet()` configured with full header set: `contentSecurityPolicy`, `hsts`, `noSniff`, `frameguard`, `referrerPolicy`
- `cors()` options: `origin: process.env.CORS_ORIGIN`, `credentials: true`
- `requestIdMiddleware`: generates `crypto.randomUUID()` per request, attaches to `req.id` and `res.setHeader('X-Request-Id', ...)`
- `validateBody(schema)`: factory function returning middleware — calls `schema.safeParse(req.body)`, returns 422 on failure

---

## Pattern 2: Concurrency-Safe Seat Reservation (Pessimistic Locking)

To prevent overbooking under concurrent requests, the registration creation flow uses a **pessimistic lock** via Sequelize transactions.

```typescript
// Pseudocode pattern
async function createRegistration(dto) {
  const transaction = await sequelize.transaction({
    isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE
  });
  try {
    // Lock the event row for this transaction
    const event = await Event.findOne({
      where: { id: dto.eventId },
      lock: transaction.LOCK.UPDATE,
      transaction
    });

    // All business rule checks run WITHIN the transaction
    if (!event) throw new NotFoundError();
    if (event.status !== 'PUBLISHED') throw new BadRequestError('...');
    if (event.registrationDeadline < new Date()) throw new BadRequestError('...');

    const confirmedCount = await Registration.count({
      where: { eventId: dto.eventId, status: 'CONFIRMED' },
      transaction
    });

    if (confirmedCount >= event.seatLimit) throw new BadRequestError('Fully booked');

    const exists = await Registration.findOne({
      where: { eventId: dto.eventId, email: dto.email, status: 'CONFIRMED' },
      transaction
    });
    if (exists) throw new ConflictError('Already registered');

    const registration = await Registration.create({
      ...dto,
      registrationCode: uuidv4(),
      status: 'CONFIRMED'
    }, { transaction });

    const fullyBooked = (confirmedCount + 1) >= event.seatLimit;

    await transaction.commit();

    // Fire-and-forget OUTSIDE transaction
    setImmediate(() => {
      emailService.sendConfirmationEmail(registration, event).catch(logger.warn);
      emailService.sendAdminNewRegistration(registration, event).catch(logger.warn);
      if (fullyBooked) emailService.sendAdminFullyBooked(event).catch(logger.warn);
    });

    return buildConfirmation(registration, event);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}
```

**Why SERIALIZABLE + FOR UPDATE:**
- SERIALIZABLE prevents phantom reads (another transaction inserting a registration between our count and our insert)
- `LOCK.UPDATE` on the Event row prevents two concurrent transactions from both reading count=N, both checking N < seat_limit, and both inserting

---

## Pattern 3: Global Error Handler (Fail-Closed)

A single Express error-handling middleware at the end of the middleware stack catches all errors thrown from controllers and services.

```typescript
// src/middleware/error.ts
function errorMiddleware(err, req, res, next) {
  // 1. Log with full detail (internal use)
  logger.error({
    requestId: req.id,
    error: err.message,
    stack: process.env.NODE_ENV !== 'production' ? err.stack : undefined,
    path: req.path,
    method: req.method
  });

  // 2. Map known error types to HTTP status codes
  if (err instanceof ValidationError) return res.status(422).json({ error: err.message, details: err.details });
  if (err instanceof NotFoundError)   return res.status(404).json({ error: err.message });
  if (err instanceof ConflictError)   return res.status(409).json({ error: err.message });
  if (err instanceof AuthError)       return res.status(401).json({ error: 'Unauthorized' });
  if (err instanceof ForbiddenError)  return res.status(403).json({ error: 'Forbidden' });
  if (err instanceof BadRequestError) return res.status(400).json({ error: err.message });

  // 3. All other errors: generic 500 (SECURITY-09)
  return res.status(500).json({ error: 'Internal server error' });
}
```

**Fail-closed principle:** On any unknown error, deny the operation (500) rather than returning partial data.

---

## Pattern 4: Structured Logging (Observability)

Winston logger instance shared across the application via a module singleton.

```typescript
// src/config/logger.ts
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()          // Structured JSON output
  ),
  transports: [new winston.transports.Console()]
});
```

**Log entry shape:**
```json
{
  "level": "info",
  "timestamp": "2026-06-05T00:00:00.000Z",
  "requestId": "uuid-v4",
  "message": "Registration created",
  "eventId": 42,
  "registrationCode": "..."
}
```

**Rules enforced:**
- No passwords, tokens, or email bodies in log output (SECURITY-03)
- `requestId` attached to every log entry from request context
- `error` level for exceptions with stack trace (dev only), `warn` for email failures, `info` for business events

---

## Pattern 5: Rate Limiting (Abuse Prevention)

Two separate `express-rate-limit` instances with different configs:

```typescript
// Login: stricter
export const loginRateLimit = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '900000'),  // 15 min
  max: parseInt(process.env.RATE_LIMIT_LOGIN_MAX ?? '10'),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later' }
});

// Registration: moderate
export const registrationRateLimit = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '900000'),
  max: parseInt(process.env.RATE_LIMIT_REGISTER_MAX ?? '20'),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' }
});
```

Applied as route-level middleware — not global — to avoid impacting read-only endpoints.

---

## Pattern 6: Environment Validation (Fail-Fast on Startup)

On application start, validate all required environment variables before accepting connections. If any required var is missing, the process exits with a clear error message.

```typescript
// src/config/env.ts
const envSchema = z.object({
  PORT: z.string().default('3000'),
  JWT_SECRET: z.string().min(32),
  SMTP_HOST: z.string(),
  SMTP_USER: z.string(),
  SMTP_PASS: z.string(),
  SMTP_FROM: z.string().email(),
  ADMIN_NOTIFICATION_EMAIL: z.string().email(),
  // ... all others
});

export const env = envSchema.parse(process.env);
// Throws ZodError on startup if any required var is missing/invalid
```

---

## Pattern 7: Fire-and-Forget Email (Async Side-Effects)

Email sending is a side-effect that must not block the HTTP response or cause the transaction to fail.

```typescript
// Pattern: use setImmediate to schedule outside current call stack
setImmediate(() => {
  emailService.sendConfirmationEmail(reg, event)
    .catch(err => logger.warn({ message: 'Confirmation email failed', error: err.message, registrationId: reg.id }));
});
```

This ensures:
- Email failures never surface to the HTTP caller
- The response returns immediately after transaction commit
- Email errors are logged as warnings for operator visibility
