# Documentation Rules — GROUPWARE

## 1. Living Documents
- `Tasks.md`: Update after every meaningful milestone. Only mark `[x]` after verification passes.
- `README.md`: Keep prerequisites, setup, environment variables, database migration/seed commands, dev startup, and test commands accurate.
- `docs/`: Keep `requirement.md`, `brs.md`, and `design.md` as the baseline; document any resolved ambiguities, API contracts, database notes, or Architecture Decision Records (ADRs) in `docs/`.

## 2. API & Database Documentation
- Document every implemented `/api/v1` endpoint (method, path, auth/role, request schema, response codes).
- Keep `backend/prisma/schema.prisma` cleanly commented for non-obvious constraints and relationships.
- Document `.env.example` in both `backend/` and `frontend/` with clear descriptions (no real secrets).

## 3. Progress Reporting
- At the end of every phase or milestone, summarize:
  - Implemented features and files modified.
  - Database schema/migration changes.
  - Commands and tests executed with exact observed results.
  - Any unresolved decisions, blockers, or next tasks.
