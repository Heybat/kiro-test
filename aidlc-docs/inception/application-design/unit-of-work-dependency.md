# Unit of Work Dependencies

---

## Dependency Matrix

| Unit | Depends On | Type | Notes |
|---|---|---|---|
| backend | SQLite (via Sequelize) | Runtime | Embedded — no separate service needed |
| backend | Nodemailer SMTP | Runtime | External email provider via env vars |
| frontend | backend API | Runtime | HTTP — backend must be running for frontend to work |
| frontend | backend | Build-time | None — frontend is independently buildable |

---

## Inter-Unit Communication

- **Protocol**: HTTP REST
- **Base URL**: Configured via `VITE_API_BASE_URL` env var in frontend (default: `http://localhost:3000`)
- **Auth**: Bearer token in `Authorization` header for admin endpoints
- **Format**: JSON request/response bodies

---

## Deployment Dependency Order

1. Start backend (`npm run start` in `backend/`)
2. Start frontend (`npm run dev` in `frontend/`)

Docker Compose handles this ordering with `depends_on`.

---

## Shared Contracts (No Shared Code)

The two units do NOT share TypeScript code. Type definitions are duplicated in each unit as needed. The API contract is the only interface between them — documented in `requirements.md` Section 6.
