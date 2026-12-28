# Shamel Management System — Project Roadmap

## Phase 1: First Term — Analysis, System Design & Interactive MVP (Current Milestone)

### Completed
- [x] **Locked Architectural Baseline:** Unified 6 project rules (2-level `Building → Apartment`, Single Daily Meal QR, Login-Only RBAC, Web-Only Software-Only, `.NET 8 + SQL Server + Hangfire + Fawry + Docker`, `Net Fee = X − Y`).
- [x] **System Requirements (`Ch3 3.7`):** Complete `FR-01`–`FR-37` and `NFR-01`–`NFR-15` covering all 4 actors and automated engines.
- [x] **System Architecture (`Ch4 4.3`) & Sequence Diagrams (`Ch4 4.5.1`):** High-resolution diagrams, `.drawio` sources, and formatted Word/PDF deliverables verified and committed in `docs/architecture/`.
- [x] **Data Flow Diagrams (`Ch4 4.4.2`–`4.4.3`) & State Diagrams (`Ch4 4.4.1`):** Updated to 2-level housing model.
- [x] **Student Survey Form:** Live bilingual/Arabic validation survey deployed and calibrated.
- [x] **Interactive Bilingual MVP (`apps/mvp`):** Full-featured demo web app implementing all 4 roles (`Student`, `Building Supervisor`, `Cafeteria Staff`, `Admin`), exact Shamel UI/UX, and live GitHub Pages deployment.

### In Progress (Pre-Submission Term 1 Book Alignment)
- [ ] **Database & ERD Alignment (`Fadel`):** Update `Residency_Enrollments` (`bed_id` → `apartment_id`), update ERD header from `PostgreSQL 16 / 4-Level Bed Map` to `SQL Server / 2-Level Building → Apartment`, clean `Introduction & Motivation`.
- [ ] **State & Risks Cleanup (`Hussein`):** Align `Table 4.5` in `4.4.1` with Single Daily Meal QR, lock `Microsoft SQL Server` in `3.3`, update `Problem Statement`.
- [ ] **Use Cases & UI Alignment (`Mariam` & `Mark`):** Align cafeteria scenario tables & UI mockups (`4.8.1`, `4.8.2`) with Single Daily Pickup QR, remove `room/bed` and `share ticket` from `4.8.1`, remove `Offline-First` from `2.1`–`2.2`.
- [ ] **Older Docs Cleanup (`Ali`):** Remove AI/Python references from `3.9.1` & `Overview.docx`; align 3 minor `room` → `apartment` terms in `3.7.1`/`3.7.2` and export `.pdf`.
- [ ] **Final Book Compilation (`Mena`):** Recompile master First Term book using Ali's unified `3.7.1` and all teammates' corrected chapters.

---

## Phase 2: Second Term — Production System Implementation

- [ ] **Sprint 1 — Core Infrastructure & Auth:** ASP.NET Core Web API (.NET 8 LTS), SQL Server schema migrations (EF Core), Docker Compose, Login-Only JWT RBAC (`FR-01`–`FR-04`).
- [ ] **Sprint 2 — Admission & Housing Allocation:** Al-Zahraa priority ranking engine, 2-level `Building → Apartment` map with SQL row-version concurrency locking (`FR-05`–`FR-12`).
- [ ] **Sprint 3 — Points Wallet & Single Daily Meal QR:** Append-only Immutable Wallet Ledger, HMAC-signed single-use QR generation & burning, Kitchen Preparation Aggregation (`FR-13`–`FR-19`).
- [ ] **Sprint 4 — Nightly Attendance & Auto-Reconciliation Engine:** Time-bound attendance sessions, temporary QR verification, Hangfire Auto-Reconciliation job (`FR-20`–`FR-30`).
- [ ] **Sprint 5 — Fawry Billing, Maintenance & Clearance:** Signed Fawry webhook integration (`Net Fee = X − Y`), maintenance ticket workflow with image storage, end-of-year apartment inspection & electronic clearance gate (`FR-31`–`FR-37`).
- [ ] **Sprint 6 — Hardening, Load Testing & Graduation Defense:** End-to-end integration tests, security audit, production deployment, and live demo defense.
