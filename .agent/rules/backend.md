# Backend Rules — GROUPWARE

## 1. Express Application Structure
- Language: **TypeScript** (`strict: true`, ES Modules).
- Entry points: `backend/src/server.ts` (HTTP server startup) and `backend/src/app.ts` (Express app factory for testing with Supertest).
- Modules live in `backend/src/modules/<name>/` with:
  - `<name>.routes.ts`
  - `<name>.controller.ts`
  - `<name>.service.ts`
  - `<name>.validator.ts` (Zod schemas)
  - `<name>.repository.ts` (when query complexity warrants it)
  - `<name>.constants.ts` (when needed)

## 2. REST API & Response Conventions
- Prefix all API routes with `/api/v1`.
- Health check endpoint: `GET /api/v1/health` (verifies server and PostgreSQL connectivity).
- Standard response envelopes:
  - Success: `{ success: true, message: "...", data: ... }`
  - Error: `{ success: false, message: "...", error: { code: "..." } }`
  - Validation error: `{ success: false, message: "Validation failed.", errors: [{ field, message }] }`
- Use standard HTTP status codes: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`.

## 3. Request Validation & Error Handling
- Validate `body`, `params`, and `query` with Zod middleware before controllers run.
- Wrap async route handlers or use Express 5 / `asyncHandler` so all errors flow to the centralized error middleware.
- Never leak stack traces, SQL errors, or internal paths in production responses.

## 4. Authentication & Authorization Middleware
- `requireAuth`: Verifies valid, non-expired server-side session cookie and active user account (`status === 'ACTIVE'`).
- `requireRole(...roles)`: Enforces global role (`SYSTEM_ADMIN`, `INSTRUCTOR`, `STUDENT`).
- Resource-level authorization (group membership, project association, instructor ownership) MUST be enforced inside the service layer.

## 5. Business-Rule Enforcement
- **Proposals:** Verify group membership, project active status, and `baseProjectVersion` on submission.
- **Voting:** Verify voter is an active group member, is NOT the proposal creator, has not already voted, and proposal is `PENDING`. Evaluate strict majority (`approvals > eligibleVoters / 2`) after each vote.
- **Commit:** Execute atomically inside a transaction with optimistic/row-level version checks; mark `CONFLICTED` if stale.
- **Contributions:** Generate `ActivityEvent` and `ContributionRecord` only from trusted backend operations, never from client claims.
