# Unit of Work — Story Map

---

## Story-to-Unit Mapping

| Story | Title | Backend | Frontend |
|---|---|---|---|
| US-001 | Browse Published Events | GET /api/events | EventsPage, EventCard, Pagination |
| US-002 | Search Events by Title | GET /api/events?search= | Search input on EventsPage |
| US-003 | Filter Events by Date | GET /api/events?dateFrom=&dateTo= | Date filter on EventsPage |
| US-004 | View Event Details | GET /api/events/:id | EventDetailPage |
| US-005 | Register for an Event | POST /api/registrations | RegistrationForm |
| US-006 | View Registration Confirmation | (data from POST response) | ConfirmationPage |
| US-007 | Receive Confirmation Email | EmailService.sendConfirmation | N/A (backend only) |
| US-008 | Admin Login | POST /api/auth/login | LoginPage, AuthContext |
| US-009 | View Dashboard Statistics | GET /api/admin/dashboard/stats | DashboardPage |
| US-010 | Create an Event | POST /api/admin/events | EventFormPage (create) |
| US-011 | Update an Event | PUT /api/admin/events/:id | EventFormPage (edit) |
| US-012 | Delete an Event | DELETE /api/admin/events/:id | EventsManagementPage |
| US-013 | View All Events (Admin) | GET /api/admin/events | EventsManagementPage |
| US-014 | View All Registrations | GET /api/admin/registrations | RegistrationsPage |
| US-015 | Cancel a Registration | DELETE /api/admin/registrations/:id | RegistrationsPage |
| US-016 | Resend Confirmation Email | POST /api/admin/registrations/:id/resend-email | RegistrationsPage |
| US-017 | Admin Notification: New Registration | EmailService.sendAdminNewReg | N/A (backend only) |
| US-018 | Admin Notification: Fully Booked | EmailService.sendAdminFullyBooked | N/A (backend only) |

---

## Backend-Only Stories (no frontend component)
- US-007, US-017, US-018 — email side-effects, no UI involvement

## Frontend-Only Stories
- US-006 — confirmation page renders data from registration POST response; no additional API call needed
