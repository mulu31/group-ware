# Architecture Rules — GROUPWARE

## 1. Architectural Style
- **Modular Monolithic Backend:** All backend business capabilities reside in `backend/src/modules/<module>/` within a single Express.js application. Do not split into microservices or introduce message brokers/workers unless explicitly required.
- **Independent Frontend & Backend:** `frontend/` and `backend/` have separate `package.json`, dependencies, and dev servers. Do not introduce monorepo workspace tooling (Nx, Turborepo, npm workspaces).

## 2. Module Boundaries & Dependency Direction
- **Layering:** `Routes -> Middleware (Auth/Validation) -> Controllers -> Services -> Repositories/Prisma -> PostgreSQL`.
- Controllers handle HTTP parsing/formatting only; they MUST NOT contain business rules or direct Prisma queries.
- Services own business logic, authorization checks on resources, and transaction boundaries.
- Cross-module communication should go through exported service functions or internal domain events (`backend/src/events/`), never by reaching into another module's internal repository.

## 3. Business Logic Ownership
- **Backend is Authoritative:** Voting thresholds, majority outcomes, version conflict detection, contribution eligibility, weighted scores, percentages, mark distribution, and assessment snapshots MUST be computed exclusively on the backend.
- **Frontend is Presentation:** The React app renders backend state, collects input, and performs UX-only validation.

## 4. Transaction Boundaries
- Wrap multi-step state mutations in `prisma.$transaction(async (tx) => { ... })`:
  - Proposal approval + version check + `ProjectElement` update + `ProjectVersion` creation + `ActivityEvent` + `AuditLog` + `Notification` persistence.
  - Assessment calculation + `AssessmentSnapshot` + `AssessmentResult` persistence + `AuditLog`.
- Persist notification records inside the DB transaction; emit SSE events only **after** the transaction commits.

## 5. Prohibited Shortcuts
- No direct student `PATCH`/`PUT`/`DELETE` endpoints on committed `ProjectElement` content.
- No raw SQL string interpolation.
- No bypassing service-layer validation or authorization in route handlers.
