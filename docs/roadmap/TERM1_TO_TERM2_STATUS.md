# Term 1 → Term 2 Engineering Status Tracker

Last synced with Google Drive: **2026-12-28**

## 1. Completed Work (Term 1)

| Deliverable | Owner | Status | Location |
| :--- | :--- | :---: | :--- |
| System Architecture (`Ch4 4.3`) | Ali Mohsen | Done | [`docs/architecture/Ch4_4.3_System_Architecture_AliMohsen_Batch3.pdf`](../architecture/Ch4_4.3_System_Architecture_AliMohsen_Batch3.pdf) |
| Sequence Diagrams (`Ch4 4.5.1.1–4.5.1.3`) | Ali Mohsen | Done | [`docs/architecture/Ch4_4.5.1_Sequence_Diagrams_AliMohsen_Batch3.pdf`](../architecture/Ch4_4.5.1_Sequence_Diagrams_AliMohsen_Batch3.pdf) |
| Unified Functional & Non-Functional Requirements (`3.7.1`, `3.7.2`) | Ali Mohsen | 98% (minor wording + PDF export) | [`docs/requirements/SYSTEM_SPECIFICATION.md`](../requirements/SYSTEM_SPECIFICATION.md) |
| DFD Level 0 & Level 1 (`4.4.2`–`4.4.3`) | Hussein Yasser | Done | Google Drive (`Hussein/`) |
| Admin & Engine Use Cases (`4.2.3`) | Fadel Ramadan | Done | Google Drive (`Fadel/`) |
| Chapter 2 Project Plan & Gantt Chart | Mariam Talaat | Done | Google Drive (`Mariam/`) |
| Student Use Cases (`4.1.1.1`–`4.2.1`) | Mark Refaat | Done | Google Drive (`Mark/`) |
| Interactive Bilingual Web MVP (`apps/mvp`) | Ali Mohsen | Done & Deployed | [`apps/mvp/`](../../apps/mvp/) |

## 2. In Progress (Final Term 1 Documentation Alignment)

| Owner | Remaining Items |
| :--- | :--- |
| **Fadel** | Update `Residency_Enrollments` FK (`bed_id` → `apartment_id`), update ERD/Schema header (`SQL Server` + `2-Level`), remove AI/room references from `Introduction & Motivation`. |
| **Hussein** | Align `Table 4.5` (`4.4.1`) with Single Daily QR, lock `Microsoft SQL Server` in `3.3`, update `Problem Statement`. |
| **Mariam** | Align Cafeteria scenario tables & `4.8.2` Meal Records mockup with Single Daily Pickup QR, merge scenario tables into `4.1_4.2.2`, clean `Measure of Success`. |
| **Mark** | Clean `room/bed`, `share ticket`, and billing formula in `4.8.1` mockups; remove `Offline-First` from `2.1`–`2.2`; note `3.7.1.1` is superseded by Ali's unified `3.7.1`. |
| **Ali** | Clean AI/Python mentions from older `3.9.1` & `Overview`; replace 3 `room` words in `3.7.1`/`3.7.2` and upload `.pdf` copies. |
| **Mena** | Recompile Master Book after all chapter updates using Ali's unified `3.7.1`. |

## 3. Upcoming (Term 2 Production Implementation)

1. `services/api`: ASP.NET Core Web API (.NET 8 LTS) + EF Core Migrations + SQL Server + Hangfire + Fawry Webhooks.
2. `apps/web`: Upgrade MVP frontend from client-side state store to live REST/SignalR API integration against `services/api`.
3. Containerized deployment via `docker-compose.yml` + GitHub Actions CI/CD.
