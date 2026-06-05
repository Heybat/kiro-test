# Requirements Verification Questions

Please answer the following questions by filling in the letter choice after each `[Answer]:` tag.
If none of the options match your needs, choose the last option (Other) and describe your preference.
Let me know when you are done.

---

## Question 1
What deployment environment is the primary target for this application?

A) Local development only (Docker Compose for local use)

B) Production-ready cloud deployment (AWS, Azure, GCP)

C) Both — designed for local development with a cloud deployment path

D) Other (please describe after [Answer]: tag below)

[Answer]: A npm run start

---

## Question 2
What is the expected scale for this application at launch?

A) Small — up to a few hundred users and events (personal/team project)

B) Medium — up to a few thousand concurrent users (department/org-wide)

C) Large — enterprise-scale with thousands of concurrent registrations

D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 3
How should the admin account(s) be created?

A) Via database seeder only (hardcoded initial admin in seed data)

B) Via a dedicated admin registration endpoint (protected by a secret key)

C) Both — seed one admin, allow additional admins to be created via API

D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 4
What should happen to registrations when an event is deleted?

A) Hard delete — remove event and cascade-delete all registrations

B) Soft delete only — mark the event as deleted, keep registrations intact

C) Block deletion if the event has registrations (prevent accidental loss)

D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 5
What email provider should be used for Nodemailer?

A) SMTP with environment-variable configuration (generic — works with Gmail, SendGrid, Mailgun, etc.)

B) Ethereal Email for development/testing (auto-created test credentials, no real emails sent)

C) Both — Ethereal for development, configurable SMTP for production

D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 6
Should the public event listing API support pagination?

A) Yes — include page/pageSize pagination on all list endpoints

B) No — return all results (suitable for small datasets)

C) Yes, but only on admin endpoints (admin registrations list); public list returns all

D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 7
What should the default sort order be for the public events listing?

A) Start date ascending (soonest events first)

B) Start date descending (latest events first)

C) Creation date descending (most recently added first)

D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 8
Should the registration cancellation feature be available to end users (public), or only to admins?

A) Admin only — only admins can cancel registrations

B) Public — registered users can cancel using their registration code

C) Both — admins can cancel any registration; users can cancel their own via registration code

D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 9
For the dark mode support, what should the default theme be?

A) Light mode by default, with a toggle for dark mode

B) Dark mode by default, with a toggle for light mode

C) Follow the system/OS preference automatically

D) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 10
Should the CSV export support filtering (e.g., export only registrations for a specific event)?

A) Yes — allow filtering by event before exporting

B) No — always export all registrations

C) Yes — support filtering by event, date range, and status

D) Other (please describe after [Answer]: tag below)

[Answer]: no need for theexports

---

## Question 11 — Security Extension
Should security extension rules be enforced for this project?

A) Yes — enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)

B) No — skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)

C) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 12 — Resiliency Extension
Should the resiliency baseline be applied to this project?

Enabling it applies a set of directional, design-time best practices for building resilient systems derived from the AWS Well-Architected Framework (Reliability Pillar). It covers fault tolerance, high availability, observability, and recoverability.

A) Yes — apply the resiliency baseline as directional best practices and design-time guidance

B) No — skip the resiliency baseline (suitable for PoCs, prototypes, and experimental projects)

C) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 13 — Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with business logic, data transformations, or stateful components)

B) Partial — enforce PBT rules only for pure functions and serialization round-trips

C) No — skip all PBT rules (suitable for simple CRUD applications or thin integration layers)

D) Other (please describe after [Answer]: tag below)

[Answer]: B
