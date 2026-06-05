# Tech Stack Decisions — Backend

---

## Runtime & Framework

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| Runtime | Node.js | 20.x LTS | Specified in requirements; LTS for stability |
| Framework | Express.js | 4.x | Specified in requirements; minimal, flexible |
| Language | TypeScript | 5.x | Specified in requirements; type safety across codebase |
| TS Compilation | tsx / ts-node | latest | Dev-time execution; tsc for production build |

---

## Database & ORM

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| Database | SQLite | 3.x (via better-sqlite3 or sqlite3) | Specified in requirements; embedded, no server needed |
| ORM | Sequelize | 6.x | Specified in requirements; migrations, seeders, paranoid support |
| Sequelize dialect | sequelize-typescript or plain Sequelize | — | Plain Sequelize with TypeScript type definitions |
| Migrations | sequelize-cli | — | Specified in requirements |

---

## Authentication & Security

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| Password hashing | bcrypt (bcryptjs) | ^2.4.3 | Specified in requirements; adaptive, industry standard |
| JWT | jsonwebtoken | ^9.0.0 | Specified in requirements |
| JWT type definitions | @types/jsonwebtoken | — | TypeScript support |
| Security headers | helmet | ^7.x | Specified in requirements; covers all SECURITY-04 headers |
| Rate limiting | express-rate-limit | ^7.x | Specified in requirements; per-IP, configurable windows |
| CORS | cors | ^2.8.5 | Specified in requirements; configured via env var |

---

## Validation

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| Schema validation | zod | ^3.x | Specified in requirements; TypeScript-first, parse not validate |
| Body size limit | express built-in | — | `express.json({ limit: '100kb' })` |

---

## Email

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| Email transport | nodemailer | ^6.x | Specified in requirements |
| Template engine | Handlebars (handlebars) | ^4.x | Simple, logic-less HTML templates; auto-escapes user content |

---

## Logging

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| Logger | winston | ^3.x | Structured JSON logging, configurable levels, multiple transports |
| HTTP request logging | morgan | ^1.x | Combined with Winston transport for request logs |

---

## Utilities

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| UUID generation | uuid | ^9.x | Registration code generation (UUID v4) |
| Environment variables | dotenv | ^16.x | `.env` file loading for local dev |
| Environment validation | Zod (env schema) | — | Validate all env vars on startup; fail fast if missing |

---

## Testing

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| Test runner | Vitest | ^1.x | Fast, TypeScript-native, compatible with Jest API |
| HTTP integration testing | supertest | ^6.x | Express integration testing without running server |
| Test DB | SQLite in-memory | — | `:memory:` Sequelize config for isolated test runs |
| Property-based testing | fast-check | ^3.x | PBT-09 compliant; integrates with Vitest; TypeScript native |
| Coverage | @vitest/coverage-v8 | — | Built-in Vitest coverage |

---

## DevOps & Infrastructure

| Decision | Choice | Version | Rationale |
|---|---|---|---|
| Containerisation | Docker | — | Specified in requirements |
| Container image | node:20.11.1-alpine | pinned | SECURITY-10: no `latest` tags |
| Compose | Docker Compose v3.8 | — | Local dev orchestration |
| Process manager (Docker) | node direct | — | Single process, no pm2 needed in container |
| Build | tsc | — | TypeScript compilation to `dist/` |

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | Express server port |
| `NODE_ENV` | No | `development` | `development` or `production` |
| `JWT_SECRET` | Yes | — | Min 32 chars; sign/verify JWTs |
| `JWT_EXPIRES_IN` | No | `24h` | JWT expiry duration |
| `DB_PATH` | No | `./database.sqlite` | SQLite file path |
| `SMTP_HOST` | Yes | — | SMTP server hostname |
| `SMTP_PORT` | No | `587` | SMTP port |
| `SMTP_SECURE` | No | `false` | Use TLS (`true` for port 465) |
| `SMTP_USER` | Yes | — | SMTP auth username |
| `SMTP_PASS` | Yes | — | SMTP auth password |
| `SMTP_FROM` | Yes | — | From address (e.g. `"Events App <no-reply@example.com>"`) |
| `ADMIN_NOTIFICATION_EMAIL` | Yes | — | Admin alert recipient address |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Allowed CORS origin |
| `LOG_LEVEL` | No | `info` | Winston log level |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate limit window (15 min) |
| `RATE_LIMIT_LOGIN_MAX` | No | `10` | Max login attempts per window |
| `RATE_LIMIT_REGISTER_MAX` | No | `20` | Max registration attempts per window |

---

## Package.json Scripts (Backend)

```json
{
  "scripts": {
    "start": "node dist/app.js",
    "dev": "tsx watch src/app.ts",
    "build": "tsc",
    "db:migrate": "sequelize-cli db:migrate",
    "db:migrate:undo": "sequelize-cli db:migrate:undo",
    "db:seed": "sequelize-cli db:seed:all",
    "db:seed:undo": "sequelize-cli db:seed:undo:all",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```
