# Testing Rules — GROUPWARE

## 1. Testing Stack
- **Backend Unit & Integration:** Vitest + Supertest (`backend/tests/` and co-located `*.test.ts`).
- **Frontend Component:** Vitest + React Testing Library (`frontend/src/**/*.test.tsx`).
- **End-to-End:** Playwright (`e2e/` or `frontend/e2e/`).

## 2. Required Coverage by Layer
- **Unit Tests:**
  - Strict majority voting calculation (varying group sizes, creator exclusion, impossible-to-pass early rejection).
  - Assessment scoring formula (`S_i`, `P_i`, `M_i`), decimal precision, rounding policy so marks sum accurately, and zero-contribution `REQUIRES_REVIEW` handling.
  - Conflict detection logic.
- **Integration Tests (Supertest + PostgreSQL):**
  - Authentication, session expiration/revocation, and role/group authorization boundaries (401/403).
  - Proposal submission, voting, duplicate vote rejection (409), self-vote rejection (403/422), and atomic commit.
  - Concurrency & integrity: simultaneous votes, double-commit prevention, stale proposal conflict detection, transaction rollback on failure.
  - Contribution validation, assessment calculation, immutable snapshot creation, and reassessment history.
- **Frontend Tests (RTL):**
  - Login form, protected routes, proposal form, voting UI, dashboard states (loading/error/empty/data), and assessment breakdown views.
- **End-to-End Tests (Playwright):**
  - Full lifecycle: Instructor creates group/project/assignment -> Student submits proposal -> Peers vote -> Commit -> Contribution validation -> Assessment calculation & publication -> Student views marks.

## 3. Test Data & Execution Discipline
- Never mock away database transactions when testing transactional integrity or concurrency.
- Use isolated test database/transactions or deterministic cleanup between integration test suites.
- Run tests after every implementation change and report exact pass/fail counts observed in tool output.
