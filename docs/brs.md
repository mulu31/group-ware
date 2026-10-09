

# GROUPWARE
## Business Requirements Specification (BRS)

**Project Name:** GROUPWARE — Remote Collaboration, Accountability & Automated Assessment Engine
**Document:** Business Requirements Specification
**Version:** 1.0
**Status:** Draft
**Prepared For:** Ambo University, Department of Information Technology
**Project Duration:** Approximately 3 months
**Technology Stack:** React.js, Tailwind CSS, Node.js, Express.js, PostgreSQL

---

# 1. Introduction

## 1.1 Purpose

This Business Requirements Specification (BRS) defines the business needs, objectives, stakeholders, operational processes, business rules, and expected outcomes of the GROUPWARE platform.

GROUPWARE is intended to improve accountability, transparency, and fairness in academic group-project collaboration. It addresses the problem of unequal participation in student groups, where individual contributions are difficult to identify and instructors may assign the same grade to all members despite differences in actual work.

This document establishes what the platform must achieve from a business and operational perspective. It serves as a reference for system design, development, testing, evaluation, and project acceptance.

## 1.2 Business Context

Academic group assignments are commonly used to develop collaboration, communication, problem-solving, and teamwork skills.

However, conventional group-project assessment frequently evaluates the final group submission rather than the actual contribution of each member.

This creates several challenges:

- Some students contribute substantially more than others.
- Instructors have limited visibility into individual participation.
- Students may receive identical marks despite unequal contributions.
- Team members may disagree about who performed particular tasks.
- Collaboration history and decisions are often scattered across communication platforms.
- There may be insufficient evidence to resolve contribution disputes objectively.

GROUPWARE addresses these challenges by providing a centralized collaboration and accountability environment in which meaningful project activities can be recorded, reviewed, validated, and translated into individual assessment results.

## 1.3 Business Problem Statement

The university needs a reliable way to monitor and evaluate individual participation in academic group projects without depending exclusively on subjective peer opinions or final group submissions.

The existing approach does not consistently provide:

1. A transparent process for proposing and approving project changes.
2. Reliable records of individual participation.
3. Verifiable evidence of contributions.
4. A consistent mechanism for calculating individual marks.
5. Visibility into group participation and performance.
6. Reproducible assessment records that can support reviews and disputes.

The absence of these capabilities can result in unfair grading, reduced accountability, ineffective collaboration, and difficulty evaluating individual learning outcomes.

## 1.4 Business Vision

To establish a transparent, accountable, and evidence-based academic collaboration environment where individual contributions are visible, group decisions are traceable, and assessment outcomes are fair and explainable.

## 1.5 Business Mission

GROUPWARE aims to:

- Improve accountability in academic group projects.
- Encourage meaningful participation from every group member.
- Make collaborative decisions transparent.
- Provide instructors with reliable participation information.
- Support evidence-based individual assessment.
- Reduce disputes caused by unclear contribution records.
- Improve the overall quality of academic teamwork.

---

# 2. Business Objectives

The following objectives define the measurable business outcomes expected from GROUPWARE.

| ID | Business objective | Expected outcome |
|---|---|---|
| BO-01 | Improve individual accountability | Every relevant project activity can be associated with its responsible member. |
| BO-02 | Ensure transparent collaboration | Proposed changes and their approval history are visible to authorized members. |
| BO-03 | Improve assessment fairness | Individual marks reflect validated contributions rather than automatically treating every member equally. |
| BO-04 | Reduce subjective evaluation | Assessment calculations use recorded evidence and defined policies. |
| BO-05 | Improve instructor oversight | Instructors can monitor group activity and individual performance. |
| BO-06 | Encourage participation | Students can see their contribution status and understand expectations. |
| BO-07 | Preserve assessment integrity | Published results remain reproducible and traceable. |
| BO-08 | Reduce contribution disputes | The platform provides records that support investigation and review. |
| BO-09 | Improve collaboration quality | Teams use a structured process for submitting, reviewing, and committing changes. |
| BO-10 | Support academic decision-making | Reports provide useful information about team and individual performance. |

## 2.1 Business Success Indicators

The project should be evaluated using measurable indicators rather than relying only on whether the application is operational.

| Indicator | Measurement |
|---|---|
| Contribution traceability | Percentage of recorded eligible activities associated with identifiable members. |
| Assessment transparency | Percentage of published assessments with accessible calculation breakdowns. |
| Workflow compliance | Percentage of committed proposals that passed the required approval process. |
| Assessment reproducibility | Percentage of published assessments with complete preserved snapshots. |
| Instructor visibility | Availability of group and individual participation reports. |
| Dispute support | Availability of relevant evidence and assessment history for reviewed cases. |
| User adoption | Participation of assigned students and instructors in platform workflows. |

Actual numerical targets should be agreed upon during project evaluation or pilot testing. They should not be treated as established university performance statistics.

---

# 3. Stakeholder Analysis

## 3.1 Primary Stakeholders

### 3.1.1 Students

Students are the primary users of the collaboration environment.

**Business interests:**

- Participate in group assignments.
- Propose project changes.
- Review proposals submitted by other members.
- Approve or reject proposals.
- Maintain a visible record of their participation.
- Understand how individual contributions affect assessment.
- Review their assessment results.
- Raise concerns about incorrect or disputed records.

**Expected business benefits:**

- Fairer recognition of individual work.
- Greater accountability among team members.
- Transparency in group decisions.
- Better understanding of individual performance.

### 3.1.2 Instructors

Instructors supervise academic projects and define assessment policies.

**Business interests:**

- Create and manage assignments.
- Establish group assessment policies.
- Monitor team participation.
- Review contribution evidence.
- Identify inactive or disproportionately contributing members.
- Evaluate individual performance.
- Publish and review assessment results.
- Resolve assessment disputes.

**Expected business benefits:**

- Reduced manual assessment effort.
- Better visibility into student participation.
- More defensible grading decisions.
- Consistent assessment procedures.

### 3.1.3 System Administrators

System administrators manage the operational environment and user access.

**Business interests:**

- Manage user accounts and access.
- Maintain platform configuration.
- Support instructors and students.
- Monitor system activity.
- Review security and operational audit records.

**Expected business benefits:**

- Centralized administration.
- Improved operational control.
- Better visibility into platform usage.

## 3.2 Secondary Stakeholders

| Stakeholder | Interest |
|---|---|
| Department management | Academic accountability and project oversight. |
| Academic evaluators | Evidence that the platform meets the challenge objectives. |
| Project development team | Clear business expectations and acceptance criteria. |
| University IT support | Maintainability, reliability, and operational support. |

Secondary stakeholders may not use the platform directly but may benefit from its reports, transparency, and academic outcomes.

## 3.3 Stakeholder Responsibility Matrix

| Business activity | Student | Instructor | Administrator |
|---|---|---|---|
| Participate in a project | Responsible | Oversees | — |
| Create assignments | — | Responsible | — |
| Manage groups | Participates | Responsible | Supports where authorized |
| Submit proposals | Responsible | Oversees | — |
| Review proposals | Responsible | Oversees | — |
| Approve or reject proposals | Responsible | — | — |
| Validate contribution evidence | Provides evidence | Responsible | — |
| Define assessment policies | — | Responsible | — |
| Calculate individual assessment | Views results | Responsible for oversight and publication | — |
| Publish assessment results | Views results | Responsible | — |
| Manage user accounts | — | — | Responsible |
| Review operational audit records | — | As authorized | Responsible |

The system must enforce permissions independently of this business responsibility matrix.

---

# 4. Business Scope

## 4.1 In-Scope Business Capabilities

GROUPWARE will provide the following business capabilities.

### 4.1.1 User and Access Management

The platform will provide controlled access for students, instructors, and administrators.

It will support:

- User registration or authorized account creation.
- Authentication.
- Role-based access.
- Account management.
- Appropriate access restrictions.

### 4.1.2 Academic Group Management

Instructors will be able to organize students into project groups.

The business process must support:

- Creating groups.
- Assigning students to groups.
- Assigning groups to projects.
- Identifying group membership.
- Maintaining group membership history where necessary.

### 4.1.3 Project and Assignment Management

Instructors will create and manage academic projects and assignments.

The platform must support:

- Project descriptions.
- Assignment instructions.
- Maximum marks.
- Assessment weights and policies.
- Submission or evaluation deadlines.
- Assignment availability.
- Group assignment associations.

### 4.1.4 Structured Proposal and Approval

The platform will provide a controlled process for collaborative modifications.

A team member submits a proposal. Other eligible members review and vote on it. Once the required approval condition is satisfied, the proposal can be committed to the shared project state.

The process must preserve:

- Proposal ownership.
- Proposal content.
- Voting records.
- Approval outcomes.
- Commit history.
- Relevant project versions.

### 4.1.5 Contribution Tracking

The platform will record meaningful activities associated with group projects.

Examples include:

- Submitting proposals.
- Modifying project content.
- Reviewing proposals.
- Approving or rejecting proposals.
- Providing documented research or other recognized work.
- Participating in approved collaborative activities.

The platform must distinguish between simply performing an action and demonstrating a meaningful contribution.

### 4.1.6 Evidence-Based Contribution Validation

Recorded activity will not automatically be treated as valid contribution.

The platform must provide a mechanism for evaluating whether recorded activities represent legitimate, relevant, and eligible work.

Examples:

- A proposal containing a meaningful improvement may qualify.
- Repeated trivial edits should not automatically produce high contribution scores.
- A rejected proposal may contain legitimate research or review effort that deserves separate recognition.
- Duplicate or misleading activities should not be counted repeatedly.

### 4.1.7 Automated Individual Assessment

The platform will calculate individual assessment results using validated contribution records and instructor-defined assessment policies.

The calculation must be:

- Consistent.
- Explainable.
- Reproducible.
- Configurable within authorized academic policies.
- Subject to instructor oversight.

### 4.1.8 Live Team Portal

Students will have access to a team portal that displays relevant collaboration and performance information.

It should include:

- Group participation.
- Contribution percentages.
- Individual assessment information where authorized.
- Team activity.
- Proposal status.
- Approval history.
- Relevant notifications.

The leaderboard must communicate participation transparently without implying that raw activity count alone represents academic quality.

### 4.1.9 Instructor Monitoring and Reporting

Instructors will be able to monitor groups, review contributions, inspect assessment calculations, and generate reports.

### 4.1.10 Audit and Assessment History

Important actions and assessment decisions must be traceable.

The platform must preserve sufficient information to investigate disputes and reproduce published assessment outcomes.

## 4.2 Out-of-Scope Capabilities

The following capabilities are not part of the initial project scope:

- Full university student information management.
- Tuition or financial management.
- Full learning management system functionality.
- Video conferencing.
- Real-time audio communication.
- General-purpose instant messaging.
- Automatic assessment of all source-code quality.
- Artificial intelligence-based student behavior prediction.
- Integration with external university ERP systems.
- Native Android or iOS applications.
- University-wide examination management.

These capabilities may be considered for future versions if the university identifies a business need.

---

# 5. Business Requirements

This section defines the high-level business capabilities that GROUPWARE must deliver.

## 5.1 BR-01: Centralized Academic Collaboration

The university requires a centralized platform where students can collaborate on assigned group projects.

The platform must ensure that relevant collaboration activities occur within a traceable environment.

**Business value:** Reduces fragmented collaboration records and improves visibility.

## 5.2 BR-02: Controlled Project Modification

The university requires a structured modification process that prevents unapproved changes from silently becoming part of the shared project state.

**Business value:** Improves team decision-making and preserves project integrity.

## 5.3 BR-03: Majority-Based Proposal Approval

Eligible team members must be able to review and vote on proposed modifications.

A proposal must satisfy the configured approval policy before commitment.

**Business value:** Encourages collective responsibility and transparent decisions.

## 5.4 BR-04: Traceable Modification History

The platform must preserve who proposed a modification, who reviewed it, how members voted, and whether it was committed.

**Business value:** Provides accountability and supports dispute resolution.

## 5.5 BR-05: Individual Contribution Identification

The university requires a mechanism to identify the participation of individual students within group projects.

**Business value:** Makes individual work more visible.

## 5.6 BR-06: Evidence-Based Contribution Recognition

The platform must distinguish meaningful, validated contributions from insignificant or repeated activities.

**Business value:** Reduces manipulation and improves assessment quality.

## 5.7 BR-07: Automated Contribution Calculation

The platform must calculate individual contribution percentages using eligible contribution records and the instructor-defined assessment policy.

**Business value:** Reduces manual calculation and promotes consistency.

## 5.8 BR-08: Individual Mark Distribution

The platform must use calculated individual contribution percentages to determine individual marks from an instructor-defined assignment maximum.

**Business value:** Supports differentiated assessment based on recorded contributions.

## 5.9 BR-09: Instructor Assessment Control

Instructors must retain control over assessment policies, validation decisions, review, and publication.

**Business value:** Preserves academic oversight and prevents uncontrolled automated grading.

## 5.10 BR-10: Transparent Student Feedback

Students must be able to understand their recorded contributions and how the assessment process affects their individual results.

**Business value:** Builds trust and encourages accountability.

## 5.11 BR-11: Group Performance Visibility

The platform must provide a live view of team participation and relevant assessment information.

**Business value:** Helps students and instructors identify participation imbalances.

## 5.12 BR-12: Reproducible Published Assessments

The platform must preserve the information used to calculate every finalized assessment.

Published results must not silently change when an instructor modifies a future assessment policy.

**Business value:** Protects assessment integrity and supports academic review.

## 5.13 BR-13: Dispute and Review Support

The platform must provide instructors with relevant records for investigating contribution and assessment disputes.

**Business value:** Makes decisions more transparent and defensible.

## 5.14 BR-14: Secure and Authorized Access

The platform must protect academic information and ensure that users can access only the information and operations permitted by their roles.

**Business value:** Protects students, instructors, and academic records.

---

# 6. Business Process Definitions

## 6.1 Process 1: Academic Group and Assignment Setup

**Objective:** Establish the groups, projects, and assessment conditions before collaboration begins.

**Primary actor:** Instructor.

**Preconditions:**

- The instructor has an authorized account.
- Relevant students exist in the platform.

**Process:**

1. Instructor creates or selects an academic project.
2. Instructor defines its description and objectives.
3. Instructor creates an assignment.
4. Instructor defines the maximum marks and assessment policy.
5. Instructor creates student groups.
6. Instructor assigns students to the appropriate groups.
7. Instructor assigns the project or assignment to the groups.
8. Students receive access to their assigned project.

**Expected outcome:** Students can begin collaborating under defined academic conditions.

<escape>**Business process flow:**</escape>

```mermaid
flowchart TD
    A[Instructor logs in] --> B[Create project]
    B --> C[Create assignment]
    C --> D[Define assessment policy]
    D --> E[Create groups]
    E --> F[Assign students]
    F --> G[Assign project to groups]
    G --> H[Students access project]
```

## 6.2 Process 2: Proposal Submission

**Objective:** Allow a student to request a modification to the shared project.

**Primary actor:** Student.

**Preconditions:**

- Student belongs to an active project group.
- Project is open for collaboration.
- Student has permission to submit proposals.

**Process:**

1. Student opens the assigned project.
2. Student identifies a required modification.
3. Student prepares a proposal.
4. Student provides the relevant modification and explanation.
5. Student submits the proposal.
6. The platform records the proposal and its source project version.
7. The platform notifies eligible group members.
8. The proposal becomes available for review.

**Expected outcome:** A pending proposal exists without silently modifying the shared project state.

## 6.3 Process 3: Proposal Review and Approval

**Objective:** Ensure that proposed changes are reviewed and approved before commitment.

**Primary actors:** Eligible group members.

**Preconditions:**

- A valid pending proposal exists.
- The project is available for collaboration.
- Eligible voters are identified.

**Process:**

1. Members open the pending proposal.
2. Members review the proposed modification.
3. Members evaluate its relevance and correctness.
4. Eligible members submit their votes.
5. The platform evaluates the voting result.
6. If the required majority is achieved, the proposal becomes approved.
7. If the proposal fails the approval condition, it is rejected according to the applicable voting policy.
8. The platform records the decision and notifies relevant members.

**Expected outcome:** A proposal receives an explicit decision supported by recorded votes.

### Initial Business Voting Policy

The initial policy proposed for GROUPWARE is:

- The proposal creator cannot vote on their own proposal.
- Only eligible members of the relevant group participate in voting.
- Approval requires strictly more than 50% of eligible voters.
- Abstentions and missing votes are not approvals.
- A proposal that does not receive sufficient approval by the configured voting deadline is rejected or closed according to the assignment policy.

**Example:**

A group has five members. One member creates a proposal.

- Total group members: 5.
- Proposal creator: 1.
- Eligible voters: 4.
- Required affirmative votes: 3.

The proposal requires three affirmative votes to pass.

The final voting deadline and any instructor override policy must be configured before implementation.

## 6.4 Process 4: Proposal Commitment

**Objective:** Safely incorporate an approved modification into the shared project.

**Primary actor:** System.

**Preconditions:**

- Proposal has achieved approval.
- The project is still available.
- The proposal is compatible with the current project version.

**Process:**

1. The system verifies the approval result.
2. The system checks the proposal's source version.
3. The system checks whether the shared project has changed since the proposal was created.
4. If no conflict exists, the modification is committed.
5. A new project version is created.
6. The system records the committed modification and its associated contribution information.
7. Relevant group members are notified.

If the project has changed in a way that makes the proposal stale or incompatible:

1. The system prevents silent overwriting.
2. The proposal is marked as conflicted.
3. The conflict is recorded.
4. The proposer and relevant members are notified.
5. The proposer may revise and resubmit the proposal.

**Expected outcome:** Only approved and valid modifications become part of the shared project state.

### Business Integrity Requirement

Approval and commitment must be treated as one integrity-controlled operation.

A failure during commitment must not leave the project partially updated or the proposal incorrectly marked as committed.

## 6.5 Process 5: Contribution Recording and Validation

**Objective:** Identify and recognize legitimate individual work.

**Primary actors:** System and instructor.

**Process:**

1. A student performs a relevant project activity.
2. The platform records the activity and its responsible user.
3. Supporting evidence is associated with the activity where applicable.
4. The platform checks for duplicate, invalid, or insignificant records.
5. Eligible contribution records are identified.
6. Activities requiring instructor review are submitted for validation.
7. The instructor reviews the evidence where necessary.
8. The contribution is approved, rejected, or returned for clarification.
9. Eligible contributions become available to the assessment engine.

**Expected outcome:** Contribution assessment is based on validated and relevant records.

### Contribution Classification

GROUPWARE must distinguish three concepts:

| Concept | Meaning |
|---|---|
| Activity | An action performed by a student. |
| Contribution | Work that provides value to the assigned project. |
| Evidence | Information that supports the validity and relevance of a claimed contribution. |

An activity does not automatically qualify as a contribution.

For example, repeatedly submitting trivial modifications may produce many activity records but should not automatically result in a high contribution score.

Similarly, a proposal that is rejected should not automatically receive approved-modification credit. However, legitimate research, review, or other recognized work associated with it may still qualify under the instructor's contribution policy.

## 6.6 Process 6: Individual Assessment Calculation

**Objective:** Calculate individual marks based on eligible contributions.

**Primary actors:** System and instructor.

**Preconditions:**

- An assignment has a defined maximum mark.
- Assessment policies are established.
- Eligible contribution records are available.
- The assessment period is defined.

**Process:**

1. The instructor initiates assessment or the configured assessment period closes.
2. The system retrieves eligible contribution records.
3. The system groups records by student and assignment.
4. The system applies the configured contribution weights.
5. The system calculates individual contribution scores.
6. The system derives contribution percentages.
7. The system calculates individual marks.
8. The instructor reviews the assessment breakdown.
9. The instructor approves and publishes the results.
10. The platform creates an immutable assessment snapshot.
11. Students receive access to their published results.

**Expected outcome:** Every eligible student receives an explainable individual assessment result.

### Initial Business Calculation Model

The business calculation must be configurable by the instructor rather than relying on a universal activity-count formula.

A proposed general model is:

\[
S_i = \sum_{j=1}^{n}(A_{ij}\times W_j\times V_{ij})
\]

Where:

- \(S_i\) = total eligible contribution score for student \(i\).
- \(A_{ij}\) = recognized contribution amount or score for activity category \(j\).
- \(W_j\) = instructor-defined weight for category \(j\).
- \(V_{ij}\) = applicable validation factor for the contribution.

The individual contribution percentage is:

\[
P_i = \frac{S_i}{\sum_{k=1}^{m}S_k}\times100
\]

The individual assignment mark is:

\[
M_i = \frac{P_i}{100}\times M_{\max}
\]

Where:

- \(P_i\) = individual contribution percentage.
- \(M_i\) = individual mark.
- \(M_{\max}\) = assignment maximum mark.

**Important business conditions:**

1. Only eligible and validated records may influence the final calculation.
2. The total contribution score must be positive before proportional distribution is performed.
3. If all contribution scores are zero, the system must not divide by zero or invent a contribution distribution. The assessment must be flagged for instructor review.
4. Rounding must follow a defined and consistently applied policy.
5. The calculation must be explainable to the instructor and, where appropriate, students.
6. Instructors must be able to review results before publication.

This formula is a proposed business model, not a claim that the original challenge brief prescribes a particular mathematical formula. The final weights, activity categories, and validation rules must be agreed upon before implementation.

## 6.7 Process 7: Assessment Snapshot and Publication

**Objective:** Preserve the exact basis of a published assessment.

**Primary actor:** System, under instructor authorization.

**Process:**

1. The instructor reviews calculated results.
2. The instructor approves publication.
3. The system records the assessment policy and calculation version.
4. The system preserves the relevant group membership and eligible contribution records.
5. The system stores each student's calculated score, percentage, and mark.
6. The system records the publishing instructor and publication timestamp.
7. The system makes results available to authorized students.
8. Any later reassessment creates a new version with an explicit reason and history.

**Expected outcome:** Published results remain reproducible and cannot be silently altered by later policy changes.

### Required Snapshot Information

A published assessment snapshot should preserve:

- Assignment identity.
- Assessment period.
- Group membership at the time of assessment.
- Maximum assignment mark.
- Assessment policy and weight configuration.
- Formula or calculation version.
- Eligible contribution records or immutable references to them.
- Individual contribution scores.
- Individual contribution percentages.
- Individual marks.
- Rounding policy.
- Publishing instructor.
- Publication timestamp.
- Reassessment history, where applicable.

## 6.8 Process 8: Student Monitoring and Team Portal

**Objective:** Give team members visibility into collaboration and participation.

**Primary actor:** Student.

**Process:**

1. Student opens the assigned group portal.
2. The platform displays relevant team activity.
3. The student reviews pending proposals and decisions.
4. The student reviews contribution information.
5. The student checks individual performance information available to them.
6. The student receives notifications about relevant project events.

**Expected outcome:** Students understand the status of their collaboration and can identify participation issues.

The leaderboard should display a clear explanation of what its percentages represent. It must not mislead students into interpreting raw action counts as validated academic contribution.

## 6.9 Process 9: Instructor Monitoring and Dispute Review

**Objective:** Allow instructors to investigate contribution and assessment concerns.

**Primary actor:** Instructor.

**Process:**

1. Instructor opens a project or assignment.
2. Instructor reviews team activity.
3. Instructor identifies a contribution or assessment concern.
4. Instructor examines the relevant proposal, evidence, approval history, or assessment snapshot.
5. Instructor determines whether correction or reassessment is justified.
6. The platform records the decision and its reason.
7. Relevant parties receive appropriate notifications.

**Expected outcome:** Academic decisions are supported by traceable records.

---

# 7. Business Rules and Policies

The following rules define the initial operational policies of GROUPWARE.

| ID | Business rule |
|---|---|
| BPR-01 | Every project must be associated with an authorized instructor or responsible academic owner. |
| BPR-02 | Every student participating in a group project must belong to an assigned group. |
| BPR-03 | Students may only access projects and group information permitted by their assignments and permissions. |
| BPR-04 | A project modification must be submitted as a proposal when the controlled proposal workflow applies. |
| BPR-05 | A pending proposal must not automatically modify the committed project state. |
| BPR-06 | Proposal creators cannot vote on their own proposals under the initial voting policy. |
| BPR-07 | Only eligible group members may vote on a proposal. |
| BPR-08 | A proposal must satisfy the configured approval threshold before commitment. |
| BPR-09 | Missing votes and abstentions are not affirmative votes. |
| BPR-10 | Proposal decisions and voting records must be preserved. |
| BPR-11 | Approved proposals must pass version and conflict validation before commitment. |
| BPR-12 | Concurrent modifications must not silently overwrite previously committed project data. |
| BPR-13 | Failed commitment operations must not leave partially updated project data. |
| BPR-14 | Relevant project activities must be associated with their responsible users. |
| BPR-15 | Recorded activities must not automatically be considered valid contributions. |
| BPR-16 | Contribution eligibility must follow the instructor-defined assessment policy. |
| BPR-17 | Duplicate, insignificant, or invalid activities must not artificially increase contribution scores. |
| BPR-18 | Legitimate research and review work may qualify for contribution recognition even when a related proposal is rejected. |
| BPR-19 | Only eligible contribution records may influence automated assessment calculations. |
| BPR-20 | Assessment calculations must use the applicable assignment maximum mark and configured policy. |
| BPR-21 | If the total eligible contribution score is zero, the system must require instructor review rather than generate a misleading proportional distribution. |
| BPR-22 | Instructors must review and authorize publication of finalized assessment results. |
| BPR-23 | Published assessment results must have a reproducible snapshot. |
| BPR-24 | Changes to future assessment policies must not silently modify previously published results. |
| BPR-25 | Reassessment must preserve the previous result and record the reason for the new assessment. |
| BPR-26 | Students must only access assessment information permitted by the academic visibility policy. |
| BPR-27 | Important administrative, academic, and assessment actions must be traceable. |
| BPR-28 | The system must enforce role-based permissions for all protected business operations. |

---

# 8. Business Information Requirements

GROUPWARE must manage the information required to support its business processes.

| Information category | Required information | Business purpose |
|---|---|---|
| User information | Identity, account details, role, status | User identification and access control |
| Group information | Group name, members, project association | Academic group organization |
| Project information | Title, description, ownership, status | Project management |
| Assignment information | Instructions, maximum marks, deadline, policy | Academic task management |
| Proposal information | Creator, description, changes, status, source version | Controlled collaboration |
| Voting information | Eligible voters, votes, decisions | Approval transparency |
| Version information | Version number, changes, commit history | Project integrity |
| Activity information | User, activity type, time, project association | Participation tracking |
| Evidence information | Evidence reference, description, validation status | Contribution verification |
| Contribution information | Category, score, weight, eligibility | Assessment preparation |
| Assessment information | Score, percentage, mark, policy version | Individual grading |
| Snapshot information | Frozen assessment inputs and outputs | Reproducibility |
| Notification information | Recipient, event, message, status | Communication |
| Audit information | Actor, action, target, timestamp, relevant details | Accountability |

## 8.1 Information Quality Requirements

Business information must be:

- Accurate: Records should correctly represent the actions and decisions they describe.
- Complete: Important business actions must retain sufficient context.
- Consistent: The same policy should be applied consistently within an assessment.
- Traceable: Records should identify relevant users, timestamps, and related entities.
- Protected: Access must follow authorization policies.
- Reproducible: Published assessments must preserve their calculation basis.

---

# 9. Business Reporting Requirements

GROUPWARE should provide reports that support academic monitoring and decision-making.

## 9.1 Student Reports

Students should be able to review:

- Personal contribution summary.
- Individual contribution percentage.
- Individual assessment mark.
- Eligible contribution breakdown.
- Proposal history.
- Voting history.
- Assessment publication details.
- Relevant feedback and notifications.

Students must not gain access to confidential information belonging to other students unless the applicable academic visibility policy permits it.

## 9.2 Group Reports

Group reports should include:

- Group membership.
- Group activity summary.
- Proposal statistics.
- Approved and rejected proposals.
- Pending proposals.
- Member contribution distribution.
- Participation comparisons.
- Project progress information.

## 9.3 Instructor Reports

Instructor reports should include:

- Assignment performance.
- Group participation overview.
- Individual contribution breakdown.
- Evidence validation records.
- Assessment calculation details.
- Students requiring review.
- Proposal and approval history.
- Assessment publication history.
- Reassessment records.

## 9.4 Administrative Reports

Administrative reporting should focus on:

- User account status.
- Role distribution.
- Platform usage.
- Relevant operational audit records.

Administrative access to academic assessment information must follow explicitly authorized permissions.

---

# 10. Business Risk Analysis

The following risks may affect the success, fairness, or adoption of GROUPWARE.

| ID | Business risk | Potential impact | Proposed mitigation |
|---|---|---|---|
| R-01 | Students manipulate activity records | Unfair contribution scores | Evidence validation, duplicate detection, audit records |
| R-02 | Students approve proposals without meaningful review | Weak project quality | Transparent voting history and instructor oversight |
| R-03 | Contribution weights are poorly configured | Misleading individual marks | Configurable policies, previews, instructor approval |
| R-04 | Students disagree with assessment outcomes | Academic disputes | Explainable calculations and preserved evidence |
| R-05 | Concurrent proposals create conflicts | Lost or inconsistent changes | Version checks and transaction-controlled commitment |
| R-06 | Students have unequal access to project resources | Biased participation measurements | Instructor review and documented exceptions |
| R-07 | Instructors do not consistently validate evidence | Inconsistent assessment | Defined validation policy and review workflow |
| R-08 | Published results change unexpectedly | Loss of assessment trust | Immutable snapshots and versioned reassessment |
| R-09 | Students do not adopt the platform | Incomplete participation records | Simple workflows and clear onboarding |
| R-10 | Platform failure causes data loss | Loss of academic records | Backup, recovery, and integrity controls |
| R-11 | Poor network connectivity interrupts participation | Incomplete or delayed activity | Reliable submission handling and clear operation feedback |
| R-12 | Leaderboards encourage unhealthy competition | Reduced collaboration quality | Clear scoring explanations and emphasis on meaningful work |

## 10.1 Critical Business Risk: Measuring Activity Instead of Contribution

The most important risk is treating the number of recorded actions as a direct measure of student performance.

For example:

- Student A submits ten insignificant modifications.
- Student B submits two substantial improvements.
- Student C performs important research and reviews several proposals.

A naive activity-count system could incorrectly rank Student A highest.

GROUPWARE must therefore evaluate contribution quality, relevance, evidence, and applicable policy—not just activity quantity.

This distinction is fundamental to the platform's credibility.

## 10.2 Critical Business Risk: Automated Assessment Without Academic Oversight

Automated calculation improves consistency but does not eliminate the instructor's academic responsibility.

The platform should calculate and explain results, while instructors retain authority over validation, exceptional cases, and publication.

Automation must support academic judgment rather than replace it.

---

# 11. Business Constraints and Assumptions

## 11.1 Constraints

1. The project is expected to be completed within approximately three months.
2. The platform must address the mandatory requirements of the official GROUPWARE challenge.
3. The approved technology stack is React.js, Tailwind CSS, Node.js, Express.js, and PostgreSQL.
4. Frontend and backend must remain independently organized in separate application folders.
5. The initial implementation must prioritize the essential collaboration and assessment workflows.
6. The system must be usable through a modern web browser.
7. Development resources and testing time are limited by the academic project schedule.

## 11.2 Assumptions

1. Instructors can provide the required academic project and assignment information.
2. Students have access to accounts and a compatible web browser.
3. Each academic project has identifiable groups and members.
4. Instructors are responsible for defining applicable assessment policies.
5. Contribution records can be associated with users and projects.
6. Users have sufficient network access to interact with the platform.
7. The university or project evaluators will provide feedback during development or demonstration.

These assumptions should be verified during project planning and stakeholder review.

---

# 12. Business Acceptance Criteria

The platform will be considered to have achieved its essential business objectives when the following conditions are demonstrated.

| ID | Acceptance criterion | Expected result |
|---|---|---|
| BAC-01 | User access | Students, instructors, and administrators can access authorized functions. |
| BAC-02 | Group management | Instructors can create groups and assign students. |
| BAC-03 | Assignment management | Instructors can create assignments with defined assessment conditions. |
| BAC-04 | Proposal submission | Students can submit project modifications as proposals. |
| BAC-05 | Proposal visibility | Relevant group members can review pending proposals. |
| BAC-06 | Peer approval | Eligible members can approve or reject proposals. |
| BAC-07 | Majority enforcement | The platform correctly evaluates the configured approval threshold. |
| BAC-08 | Proposal commitment | Approved, valid proposals can be committed to the shared project. |
| BAC-09 | Version integrity | Stale proposals and conflicting modifications are detected. |
| BAC-10 | Contribution tracking | Relevant activities are associated with their responsible users. |
| BAC-11 | Evidence validation | Contributions can be validated before assessment. |
| BAC-12 | Automated calculation | Individual contribution percentages are calculated from eligible records. |
| BAC-13 | Mark distribution | Individual marks are calculated using the assignment maximum mark. |
| BAC-14 | Instructor oversight | Instructors can review assessment calculations before publication. |
| BAC-15 | Assessment transparency | Students can understand their published assessment breakdown. |
| BAC-16 | Team portal | Team members can review relevant collaboration and contribution information. |
| BAC-17 | Instructor reporting | Instructors can inspect group and individual performance. |
| BAC-18 | Assessment snapshots | Published results preserve their calculation inputs and outputs. |
| BAC-19 | Reassessment history | New assessments preserve previous results and record reasons. |
| BAC-20 | Auditability | Important business operations are traceable. |
| BAC-21 | Data protection | Users cannot access unauthorized academic information. |

The acceptance criteria above define business-level outcomes. Detailed technical test cases and implementation verification will be specified in the testing documentation.

---

# 13. Business Value and Expected Benefits

## 13.1 Benefits to Students

- Fairer recognition of individual effort.
- Greater responsibility for assigned work.
- Transparent collaboration decisions.
- Visibility into individual participation.
- Better understanding of assessment results.
- Improved teamwork discipline.

## 13.2 Benefits to Instructors

- Better visibility into group activity.
- Reduced manual contribution tracking.
- More structured assessment.
- Access to evidence supporting individual marks.
- Better ability to identify inactive or unbalanced groups.
- Improved dispute investigation.

## 13.3 Benefits to the University

- Stronger academic accountability.
- Improved transparency in group assessment.
- Better documentation of collaborative work.
- A reusable platform for academic project management.
- Potential for future integration with broader academic systems.

## 13.4 Benefits to Academic Collaboration

The platform is intended to improve collaboration, not simply rank students.

A successful implementation should encourage students to contribute meaningfully, review one another's work, make decisions transparently, and take shared responsibility for project quality.

---

# 14. Implementation Priorities

Given the approximately three-month project duration, implementation should prioritize business value and mandatory challenge requirements.

## Priority 1 — Essential Foundation

- Authentication and role-based access.
- User and group management.
- Project and assignment management.
- Proposal submission.
- Peer review and majority approval.
- Transaction-safe proposal commitment.
- Basic contribution tracking.

## Priority 2 — Assessment and Accountability

- Contribution evidence.
- Contribution validation.
- Configurable contribution weights.
- Individual contribution calculations.
- Individual mark distribution.
- Assessment review and publication.
- Immutable assessment snapshots.

## Priority 3 — Visibility and Quality

- Student team portal.
- Contribution leaderboard.
- Instructor dashboard.
- Notifications.
- Reporting and analytics.
- Audit history.
- Security and performance testing.
- User experience refinement.

These priorities are intended to guide development sequencing. Essential security, authorization, data-integrity, and testing requirements must be implemented throughout development rather than postponed until the final phase.

---

# 15. Relationship to Other Project Documents

This BRS is part of the GROUPWARE project documentation set.

| Document | Responsibility |
|---|---|
| `docs/requirement.md` | Defines system scope, functional requirements, non-functional requirements, business rules, and technical constraints. |
| `docs/brs.md` | Defines business needs, objectives, stakeholders, workflows, policies, risks, and expected business outcomes. |
| `docs/agent.md` | Will define development-agent responsibilities, project conventions, and constraints. |
| `docs/gemini.md` | Will provide project-specific guidance for AI-assisted development. |
| `docs/design.md` | Will define architecture, database design, modules, interfaces, and technical decisions. |
| `docs/testing.md` | Will define the verification strategy and detailed test coverage. |

All documents must remain consistent. If a business requirement changes, the corresponding system requirements, design decisions, and tests must be reviewed.

---

# 16. Conclusion

GROUPWARE is designed to address a practical academic problem: unequal participation in group assignments and the difficulty of evaluating individual contributions fairly.

The platform establishes a structured approach to collaboration through proposal submission, peer approval, controlled commitment, contribution tracking, evidence validation, and automated individual assessment.

Its business value depends on more than recording user activity or calculating percentages. It must provide trustworthy contribution evidence, protect collaborative project integrity, preserve assessment history, and keep instructors responsible for academic decisions.

The successful delivery of GROUPWARE will provide students and instructors with a more transparent, accountable, and evidence-based environment for academic group projects.

---

**End of Document**


---

# 17. Business Rule Refinements (v2.0)

- **BR-AUTH-01 (Mandatory Initial Password Rotation):** Non-admin accounts provisioned by an administrator (`mustChangePassword = true`) must rotate their initial password before accessing protected academic workflows.
- **BR-AUTH-02 (Seeded Admin Exclusivity):** New `SYSTEM_ADMIN` accounts cannot be created through UI or API registration/batch endpoints.
- **BR-AUTH-03 (Security Hint Recovery):** Self-service password reset requires answering one of up to 3 configured security hints (`UserSecurityHint`) and revokes all active sessions upon reset.
- **BR-GRP-01 (Single Group Leader):** Each `Group` may have at most one active `LEADER` member at any time.
- **BR-ASSESS-01 (No Duplicate Assessments):** Only one active assessment lifecycle may be initiated per assignment via `calculate`; subsequent evaluations must use `reassess` to preserve snapshot lineage.
