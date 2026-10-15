# Database Rules — GROUPWARE

## 1. PostgreSQL & Prisma Conventions
- Database: PostgreSQL; ORM: Prisma (`backend/prisma/schema.prisma`).
- Use UUID primary keys (`@id @default(uuid())`) for all core entities.
- Use `PascalCase` for Prisma model names and `camelCase` for fields; map table/column names cleanly if needed.
- Always manage schema changes via `prisma migrate dev` (never `db push` in place of migrations for tracked features).

## 2. Relational Integrity & Constraints
- Enforce foreign keys on all relationships.
- Enforce critical uniqueness constraints at the database level:
  - `User.email` unique.
  - `ProposalVote`: `@@unique([proposalId, voterId])` to prevent duplicate voting.
  - `AssessmentResult`: `@@unique([assessmentId, userId])` to prevent duplicate results per assessment.
  - `ContributionRecord.activityEventId` unique (1:1 or explicit link preventing duplicate credit for the same activity).
  - Active `GroupMember`: prevent duplicate active membership for the same `(groupId, userId)`.
- Add indexes on foreign keys, `status` columns, `createdAt` timestamps, and notification `recipientId`/`readAt`.

## 3. Transactions & Concurrency Protection
- Use `prisma.$transaction` for atomic multi-step writes.
- Use optimistic version checks (`baseProjectVersion`, `baseElementVersion`) and atomic conditional updates (`updateMany` with `version` / `status` predicates or `SELECT ... FOR UPDATE`) to prevent:
  - Double-committing a proposal.
  - Stale proposals overwriting newer `ProjectElement` versions.
  - Race conditions during simultaneous voting.

## 4. Historical & Assessment Snapshot Integrity
- Never hard-delete academic records (`Proposal`, `ProposalVote`, `ProjectVersion`, `ContributionRecord`, `ContributionValidation`, `Assessment`, `AssessmentSnapshot`, `AssessmentResult`, `AuditLog`).
- `AssessmentSnapshot` records MUST be immutable once created/published. Reassessment creates a new `Assessment` / `AssessmentSnapshot` with an explicit reason.
- Use `Decimal` (`@db.Decimal(12, 4)` or appropriate precision) for units, weights, scores, percentages, and marks — never `Float`.
