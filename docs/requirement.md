# GROUPWARE
## Project Requirements Specification

**Project:** GROUPWARE – The Remote Collaboration, Accountability & Automated Assessment Engine

**Institution:** Ambo University
**Department:** Information Technology
**Project Type:** Academic Web Development Challenge
**Estimated Duration:** 3 Months
**Document Version:** 1.1
**Status:** Approved Requirements Baseline

---

# 1. Project Overview

## 1.1 Introduction

GROUPWARE is a web-based collaboration governance and automated assessment platform designed to improve accountability, transparency, and fairness in academic group projects.

Traditional group assessment approaches frequently distribute equal marks among all members regardless of their actual contributions. This creates an opportunity for inactive members to receive the same academic recognition as students who perform most of the work.

GROUPWARE addresses this problem through a structured collaboration environment where project modifications require peer approval, meaningful activities are recorded through auditable logs, and individual contributions are evaluated using configurable assessment algorithms.

The system provides students with collaborative project workspaces and instructors with transparent tools for monitoring team activities and evaluating individual performance.

## 1.2 Problem Statement

Academic group projects frequently suffer from unequal participation, insufficient accountability, and difficulties in measuring individual contributions.

Instructors often cannot independently verify the effort contributed by each student, particularly when collaboration happens outside classroom environments.

Consequently:

- Students who contribute significantly may receive the same marks as inactive members.
- Instructors lack reliable evidence for individual assessment.
- Project modifications can happen without sufficient team consultation.
- Traditional collaboration tools do not necessarily provide academic accountability.
- Contribution evaluation may depend on subjective judgment rather than recorded evidence.

GROUPWARE addresses these challenges through democratic modification approval, contribution tracking, and automated individual assessment.

## 1.3 Project Vision

To establish a transparent, accountable, and fair academic collaboration environment in which individual contributions are measurable, collective decisions are auditable, and assessment outcomes are supported by verifiable evidence.

## 1.4 Project Mission

To develop a reliable web application that:

1. Enables structured academic group collaboration.
2. Enforces peer approval before shared project modifications are committed.
3. Records meaningful individual participation.
4. Evaluates individual contributions using evidence-based, configurable scoring rules.
5. Automatically distributes assignment marks according to individual contributions.
6. Provides transparent dashboards and reports for students and instructors.

## 1.5 Project Objectives

### General Objective

To design and develop a web-based platform that manages academic group collaboration, enforces collective approval of project modifications, tracks individual contributions, and automatically calculates individual assessment results.

### Specific Objectives

- Develop secure authentication and role-based authorization.
- Enable instructors to create and manage academic groups.
- Provide collaborative project and assignment management.
- Implement a Propose–Approve–Commit workflow.
- Prevent unauthorized or unilateral modifications to shared project data.
- Maintain comprehensive contribution and activity records.
- Develop a configurable contribution-weighting mechanism.
- Evaluate contributions using verifiable evidence.
- Calculate individual contribution percentages.
- Automatically distribute assignment marks.
- Provide transparent, real-time or near-real-time team dashboards.
- Preserve reproducible assessment snapshots.
- Maintain reliable audit trails for important system operations.

---

# 2. Project Scope

## 2.1 In-Scope Features

| Module | Description |
|---|---|
| Authentication | Secure login, logout, and session management |
| User Management | Student and instructor account management |
| Role Management | Role-based access control |
| Group Management | Creation and administration of academic groups |
| Membership Management | Assigning students to groups |
| Project Management | Creating and managing group projects |
| Assignment Management | Defining assignments and maximum marks |
| Collaboration Workspace | Managing shared project elements |
| Proposal Management | Submitting and reviewing modifications |
| Approval Engine | Collecting votes and applying majority decisions |
| Version Management | Maintaining project and proposal versions |
| Contribution Tracking | Recording meaningful user activities |
| Evidence Management | Associating activities with verifiable work |
| Assessment Engine | Calculating individual contribution percentages |
| Grade Distribution | Converting contribution percentages into marks |
| Assessment Snapshots | Preserving historical assessment calculations |
| Notifications | Informing users about relevant activities |
| Analytics Dashboard | Displaying participation and assessment information |
| Reporting | Generating contribution and assessment reports |
| Audit Management | Maintaining traceable system activity records |

## 2.2 Out-of-Scope Features

The initial release will not prioritize:

- Video conferencing.
- Integrated voice communication.
- Native Android or iOS applications.
- Advanced document editing comparable to Google Docs.
- External learning management system integrations.
- AI-generated student performance evaluations.
- Automated plagiarism detection.
- Payment processing.
- Third-party institutional grading integrations.

These may be considered in future versions.

## 2.3 Target Users

GROUPWARE is initially designed for academic environments, particularly university students working on collaborative assignments and instructors responsible for evaluating their performance.

---

# 3. User Roles and Responsibilities

## 3.1 System Administrator

Responsible for overall platform administration.

Responsibilities:

- Manage user accounts.
- Manage system roles and permissions.
- Configure global system settings.
- Monitor system activity.
- Manage account status.
- Access administrative audit records.

## 3.2 Instructor

Responsible for academic group and assessment administration.

Responsibilities:

- Create and manage academic groups.
- Assign students to groups.
- Create group projects and assignments.
- Define assignment maximum marks.
- Configure contribution evaluation weights.
- Configure assessment policies.
- Monitor team collaboration.
- Review contribution records.
- Review assessment results.
- Generate academic reports.
- Handle assessment disputes and exceptional cases.

## 3.3 Student

Responsible for participating in assigned academic group projects.

Responsibilities:

- Access assigned projects.
- Participate in collaborative activities.
- Create project modification proposals.
- Review submitted proposals.
- Cast eligible approval or rejection votes.
- View group activities.
- Monitor individual contribution.
- View assessment results.
- Submit assessment disputes.
- Receive notifications.

## 3.4 Group Leader

The system may support an optional group leader designation.

Responsibilities:

- Coordinate group activities.
- Help organize project work.
- Monitor task progress.
- Encourage participation.

The group leader must not receive automatic privileges to bypass the democratic approval mechanism.

---

# 4. Functional Requirements

## FR-01: Authentication and Account Management

The system shall:

- Allow registered users to authenticate securely.
- Support role-specific access.
- Allow users to log out.
- Protect authenticated routes and resources.
- Support password changes.
- Allow administrators to activate and deactivate accounts.
- Prevent unauthorized access to restricted resources.
- Maintain appropriate authentication and security records.

## FR-02: User Management

The system shall:

- Allow administrators to create and manage user accounts.
- Maintain student and instructor profiles.
- Store necessary identification and contact information.
- Associate users with appropriate system roles.
- Allow authorized administrators to update account information.
- Prevent unauthorized role modifications.

## FR-03: Group Management

The system shall:

- Allow instructors to create academic groups.
- Assign students to groups.
- Display group membership.
- Support group descriptions and identification.
- Maintain group membership records.
- Prevent unauthorized group membership modifications.
- Associate groups with their respective projects.

## FR-04: Project Management

The system shall:

- Allow instructors to create group projects.
- Associate projects with academic groups.
- Maintain project descriptions and objectives.
- Support project status management.
- Allow authorized members to access their group's project workspace.
- Maintain shared project elements and their versions.
- Record relevant project activities.

## FR-05: Assignment Management

The system shall:

- Allow instructors to create assignments.
- Associate assignments with specific projects or groups.
- Define assignment descriptions and deadlines.
- Configure maximum assignment marks.
- Configure contribution evaluation weights.
- Configure assessment policies.
- Maintain assignment status.
- Associate assessment results with the corresponding assignment.

## FR-06: Proposal Management

The system shall:

- Allow eligible students to submit project modification proposals.
- Support new project elements and modifications to existing elements.
- Record the proposal creator.
- Record proposal submission time.
- Store proposed changes separately from committed project data.
- Display pending proposals to eligible team members.
- Allow members to review proposed changes.
- Maintain proposal status.
- Prevent unauthorized modification of submitted proposals.
- Maintain proposal history and associated project versions.

Proposal statuses shall include:

- PENDING
- APPROVED
- REJECTED
- WITHDRAWN, where withdrawal is permitted by policy.
- CONFLICTED, when the proposed change cannot safely apply to the current project version.

## FR-07: Peer Approval and Voting

The system shall:

- Notify eligible team members when a proposal is submitted.
- Allow eligible members to approve or reject proposals.
- Prevent duplicate votes from the same member.
- Prevent the proposal creator from voting on their own proposal under the initial policy.
- Calculate voting outcomes using a defined majority rule.
- Reject proposals that fail to obtain the required majority after the voting period or decision condition is reached.
- Prevent unauthorized modification of voting records.
- Maintain individual voting records.
- Display proposal decisions and supporting vote information.

### Initial Majority Rule

Majority is defined as strictly more than 50% of all eligible voting members.

The proposal creator is excluded from the voting denominator.

Abstentions and missing votes do not count as approvals.

Example:

A group has five members. One member creates the proposal.

Eligible voters: 4.

Required approval votes: 3.

The system must use a consistent voting policy throughout the project.

## FR-08: Transactional Commit and Version Management

The system shall:

- Commit approved changes to master project data.
- Reject changes associated with rejected proposals.
- Prevent pending proposals from directly modifying committed data.
- Perform approval decisions and master-data updates safely.
- Maintain before-and-after change information.
- Maintain project element version numbers.
- Record the source version against which each proposal was created.
- Detect conflicting or stale modifications.
- Prevent silent overwriting of newer project data.
- Maintain a permanent history of committed changes.

### Transaction Integrity

The approval and commit operation must be atomic.

The backend shall use PostgreSQL database transactions to ensure that:

1. The proposal decision is validated.
2. The voting outcome is verified.
3. The target project element is checked for version conflicts.
4. The approved modification is committed.
5. The corresponding version history is recorded.
6. The proposal status is updated.
7. Relevant contribution records are generated.

If a critical operation fails, the transaction must roll back.

### Concurrency Protection

The system shall:

- Prevent multiple simultaneous voting operations from creating duplicate votes.
- Prevent a proposal from being committed more than once.
- Detect modifications made after proposal submission.
- Handle concurrent updates safely.
- Use appropriate database locking or optimistic concurrency control.

A conflicted proposal must not overwrite newer committed data. It should require resubmission or an explicitly authorized resolution process.

## FR-09: Contribution Tracking

The system shall automatically record meaningful participation activities.

Tracked activities shall include:

- Proposal creation.
- Valid project modifications.
- Proposal reviews.
- Approval decisions.
- Rejection decisions.
- Other explicitly configured and verifiable project activities.

Each contribution record should contain:

- User identifier.
- Group identifier.
- Project or assignment identifier.
- Activity type.
- Associated resource identifier.
- Activity timestamp.
- Relevant metadata.
- Validation status.
- Associated evidence reference, where applicable.

The system shall prevent ordinary users from directly creating, modifying, or deleting their own contribution records.

Contribution records must be generated by trusted backend operations rather than relying on frontend-supplied activity claims.

## FR-10: Evidence-Based Contribution Validation

The system shall:

- Associate contribution records with supporting project activities or resources.
- Validate the existence and authenticity of associated records.
- Prevent duplicate evidence from receiving repeated contribution credit.
- Distinguish between submitted, approved, rejected, and verified activities.
- Support configurable validation rules.
- Preserve validation history.
- Allow authorized instructors to review questionable contribution records.
- Maintain justifications for manual validation decisions.

### Evidence Principles

The system must distinguish between:

**Activity:** Something a student did in the application.

**Contribution:** An activity that has demonstrable value toward the assigned project.

**Evidence:** The associated records that support the contribution claim.

For example, submitting a proposal is an activity. The actual project modification, its review history, and its outcome provide additional evidence for evaluating the contribution.

Rejected proposals should not automatically receive the same modification credit as approved proposals. However, legitimate research and review work should not be discarded simply because a proposal was rejected.

## FR-11: Contribution Evaluation

The system shall:

- Calculate individual contribution scores.
- Support configurable activity weights.
- Consider the validity of recorded activities.
- Calculate each member's contribution relative to the total group contribution.
- Display individual contribution percentages.
- Support recalculation when eligible records or evaluation configurations change.
- Maintain assessment calculation history.
- Explain how individual scores were derived.
- Handle zero-contribution situations safely.

### Proposed Contribution Model

For student i:

Sᵢ = Σ(Aᵢⱼ × Wⱼ × Vᵢⱼ)

Where:

- Sᵢ = Student contribution score.
- Aᵢⱼ = Eligible activity quantity.
- Wⱼ = Configured activity weight.
- Vᵢⱼ = Validation or evidence factor defined by the assessment policy.

The initial model should support activity-level weighting and evidence-based eligibility.

Individual contribution percentage:

Pᵢ = (Sᵢ / ΣSₖ) × 100

Where Pᵢ represents the student's percentage of the total eligible group contribution.

The assessment engine must use a consistent scoring configuration for each assessment period.

### Zero Contribution Handling

When all eligible contribution scores are zero, the system must not perform division by zero.

Instead, the assessment must be marked as requiring instructor review.

## FR-12: Automated Grade Distribution

The system shall:

- Allow instructors to define maximum assignment marks.
- Calculate individual marks from contribution percentages.
- Associate resulting marks with individual students.
- Display the calculation breakdown.
- Maintain assessment records.
- Prevent unauthorized changes to finalized assessment results.

Formula:

Student Mark = (Student Contribution Percentage / 100) × Maximum Assignment Marks

Example:

Maximum assignment score: 50 marks.

| Student | Contribution | Calculated mark |
|---|---:|---:|
| Student A | 40% | 20 |
| Student B | 30% | 15 |
| Student C | 20% | 10 |
| Student D | 10% | 5 |
| Total | 100% | 50 |

## FR-13: Assessment Snapshots and Reproducibility

The system shall preserve an immutable snapshot whenever an assessment is finalized or published.

Each assessment snapshot must record:

- Assessment identifier.
- Assignment identifier.
- Group identifier.
- Included group members.
- Assessment period.
- Maximum assignment marks.
- Contribution calculation formula or policy version.
- Activity weights.
- Eligible contribution records or their stable references.
- Individual contribution scores.
- Individual contribution percentages.
- Calculated individual marks.
- Calculation timestamp.
- Publishing instructor.
- Applicable rounding policy.

The system shall:

- Allow authorized users to inspect historical assessment snapshots.
- Reproduce previous assessment calculations using their original inputs and configurations.
- Preserve previously published results when contribution weights change.
- Require an explicit reassessment process for revised results.
- Record the reason for any reassessment.
- Maintain the original and revised assessment history.

Published assessment results must not silently change when underlying configuration data is updated.

## FR-14: Student Dashboard

The system shall provide students with a personalized dashboard containing:

- Assigned groups.
- Active projects.
- Assignment information.
- Pending proposals.
- Proposal decisions.
- Personal contribution percentage.
- Individual assessment results.
- Group contribution leaderboard.
- Recent activity.
- Notifications.

Students shall only access information authorized for their roles and group memberships.

## FR-15: Instructor Dashboard

The system shall provide instructors with:

- Group statistics.
- Project progress.
- Assignment information.
- Group participation summaries.
- Contribution comparisons.
- Proposal approval statistics.
- Individual assessment results.
- Pending assessment reviews.
- Assessment history.
- Exportable reports.

## FR-16: Live Team Portal

The system shall provide a responsive team dashboard that displays:

- Group contribution rankings.
- Individual participation percentages.
- Resulting assignment marks.
- Recent project activities.
- Pending proposal information.
- Approval and rejection statistics.

The interface shall support asynchronous updates without requiring complete page reloads.

## FR-17: Notification Management

The system shall:

- Notify users about relevant proposals.
- Notify eligible members about voting requirements.
- Notify proposal creators about final decisions.
- Notify students about assessment publication.
- Display unread notification counts.
- Allow users to mark notifications as read.
- Maintain notification history.

## FR-18: Reporting and Analytics

The system shall support:

- Individual contribution reports.
- Group contribution reports.
- Assignment assessment reports.
- Proposal activity reports.
- Voting history reports.
- Project activity timelines.
- Contribution comparison visualizations.
- Historical assessment comparisons.

Reports should include the relevant calculation period, assessment configuration, and generated timestamp.

## FR-19: Audit Management

The system shall maintain auditable records of important operations, including:

- Authentication events.
- Administrative operations.
- Group membership changes.
- Project modifications.
- Proposal submissions.
- Voting decisions.
- Assessment configuration changes.
- Assessment publication.
- Reassessment operations.
- Administrative overrides.

Audit records shall be protected against unauthorized modification or deletion.

---

# 5. Business Rules

| ID | Business Rule |
|---|---|
| BR-01 | Every student must have an authenticated account to participate. |
| BR-02 | A student can participate only in groups to which they are assigned. |
| BR-03 | Project modifications must be submitted through proposals. |
| BR-04 | Pending proposals must not modify master project data. |
| BR-05 | Eligible team members must review submitted proposals. |
| BR-06 | A member cannot cast multiple votes on the same proposal. |
| BR-07 | A proposal creator cannot vote on their own proposal under the initial policy. |
| BR-08 | A proposal requires a strict majority of eligible voters for approval. |
| BR-09 | Approved modifications must be committed atomically. |
| BR-10 | Rejected proposals must not modify master project data. |
| BR-11 | Meaningful participation activities must be auditable. |
| BR-12 | Contribution percentages must be calculated from eligible contribution records. |
| BR-13 | Individual contribution percentages must total 100% when total eligible contribution is positive. |
| BR-14 | Individual marks must be calculated using assignment maximum marks. |
| BR-15 | Assessment calculations must be reproducible using their original inputs and configuration. |
| BR-16 | Users must not modify their own assessment records without authorization. |
| BR-17 | Administrative overrides must include justification and audit records. |
| BR-18 | Finalized assessment records must preserve their calculation history. |
| BR-19 | Users must not access unauthorized group or project information. |
| BR-20 | Duplicate or invalid contribution records must not inflate assessment results. |
| BR-21 | A proposal must reference the project version against which it was created. |
| BR-22 | A stale proposal must not overwrite newer committed project data. |
| BR-23 | Published assessments must remain unchanged when future configurations are modified. |
| BR-24 | Zero-contribution assessments require instructor review. |
| BR-25 | Manual assessment adjustments must be traceable and justified. |

---

# 6. Non-Functional Requirements

## 6.1 Security

The application shall:

- Use secure password hashing.
- Implement role-based authorization.
- Validate user input on the backend.
- Use parameterized database queries.
- Protect against SQL injection.
- Protect against cross-site scripting.
- Implement CSRF protection where applicable.
- Use secure authentication and session/token handling.
- Apply rate limiting to sensitive endpoints.
- Restrict access to private resources.
- Prevent unauthorized modification of assessment and audit records.
- Protect sensitive configuration values through environment variables.

## 6.2 Performance

The system should:

- Provide responsive page navigation.
- Optimize database queries.
- Use pagination for large datasets.
- Avoid unnecessary API requests.
- Use appropriate database indexes.
- Support asynchronous dashboard updates.
- Handle concurrent proposal submissions and voting safely.

Initial performance targets:

- Typical API response time: under 500 ms under normal test conditions.
- Dashboard initial loading: under 3 seconds under normal test conditions.
- Support at least 100 concurrent simulated users in initial performance testing.

## 6.3 Reliability and Data Integrity

The system shall:

- Use database transactions for critical operations.
- Maintain referential integrity.
- Prevent duplicate voting.
- Prevent inconsistent proposal states.
- Preserve assessment calculation history.
- Handle unexpected failures safely.
- Prevent partial commits.
- Support database backup and recovery procedures.
- Detect concurrent modifications.
- Maintain consistent contribution and assessment records.

## 6.4 Usability

The application shall:

- Provide an intuitive interface.
- Use consistent navigation.
- Present understandable error messages.
- Provide clear proposal statuses.
- Display assessment calculations transparently.
- Use responsive layouts.
- Maintain consistent visual design.

## 6.5 Maintainability

The application shall:

- Use modular architecture.
- Separate frontend and backend responsibilities.
- Follow consistent coding conventions.
- Use reusable components.
- Separate business logic from HTTP controllers.
- Maintain clear database schemas.
- Provide meaningful technical documentation.
- Include automated tests.

## 6.6 Compatibility

The application should support modern versions of:

- Google Chrome.
- Mozilla Firefox.
- Microsoft Edge.
- Other standards-compliant desktop and mobile browsers.

## 6.7 Scalability

The system should support future expansion through:

- Modular backend architecture.
- Efficient database relationships.
- Reusable frontend components.
- Well-defined API contracts.
- Extensible role and permission structures.
- Configurable assessment policies.

---

# 7. Technology Stack Requirements

The project shall use the following instructor-approved technology stack.

## 7.1 Frontend

| Technology | Responsibility |
|---|---|
| React.js | Component-based user interface |
| JavaScript/TypeScript | Frontend application logic |
| Tailwind CSS | Styling and responsive design |
| React Router | Client-side navigation |
| Fetch API | Backend communication |
| Recharts | Dashboard analytics and visualization |

## 7.2 Backend

| Technology | Responsibility |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API and application server |
| PostgreSQL | Relational database |
| Prisma ORM | Database access and schema management |
| Zod | Request and data validation |
| Secure sessions or JWT | Authentication strategy |
| Argon2 or bcrypt | Password hashing |

The final authentication mechanism must have a consistent security design covering token or session storage, expiration, revocation, and protection against common authentication attacks.

## 7.3 Development and Testing Tools

- Git and GitHub for version control.
- Postman or equivalent for API testing.
- Vitest for unit tests.
- React Testing Library for frontend component testing.
- Supertest for backend integration testing.
- Playwright for end-to-end testing.
- ESLint and Prettier for code quality.

## 7.4 Architecture and Folder Separation

The frontend and backend shall be maintained as independent applications in separate folders.

```text
GROUPWARE/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.jsx
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── app.js
│   ├── tests/
│   ├── package.json
│   └── ...
│
├── docs/
│   └── requirement.md
│
├── README.md
└── .gitignore
```

The frontend and backend shall communicate through documented RESTful APIs.

---

# 8. System Constraints and Assumptions

## 8.1 Constraints

- The project has an estimated development duration of three months.
- The system must fulfill the academic objectives of the GROUPWARE challenge.
- The approved stack consists of React.js, Tailwind CSS, Express.js, Node.js, and PostgreSQL.
- The initial release will focus on web-based academic collaboration.
- Assessment calculations must follow transparent and documented rules.
- The database must preserve historical assessment and collaboration records.

## 8.2 Assumptions

- Students have access to internet-connected devices.
- Instructors are responsible for creating academic groups and assignments.
- Each group has an identifiable set of members.
- Contribution evaluation policies are defined before assessment.
- The backend is the authoritative source for contribution calculations.
- The database stores all essential collaboration and assessment records.
- Students are informed about how their participation is evaluated.

---

# 9. Acceptance Criteria

| ID | Acceptance Criterion |
|---|---|
| AC-01 | Users can authenticate and access role-appropriate functionality. |
| AC-02 | Instructors can create groups and assign students. |
| AC-03 | Instructors can create projects and assignments. |
| AC-04 | Students can submit project modification proposals. |
| AC-05 | Pending proposals do not modify master project data. |
| AC-06 | Eligible members can cast approval or rejection votes. |
| AC-07 | The system correctly evaluates the majority rule. |
| AC-08 | Approved changes are committed successfully. |
| AC-09 | Rejected proposals do not modify committed project data. |
| AC-10 | Meaningful activities are recorded in contribution logs. |
| AC-11 | Contribution percentages are calculated correctly. |
| AC-12 | Assignment marks are distributed correctly. |
| AC-13 | Students can view their contribution and assessment information. |
| AC-14 | Instructors can monitor group participation. |
| AC-15 | Dashboards update asynchronously. |
| AC-16 | Reports provide understandable assessment information. |
| AC-17 | Unauthorized access and modification attempts are rejected. |
| AC-18 | Important operations maintain auditable history. |
| AC-19 | The application works across supported browsers. |
| AC-20 | Automated tests verify critical business logic and workflows. |
| AC-21 | Concurrent modifications cannot silently overwrite newer versions. |
| AC-22 | Contribution records require valid evidence or an approved validation rule. |
| AC-23 | Assessment snapshots preserve historical calculations. |
| AC-24 | Published assessment results can be reproduced from their original inputs. |
| AC-25 | Assessment disputes and authorized adjustments maintain traceable records. |

---

# 10. Future Enhancements

The following features may be considered after the initial release:

- Advanced team performance analytics.
- Contribution anomaly detection.
- AI-assisted project activity summaries.
- Intelligent workload balancing.
- Academic LMS integrations.
- Advanced document collaboration.
- Multi-institution support.
- Mobile applications.
- Configurable academic assessment policies.

These features must not compromise transparency, fairness, and reliability.

---

# 11. Project Success Criteria

The success of GROUPWARE will be measured through:

1. Complete implementation of the instructor's core requirements.
2. Correct and reliable proposal approval workflows.
3. Accurate and transparent individual assessment calculations.
4. Secure handling of user accounts and academic information.
5. Reliable contribution tracking and audit records.
6. Evidence-based contribution validation.
7. Transaction-safe project modification and version management.
8. Reproducible historical assessment results.
9. Intuitive and responsive user interfaces.
10. Successful functional, integration, concurrency, and security testing.
11. Complete technical and academic documentation.
12. Successful demonstration of realistic academic collaboration scenarios.

---

# 12. Conclusion

GROUPWARE aims to transform academic group collaboration from an informal activity into a structured, transparent, and measurable process.

By combining democratic approval workflows, evidence-based contribution tracking, configurable assessment algorithms, reproducible grading, and analytical dashboards, the system provides a practical solution to unequal participation and subjective group assessment.

The implementation will prioritize correctness, security, maintainability, transparency, and usability while preserving the central objectives of the Ambo University GROUPWARE challenge.

The ultimate goal is not merely to track student activity, but to establish a reliable and defensible mechanism for evaluating individual contributions within collaborative academic projects.

---

**Document:** `docs/requirement.md`
**Version:** 1.1
**Status:** Approved Requirements Baseline
**Next Document:** `docs/brs.md`


---

# 13. Implemented System Enhancements (v2.0)

- **TypeScript Full-Stack & Ports:** Both `backend/` (port `4001`) and `frontend/` (port `5170`) are implemented in strict TypeScript (`tsconfig.json` `strict: true`).
- **Authentication Hardening & Self-Service Recovery:**
  - Newly created, batch-imported, and password-reset `INSTRUCTOR`/`STUDENT` accounts have `mustChangePassword: true` and are enforced to change their initial password upon first login before accessing any dashboard route.
  - `SYSTEM_ADMIN` accounts cannot be created via registration or batch import (only seeded administrator accounts are permitted).
  - Users can configure up to **3 Password Recovery Hints** (`UserSecurityHint` with Argon2id-hashed answers, default presets or custom questions, full CRUD requiring password confirmation).
  - Authentication endpoints enforce dual rate limiting (**5 requests/minute** and **15 requests/hour** in non-test environments).
- **Bulk Student/Instructor Onboarding:** System Administrators can batch-import users via Excel/CSV (`POST /api/v1/users/batch`) with per-row validation, automatic initial password generation (`firstName + role + 5-digit-random + @ambo-year`), and password reset (`POST /api/v1/users/:id/reset-password`).
- **Single-Leader Governance & Anti-Duplication:** Academic Groups enforce a maximum of 1 active `LEADER` per group. Automated Assessments block duplicate calculation per assignment unless initiated via `Reassess`.
- **Deep Change Log & Analytics:** Multi-color Recharts dashboards, `grid`/`list`/`table` views, debounced search, column sorting, 10-item pagination, **From → To** element diff inspection, and an independent **Student Change Log** (`/instructor/changelog`).
- **Trilingual Landing Page, PWA & Offline Support:** Full English (`en`), Afaan Oromoo (`om`), and Amharic (`am`) landing page, SEO + JSON-LD structured data, Light/Dark theme + customizable button accent colors, component-targeted newcomer Onboarding Tour, and installable PWA (`manifest.webmanifest` launching `/login`, `sw.js` caching & offline banner).
