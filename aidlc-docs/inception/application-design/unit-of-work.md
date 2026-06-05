# Units of Work — Event Registration Application

---

## Decomposition Strategy

The application decomposes into **2 units of work** — one per independently runnable package. Each unit has its own `package.json`, build pipeline, development server, and test suite.

---

## Unit 1 — Backend

| Attribute | Value |
|---|---|
| **Name** | `backend` |
| **Directory** | `backend/` |
| **Runtime** | Node.js + Express + TypeScript |
| **Package Manager** | npm |
| **Entry Point** | `src/app.ts` |
| **Start Command** | `npm run start` (production) / `npm run dev` (development) |

### Scope
- Express application with all REST API endpoints
- Sequelize ORM with SQLite database
- JWT authentication
- Nodemailer email service
- Zod validation, Helmet, CORS, rate limiting
- Sequelize migrations and seeders

### Directory Structure
```
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── migrations/
│   ├── seeders/
│   ├── routes/
│   ├── services/
│   ├── repositories/
│   ├── utils/
│   ├── validators/
│   ├── emails/
│   └── app.ts
├── package.json
├── tsconfig.json
├── .env.example
└── database.sqlite (generated at runtime)
```

### Stories Covered
US-001 (API), US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-016, US-017, US-018

---

## Unit 2 — Frontend

| Attribute | Value |
|---|---|
| **Name** | `frontend` |
| **Directory** | `frontend/` |
| **Runtime** | Browser (React 19 + Vite) |
| **Package Manager** | npm |
| **Entry Point** | `src/App.tsx` |
| **Start Command** | `npm run dev` (development) / `npm run build` (production build) |

### Scope
- React 19 application with React Router
- Tailwind CSS 4 via @tailwindcss/vite plugin
- React Hook Form for registration form
- Native Fetch API via typed apiClient
- All public pages (Home, Events, Event Detail, Confirmation)
- All admin pages (Login, Dashboard, Events, Event Form, Registrations)
- Dark mode (OS preference), responsive layout, toast notifications, error boundaries

### Directory Structure
```
frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── routes/
│   ├── hooks/
│   ├── contexts/
│   ├── services/
│   ├── types/
│   ├── utils/
│   └── App.tsx
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.example
```

### Stories Covered
US-001 through US-018 (UI side of all stories)

---

## Construction Order

Unit 1 (Backend) is built first — the frontend depends on the backend API being defined. The frontend can be developed in parallel once the API contracts are established, but backend comes first in the per-unit construction loop.

| Order | Unit | Reason |
|---|---|---|
| 1 | backend | API contracts must be defined first; seed data needed for frontend dev |
| 2 | frontend | Consumes backend API; can mock during development |
