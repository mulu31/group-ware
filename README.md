# GROUPWARE — Remote Collaboration, Accountability & Automated Assessment Engine

**Ambo University · Department of Information Technology**

GROUPWARE is a full-stack academic collaboration and automated grading platform engineered to eliminate the free-rider problem in group coursework through:

1. **Pillar 1 — Propose–Approve–Commit Governance:** Students cannot directly overwrite committed project elements. Every modification is submitted as a proposal, reviewed by peers, evaluated under strict-majority voting (excluding the proposal creator), checked for version conflicts, and committed atomically in a PostgreSQL transaction.
2. **Pillar 2 — Automated Individual Assessment:** The backend separates raw activity from instructor-validated contribution evidence, calculates weighted individual scores, percentages, and marks using decimal-safe arithmetic (`Decimal.js`), and publishes immutable `AssessmentSnapshot` records.
3. **Live Team Portal, Change Log & PWA:** Role-specific multi-color analytics dashboards (Student, Instructor, System Admin), Server-Sent Events (SSE) notifications, **From → To** element diff tracking, trilingual landing page (`English`, `Afaan Oromoo`, `Amharic`), and installable Progressive Web App (PWA) with offline support.

---

## Screenshots

### Commercial Trilingual Landing Page
![GROUPWARE Landing Page](docs/screenshots/landing.png)

### Student Live Team Portal
![Student Dashboard](docs/screenshots/student-dashboard.png)

### Instructor Oversight Dashboard
![Instructor Dashboard](docs/screenshots/instructor-dashboard.png)

### Contribution Validation Queue
![Contribution Validation Queue](docs/screenshots/instructor-validation.png)

### Automated Assessments & Snapshots
![Automated Assessments](docs/screenshots/instructor-assessments.png)

### Student Change Log (From → To Diffs)
![Student Change Log](docs/screenshots/proposal-details.png)

### System Administration Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

---

## Technology Stack

- **Frontend (`frontend/`):** React 19, TypeScript, Tailwind CSS v4, React Router, Recharts, Lucide & React Icons, `xlsx` (Excel/CSV batch import), `react-helmet-async` (SEO), Vite, PWA (`manifest.webmanifest` + `sw.js`).
- **Backend (`backend/`):** Node.js, Express.js (TypeScript modular monolith), Prisma ORM, Zod validation, Argon2id password & hint hashing, HTTP-only `SameSite` session cookies, dual rate limiting (`5/min`, `15/hr` on auth).
- **Database:** PostgreSQL with transactional integrity, row-level locks (`FOR UPDATE`), and immutable assessment snapshots.
- **Testing:** Vitest, Supertest, React Testing Library, Playwright (E2E).

---

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15+

### 1. Environment Setup
Configure `backend/.env` (see `backend/.env.example`) with `DATABASE_URL` and `SESSION_SECRET`.
- Backend port: `4001`
- Frontend port: `5170`

### 2. Install, Migrate & Seed
```bash
npm install
npm --prefix backend install
npm --prefix frontend install
cd backend && npx prisma db push && npx prisma generate && npm run seed
```

### 3. Run Both Applications
```bash
npm run dev
```
- Frontend: `http://localhost:5170`
- Backend API: `http://localhost:4001/api/v1`

### 4. Seeded Demo Accounts
Default password: `Groupware@2026!`
- **System Admin:** `admin@ambou.edu.et`
- **Instructor:** `instructor@ambou.edu.et`
- **Students:** `student1@ambou.edu.et` through `student8@ambou.edu.et`

---

## Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
cd frontend && npm run test:e2e
```

---

## Documentation
- [Requirements Specification (SRS)](docs/requirement.md)
- [Business Requirements Specification (BRS)](docs/brs.md)
- [System Design Document](docs/design.md)
- [API Reference](docs/api.md)
- [User Manual](docs/USER_MANUAL.md)
