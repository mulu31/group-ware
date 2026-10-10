# GROUPWARE REST API Reference (`/api/v1`)

All responses use standardized JSON envelopes:
- **Success:** `{ "success": true, "message": "...", "data": { ... } }`
- **Error:** `{ "success": false, "message": "...", "error": { "code": "..." } }`
- **Validation Error:** `{ "success": false, "message": "Validation failed.", "errors": [{ "field": "...", "message": "..." }] }`

Authentication uses `HttpOnly`, `SameSite=Lax` session cookies (`gw_session`) backed by server-side `Session` records.

---

## 1. Health & Events
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Verifies API and PostgreSQL connectivity |
| `GET` | `/api/v1/events/stream` | Authenticated | Server-Sent Events (SSE) stream for live updates |

## 2. Authentication (`/api/v1/auth`)
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `POST` | `/auth/login` | Public (rate-limited) | Authenticates user and sets `gw_session` cookie |
| `POST` | `/auth/logout` | Authenticated | Revokes current session and clears cookie |
| `GET` | `/auth/me` | Authenticated | Returns current authenticated user profile |
| `PATCH` | `/auth/password` | Authenticated | Updates password and revokes other active sessions |

## 3. Users (`/api/v1/users`)
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/users` | `SYSTEM_ADMIN`, `INSTRUCTOR` (students only) | Paginated user listing |
| `POST` | `/users` | `SYSTEM_ADMIN` | Creates user account with Argon2id password hash |
| `GET` | `/users/:id` | `SYSTEM_ADMIN` | Retrieves user details |
| `PATCH` | `/users/:id` | `SYSTEM_ADMIN` | Updates user profile/role/status (revokes sessions on deactivation) |
| `GET` | `/users/:id/contributions` | `SYSTEM_ADMIN`, `INSTRUCTOR`, or self `STUDENT` | Lists contribution records for user |

## 4. Groups, Projects & Assignments
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET/POST` | `/groups` | Auth / `INSTRUCTOR`, `SYSTEM_ADMIN` | List accessible groups / create group |
| `GET/PATCH` | `/groups/:id` | Member or `INSTRUCTOR`, `SYSTEM_ADMIN` | View group / update group |
| `POST` | `/groups/:id/members` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Assign `STUDENT` to group |
| `DELETE` | `/groups/:id/members/:userId` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Soft-remove member (`leftAt`) |
| `GET/POST` | `/projects` | Auth / `INSTRUCTOR`, `SYSTEM_ADMIN` | List accessible projects / create project + v1 |
| `GET/PATCH` | `/projects/:id` | Member / `INSTRUCTOR`, `SYSTEM_ADMIN` | View workspace / update permitted metadata |
| `GET` | `/projects/:id/versions` | Member or `INSTRUCTOR`, `SYSTEM_ADMIN` | View committed `ProjectVersion` history |
| `GET/POST` | `/assignments` | Auth / `INSTRUCTOR`, `SYSTEM_ADMIN` | List / create assignment with `maximumMarks` |
| `GET/PATCH` | `/assignments/:id` | Member / `INSTRUCTOR`, `SYSTEM_ADMIN` | View / update assignment |

## 5. Propose–Approve–Commit (`/api/v1/proposals`)
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET/POST` | `/projects/:id/proposals` | Group Member | List proposals / submit changeset proposal |
| `GET` | `/proposals/:id` | Member or `INSTRUCTOR`, `SYSTEM_ADMIN` | View proposal diff, votes, and voting summary |
| `POST` | `/proposals/:id/votes` | Eligible Group Member (not creator) | Cast `APPROVE` or `REJECT` vote; triggers atomic commit or `CONFLICTED` / `REJECTED` |
| `POST` | `/proposals/:id/withdraw` | Proposal Creator | Withdraw `PENDING` proposal |

## 6. Contributions & Validation (`/api/v1/contributions`)
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/assignments/:id/contributions` | Member or `INSTRUCTOR`, `SYSTEM_ADMIN` | List contributions for assignment |
| `GET` | `/contributions/queue` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Instructor validation queue |
| `GET` | `/contributions/:id` | Member or `INSTRUCTOR`, `SYSTEM_ADMIN` | Retrieve single contribution & validation history |
| `POST` | `/contributions/:id/validate` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Record immutable `ContributionValidation` (`APPROVED`/`REJECTED`/`NEEDS_REVIEW`) |
| `POST` | `/contributions/:id/reject` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Convenience endpoint to reject contribution |

## 7. Automated Assessments (`/api/v1/assessments`, `/api/v1/policies`)
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET/POST` | `/assignments/:id/policies` | Member / `INSTRUCTOR`, `SYSTEM_ADMIN` | List / create versioned `AssessmentPolicy` |
| `PATCH` | `/policies/:id` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Update draft policy (blocked if used by published assessment) |
| `POST` | `/assignments/:id/assessments/calculate` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Calculate decimal-safe draft marks (`422` if zero eligible score) |
| `GET` | `/assessments` | Auth (student: published & own results only) | List assessments |
| `GET` | `/assessments/:id` | Auth (student: published & own results only) | Retrieve assessment details & snapshot |
| `POST` | `/assessments/:id/publish` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Publish immutable `AssessmentSnapshot` |
| `POST` | `/assessments/:id/reassess` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Create linked reassessment preserving history |
| `GET` | `/assessments/:id/snapshots` | Auth | Retrieve assessment & reassessment snapshot history |

## 8. Dashboards, Notifications & Reports
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/dashboard/student` | `STUDENT` | Scoped student portal data & validated leaderboard |
| `GET` | `/dashboard/instructor` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Group comparisons & pending review summary |
| `GET` | `/dashboard/admin` | `SYSTEM_ADMIN` | User stats & recent audit logs |
| `GET` | `/notifications` | Authenticated | List user notifications & unread count |
| `PATCH` | `/notifications/:id/read` | Owner | Mark notification read |
| `PATCH` | `/notifications/read-all` | Authenticated | Mark all notifications read |
| `GET` | `/reports/assignments/:id` | `INSTRUCTOR`, `SYSTEM_ADMIN` | Assignment assessment report |
| `GET` | `/reports/audit-logs` | `SYSTEM_ADMIN` | Append-only system audit logs |
