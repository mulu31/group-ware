# AGENTS.md — GROUPWARE Universal Engineering Instructions

## 1. Project Identity and Objectives

**Project:** GROUPWARE – The Remote Collaboration, Accountability & Automated Assessment Engine  
**Institution:** Ambo University, Department of Information Technology  
**Objective:** Deliver a secure, maintainable, competition-quality web platform that solves the free-rider problem in academic group projects through:

1. **Pillar 1 — Propose–Approve–Commit Governance:** Students cannot directly overwrite committed project data. All modifications go through proposals, peer review, strict-majority voting (excluding the proposal creator), version-conflict checks, and atomic PostgreSQL transactions.
2. **Pillar 2 — Automated Individual Assessment:** The backend records meaningful activities, separates raw activity from evidence-validated contribution, calculates weighted individual scores, percentages, and assignment marks using decimal-safe arithmetic, and preserves immutable assessment snapshots.
3. **Live Team Portal & Reporting:** Role-appropriate dashboards (Student, Instructor, System Admin) powered by authoritative backend calculations, Server-Sent Events (SSE), and exportable/traceable audit records.

---

## 2. Approved Technology Stack (Non-Negotiable)

Do not replace or introduce competing frameworks for these core technologies:

- **Frontend (`frontend/`):** React.js (TypeScript `.tsx`/`.ts`), Tailwind CSS, React Router, Fetch API (or Axios), Recharts, Vite.
- **Backend (`backend/`):** Node.js, Express.js (TypeScript `.ts`, modular monolithic REST API), Prisma ORM, Zod validation, Argon2 or bcrypt password hashing, server-side HTTP-only session cookies.
- **Database:** PostgreSQL with Prisma schema & migrations, relational integrity, transactions, row-level/optimistic concurrency controls, and justified JSONB columns.
- **Testing:** Vitest, Supertest (backend integration), React Testing Library (frontend components), Playwright (end-to-end).
- **Code Quality:** ESLint and Prettier.

---

## 3. Repository Structure

Maintain independent `frontend/` and `backend/` applications (no monorepo workspace tooling):

```text
GROUPWARE/
├── frontend/          # Independent React + Vite + Tailwind application
├── backend/           # Independent Node.js + Express + Prisma API
├── docs/              # Approved specifications (requirement.md, brs.md, design.md, etc.)
├── .agent/rules/      # Domain-specific agent engineering rules
├── AGENTS.md          # Universal project engineering instructions (this file)
├── GEMINI.md          # Gemini-specific operating instructions
├── Tasks.md           # Authoritative implementation roadmap and progress tracker
└── README.md          # Project setup, architecture, and runbook
```

---

## 4. Documentation Authority Hierarchy

When resolving requirements or design questions, follow this strict order:

1. Explicit user and instructor-approved constraints.
2. Approved project & business requirements (`docs/requirement.md`, `docs/brs.md`).
3. Approved technical design (`docs/design.md`).
4. Other project documentation (`docs/*.md`, `.agent/rules/*.md`).
5. Engineering judgment for unspecified implementation details.

If documents conflict, document the conflict and proposed resolution before implementing affected functionality. Never invent grading policies, voting rules, or academic requirements.

---

## 5. Architecture Principles

- **Modular Monolith:** Organize backend into self-contained business modules (`auth`, `users`, `groups`, `projects`, `assignments`, `proposals`, `contributions`, `assessments`, `notifications`, `dashboards`, `reports`, `audit`) under `backend/src/modules/`.
- **Backend Authority:** All voting outcomes, version conflict checks, contribution validations, scores, percentages, marks, and authorization checks MUST execute on the backend.
- **Transaction Integrity:** Proposal commitment, vote evaluation triggering commit, assessment publication, and audit/event persistence must use `prisma.$transaction`. Never perform external network I/O inside a database transaction.
- **Separation of Concerns:** Keep HTTP controllers thin; place domain logic in services; encapsulate complex queries in repositories where helpful.

---

## 6. Coding Conventions

- Use TypeScript with ES Modules (`import`/`export`) consistently in both `frontend/` and `backend/`.
- Keep `strict: true` in `tsconfig.json`; avoid `any` unless explicitly justified.
- Follow 2-space indentation, single quotes/semicolons per Prettier/ESLint config, and meaningful names.
- Keep functions small, single-purpose, and shallowly nested; use early returns.
- Preserve existing comments and docstrings unrelated to your changes.
- Avoid duplicate logic: extract shared helpers in `utils/` or `services/`.

---

## 7. Backend, Frontend, and Database Standards

- **Backend:** Versioned REST API under `/api/v1`. Validate all inputs with Zod. Return standardized JSON envelopes (`{ success, message, data }` or `{ success, message, error/errors }`). Never expose stack traces or secrets.
- **Frontend:** Feature-based organization under `frontend/src/features/`. Global reusable UI under `frontend/src/components/`. Handle loading, error, and empty states explicitly. Enforce accessible forms and responsive layouts.
- **Database:** Use UUID primary keys, explicit foreign keys, unique constraints (e.g., `UNIQUE(proposalId, voterId)` on `ProposalVote`), indexes on foreign keys and query paths, and soft/historical preservation instead of hard-deleting academic or audit records. Use `Decimal` (not JS `number` floats) for contribution units, weights, scores, percentages, and marks.

---

## 8. Security Requirements

- Hash passwords with Argon2id or bcrypt; never store plaintext passwords.
- Authenticate via HTTP-only, `SameSite` session cookies backed by server-side `Session` records with expiration and revocation.
- Enforce both **role-based** (`SYSTEM_ADMIN`, `INSTRUCTOR`, `STUDENT`) and **resource/membership-based** authorization on every protected endpoint.
- Apply rate limiting on authentication and sensitive endpoints.
- Prevent SQL injection (Prisma parameterized queries), XSS, and CSRF.
- Audit logs must be append-only for normal operations.

---

## 9. Testing & Verification Requirements

- Every phase and feature requires automated verification before marking complete in `Tasks.md`:
  - Unit tests (Vitest) for pure business logic (voting majority, assessment math, rounding, validation rules).
  - Integration tests (Vitest + Supertest) for API contracts, auth boundaries, transactions, and concurrency conflicts.
  - Component tests (Vitest + React Testing Library) for key UI forms, voting, and dashboards.
  - End-to-end tests (Playwright) for full academic workflows.
- Never treat app startup alone as proof of correctness.

---

## 10. Error Handling & Git Expectations

- Use centralized Express error-handling middleware mapping domain errors (`ValidationError`, `AuthenticationError`, `AuthorizationError`, `NotFoundError`, `ConflictError`, `BusinessRuleError`) to appropriate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`).
- Keep `.env` files and secrets out of Git via `.gitignore`; always maintain `.env.example` templates.
- Make focused, incremental commits per verified milestone.

---

## 11. Definition of Done

A task or feature is complete ONLY when:
1. Documented requirements and business rules are satisfied.
2. Backend business logic, validation, authorization, and transactions are implemented.
3. Frontend UI handles all states cleanly and connects to real backend APIs.
4. Automated tests covering the feature pass after the final edit.
5. `Tasks.md` and relevant documentation are updated accurately.

---

## 12. Prohibited Implementation Practices

- Allowing students to directly mutate committed `ProjectElement` records without a proposal.
- Letting proposal creators vote on their own proposals under the initial voting policy.
- Counting raw activity events directly as academic grades without evidence validation.
- Using floating-point (`Number`) arithmetic as the authoritative grading calculation.
- Silently overwriting published assessment snapshots or newer project versions.
- Putting authoritative authorization or grading logic in the frontend.
- Marking unverified or untested tasks as `[x]` in `Tasks.md`.
- Claiming files, endpoints, migrations, or test results exist without verifying them.
