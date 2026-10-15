# Security Rules — GROUPWARE

## 1. Authentication & Session Security
- Hash passwords with `argon2` (Argon2id) or `bcrypt` (cost >= 12). Never store or log plaintext passwords.
- Use server-side `Session` records with cryptographically random tokens stored in `HttpOnly`, `SameSite=Lax` (or `Strict`), `Secure` (in production) cookies.
- Enforce session expiration and explicit revocation on logout / password change / account deactivation.
- Return generic authentication error messages on login failure (do not reveal whether email or password was wrong).

## 2. Authorization Boundaries
- Every protected endpoint MUST verify:
  1. Valid authenticated session and active user status.
  2. Global role (`SYSTEM_ADMIN`, `INSTRUCTOR`, `STUDENT`).
  3. Resource-level ownership or active group membership.
- Students may ONLY view/act on groups, projects, proposals, and assessments they belong to.
- Instructors may manage groups/projects/assignments/assessments they own or are authorized to oversee.
- Group Leader is a coordination designation only and MUST NOT bypass peer approval.

## 3. Input Validation & Injection Prevention
- Validate all request `body`, `params`, and `query` with Zod schemas on the backend.
- Use Prisma parameterized queries; never concatenate untrusted input into raw SQL.
- Sanitize or safely render user-generated text to prevent XSS.
- Configure CORS strictly to `FRONTEND_URL` with `credentials: true` and apply `helmet` security headers.
- Protect state-changing cookie-authenticated endpoints against CSRF.

## 4. Domain-Specific Protections
- **Proposal Integrity:** Reject direct edits to committed project elements; enforce creator-exclusion and single-vote rules.
- **Contribution & Grade Integrity:** Reject client-supplied contribution scores or grades; generate `ActivityEvent`s only from trusted backend workflows; prevent non-instructors from validating contributions or publishing assessments.
- **Audit Logging:** Record authentication, admin actions, membership changes, proposal submissions/votes/commits, validation decisions, policy changes, publications, and overrides in append-only `AuditLog`.
- **Rate Limiting:** Apply rate limits to `/auth/login` and sensitive mutation endpoints.
