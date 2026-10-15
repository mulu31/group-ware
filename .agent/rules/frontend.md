# Frontend Rules — GROUPWARE

## 1. React & Feature Organization
- Use React.js with **TypeScript** (`.tsx` / `.ts`), React Router, Tailwind CSS, and Recharts.
- Organize business UI by feature under `frontend/src/features/<feature>/` (`components/`, `hooks/`, `services/`, `pages/`, `utils/`).
- Place shared UI primitives (buttons, modals, tables, badges, alerts, loaders) in `frontend/src/components/`.
- Place role-based layouts in `frontend/src/layouts/` (`PublicLayout`, `StudentLayout`, `InstructorLayout`, `AdminLayout`).

## 2. Routing & Protected Layouts
- Route namespaces: `/login`, `/student/*`, `/instructor/*`, `/admin/*`.
- Protect role routes with a `ProtectedRoute` wrapper checking authenticated user state from `AuthContext` (as UX convenience; backend remains the security boundary).

## 3. API Communication & State
- Centralize HTTP calls in `frontend/src/services/apiClient.ts` using `fetch` with `credentials: 'include'` for session cookies and consistent error parsing.
- Feature services call `apiClient` and return typed/structured responses.
- Never compute authoritative contribution percentages, marks, or voting outcomes on the client.

## 4. UI/UX, Forms, and States
- Every data-driven view MUST handle **loading**, **error**, **empty**, and **populated** states clearly.
- Forms must display field-level validation errors, disable submit buttons during in-flight requests, and show clear feedback.
- Use accessible semantic HTML (`<main>`, `<nav>`, `<label>`, `aria-*`, keyboard-navigable controls) and responsive Tailwind layouts (mobile, tablet, desktop).

## 5. Dashboards & Visualizations
- Use Recharts for contribution distribution, proposal stats, and assessment breakdowns.
- Leaderboards and charts MUST clearly label that metrics reflect **validated eligible contributions**, not raw activity counts.
- Integrate Server-Sent Events (SSE) via a dedicated hook/context for live notifications and dashboard updates, with graceful reconnect.
