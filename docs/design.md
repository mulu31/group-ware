# GROUPWARE
## Software Architecture and System Design Document

**Project:** GROUPWARE – The Remote Collaboration, Accountability & Automated Assessment Engine

**Institution:** Ambo University
**Department:** Information Technology
**Document:** System Design Specification
**Version:** 1.0
**Status:** Proposed Architecture Baseline
**Estimated Development Duration:** 3 Months

---

# 1. Introduction

## 1.1 Purpose

This document defines the technical architecture, application structure, database design, module responsibilities, business logic, API architecture, security strategy, and implementation decisions for GROUPWARE.

It translates the approved Business Requirements Specification and Project Requirements Specification into a practical technical blueprint.

The document serves as the primary technical reference for developers implementing the platform.

## 1.2 Design Objectives

The architecture must:

1. Maintain a clear separation between frontend and backend applications.
2. Enforce the Propose–Approve–Commit workflow.
3. Protect shared project data from unauthorized modifications.
4. Maintain traceable project versions and proposal histories.
5. Record meaningful participation activities.
6. Separate activity recording from contribution validation.
7. Provide configurable contribution assessment.
8. Calculate individual marks accurately.
9. Preserve immutable historical assessment snapshots.
10. Provide responsive dashboards and asynchronous updates.
11. Maintain strong data integrity and security.
12. Support maintainable development within the three-month academic schedule.

## 1.3 Design Principles

The following principles govern implementation.

| Principle | Application |
|---|---|
| Separation of concerns | Frontend, backend, database, and business logic have distinct responsibilities. |
| Single source of truth | PostgreSQL stores authoritative application data. |
| Backend authority | Critical decisions and calculations occur on the backend. |
| Least privilege | Users receive only the permissions required for their responsibilities. |
| Transaction integrity | Critical multi-step operations execute atomically. |
| Auditability | Important actions preserve their actor, target, and timestamp. |
| Version integrity | Approved modifications cannot silently overwrite newer data. |
| Evidence-based assessment | Only eligible contribution records influence grades. |
| Reproducibility | Published assessments preserve their original calculation inputs. |
| Simplicity | Avoid unnecessary infrastructure and architectural complexity. |

---

# 2. System Architecture

## 2.1 Architectural Style

GROUPWARE will use a **modular monolithic backend with a separately deployed React frontend**.

The backend will be organized into independent business modules within one Express.js application.

This approach is preferred over microservices because:

- The project has a limited development period.
- The system has closely related transactional workflows.
- Proposal approval and commitment require coordinated database operations.
- A single backend simplifies deployment and debugging.
- Modules can be maintained independently without distributed-system complexity.

The frontend and backend will remain separate applications with independent dependencies and development processes.

## 2.2 High-Level Architecture

```mermaid
flowchart TB
    U[Students / Instructors / Administrators]

    subgraph FRONTEND["Frontend Application"]
        UI[React User Interface]
        ROUTES[Routing and Layouts]
        FEATURES[Feature Modules]
        SERVICES[API Services]
        STATE[Application State]
    end

    subgraph BACKEND["Express.js Backend"]
        API[REST API]
        AUTH[Authentication and Authorization]
        MIDDLEWARE[Validation and Middleware]

        subgraph MODULES["Business Modules"]
            USERS[User and Group Management]
            PROJECTS[Project Management]
            PROPOSALS[Proposal and Voting]
            CONTRIBUTION[Contribution Tracking]
            ASSESSMENT[Assessment Engine]
            REPORTS[Reporting and Analytics]
            NOTIFY[Notifications]
            AUDIT[Audit Management]
        end

        EVENTS[Event and Notification Processing]
    end

    subgraph DATA["Data Layer"]
        PRISMA[Prisma ORM]
        DB[(PostgreSQL)]
    end

    U --> UI
    UI --> ROUTES
    ROUTES --> FEATURES
    FEATURES --> STATE
    FEATURES --> SERVICES
    SERVICES --> API
    API --> AUTH
    AUTH --> MIDDLEWARE
    MIDDLEWARE --> MODULES
    MODULES --> EVENTS
    MODULES --> PRISMA
    PRISMA --> DB
    EVENTS --> NOTIFY
    EVENTS --> AUDIT
```

## 2.3 Architectural Layers

### Presentation Layer

Implemented using React.js and Tailwind CSS.

Responsibilities:

- Render user interfaces.
- Manage navigation.
- Display dashboards.
- Collect user input.
- Perform client-side validation for usability.
- Communicate with backend APIs.
- Display asynchronous updates.
- Present assessment results and analytics.

The frontend must not independently determine authoritative voting outcomes, contribution scores, or final assignment marks.

### API Layer

Implemented using Express.js.

Responsibilities:

- Receive HTTP requests.
- Apply authentication middleware.
- Apply authorization checks.
- Validate request parameters and payloads.
- Invoke appropriate business services.
- Return standardized responses.
- Handle errors consistently.

### Business Logic Layer

Contains the application's core domain logic.

Responsibilities:

- Manage academic groups.
- Manage projects and assignments.
- Process proposals.
- Evaluate votes.
- Commit approved modifications.
- Record contribution activities.
- Validate contribution evidence.
- Calculate individual assessments.
- Generate assessment snapshots.
- Manage notifications and audit records.

### Data Access Layer

Implemented using Prisma ORM and PostgreSQL.

Responsibilities:

- Perform database operations.
- Maintain relational integrity.
- Execute transactions.
- Enforce uniqueness constraints.
- Support efficient queries.
- Handle concurrency control.

### Database Layer

PostgreSQL is the authoritative persistence layer.

It stores:

- User accounts.
- Group memberships.
- Projects.
- Assignments.
- Proposals.
- Votes.
- Project versions.
- Contribution records.
- Assessment policies.
- Assessment results.
- Notifications.
- Audit records.

---

# 3. Application Structure

## 3.1 Repository Structure

The project will use a single Git repository containing two independent applications and shared project documentation.

```text
GROUPWARE/
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── forms/
│   │   │   ├── navigation/
│   │   │   ├── feedback/
│   │   │   └── charts/
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── groups/
│   │   │   ├── projects/
│   │   │   ├── assignments/
│   │   │   ├── proposals/
│   │   │   ├── contributions/
│   │   │   ├── assessments/
│   │   │   ├── notifications/
│   │   │   ├── dashboards/
│   │   │   └── reports/
│   │   │
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── contexts/
│   │   ├── utils/
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── database/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── groups/
│   │   │   ├── projects/
│   │   │   ├── assignments/
│   │   │   ├── proposals/
│   │   │   ├── contributions/
│   │   │   ├── assessments/
│   │   │   ├── notifications/
│   │   │   ├── dashboards/
│   │   │   └── reports/
│   │   │
│   │   ├── services/
│   │   ├── events/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── fixtures/
│   │
│   ├── package.json
│   └── ...
│
├── docs/
│   ├── requirement.md
│   ├── brs.md
│   ├── design.md
│   ├── agent.md
│   └── testing.md
│
├── README.md
└── .gitignore
```

## 3.2 Backend Module Organization

Each major business module should contain its own related files.

Example:

```text
backend/src/modules/proposals/
│
├── proposal.routes.js
├── proposal.controller.js
├── proposal.service.js
├── proposal.repository.js
├── proposal.validator.js
├── proposal.constants.js
└── proposal.test.js
```

Responsibilities:

| File | Responsibility |
|---|---|
| Routes | Define HTTP endpoints. |
| Controller | Handle HTTP request and response processing. |
| Service | Implement business rules and workflows. |
| Repository | Encapsulate database queries where useful. |
| Validator | Validate incoming request data. |
| Constants | Maintain module-specific constants. |
| Tests | Verify module behavior. |

Controllers must remain thin. Business rules belong in services rather than being duplicated across HTTP controllers.

Repositories should be introduced where they improve query organization or testability, not as unnecessary abstractions for every database operation.

## 3.3 Frontend Feature Organization

Frontend modules should be organized around business capabilities.

For example:

```text
features/proposals/
│
├── components/
│   ├── ProposalCard.jsx
│   ├── ProposalForm.jsx
│   ├── ProposalDetails.jsx
│   ├── ProposalVoting.jsx
│   └── ProposalStatus.jsx
│
├── hooks/
│   └── useProposals.js
│
├── services/
│   └── proposalService.js
│
├── pages/
│   ├── ProposalListPage.jsx
│   └── ProposalDetailsPage.jsx
│
└── utils/
```

Reusable UI elements belong in the global components directory. Business-specific UI belongs inside its corresponding feature.

---

# 4. Core System Modules

## 4.1 Authentication and Authorization Module

**Purpose:** Protect the platform and enforce role-specific access.

Responsibilities:

- User authentication.
- Session management.
- Password hashing.
- Account status validation.
- Role-based access control.
- Group-level authorization.
- Protected route enforcement.

Initial roles:

| Role | Main permissions |
|---|---|
| SYSTEM_ADMIN | Manage system users, roles, and configuration. |
| INSTRUCTOR | Manage academic projects, groups, assignments, and assessments. |
| STUDENT | Participate in assigned groups and projects. |

Group leader is an optional group-level designation, not an independent global authorization role.

Authorization must consider both role and resource ownership or membership.

For example, a student must not access another group's proposals simply because the student has the STUDENT role.

## 4.2 User and Group Management Module

**Purpose:** Manage academic identities and team membership.

Responsibilities:

- Create and manage users.
- Assign roles.
- Create academic groups.
- Assign students to groups.
- Maintain group membership.
- Display group information.
- Maintain membership history when necessary.

A student may belong to different groups for different assignments, subject to instructor configuration.

## 4.3 Project Management Module

**Purpose:** Manage collaborative project workspaces.

Responsibilities:

- Create projects.
- Associate projects with groups.
- Manage project elements.
- Maintain project status.
- Provide project information.
- Manage committed project versions.
- Maintain project history.

### Project Element Design

A project may contain multiple independently modifiable elements.

Examples:

- Project description.
- Requirements.
- Research notes.
- Task definitions.
- Documentation sections.
- Other supported structured content.

The initial implementation should use a controlled project-element model rather than allowing arbitrary database table modifications.

Each element should have:

- Unique identifier.
- Project identifier.
- Element type.
- Title.
- Structured content.
- Version number.
- Creation timestamp.
- Last modification timestamp.

PostgreSQL JSONB may be used for flexible element content, while essential relationships and metadata remain relational.

## 4.4 Assignment Management Module

**Purpose:** Define academic tasks and their assessment conditions.

Responsibilities:

- Create assignments.
- Associate assignments with projects and groups.
- Define instructions.
- Define maximum marks.
- Configure deadlines.
- Configure assessment policies.
- Define activity categories and weights.
- Manage assignment status.

Assessment configurations must be versioned so that historical results retain their original policies.

## 4.5 Proposal and Approval Module

**Purpose:** Enforce the Propose–Approve–Commit workflow.

Responsibilities:

- Submit proposals.
- Store proposed changes.
- Track source project versions.
- Notify eligible members.
- Collect votes.
- Evaluate majority rules.
- Detect conflicting changes.
- Commit approved modifications.
- Preserve proposal history.

This is one of the most critical modules in the application.

## 4.6 Contribution Tracking Module

**Purpose:** Maintain the digital audit trail of participation.

Responsibilities:

- Record relevant activities.
- Associate activities with users.
- Associate activities with groups, projects, and assignments.
- Store supporting evidence references.
- Prevent duplicate contribution records.
- Maintain validation status.
- Preserve contribution history.

This module must not directly publish academic marks.

## 4.7 Contribution Validation Module

**Purpose:** Determine whether recorded activities qualify for assessment.

Responsibilities:

- Validate associated project records.
- Check evidence integrity.
- Apply eligibility rules.
- Detect duplicate or insignificant activities.
- Support instructor review.
- Record validation decisions.
- Preserve validation history.

The validation process must remain separate from activity recording.

## 4.8 Assessment Engine Module

**Purpose:** Calculate individual contribution scores and distribute assignment marks.

Responsibilities:

- Retrieve eligible contribution records.
- Apply configured weights.
- Calculate individual scores.
- Calculate relative percentages.
- Calculate individual assignment marks.
- Apply rounding policies.
- Identify zero-contribution cases.
- Generate assessment breakdowns.
- Create assessment snapshots.

The engine must be deterministic: identical inputs, policy versions, and calculation rules must produce identical results.

## 4.9 Notification Module

**Purpose:** Inform users about relevant events.

Events include:

- New proposal.
- New vote requirement.
- Proposal approval.
- Proposal rejection.
- Proposal conflict.
- Assessment publication.
- Reassessment.
- Relevant administrative updates.

Notifications must be associated with recipients and maintain read status.

## 4.10 Dashboard and Analytics Module

**Purpose:** Provide accessible collaboration and performance information.

Student dashboard:

- Assigned groups.
- Projects.
- Pending proposals.
- Recent activity.
- Personal contribution.
- Assessment results.
- Notifications.

Instructor dashboard:

- Groups.
- Assignments.
- Project progress.
- Participation distribution.
- Proposal statistics.
- Contribution validation queue.
- Assessment results.
- Students requiring review.

System administrator dashboard:

- User statistics.
- Account status.
- System activity.
- Administrative audit information.

## 4.11 Reporting and Audit Module

**Purpose:** Preserve transparency and provide reviewable records.

Responsibilities:

- Generate contribution reports.
- Generate group reports.
- Generate assignment assessment reports.
- Display voting history.
- Display project version history.
- Preserve important administrative actions.
- Support assessment investigation.

---

# 5. Database Architecture

## 5.1 Database Selection

**Database:** PostgreSQL

**ORM:** Prisma

PostgreSQL is suitable because GROUPWARE requires:

- Relational data integrity.
- Transactional operations.
- Foreign-key constraints.
- Unique constraints.
- Concurrent update protection.
- Structured JSONB content.
- Efficient aggregation and reporting.

Prisma will provide a consistent database access layer and schema management.

However, complex transactional and locking operations must use the appropriate PostgreSQL transaction and SQL capabilities when necessary.

## 5.2 Database Design Principles

1. Use relational tables for core business entities.
2. Use primary keys for entity identification.
3. Use foreign keys to preserve relationships.
4. Apply unique constraints to prevent duplicate records.
5. Use appropriate indexes for frequently queried fields.
6. Use timestamps for important business events.
7. Preserve historical records.
8. Avoid hard deletion of important academic and audit records.
9. Use JSONB only for flexible structured content and immutable snapshots where appropriate.
10. Keep calculated assessment results separate from raw activity records.

## 5.3 Core Database Entities

### A. User and Access Management

| Entity | Purpose |
|---|---|
| User | Stores user account information. |
| Role | Defines system roles. |
| UserRole | Associates users with roles where applicable. |
| Session | Maintains authenticated sessions when using server-side sessions. |

### B. Group and Project Management

| Entity | Purpose |
|---|---|
| Group | Represents an academic group. |
| GroupMember | Associates students with groups. |
| Project | Represents a collaborative project. |
| ProjectElement | Stores independently modifiable project elements. |
| ProjectVersion | Preserves committed project versions. |
| Assignment | Defines academic assignments. |

### C. Proposal and Approval Management

| Entity | Purpose |
|---|---|
| Proposal | Represents a requested project modification. |
| ProposalChange | Stores the proposed changes. |
| ProposalVote | Stores individual approval or rejection decisions. |

### D. Contribution Management

| Entity | Purpose |
|---|---|
| ActivityEvent | Records relevant system activities. |
| ContributionRecord | Represents a candidate or recognized contribution. |
| ContributionValidation | Preserves evidence validation decisions. |
| ActivityCategory | Defines contribution categories. |

### E. Assessment Management

| Entity | Purpose |
|---|---|
| AssessmentPolicy | Defines calculation rules. |
| AssessmentWeight | Stores category-specific weights. |
| Assessment | Represents an assessment instance. |
| AssessmentSnapshot | Preserves finalized calculation inputs and metadata. |
| AssessmentResult | Stores individual assessment outcomes. |

### F. Supporting Entities

| Entity | Purpose |
|---|---|
| Notification | Stores user notifications. |
| AuditLog | Stores important system operations. |

## 5.4 Entity Relationship Diagram

The following diagram represents the proposed core database relationships.

```mermaid
erDiagram
    USER ||--o{ GROUP_MEMBER : joins
    GROUP ||--o{ GROUP_MEMBER : contains

    GROUP ||--o{ PROJECT : owns
    PROJECT ||--o{ PROJECT_ELEMENT : contains
    PROJECT ||--o{ PROJECT_VERSION : maintains
    PROJECT ||--o{ ASSIGNMENT : has

    PROJECT ||--o{ PROPOSAL : receives
    USER ||--o{ PROPOSAL : creates
    PROPOSAL ||--o{ PROPOSAL_CHANGE : contains
    PROPOSAL ||--o{ PROPOSAL_VOTE : receives
    USER ||--o{ PROPOSAL_VOTE : casts

    USER ||--o{ ACTIVITY_EVENT : performs
    ACTIVITY_EVENT ||--o| CONTRIBUTION_RECORD : generates
    CONTRIBUTION_RECORD ||--o{ CONTRIBUTION_VALIDATION : undergoes

    ASSIGNMENT ||--o{ ASSESSMENT_POLICY : uses
    ASSESSMENT_POLICY ||--o{ ASSESSMENT_WEIGHT : defines
    ASSIGNMENT ||--o{ ASSESSMENT : receives

    ASSESSMENT ||--o| ASSESSMENT_SNAPSHOT : preserves
    ASSESSMENT ||--o{ ASSESSMENT_RESULT : produces
    USER ||--o{ ASSESSMENT_RESULT : receives

    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ AUDIT_LOG : performs
```

The diagram is a logical overview. Exact cardinalities, optional relationships, and uniqueness constraints must be enforced in the final Prisma schema.

## 5.5 Important Entity Attributes

The following tables describe the proposed database model at the logical level. They are not intended to replace the final Prisma schema.

### User

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| fullName | VARCHAR | User's full name |
| email | VARCHAR | Unique email |
| passwordHash | VARCHAR | Secure password hash |
| status | ENUM | Account status |
| createdAt | TIMESTAMP | Creation timestamp |
| updatedAt | TIMESTAMP | Last update |

### Group

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR | Group name |
| description | TEXT | Group description |
| createdById | UUID | Instructor identifier |
| status | ENUM | Group status |
| createdAt | TIMESTAMP | Creation timestamp |

### GroupMember

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| groupId | UUID | Group reference |
| userId | UUID | Student reference |
| memberRole | ENUM | MEMBER or LEADER |
| joinedAt | TIMESTAMP | Membership start |
| leftAt | TIMESTAMP, nullable | Membership end |

A uniqueness rule should prevent duplicate active membership records for the same user and group.

### Project

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| groupId | UUID | Associated group |
| title | VARCHAR | Project title |
| description | TEXT | Project description |
| status | ENUM | Project status |
| currentVersion | INTEGER | Current committed version |
| createdAt | TIMESTAMP | Creation timestamp |
| updatedAt | TIMESTAMP | Last update |

### ProjectElement

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| projectId | UUID | Associated project |
| elementType | VARCHAR | Element category |
| title | VARCHAR | Element title |
| content | JSONB | Structured project content |
| version | INTEGER | Element version |
| createdAt | TIMESTAMP | Creation timestamp |
| updatedAt | TIMESTAMP | Last update |

### Proposal

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| projectId | UUID | Associated project |
| createdById | UUID | Proposal creator |
| baseProjectVersion | INTEGER | Source project version |
| status | ENUM | Proposal status |
| description | TEXT | Proposal explanation |
| votingDeadline | TIMESTAMP, nullable | Voting deadline |
| createdAt | TIMESTAMP | Submission timestamp |
| decidedAt | TIMESTAMP, nullable | Decision timestamp |
| committedAt | TIMESTAMP, nullable | Commit timestamp |

### ProposalChange

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| proposalId | UUID | Proposal reference |
| projectElementId | UUID, nullable | Target element |
| operation | ENUM | CREATE, UPDATE, DELETE |
| baseElementVersion | INTEGER, nullable | Source element version |
| beforeContent | JSONB, nullable | Original content snapshot |
| proposedContent | JSONB, nullable | Proposed content |
| createdAt | TIMESTAMP | Creation timestamp |

A proposal may contain multiple changes so that related modifications can be approved and committed as one logical unit.

### ProposalVote

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| proposalId | UUID | Proposal reference |
| voterId | UUID | Voting user |
| decision | ENUM | APPROVE or REJECT |
| createdAt | TIMESTAMP | Vote timestamp |

Unique constraint:

`UNIQUE(proposalId, voterId)`

This prevents multiple votes from one user on the same proposal.

### ActivityEvent

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| actorId | UUID | Responsible user |
| projectId | UUID | Project reference |
| assignmentId | UUID, nullable | Assignment reference |
| eventType | VARCHAR | Activity type |
| resourceType | VARCHAR | Associated resource type |
| resourceId | UUID | Associated resource identifier |
| metadata | JSONB | Relevant event information |
| createdAt | TIMESTAMP | Event timestamp |

Activity events should be generated through trusted backend business operations.

### ContributionRecord

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| activityEventId | UUID | Source activity |
| userId | UUID | Contributor |
| assignmentId | UUID | Assignment reference |
| categoryId | UUID | Activity category |
| units | DECIMAL | Recognized contribution units |
| status | ENUM | PENDING, ELIGIBLE, REJECTED |
| createdAt | TIMESTAMP | Record creation |

A contribution record should not be eligible for assessment until the required validation conditions are satisfied.

The relationship to its source activity should prevent the same activity from being credited multiple times.

### ContributionValidation

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| contributionRecordId | UUID | Contribution reference |
| reviewerId | UUID | Reviewing instructor |
| decision | ENUM | APPROVED, REJECTED, NEEDS_REVIEW |
| reason | TEXT | Validation explanation |
| createdAt | TIMESTAMP | Decision timestamp |

Validation history must be preserved rather than overwritten without trace.

### AssessmentPolicy

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| assignmentId | UUID | Assignment reference |
| version | INTEGER | Policy version |
| name | VARCHAR | Policy name |
| status | ENUM | DRAFT, ACTIVE, ARCHIVED |
| calculationConfig | JSONB | Calculation configuration |
| createdAt | TIMESTAMP | Creation timestamp |

### AssessmentWeight

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| policyId | UUID | Assessment policy reference |
| categoryId | UUID | Activity category |
| weight | DECIMAL | Category weight |

### Assessment

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| assignmentId | UUID | Assignment reference |
| groupId | UUID | Group reference |
| policyId | UUID | Applied policy version |
| status | ENUM | DRAFT, REVIEWED, PUBLISHED |
| maximumMarks | DECIMAL | Assignment maximum |
| calculatedAt | TIMESTAMP | Calculation timestamp |
| publishedAt | TIMESTAMP, nullable | Publication timestamp |
| publishedById | UUID, nullable | Publishing instructor |

### AssessmentSnapshot

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| assessmentId | UUID | Assessment reference |
| snapshotVersion | INTEGER | Snapshot version |
| policySnapshot | JSONB | Frozen calculation policy |
| membershipSnapshot | JSONB | Frozen membership |
| inputSnapshot | JSONB | Eligible calculation inputs |
| outputSnapshot | JSONB | Calculation outputs |
| calculationVersion | VARCHAR | Engine version |
| createdAt | TIMESTAMP | Snapshot timestamp |

The snapshot should be immutable after publication.

### AssessmentResult

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| assessmentId | UUID | Assessment reference |
| userId | UUID | Student reference |
| contributionScore | DECIMAL | Individual score |
| contributionPercentage | DECIMAL | Individual percentage |
| awardedMarks | DECIMAL | Individual assignment marks |
| createdAt | TIMESTAMP | Creation timestamp |

A unique constraint should prevent duplicate results for the same student within a particular assessment version.

### Notification

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| recipientId | UUID | Recipient |
| type | VARCHAR | Notification category |
| title | VARCHAR | Notification title |
| message | TEXT | Notification content |
| resourceType | VARCHAR, nullable | Related resource |
| resourceId | UUID, nullable | Related resource ID |
| readAt | TIMESTAMP, nullable | Read timestamp |
| createdAt | TIMESTAMP | Creation timestamp |

### AuditLog

| Attribute | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| actorId | UUID, nullable | Responsible user |
| action | VARCHAR | Action type |
| entityType | VARCHAR | Target entity |
| entityId | UUID, nullable | Target identifier |
| beforeState | JSONB, nullable | Previous state |
| afterState | JSONB, nullable | New state |
| metadata | JSONB | Additional context |
| createdAt | TIMESTAMP | Event timestamp |

Audit records should be append-only for ordinary application operations.

---

# 6. Core Business Workflows

## 6.1 Propose–Approve–Commit Workflow

This workflow is the central governance mechanism of GROUPWARE.

### Stage 1: Propose

A student submits a project modification.

The backend:

1. Authenticates the student.
2. Verifies group membership.
3. Checks project status.
4. Validates the proposed changes.
5. Records the current project version.
6. Creates a proposal.
7. Stores the proposed changes separately.
8. Records the proposal submission activity.
9. Notifies eligible group members.

At this stage, the master project data remains unchanged.

### Stage 2: Approve

Eligible members review the proposal.

Each member can:

- Approve.
- Reject.

The backend verifies:

- Proposal status.
- Voter eligibility.
- Group membership.
- Proposal creator exclusion.
- Duplicate voting restrictions.

### Voting Formula

Let:

- N = Number of group members eligible to vote.
- A = Number of affirmative votes.

The proposal passes when:

\[
A > \frac{N}{2}
\]

The proposal creator is excluded from N under the initial voting policy.

Example:

| Group size | Proposal creator | Eligible voters | Required approvals |
|---:|---:|---:|---:|
| 3 | 1 | 2 | 2 |
| 4 | 1 | 3 | 2 |
| 5 | 1 | 4 | 3 |
| 6 | 1 | 5 | 3 |
| 7 | 1 | 6 | 4 |

The voting decision must be calculated on the backend.

### Voting Decision Conditions

A proposal may be decided when:

1. The approval threshold is reached.
2. Rejections make approval mathematically impossible.
3. The configured voting deadline expires.

The decision policy must not permit late votes to change a finalized decision.

### Stage 3: Commit

Once approved, the proposal becomes eligible for commitment.

The backend performs the commit through a database transaction.

The process:

1. Lock or safely claim the proposal for processing.
2. Verify its current status.
3. Recalculate or verify the voting outcome.
4. Check the source project version.
5. Check affected element versions.
6. Apply all proposed modifications.
7. Increment the relevant element versions.
8. Increment the project version.
9. Record the project version history.
10. Mark the proposal as committed.
11. Record contribution activities.
12. Create relevant audit records.
13. Persist notification events.

If any critical step fails, the transaction must roll back.

### Workflow Diagram

```mermaid
flowchart TD
    A[Student creates proposal] --> B[Validate proposal]
    B --> C[Save pending proposal]
    C --> D[Notify eligible members]
    D --> E[Members review and vote]
    E --> F{Voting outcome}
    F -->|Insufficient approval| G[Reject proposal]
    F -->|Approval threshold reached| H[Check project version]
    H --> I{Version compatible?}
    I -->|No| J[Mark conflicted]
    I -->|Yes| K[Transactional commit]
    K --> L[Create new project version]
    L --> M[Record activities and audit]
    M --> N[Notify group]
```

## 6.2 Transaction and Concurrency Strategy

The system must protect against:

- Duplicate proposal commitments.
- Duplicate votes.
- Simultaneous proposal decisions.
- Stale modifications.
- Partial project updates.

### Database Transaction Strategy

Use PostgreSQL transactions through Prisma.

For example, a proposal commit must behave as one atomic operation.

```javascript
await prisma.$transaction(async (tx) => {
  // 1. Load and verify proposal state.
  // 2. Verify voting eligibility and outcome.
  // 3. Check project and element versions.
  // 4. Apply all project changes.
  // 5. Create project version history.
  // 6. Update proposal status.
  // 7. Record contribution and audit events.
  // 8. Store notification events.
});
```

The example illustrates the transaction boundary, not a complete implementation.

### Concurrency Protection

The initial implementation should use:

- Unique database constraints for voting.
- Transactional proposal state transitions.
- Optimistic version checks for project elements.
- Appropriate row-level locking for critical state transitions.
- Consistent lock acquisition order for multi-resource operations.

For concurrent proposal commitments, the backend must ensure that only one operation can successfully transition a proposal into its committed state.

A transaction must not perform external network operations such as email delivery before commit.

Notifications should instead be persisted as database events and processed after the transaction succeeds.

---

# 7. Contribution Tracking and Assessment Architecture

This is the second central pillar of GROUPWARE.

## 7.1 Separation of Responsibilities

The system must distinguish four stages:

```mermaid
flowchart LR
    A[Activity Event] --> B[Contribution Candidate]
    B --> C[Evidence Validation]
    C --> D[Assessment Engine]
    D --> E[Assessment Snapshot]
    E --> F[Published Marks]
```

### Stage 1: Activity Event

Records what happened.

Examples:

- Proposal submitted.
- Project modification committed.
- Proposal reviewed.
- Vote submitted.

Activity records are historical evidence of system actions.

### Stage 2: Contribution Candidate

Identifies an activity that may qualify for academic contribution.

Examples:

- Meaningful project modification.
- Valid research contribution.
- Recognized peer review.

A candidate does not automatically receive assessment credit.

### Stage 3: Evidence Validation

Determines whether the candidate meets the instructor's contribution policy.

Possible outcomes:

- PENDING.
- ELIGIBLE.
- REJECTED.
- NEEDS_REVIEW.

### Stage 4: Assessment Calculation

Uses eligible records to calculate individual scores and marks.

The assessment engine must never depend on frontend-calculated contribution percentages.

## 7.2 Activity Categories

The initial implementation should support configurable categories such as:

| Category | Example | Assessment consideration |
|---|---|---|
| PROPOSAL | Submitting a modification | May receive configured participation credit |
| MODIFICATION | Committing meaningful changes | Evaluated based on approved work |
| REVIEW | Reviewing a proposal | May receive review credit |
| APPROVAL | Approving a proposal | May receive limited governance credit |
| REJECTION | Rejecting a proposal | May receive review credit, not modification credit |
| RESEARCH | Providing recognized research evidence | Requires supporting evidence |

The categories and their weights are instructor-configurable.

The system should avoid double-counting the same underlying work.

For example, a single proposal submission, its approval, and its resulting commit are distinct events but must not automatically receive three full units of credit for the same modification.

## 7.3 Contribution Scoring Model

The initial assessment model will use weighted eligible contribution units.

For student i:

\[
S_i = \sum_{j=1}^{n}(U_{ij}\times W_j\times Q_{ij})
\]

Where:

- \(S_i\): Student's total contribution score.
- \(U_{ij}\): Validated contribution units in category j.
- \(W_j\): Configured category weight.
- \(Q_{ij}\): Applicable quality or validation multiplier.

The multiplier must be determined by an explicit assessment rule, not by subjective frontend input.

The initial implementation can use a simple eligibility factor:

- Eligible: 1.
- Rejected: 0.
- Pending: excluded from finalized calculation.

More advanced quality scoring may be introduced only when a defensible and consistently applicable rubric exists.

### Individual Contribution Percentage

\[
P_i = \frac{S_i}{\sum_{k=1}^{m}S_k}\times100
\]

### Individual Assignment Mark

\[
M_i = \frac{P_i}{100}\times M_{\max}
\]

Example:

Assignment maximum: 50 marks.

| Student | Contribution score | Percentage | Mark |
|---|---:|---:|---:|
| A | 40 | 40% | 20 |
| B | 30 | 30% | 15 |
| C | 20 | 20% | 10 |
| D | 10 | 10% | 5 |
| Total | 100 | 100% | 50 |

The sum of individual marks must equal the assignment maximum after applying the defined rounding policy, assuming a positive total contribution score.

### Important Assessment Conditions

- A zero total contribution score requires instructor review.
- Pending evidence must not influence finalized assessment.
- Rejected evidence must not receive eligible contribution credit.
- Duplicate activities must not inflate scores.
- The policy must be versioned.
- Published results must be reproducible.
- Reassessment must create a new assessment version or snapshot.

## 7.4 Assessment Calculation Engine

The assessment engine should be implemented as a pure business-logic service wherever possible.

Example:

```javascript
export function calculateAssessment({
  contributions,
  weights,
  maximumMarks,
}) {
  if (maximumMarks <= 0) {
    throw new Error("Maximum marks must be positive.");
  }

  const scores = contributions.map((contribution) => {
    const weight = weights[contribution.category];

    if (weight === undefined) {
      throw new Error("Missing contribution weight.");
    }

    return {
      userId: contribution.userId,
      score: contribution.units * weight,
    };
  });

  const totalScore = scores.reduce(
    (total, item) => total + item.score,
    0
  );

  if (totalScore <= 0) {
    return {
      status: "REQUIRES_REVIEW",
      results: [],
    };
  }

  const results = scores.map((item) => {
    const percentage = (item.score / totalScore) * 100;

    return {
      userId: item.userId,
      contributionScore: item.score,
      contributionPercentage: percentage,
      awardedMarks: (percentage / 100) * maximumMarks,
    };
  });

  return {
    status: "CALCULATED",
    results,
  };
}
```

This is illustrative pseudocode for the scoring service. The production implementation must first group all contribution records by student, filter eligible records, apply the complete policy, and use decimal-safe arithmetic.

Floating-point arithmetic should not be used as the authoritative financial or grading calculation representation.

Use a decimal library or appropriate PostgreSQL decimal operations for precision-sensitive calculations.

## 7.5 Assessment Snapshot Strategy

Every published assessment must preserve:

- Policy version.
- Activity weights.
- Group membership.
- Eligible contribution records.
- Calculation inputs.
- Calculation outputs.
- Maximum marks.
- Calculation engine version.
- Rounding rules.
- Publishing instructor.
- Publication timestamp.

The snapshot should be immutable through application permissions and database controls.

If an assessment needs correction:

1. The instructor initiates reassessment.
2. The system preserves the existing snapshot.
3. The reason for reassessment is recorded.
4. A new calculation is generated.
5. A new snapshot is created.
6. The revised result is published through an authorized process.

Historical results must remain accessible.

---

# 8. API Architecture

## 8.1 API Design Approach

The backend will expose RESTful APIs.

Base URL:

```text
/api/v1
```

API conventions:

- Use HTTP methods according to operation semantics.
- Use meaningful resource-oriented URLs.
- Return consistent response structures.
- Validate all incoming data.
- Use appropriate HTTP status codes.
- Apply authentication and authorization middleware.
- Support pagination for large collections.
- Document request and response schemas.

## 8.2 Authentication Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/login | Authenticate user |
| POST | /auth/logout | End session |
| GET | /auth/me | Retrieve current user |
| POST | /auth/refresh | Refresh credentials if using refresh tokens |
| PATCH | /auth/password | Change password |

## 8.3 User and Group Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /users | List users |
| POST | /users | Create user |
| GET | /users/:id | Retrieve user |
| PATCH | /users/:id | Update user |
| GET | /groups | List accessible groups |
| POST | /groups | Create group |
| GET | /groups/:id | Retrieve group |
| PATCH | /groups/:id | Update group |
| POST | /groups/:id/members | Assign member |
| DELETE | /groups/:id/members/:userId | End membership |

## 8.4 Project and Assignment Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /projects | List accessible projects |
| POST | /projects | Create project |
| GET | /projects/:id | Retrieve project |
| PATCH | /projects/:id | Update permitted project metadata |
| GET | /projects/:id/versions | View version history |
| GET | /assignments | List assignments |
| POST | /assignments | Create assignment |
| GET | /assignments/:id | Retrieve assignment |
| PATCH | /assignments/:id | Update assignment |

Project content modifications governed by the approval mechanism must not use unrestricted project update endpoints.

## 8.5 Proposal Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /projects/:id/proposals | List proposals |
| POST | /projects/:id/proposals | Submit proposal |
| GET | /proposals/:id | Retrieve proposal |
| POST | /proposals/:id/votes | Cast vote |
| POST | /proposals/:id/withdraw | Withdraw eligible proposal |
| GET | /proposals/:id/votes | View authorized voting results |

The commit operation should be controlled by the backend approval workflow rather than exposed as an unrestricted student operation.

## 8.6 Contribution Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /assignments/:id/contributions | List authorized contributions |
| GET | /contributions/:id | Retrieve contribution |
| POST | /contributions/:id/validate | Validate contribution |
| POST | /contributions/:id/reject | Reject contribution |
| GET | /users/:id/contributions | Retrieve authorized user contribution summary |

Raw activity creation should remain internal to trusted backend workflows.

## 8.7 Assessment Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /assignments/:id/policies | List assessment policies |
| POST | /assignments/:id/policies | Create policy |
| PATCH | /policies/:id | Update draft policy |
| POST | /assignments/:id/assessments/calculate | Calculate assessment |
| GET | /assessments/:id | Retrieve assessment |
| GET | /assessments/:id/results | Retrieve results |
| POST | /assessments/:id/publish | Publish assessment |
| POST | /assessments/:id/reassess | Initiate reassessment |
| GET | /assessments/:id/snapshots | Retrieve assessment history |

Only authorized instructors may perform assessment configuration, review, and publication operations.

## 8.8 Dashboard and Notification Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /dashboard/student | Student dashboard |
| GET | /dashboard/instructor | Instructor dashboard |
| GET | /dashboard/admin | Administrator dashboard |
| GET | /notifications | Retrieve notifications |
| PATCH | /notifications/:id/read | Mark notification as read |
| PATCH | /notifications/read-all | Mark all notifications as read |
| GET | /events/stream | Receive asynchronous event updates |

The dashboard must return only information permitted by the authenticated user's scope.

## 8.9 Standard API Response Structure

Successful response:

```json
{
  "success": true,
  "message": "Proposal submitted successfully.",
  "data": {
    "id": "proposal-uuid",
    "status": "PENDING"
  }
}
```

Error response:

```json
{
  "success": false,
  "message": "You are not authorized to perform this action.",
  "error": {
    "code": "FORBIDDEN"
  }
}
```

Validation error:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    {
      "field": "title",
      "message": "Title is required."
    }
  ]
}
```

Internal error details, stack traces, database credentials, and sensitive information must never be exposed to clients.

---

# 9. Real-Time Communication Architecture

## 9.1 Requirement

GROUPWARE requires asynchronous dashboard updates for:

- New proposals.
- Voting activity.
- Proposal decisions.
- Project commits.
- Contribution updates.
- Assessment publication.
- Notifications.

## 9.2 Recommended Approach: Server-Sent Events

Use Server-Sent Events (SSE) for the initial implementation.

SSE provides a relatively simple mechanism for delivering server-to-client updates over HTTP.

It is appropriate because the initial system primarily needs server-to-browser event delivery.

### Communication Flow

```mermaid
sequenceDiagram
    participant S as Student A
    participant API as Express API
    participant DB as PostgreSQL
    participant SSE as Event Stream
    participant M as Student B

    S->>API: Submit proposal
    API->>DB: Save proposal
    DB-->>API: Commit successful
    API->>SSE: Publish proposal event
    SSE-->>M: New proposal notification
    M->>API: Cast vote
    API->>DB: Save vote and evaluate
    DB-->>API: Decision recorded
    API->>SSE: Publish decision event
    SSE-->>S: Proposal status updated
```

### Implementation Considerations

- Authenticate SSE connections.
- Restrict events to authorized users.
- Avoid exposing sensitive information in event payloads.
- Reconnect clients after connection failures.
- Use event identifiers where replay support is needed.
- Persist notifications independently of the SSE connection.
- Clean up disconnected connections.

SSE is a delivery mechanism, not the source of truth. PostgreSQL remains authoritative.

---

# 10. Authentication and Security Architecture

## 10.1 Authentication Strategy

Use secure, HTTP-only session cookies with server-side session management for the initial web application.

The session must:

- Be generated securely.
- Have an expiration policy.
- Be revocable.
- Be associated with an authenticated user.
- Be protected against session fixation.
- Use secure cookie settings in production.

Cookie configuration should include:

- HttpOnly.
- Secure in production.
- Appropriate SameSite policy.
- Appropriate expiration.
- Restricted cookie path and domain.

Use CSRF protection for state-changing requests when required by the chosen cookie and deployment configuration.

The frontend and backend deployment topology must be considered when selecting cookie and CORS settings.

## 10.2 Password Security

Use Argon2id or bcrypt for password hashing.

Passwords must never be stored in plaintext.

Authentication endpoints should use rate limiting and generic failure messages where appropriate.

## 10.3 Authorization Strategy

Authorization must be checked on the backend for every protected operation.

The system must consider:

1. Authenticated identity.
2. Global role.
3. Group membership.
4. Project ownership or association.
5. Assignment access.
6. Resource-specific permissions.
7. Current resource state.

Frontend route protection is only a usability mechanism, not a security boundary.

## 10.4 Additional Security Controls

| Threat | Mitigation |
|---|---|
| SQL injection | Prisma parameterized queries and safe raw SQL |
| XSS | Output escaping and sanitized user-generated content |
| CSRF | CSRF defenses for cookie-authenticated state changes |
| Unauthorized access | Server-side authorization checks |
| Brute-force attacks | Rate limiting and secure password handling |
| Session theft | Secure cookie configuration and session revocation |
| Duplicate votes | Database unique constraints |
| Grade manipulation | Backend-controlled calculation and publication |
| Activity manipulation | Trusted event generation and evidence validation |
| Unauthorized project modification | Proposal workflow enforcement |
| Data leakage | Scoped database queries and response filtering |
| Audit tampering | Restricted append-only audit operations |

---

# 11. Frontend Design Architecture

## 11.1 UI Design Principles

The interface should prioritize:

- Clarity.
- Professional visual consistency.
- Responsive layouts.
- Accessibility.
- Clear information hierarchy.
- Meaningful feedback.
- Minimal unnecessary interaction.
- Transparent presentation of assessment calculations.

## 11.2 Main Application Layouts

### Public Layout

Contains:

- Landing page.
- Login page.
- Public project information where applicable.

### Student Layout

Contains:

- Student navigation.
- Student dashboard.
- Group workspace.
- Project workspace.
- Proposal management.
- Contribution information.
- Assessment results.
- Notifications.

### Instructor Layout

Contains:

- Instructor navigation.
- Instructor dashboard.
- Group management.
- Project management.
- Assignment management.
- Contribution review.
- Assessment management.
- Reports.

### Administrator Layout

Contains:

- System dashboard.
- User management.
- Role management.
- System configuration.
- Audit information.

## 11.3 Main Application Routes

```text
/
├── /login
│
├── /student
│   ├── /dashboard
│   ├── /groups
│   ├── /groups/:groupId
│   ├── /projects/:projectId
│   ├── /projects/:projectId/proposals
│   ├── /proposals/:proposalId
│   ├── /contributions
│   ├── /assessments
│   └── /notifications
│
├── /instructor
│   ├── /dashboard
│   ├── /groups
│   ├── /projects
│   ├── /assignments
│   ├── /contributions/review
│   ├── /assessments
│   ├── /reports
│   └── /notifications
│
└── /admin
    ├── /dashboard
    ├── /users
    ├── /roles
    ├── /settings
    └── /audit-logs
```

These are frontend navigation routes. Actual authorization must be enforced by backend APIs.

## 11.4 Dashboard Visualization

The dashboards should include:

- Contribution percentage charts.
- Group participation comparisons.
- Proposal status statistics.
- Recent activity timelines.
- Assessment result tables.
- Project progress indicators.

Use Recharts or an equivalent visualization library.

Charts must represent validated data accurately and distinguish between raw activity and eligible contribution.

---

# 12. Error Handling and System Reliability

## 12.1 Error Handling Strategy

The backend should use centralized error handling.

Errors should be categorized into:

- Validation errors.
- Authentication errors.
- Authorization errors.
- Resource not found.
- Business rule violations.
- Version conflicts.
- Database constraint violations.
- Unexpected server errors.

Use consistent HTTP status codes.

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Conflict or invalid state transition |
| 422 | Valid request structure but unacceptable business data |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |

## 12.2 Reliability Requirements

The system must:

- Handle database failures safely.
- Avoid partial transactional updates.
- Preserve historical records.
- Handle expired sessions.
- Handle disconnected SSE clients.
- Prevent duplicate processing of critical operations.
- Maintain database backups.
- Support database restoration.

## 12.3 Idempotency

Operations that may be retried should be designed to avoid unintended duplicate effects.

Examples:

- Proposal commitment.
- Assessment publication.
- Notification processing.
- External or repeated submission requests.

Use database state checks, uniqueness constraints, and idempotency keys where appropriate.

---

# 13. Testing Architecture

Testing must cover both individual modules and end-to-end business workflows.

## 13.1 Backend Testing

Use Vitest and Supertest.

Test:

- Authentication.
- Authorization.
- Group membership.
- Proposal creation.
- Voting eligibility.
- Majority calculation.
- Proposal state transitions.
- Version conflict detection.
- Transaction rollback.
- Duplicate voting prevention.
- Contribution validation.
- Assessment calculation.
- Snapshot creation.
- Assessment publication.

## 13.2 Frontend Testing

Use Vitest and React Testing Library.

Test:

- Authentication forms.
- Role-specific navigation.
- Proposal forms.
- Voting interfaces.
- Dashboard rendering.
- Contribution visualizations.
- Assessment breakdowns.
- Notification interactions.

## 13.3 End-to-End Testing

Use Playwright.

Important scenarios:

1. Instructor creates a group.
2. Instructor assigns students.
3. Instructor creates a project.
4. Student submits a proposal.
5. Other members vote.
6. The proposal is approved.
7. The backend commits the modification.
8. Contribution records are generated.
9. Instructor reviews contribution evidence.
10. Assessment is calculated.
11. Instructor publishes results.
12. Students view their marks.

## 13.4 Critical Integrity Tests

The following cases require particular attention:

- Two simultaneous votes from the same user.
- Two simultaneous commit requests for the same proposal.
- Two proposals modifying the same project element.
- A proposal created against an outdated version.
- A failed commit operation.
- An assessment with zero eligible contributions.
- A policy change after publication.
- A reassessment that must preserve the original result.
- Unauthorized attempts to modify assessment records.

---

# 14. Deployment Architecture

## 14.1 Initial Deployment

The initial system may use separate frontend and backend deployment environments.

```mermaid
flowchart TB
    USER[User Browser]

    subgraph HOSTING["Application Hosting"]
        FRONTEND[React Frontend]
        BACKEND[Express API]
    end

    subgraph DATABASE["Database Hosting"]
        POSTGRES[(PostgreSQL)]
    end

    USER --> FRONTEND
    FRONTEND -->|HTTPS REST / SSE| BACKEND
    BACKEND --> POSTGRES
```

## 14.2 Environment Configuration

Frontend:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Backend:

```env
PORT=5000
NODE_ENV=development

DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/groupware

SESSION_SECRET=REPLACE_WITH_SECURE_RANDOM_SECRET

FRONTEND_URL=http://localhost:5173
```

Production secrets must be generated securely and managed outside source control.

## 14.3 Database Management

Use Prisma migrations for schema changes.

The development team must:

- Create migrations for database changes.
- Test migrations before deployment.
- Maintain seed data for development.
- Back up production data.
- Avoid destructive production migrations without a recovery plan.

---

# 15. Important Architecture Decisions

The following decisions establish the proposed technical baseline.

| ID | Decision | Rationale |
|---|---|---|
| ADR-01 | Use a modular monolithic backend | Simpler implementation and deployment. |
| ADR-02 | Separate frontend and backend applications | Clear technology and responsibility boundaries. |
| ADR-03 | Use PostgreSQL | Strong relational integrity and transaction support. |
| ADR-04 | Use Prisma ORM | Consistent database access and migrations. |
| ADR-05 | Use REST APIs | Simple, documented frontend/backend communication. |
| ADR-06 | Use session-based authentication | Suitable for a browser-based application. |
| ADR-07 | Use SSE for initial live updates | Simpler server-to-client event delivery. |
| ADR-08 | Use a versioned proposal workflow | Protects shared project state. |
| ADR-09 | Use transactional commits | Prevents partially applied modifications. |
| ADR-10 | Separate activities from contributions | Prevents raw activity counts from directly determining marks. |
| ADR-11 | Use configurable contribution weights | Supports instructor-defined assessment policies. |
| ADR-12 | Preserve immutable assessment snapshots | Ensures historical reproducibility. |
| ADR-13 | Use decimal-safe grading calculations | Avoids floating-point precision errors. |
| ADR-14 | Use backend authorization | Prevents reliance on frontend-only security. |

---

# 16. Implementation Phases

The development process should follow the dependency order of the architecture.

## Phase 1: Foundation

- Repository setup.
- Frontend and backend initialization.
- PostgreSQL configuration.
- Prisma setup.
- Database schema foundation.
- Authentication.
- Role-based authorization.
- User management.

## Phase 2: Academic Management

- Group management.
- Group membership.
- Project management.
- Project elements.
- Assignment management.
- Assessment policy configuration.

## Phase 3: Collaboration Governance

- Proposal submission.
- Proposal changesets.
- Voting.
- Majority evaluation.
- Version management.
- Transactional commitment.
- Audit records.

## Phase 4: Contribution and Assessment

- Activity tracking.
- Contribution candidates.
- Evidence validation.
- Weighted contribution calculation.
- Individual mark distribution.
- Assessment snapshots.
- Assessment publication.

## Phase 5: Dashboards and Reporting

- Student dashboard.
- Instructor dashboard.
- Contribution leaderboard.
- Proposal statistics.
- Notifications.
- SSE updates.
- Reports and analytics.

## Phase 6: Quality Assurance and Delivery

- Unit testing.
- Integration testing.
- End-to-end testing.
- Concurrency testing.
- Security testing.
- Performance testing.
- Documentation.
- Deployment.
- Final demonstration.

Security, validation, testing, and documentation must be addressed continuously across all phases.

---

# 17. Future Architectural Extensions

The initial architecture should allow future enhancements without introducing unnecessary complexity into the first release.

Potential extensions include:

- WebSocket-based bidirectional collaboration.
- Background job processing.
- Advanced contribution-quality rubrics.
- AI-assisted activity analysis.
- Source-code repository integration.
- Automated project artifact comparison.
- Institutional LMS integration.
- Advanced analytics.
- Multi-institution support.

These extensions should be introduced only when justified by actual requirements.

---

# 18. Conclusion

GROUPWARE will use a modular monolithic backend, a separately maintained React frontend, and PostgreSQL as its authoritative database.

The architecture emphasizes transactional integrity, traceable collaboration, evidence-based contribution assessment, and reproducible academic grading.

Its two most important subsystems are:

1. The Propose–Approve–Commit governance engine, which protects shared project modifications through peer approval and transactional version management.
2. The Automated Individual Assessment Engine, which converts validated contribution records into explainable individual marks and preserves published results through immutable snapshots.

The proposed architecture is intentionally practical for a three-month academic development schedule while providing a strong foundation for a secure, maintainable, and competition-quality application.

---

**Document:** `docs/design.md`
**Version:** 1.0
**Status:** Proposed Architecture Baseline
**Next Document:** `docs/agent.md`


---

# 19. Architecture & Schema Addendum (v2.0)

- **Database Schema Updates (`backend/prisma/schema.prisma`):**
  - Added `User.mustChangePassword` (`Boolean @default(false)`), `User.securityQuestion`, `User.securityAnswerHash`.
  - Added `UserSecurityHint` model (`id`, `userId`, `question`, `answerHash`, `createdAt`, `updatedAt`, `onDelete: Cascade`).
- **New API Endpoints:**
  - `POST /api/v1/users/batch` — Bulk Excel/CSV user provisioning (`SYSTEM_ADMIN`).
  - `POST /api/v1/users/:id/reset-password` — Reset user password to initial pattern (`SYSTEM_ADMIN`).
  - `GET/POST/PATCH/DELETE /api/v1/auth/security-hints` — Up to 3 recovery hints CRUD with password confirmation.
  - `POST /api/v1/auth/forgot-password/question` & `/forgot-password/reset` — Self-service recovery (5/min & 15/hr rate-limited).
  - `GET /api/v1/contributions/changelog` — Student proposal & element diff change log (`INSTRUCTOR`, `SYSTEM_ADMIN`).
- **Frontend PWA & Design System:**
  - `public/manifest.webmanifest` (`start_url: "/login"`, `display: "standalone"`), `public/sw.js` (stale-while-revalidate static/constant cache + network-first API fallback), and `ThemeContext` CSS variables (`--btn-primary-bg`, `--btn-primary-hover`, `--btn-primary-active`, `--btn-primary-text`).
