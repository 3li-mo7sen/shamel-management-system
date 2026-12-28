# Contributing to Shamel Management System

Welcome to the **Shamel Management System** engineering repository. To keep our graduation project clean, traceable, and ready for Term 2 production delivery, all team members follow the workflow below.

## 1. Branching Strategy

- `main`: Always deployable and protected. Houses verified documentation and the live MVP/production build.
- `develop`: Integration branch for Term 2 features prior to release milestones.
- Feature / Fix branches: Always branch off `main` (or `develop` in Term 2) using descriptive prefixes:
  - `feat/<scope>-<short-description>` (e.g., `feat/api-meal-qr-burning`)
  - `fix/<scope>-<short-description>` (e.g., `fix/mvp-rtl-table-alignment`)
  - `docs/<section>-<short-description>` (e.g., `docs/ch4-erd-2level-update`)
  - `chore/<short-description>` (e.g., `chore/docker-sqlserver-setup`)

## 2. Commit Message Standard (Conventional Commits)

Use clear, scoped commits:

```text
<type>(<scope>): <concise summary>
```

Examples:
- `feat(mvp): implement nightly auto-reconciliation engine (FR-27..FR-30)`
- `docs(architecture): upload verified 4.3 and 4.5.1 sequence diagrams`
- `fix(schema): replace bed_id FK with apartment_id in Residency_Enrollments`

## 3. Pull Request Checklist

Before opening a PR against `main` or `develop`:
1. Verify all changes adhere to the **6 Locked Architectural Rules** in [`docs/requirements/SYSTEM_SPECIFICATION.md`](docs/requirements/SYSTEM_SPECIFICATION.md).
2. Ensure `apps/mvp` passes `npm run build` and TypeScript checks with zero errors.
3. Verify both **English (LTR)** and **Arabic (RTL)** UI layouts when modifying frontend screens.
4. Link the corresponding GitHub Issue (`Closes #<issue-number>`).
5. Request review from at least one teammate before merging.
