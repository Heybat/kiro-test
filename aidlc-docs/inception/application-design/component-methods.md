# Component Methods — Event Registration Application

---

## Backend

### AuthController
| Method | Input | Output | Notes |
|---|---|---|---|
| `login(req, res)` | `{ email: string, password: string }` | `{ token: string }` or 401 | Delegates to UserRepository + bcrypt compare |

### EventController
| Method | Input | Output | Notes |
|---|---|---|---|
| `listPublic(req, res)` | query: `page, pageSize, search, dateFrom, dateTo, sortBy, sortOrder` | `{ data: Event[], total, page, totalPages }` | Public, no auth |
| `getById(req, res)` | param: `id` | `Event` with seat counts | Public |
| `adminList(req, res)` | query: `page, pageSize, status, includeDeleted` | `{ data: Event[], total, page, totalPages }` | Admin only |
| `create(req, res)` | `EventCreateDto` | `Event` | Admin only |
| `update(req, res)` | param: `id`, body: `EventUpdateDto` | `Event` | Admin only |
| `softDelete(req, res)` | param: `id` | `{ message: string }` | Admin only, sets deleted_at |

### RegistrationController
| Method | Input | Output | Notes |
|---|---|---|---|
| `register(req, res)` | `RegistrationCreateDto` | `{ registrationCode, eventName, ... }` | Public |
| `adminList(req, res)` | query: `page, pageSize, eventId, search, sortBy, sortOrder` | `{ data: Registration[], total, page, totalPages }` | Admin only |
| `adminGetById(req, res)` | param: `id` | `Registration` | Admin only |
| `cancel(req, res)` | param: `id` | `{ message: string }` | Admin only |
| `resendEmail(req, res)` | param: `id` | `{ message: string }` | Admin only |

### DashboardController
| Method | Input | Output | Notes |
|---|---|---|---|
| `getStats(req, res)` | none | `{ totalEvents, publishedEvents, totalRegistrations, fullyBookedEvents, availableSeats }` | Admin only |

### EventService
| Method | Input | Output | Notes |
|---|---|---|---|
| `getPublishedEvents(filters)` | `EventListFilters` | `PaginatedResult<Event>` | Applies published + future filter |
| `getPublishedEventById(id)` | `number` | `EventWithSeatInfo` or null | Attaches seat counts |
| `createEvent(dto)` | `EventCreateDto` | `Event` | Validates date order |
| `updateEvent(id, dto)` | `number, EventUpdateDto` | `Event` | 404 if not found |
| `softDeleteEvent(id)` | `number` | `void` | Sets paranoid deleted_at |
| `adminGetAllEvents(filters)` | `AdminEventListFilters` | `PaginatedResult<Event>` | All statuses |

### RegistrationService
| Method | Input | Output | Notes |
|---|---|---|---|
| `createRegistration(dto)` | `RegistrationCreateDto` | `RegistrationConfirmation` | Core method — transaction + lock |
| `cancelRegistration(id)` | `number` | `void` | Sets status = CANCELLED |
| `resendConfirmationEmail(id)` | `number` | `void` | Fetches registration + triggers email |
| `generateRegistrationCode()` | none | `string` | UUID v4 or nanoid |

### EmailService
| Method | Input | Output | Notes |
|---|---|---|---|
| `sendConfirmationEmail(registration, event)` | `Registration, Event` | `Promise<void>` | Non-throwing — errors logged |
| `sendAdminNewRegistrationNotification(registration, event)` | `Registration, Event` | `Promise<void>` | Non-throwing |
| `sendAdminFullyBookedNotification(event)` | `Event` | `Promise<void>` | Non-throwing |

### EventRepository
| Method | Input | Output | Notes |
|---|---|---|---|
| `findPublished(filters)` | `EventListFilters` | `{ rows: Event[], count: number }` | Sequelize findAndCountAll |
| `findById(id)` | `number` | `Event` or null | |
| `findByIdWithLock(id, transaction)` | `number, Transaction` | `Event` | SELECT FOR UPDATE |
| `create(data)` | `EventCreateDto` | `Event` | |
| `update(id, data)` | `number, Partial<Event>` | `Event` | |
| `softDelete(id)` | `number` | `void` | paranoid delete |
| `countConfirmedRegistrations(eventId)` | `number` | `number` | |

### RegistrationRepository
| Method | Input | Output | Notes |
|---|---|---|---|
| `create(data, transaction)` | `RegistrationData, Transaction` | `Registration` | Within seat-lock transaction |
| `findById(id)` | `number` | `Registration` with Event | |
| `findAll(filters)` | `RegistrationListFilters` | `{ rows: Registration[], count: number }` | |
| `countConfirmed(eventId, transaction)` | `number, Transaction` | `number` | Within lock transaction |
| `existsByEmailAndEvent(email, eventId)` | `string, number` | `boolean` | Duplicate check |
| `updateStatus(id, status)` | `number, 'CONFIRMED'|'CANCELLED'` | `void` | |

---

## Frontend Services (API Layer)

### apiClient.ts
| Method | Input | Output | Notes |
|---|---|---|---|
| `request<T>(url, options)` | `string, RequestInit` | `Promise<T>` | Base method — attaches JWT, timeout, parses errors |
| `get<T>(url)` | `string` | `Promise<T>` | |
| `post<T>(url, body)` | `string, unknown` | `Promise<T>` | |
| `put<T>(url, body)` | `string, unknown` | `Promise<T>` | |
| `del<T>(url)` | `string` | `Promise<T>` | |

### authApi.ts
| Method | Input | Output | Notes |
|---|---|---|---|
| `login(email, password)` | `string, string` | `Promise<{ token: string }>` | POST /api/auth/login |

### eventsApi.ts
| Method | Input | Output | Notes |
|---|---|---|---|
| `getPublicEvents(filters)` | `EventListFilters` | `Promise<PaginatedResult<Event>>` | GET /api/events |
| `getPublicEventById(id)` | `number` | `Promise<EventDetail>` | GET /api/events/:id |
| `adminGetAllEvents(filters)` | `AdminEventFilters` | `Promise<PaginatedResult<Event>>` | GET /api/admin/events |
| `adminCreateEvent(dto)` | `EventCreateDto` | `Promise<Event>` | POST /api/admin/events |
| `adminUpdateEvent(id, dto)` | `number, EventUpdateDto` | `Promise<Event>` | PUT /api/admin/events/:id |
| `adminDeleteEvent(id)` | `number` | `Promise<void>` | DELETE /api/admin/events/:id |

### registrationsApi.ts
| Method | Input | Output | Notes |
|---|---|---|---|
| `register(dto)` | `RegistrationCreateDto` | `Promise<RegistrationConfirmation>` | POST /api/registrations |
| `adminGetAll(filters)` | `RegistrationListFilters` | `Promise<PaginatedResult<Registration>>` | GET /api/admin/registrations |
| `adminGetById(id)` | `number` | `Promise<Registration>` | GET /api/admin/registrations/:id |
| `adminCancel(id)` | `number` | `Promise<void>` | DELETE /api/admin/registrations/:id |
| `adminResendEmail(id)` | `number` | `Promise<void>` | POST /api/admin/registrations/:id/resend-email |

### dashboardApi.ts
| Method | Input | Output | Notes |
|---|---|---|---|
| `getStats()` | none | `Promise<DashboardStats>` | GET /api/admin/dashboard/stats |
