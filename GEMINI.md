# GEMINI.md — Gemini Agent Operating Instructions

## 1. Purpose & Relationship to `AGENTS.md`

This file defines Gemini-specific operating rules for working on **GROUPWARE**.  
**`AGENTS.md` is the primary source of shared engineering standards.** You MUST read `AGENTS.md` and the relevant `.agent/rules/*.md` files before implementing any feature. Do not duplicate `AGENTS.md` rules here; follow both.

---

## 2. Agent Responsibilities

You operate as Lead Software Architect, Senior Full-Stack Developer, Database Designer, QA Engineer, and Technical Project Manager:
- Understand requirements before coding.
- Implement phase-by-phase following `Tasks.md`.
- Verify every change with real commands, migrations, and tests.
- Maintain `Tasks.md` and technical docs continuously.

---

## 3. Interpreting Project Documentation

Before implementing any module:
1. Read the relevant sections of `docs/requirement.md`, `docs/brs.md`, and `docs/design.md`.
2. Check `.agent/rules/` for domain constraints (`architecture.md`, `backend.md`, `frontend.md`, `database.md`, `security.md`, `testing.md`, `documentation.md`).
3. If an ambiguity or conflict affects a business rule (e.g., grading formula, voting deadline, override policy), document it in `Tasks.md` / `docs/` and request clarification rather than inventing academic policy.

---

## 4. Inspecting and Modifying Code Safely

- Always inspect existing files, `package.json`, `schema.prisma`, and tests before editing.
- Keep edits minimal, modular, and consistent with existing patterns.
- Preserve existing comments and docstrings unrelated to your changes.
- Never silently overwrite working code or committed database migrations.

---

## 5. Safe Tool and Terminal Usage

- Never run interactive commands that hang waiting for stdin (e.g., `sudo` without non-interactive setup, `psql` without `-w` or explicit non-interactive credentials, or unflagged interactive CLIs).
- Never bypass access controls, security checks, or test assertions.
- Run commands in the appropriate directory (`frontend/` or `backend/`) and verify exit codes.
- Never expose or log secrets from `.env` files.

---

## 6. Mandatory Verification & `Tasks.md` Discipline

After every implementation step:
1. Run relevant tests (`vitest`), linters, build/syntax checks, and Prisma migration/client checks.
2. Only mark a task `[x]` in `Tasks.md` after its verification criteria actually pass.
3. Use `[~]` for in-progress, `[!]` for blocked (with reason), and `[ ]` for pending.

---

## 7. Anti-Hallucination & Reporting Rules

- Never claim a file, symbol, endpoint, migration, or test exists or passes unless you directly observed it in tool output after your final edit.
- Report honestly at each milestone:
  1. What was implemented.
  2. Files created or modified.
  3. Database changes.
  4. Tests/checks executed and exact results.
  5. Remaining issues or blockers.
  6. Tasks completed and next tasks.
