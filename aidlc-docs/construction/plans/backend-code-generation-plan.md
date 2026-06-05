# Backend Code Generation Plan

## Unit Context
- **Unit**: backend
- **Location**: `backend/` (workspace root)
- **Stories**: US-001 through US-018 (backend side)

## Steps

- [x] Step 1: Project scaffold (package.json, tsconfig, .env.example, folder structure)
- [x] Step 2: Config files (database, logger, email, env validation)
- [x] Step 3: Sequelize models (User, Event, Registration)
- [x] Step 4: Migrations and seeders
- [x] Step 5: Utility functions (errors, registrationCode, seatCalculator)
- [x] Step 6: Validators (Zod schemas)
- [x] Step 7: Repositories (EventRepository, RegistrationRepository, UserRepository)
- [x] Step 8: Email templates + EmailService
- [x] Step 9: Services (EventService, RegistrationService)
- [x] Step 10: Middleware (auth, role, validate, rateLimit, requestId, error)
- [x] Step 11: Controllers (AuthController, EventController, RegistrationController, DashboardController)
- [x] Step 12: Routes
- [x] Step 13: app.ts entry point
- [x] Step 14: Tests (Vitest unit + integration + PBT)
- [x] Step 15: Docker files + README
