# GROUPWARE User Manual

**Version:** 2.0  
**Institution:** Ambo University — Department of Information Technology  

---

## Table of Contents
1. [Introduction](#1-introduction)
2. [Installing GROUPWARE as an App (PWA) & Offline Mode](#2-installing-groupware-as-an-app-pwa--offline-mode)
3. [Authentication, Initial Password Change & Recovery Hints](#3-authentication-initial-password-change--recovery-hints)
4. [Personalization: Themes, Button Colors & Quick Tour](#4-personalization-themes-button-colors--quick-tour)
5. [Student Guide](#5-student-guide)
6. [Instructor Guide](#6-instructor-guide)
7. [System Administrator Guide](#7-system-administrator-guide)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Introduction

GROUPWARE is an academic collaboration and automated individual assessment platform. It ensures fair grading in group projects by requiring all project edits to pass peer-reviewed **Proposals** and by calculating individual marks exclusively from **instructor-validated contribution evidence**.

![Landing Page](screenshots/landing.png)

---

## 2. Installing GROUPWARE as an App (PWA) & Offline Mode

- On the landing page, scroll to the **Install App** section and click **Install App** (or use your browser's **Install / Add to Home Screen** menu).
- Once installed, GROUPWARE launches directly into the Sign-In / Dashboard workspace rather than the marketing landing page.
- **Offline Support:** When campus Wi-Fi drops, an **Offline Mode** banner appears at the top of the screen while cached assets and previously loaded read-only dashboard data remain viewable.

---

## 3. Authentication, Initial Password Change & Recovery Hints

### 3.1 Signing In & Mandatory Password Rotation
- Navigate to `/login` and sign in with your Ambo University email and password.
- **First-Time Students & Instructors:** If your account was newly created, batch-imported, or reset by an administrator, a mandatory **Change Initial Password** screen appears immediately. You must set a new password (minimum 8 characters) before accessing any dashboard.

### 3.2 Configuring Password Recovery Hints (Up to 3)
1. Open **Profile & Security** from the sidebar.
2. Under **Password Recovery Hints**, click **Add Recovery Hint**.
3. Choose a default security question or select **Custom question...** to write your own.
4. Enter your answer and confirm with your current password.
5. You can maintain up to **3** hints and edit or delete them anytime (with password confirmation).

### 3.3 Self-Service Password Reset
- On the `/login` page, click **Forgot password? Reset with security question**.
- Enter your email, select one of your configured hints, enter your answer, and choose a new password.
- Authentication endpoints are protected by rate limits (**5 attempts/minute**, **15 attempts/hour**).

---

## 4. Personalization: Themes, Button Colors & Quick Tour

- **Light / Dark Mode:** Click the Sun/Moon icon in the top header to switch themes.
- **Button Accent Colors:** In **Profile & Security**, customize primary button colors independently for **Light Theme** and **Dark Theme** (Indigo, Emerald, Amber, Rose, Sky, Violet).
- **Notifications:** Click the Bell icon in the header, then click any notification to open its **Notification Detail Modal** and mark it as read.
- **Quick Tour:** Newcomers receive a component-targeted tooltip tour (**Next / Got it / Skip**). Click the `?` icon in the top header to replay it anytime.

---

## 5. Student Guide

![Student Dashboard](screenshots/student-dashboard.png)

1. **Live Team Portal (`/student/dashboard`):** View multi-color analytics for your portal activity, validated contribution leaderboard, proposal outcomes, and filterable/sortable **Recent Team Activity**.
2. **My Groups (`/student/groups`):** Switch between Grid, List, and Table views, inspect teammates, and open your **Project Workspace**.
3. **Propose–Approve–Commit:**
   - Inside a project workspace, click **New Proposal** to propose creating, updating, or deleting project elements.
   - Eligible group peers (excluding the proposal author) vote **Approve** or **Reject**.
   - Once strict majority is reached, the proposal commits atomically and creates a new project version.
4. **My Contributions (`/student/contributions`):** Filter, sort, and inspect your recorded activities and their validation status (`PENDING`, `ELIGIBLE`, `REJECTED`).
5. **Assessments (`/student/assessments`):** View published individual scores, contribution percentages, and awarded marks.

---

## 6. Instructor Guide

![Instructor Dashboard](screenshots/instructor-dashboard.png)

1. **Academic Groups (`/instructor/groups`):** Create groups, switch between Grid/List/Table views (with expandable student sub-rows), and assign students. Each group enforces **at most 1 active Leader**.
2. **Projects & Assignments:** Create versioned project workspaces and configure assignments with maximum marks.
3. **Contribution Validation Queue (`/instructor/contributions/review`):**
   - Click **View** on any item to inspect full metadata and the **From → To** element diff (`ChangeDiffViewer`) before deciding.
   - **Approve** and **Reject** actions appear only on `PENDING` / `NEEDS_REVIEW` records; already-decided records are view-only.

![Contribution Validation Queue](screenshots/instructor-validation.png)

4. **Student Change Log (`/instructor/changelog`):** Track every student's proposals and committed **From → To** element changes across all projects.

![Student Change Log](screenshots/proposal-details.png)

5. **Automated Assessments (`/instructor/assessments`):**
   - Configure category weights via **Configure Policy Weights**.
   - Click **Calculate Assessment** to generate draft marks (duplicate calculations for the same assignment are prevented).
   - Click **Publish Snapshot** to freeze immutable grades and notify students, or **Reassess** on a published snapshot to create a linked reassessment version.

![Automated Assessments](screenshots/instructor-assessments.png)

---

## 7. System Administrator Guide

![Admin Dashboard](screenshots/admin-dashboard.png)

1. **System Administration (`/admin/dashboard`):** Monitor user role distribution, platform entity counts, audit action breakdowns, and the filterable/sortable **Recent Audit Log**.
2. **User Management (`/admin/users`):**
   - **Create User:** Generates an intelligent initial password (`firstName + role + 5-digit + @ambo-year`) shown in a disabled preview field. Note: new `SYSTEM_ADMIN` accounts cannot be registered.
   - **Import Excel / Batch Register:** Upload `.xlsx`, `.xls`, or `.csv` files (or download the template) to bulk-register students and instructors with per-row error reporting and initial password output.
   - **Row Actions:** Activate/Deactivate, Update, Reset Password (to initial pattern), and Delete.

---

## 8. Troubleshooting

- **"Too many authentication attempts":** Wait 1 minute (5/min limit) or 1 hour (15/hr limit) before retrying.
- **"Offline Mode" banner shown:** Reconnect to the network to submit proposals, votes, or validations.
- **Forgot password without a hint:** Ask your System Administrator to click **Reset** on your account in User Management.
