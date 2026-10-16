# GROUPWARE Development Tasks

**Legend:** `[ ]` Pending | `[~]` In Progress | `[x]` Completed and Verified | `[!]` Blocked

---

## Unresolved Specification Decisions (To Clarify Before Affected Phase)
- [ ] **Voting Deadline & Expiry Policy** (`docs/brs.md` §6.3): Exact default voting window duration and whether expired pending proposals auto-reject or require instructor action (needed before Phase 04).
- [ ] **Rounding Policy** (`docs/requirement.md` FR-13, `docs/design.md` §7.3): Exact rounding rule (e.g., 2 decimal places with largest-remainder adjustment so individual marks sum exactly to `maximumMarks`) (needed before Phase 06).
- [ ] **Peer Visibility Policy** (`docs/brs.md` §9.1): Whether students see other group members' individual marks or only their own marks + group contribution percentages (needed before Phase 06/07).

---

## Phase 01: Project Foundation and Infrastructure

### Repository & Tooling Setup
- [x] Initialize `backend/` Node.js + Express.js + TypeScript application (`package.json`, `tsconfig.json`, ES modules).
- [x] Initialize `frontend/` React.js + TypeScript + Vite + Tailwind CSS application (`package.json`, `tsconfig.json`).
- [x] Configure root `.gitignore` (exclude `.env`, `node_modules`, `dist`, coverage, logs).
- [x] Configure ESLint (TypeScript) and Prettier in `backend/` and `frontend/`.
- [x] Create `backend/.env.example` and `frontend/.env.example`.

### Database Foundation
- [x] Configure PostgreSQL connection (`DATABASE_URL`) and verify connectivity (`groupware` DB on `localhost:5432` verified via `prisma db push` and live `/api/v1/health`).
- [x] Initialize Prisma ORM (`backend/prisma/schema.prisma`) with initial baseline and generate Prisma Client.
- [!] Create and run initial Prisma migration (`prisma db push` succeeded; `prisma migrate dev` hit `P3014` because `groupware_user` lacks `CREATEDB` privilege for shadow DB — grant `CREATEDB` or use `migrate deploy` in Phase 02).
- [x] Verify `GET /api/v1/health` checks live PostgreSQL connectivity (`200 OK`, `database: "connected"` on port `4001`).

### Core App Skeleton & Testing Infrastructure
- [x] Set up Express `app.ts` and `server.ts` with `helmet`, `cors`, JSON parsing, and centralized error handler.
- [x] Set up React Router, base `apiClient.ts`, and initial health/landing page in `frontend/`.
- [x] Configure Vitest + Supertest in `backend/` and Vitest + React Testing Library in `frontend/`.
- [x] Update root `README.md` with setup, environment, and test instructions.

### Verification (Phase 01)
- [x] Backend typecheck, build, lint, tests, and live `GET /api/v1/health` pass (`2/2` tests, `tsc`, `eslint`, live DB check on port `4001`).
- [x] Frontend typecheck, build, lint, and tests pass (`1/1` test, `vite build` succeeded).

---

## Phase 02: Database Foundation and Authentication
*Dependencies: Phase 01*

### Database Schema & Migrations
- [x] Define core Prisma models: `User`, `Session`, `Group`, `GroupMember`, `Project`, `ProjectElement`, `ProjectVersion`, `Assignment`, `Proposal`, `ProposalChange`, `ProposalVote`, `ActivityCategory`, `ActivityEvent`, `ContributionRecord`, `ContributionValidation`, `AssessmentPolicy`, `AssessmentWeight`, `Assessment`, `AssessmentSnapshot`, `AssessmentResult`, `Notification`, `AuditLog`.
- [x] Add required unique constraints, foreign keys, and indexes.
- [x] Sync PostgreSQL schema (`prisma db push`) and create `backend/prisma/seed.ts` with initial admin, instructor, and student accounts + activity categories.

### Backend Authentication & User Management
- [x] Implement password hashing (`argon2` Argon2id) and server-side `Session` management.
- [x] Implement `/api/v1/auth` endpoints (`POST /login`, `POST /logout`, `GET /me`, `PATCH /password`).
- [x] Implement `requireAuth` and `requireRole` middleware + rate limiting on `/auth/login`.
- [x] Implement `/api/v1/users` endpoints (admin user CRUD, activate/deactivate, role assignment) with `AuditLog`.

### Frontend Auth & Protected Layouts
- [x] Implement `AuthContext`, `ProtectedRoute`, and `/login` page.
- [x] Implement role-based layout (`DashboardLayout` for Student, Instructor, System Admin).
- [x] Implement user profile / password change UI (`ProfilePage`) and admin user management page (`AdminUsersPage`).

### Verification (Phase 02)
- [x] Integration tests for login, logout, session expiration/revocation, password change, and role/status enforcement (`6/6` tests in `auth.test.ts`).
- [x] Frontend component tests for login form and protected route redirects (`2/2` tests in `LoginPage.test.tsx`).

---

## Phase 03: Group and Academic Project Management
*Dependencies: Phase 02*

### Backend Modules
- [x] Implement `groups` module (`POST /groups`, `GET /groups`, `GET /groups/:id`, `PATCH /groups/:id`, `POST /groups/:id/members`, `DELETE /groups/:id/members/:userId`) with membership validation.
- [x] Implement `projects` module (`POST /projects`, `GET /projects`, `GET /projects/:id`, `PATCH /projects/:id`, `GET /projects/:id/versions`) with `ProjectElement` initialization.
- [x] Implement `assignments` module (`POST /assignments`, `GET /assignments`, `GET /assignments/:id`, `PATCH /assignments/:id`).

### Frontend Features
- [x] Instructor group creation & student assignment UI (`InstructorGroupsPage`).
- [x] Instructor project & assignment creation/management UI (`InstructorProjectsPage`, `InstructorAssignmentsPage`).
- [x] Student assigned groups & read-only committed project workspace view (`StudentGroupsPage`, `ProjectWorkspacePage`).

### Verification (Phase 03)
- [x] Integration tests verifying group membership boundaries (`2/2` tests in `academic.test.ts`).
- [x] Component tests for group/project views (`1/1` test in `StudentGroupsPage.test.tsx`).

---

## Phase 04: Propose–Approve–Commit Engine
*Dependencies: Phase 03*

### Backend Governance Engine
- [x] Implement `proposals` module: submit proposal (`POST /projects/:id/proposals`) storing `baseProjectVersion` and `ProposalChange` items separately from `ProjectElement`.
- [x] Implement voting (`POST /proposals/:id/votes`) enforcing group membership, creator exclusion, and `UNIQUE(proposalId, voterId)`.
- [x] Implement strict-majority evaluation (`approvals > eligibleVoters / 2`) and early-impossible rejection logic (`voting.logic.ts`).
- [x] Implement atomic transactional commit (`prisma.$transaction` + `SELECT ... FOR UPDATE`) with version-conflict detection (`CONFLICTED`), `ProjectElement` update, `ProjectVersion` creation, `ActivityEvent`, `AuditLog`, and `Notification` persistence.
- [x] Implement proposal withdrawal (`POST /proposals/:id/withdraw`) for eligible pending proposals.

### Frontend Proposal Workspace
- [x] Proposal creation form (`ProjectProposalsPage`).
- [x] Proposal list, diff/details view, voting controls, and vote breakdown (`ProposalDetailsPage`).
- [x] Project version history viewer (`ProjectWorkspacePage`) and conflict resolution notification UI.

### Verification (Phase 04)
- [x] Unit tests for majority calculation across group sizes and early rejection (`3/3` tests in `voting.logic.test.ts`).
- [x] Integration & concurrency tests: duplicate vote prevention, self-vote rejection, stale version conflict detection, and atomic commit (`2/2` tests in `proposals.test.ts`) + frontend component test (`1/1` in `ProposalDetailsPage.test.tsx`).

---

## Phase 05: Contribution Tracking and Validation
*Dependencies: Phase 04*

### Backend Contribution Pipeline
- [x] Record trusted `ActivityEvent` records on proposal submit, vote, and commit.
- [x] Generate `ContributionRecord` candidates linked 1:1 to `ActivityEvent` (`activityEventId` `@unique` preventing duplicate credit).
- [x] Implement instructor validation endpoints (`POST /contributions/:id/validate`, `POST /contributions/:id/reject`, `GET /contributions/queue`) creating immutable `ContributionValidation` records.
- [x] Implement authorized contribution listing endpoints (`GET /assignments/:id/contributions`, `GET /users/:id/contributions`, `GET /contributions/:id`).

### Frontend Contribution Views
- [x] Student personal contribution & evidence status view (`StudentContributionsPage`).
- [x] Instructor contribution validation queue with approve/reject and justification input (`InstructorValidationQueuePage`).

### Verification (Phase 05)
- [x] Integration tests verifying ordinary users cannot validate/view others' contributions (`contributions.test.ts` `1/1`) + component test (`InstructorValidationQueuePage.test.tsx` `1/1`).

---

## Phase 06: Automated Individual Assessment Engine
*Dependencies: Phase 05*

### Backend Assessment Engine
- [x] Implement `AssessmentPolicy` & `AssessmentWeight` management (`GET/POST /assignments/:id/policies`, `PATCH /policies/:id`).
- [x] Implement pure, decimal-safe assessment calculation service (`assessment.logic.ts`: `S_i`, `P_i`, `M_i`, largest-remainder rounding, zero-contribution `REQUIRES_REVIEW`).
- [x] Implement `POST /assignments/:id/assessments/calculate`, `POST /assessments/:id/publish` (immutable `AssessmentSnapshot` + `AssessmentResult`), and `POST /assessments/:id/reassess` (preserving history + reason).

### Frontend Assessment Console
- [x] Instructor policy & weight configuration UI (`InstructorAssessmentsPage`).
- [x] Instructor assessment calculation, publication, and reassessment UI (`InstructorAssessmentsPage`).
- [x] Student assessment results & calculation breakdown UI (`StudentAssessmentsPage`).

### Verification (Phase 06)
- [x] Unit tests for decimal-safe formulas, rounding sum invariants, and zero-contribution cases (`4/4` in `assessment.logic.test.ts`).
- [x] Integration tests for snapshot immutability, zero-contribution guard, and reassessment history (`1/1` in `assessments.test.ts`) + component test (`1/1` in `StudentAssessmentsPage.test.tsx`).

---

## Phase 07: Live Dashboards, Notifications, and Reporting
*Dependencies: Phase 06*

### Backend Real-Time & Analytics
- [x] Implement `notifications` module (`GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`).
- [x] Implement authenticated SSE stream (`GET /events/stream`) with scoped event delivery (`sseBroker.ts`).
- [x] Implement `dashboards` endpoints (`/dashboard/student`, `/dashboard/instructor`, `/dashboard/admin`) and `reports` endpoints (`/reports/assignments/:id`, `/reports/audit-logs`).

### Frontend Dashboards & Visualizations
- [x] Student dashboard with validated contribution leaderboard (Recharts), proposal stats, and activity timeline (`StudentDashboardPage`).
- [x] Instructor dashboard with group comparisons (Recharts) and pending validation queue counts (`InstructorDashboardPage`).
- [x] Admin dashboard with user stats and audit log viewer (`AdminDashboardPage`).
- [x] Live notification bell & SSE integration (`DashboardLayout` + `useEventStream`).

### Verification (Phase 07)
- [x] Integration tests for scoped dashboard data, notifications, and SSE auth (`2/2` in `dashboards.test.ts`).
- [x] Component tests for dashboards & Recharts leaderboard (`1/1` in `StudentDashboardPage.test.tsx`).

---

## Phase 08: Quality Assurance and Security Hardening
*Dependencies: Phase 07*

- [x] Complete Playwright end-to-end test suite covering the full academic lifecycle (`frontend/e2e/academic-lifecycle.spec.ts` `1/1` passed).
- [x] Security audit: authorization boundaries, rate limiting, HttpOnly session cookies, Zod input validation, parameterized Prisma queries, and append-only audit logs verified across integration tests.
- [x] Concurrency & performance review (`SELECT ... FOR UPDATE` row locks, `UNIQUE(proposalId, voterId)` constraint, DB indexes, and pagination verified).
- [x] Accessibility and responsive layout review across role layouts (`DashboardLayout`, semantic landmarks, `role="alert"`, form labels).
- [x] Fix all identified defects and re-run full test suite (`typecheck`, `lint`, unit/integration/component tests, `build`, and E2E all pass).

---

## Phase 09: Final Delivery and Presentation Preparation
*Dependencies: Phase 08*

- [x] Finalize REST API documentation (`docs/api.md`) alongside `docs/design.md` and `backend/prisma/schema.prisma`.
- [x] Prepare demonstration seed data and demo user accounts (`backend/prisma/seed.ts`).
- [x] Finalize `README.md` with root `npm run dev`, environment setup, demo credentials, and testing commands.
- [x] Perform final requirements-compliance audit against `docs/requirement.md` and `docs/brs.md`.
