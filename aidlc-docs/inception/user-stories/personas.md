# User Personas — Event Registration Application

---

## Persona 1: Public Event Attendee

**Name**: Alex Chen
**Role**: Public / Unauthenticated User
**Description**: Alex is a professional looking to attend industry events. They discover events through word-of-mouth or a shared link, browse the event listing, and complete a registration independently without needing an account.

### Characteristics
- Not authenticated — has no login credentials
- Accesses the application via a web browser (desktop or mobile)
- Motivated by finding relevant upcoming events and securing a spot
- Expects a fast, simple registration experience
- Relies on email confirmation as proof of registration

### Goals
- Find upcoming published events quickly
- Get full event details before committing to register
- Register for an event in a single, frictionless flow
- Receive immediate confirmation with all relevant details

### Pain Points
- Discovering an event is fully booked after spending time on the form
- Not receiving a confirmation email
- Confusing error messages when registration fails
- Poor mobile experience

### User Journey
1. Land on home page → browse upcoming events
2. Search/filter events by title or date
3. Click into an event → view full details and seat availability
4. Fill in registration form
5. Submit → receive on-screen confirmation + confirmation email

### Relevant Stories
US-001 through US-010

---

## Persona 2: Event Administrator

**Name**: Jordan Rivera
**Role**: Authenticated Administrator (ADMIN role)
**Description**: Jordan is an internal staff member responsible for creating and managing events, monitoring registrations, and keeping the event calendar up to date. Jordan accesses the admin panel daily and needs reliable CRUD tools and dashboard visibility.

### Characteristics
- Authenticated via JWT (email + password login)
- Accesses admin panel via desktop browser primarily
- Responsible for the full event lifecycle: draft → publish → close
- Monitors seat capacity and responds to fully booked events
- Handles registration issues (resend emails, cancel registrations)

### Goals
- Create and publish events quickly with all required details
- Monitor registration counts and seat availability at a glance
- Manage registrations (cancel, resend confirmation) efficiently
- Get notified automatically when events fill up

### Pain Points
- Accidentally publishing a draft with wrong dates
- No visibility into registration volume without manual counting
- Having to manually follow up with attendees who missed their confirmation email

### User Journey
1. Log in to admin panel
2. View dashboard statistics
3. Create / edit / publish events
4. Monitor registrations per event
5. Handle registration issues (cancel, resend email)
6. Receive email alerts for new registrations and fully booked events

### Relevant Stories
US-011 through US-030

---

## Persona Summary

| Attribute | Public Attendee (Alex) | Administrator (Jordan) |
|---|---|---|
| Authentication | None (public) | JWT login required |
| Primary Device | Mobile + Desktop | Desktop |
| Key Workflow | Browse → Register → Confirm | Login → Manage → Monitor |
| Data Access | Published events only | All events + all registrations |
| Story Range | US-001 – US-010 | US-011 – US-030 |
