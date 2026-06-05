# Event Registration Application

Full-stack event registration system with React frontend and Node.js/Express backend.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS 4, React Router, React Hook Form, TypeScript
- **Backend**: Node.js, Express, Sequelize ORM, SQLite, JWT Auth, Nodemailer, Zod, TypeScript
- **Email**: Nodemailer (SMTP), configurable via environment variables

## Quick Start

### Prerequisites

- Node.js 20+
- npm 9+

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # Edit with your values
npm run db:migrate
npm run db:seed        # Creates admin user: admin@example.com / Admin@123456
npm run dev
```

Backend runs on http://localhost:3000

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173 (proxies /api to backend)

### Docker (Optional)

From the project root:

```bash
docker-compose up --build
```

This starts:
- Backend on port 3000
- MailHog (email catcher) on port 8025 (web UI) and 1025 (SMTP)

## Default Admin Credentials

- Email: `admin@example.com`
- Password: `Admin@123456`

## API Endpoints

### Public
- `GET /api/events` — List published upcoming events (search, filter, pagination)
- `GET /api/events/:id` — Event details
- `POST /api/registrations` — Register for an event

### Auth
- `POST /api/auth/login` — Admin login (returns JWT)

### Admin (requires Bearer token)
- `GET /api/events/admin/events` — List all events
- `POST /api/events/admin/events` — Create event
- `PUT /api/events/admin/events/:id` — Update event
- `DELETE /api/events/admin/events/:id` — Soft delete event
- `GET /api/registrations/admin/registrations` — List registrations
- `GET /api/registrations/admin/registrations/:id` — Registration details
- `DELETE /api/registrations/admin/registrations/:id` — Cancel registration
- `POST /api/registrations/admin/registrations/:id/resend-email` — Resend confirmation
- `GET /api/admin/dashboard/stats` — Dashboard statistics

## Project Structure

```
backend/
├── src/
│   ├── config/          # DB, env, email, logger config
│   ├── controllers/     # Route handlers
│   ├── emails/          # Email service + HTML templates
│   ├── middleware/      # Auth, validation, rate limit, error
│   ├── migrations/      # Sequelize migrations
│   ├── models/          # Sequelize models
│   ├── repositories/    # Data access layer
│   ├── routes/          # Express routers
│   ├── seeders/         # Admin user + sample events
│   ├── services/        # Business logic
│   ├── utils/           # Helpers (pagination, errors, etc.)
│   ├── validators/      # Zod schemas
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point

frontend/
├── src/
│   ├── components/      # Reusable UI components
│   ├── contexts/        # Auth context
│   ├── hooks/           # Custom hooks (toast)
│   ├── layouts/         # Public + Admin layouts
│   ├── pages/           # Page components
│   ├── routes/          # Router config
│   ├── services/        # API client layer
│   └── types/           # TypeScript interfaces
```

## Features

- JWT authentication with rate limiting
- Concurrency-safe seat reservation (SERIALIZABLE transactions)
- Email notifications (registration confirmation, admin alerts)
- Soft delete for events
- Mobile responsive with dark mode support
- Accessible forms with validation
- Pagination, search, and filtering
- Security: Helmet, CORS, Zod validation, bcrypt
