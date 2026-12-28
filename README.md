# Shamel Management System (نظام شامل لإدارة المدن الجامعية الذكي)

[![MVP CI](https://github.com/3li-mo7sen/shamel-management-system/actions/workflows/ci.yml/badge.svg)](https://github.com/3li-mo7sen/shamel-management-system/actions/workflows/ci.yml)
[![Deploy Interactive MVP](https://github.com/3li-mo7sen/shamel-management-system/actions/workflows/deploy-mvp.yml/badge.svg)](https://github.com/3li-mo7sen/shamel-management-system/actions/workflows/deploy-mvp.yml)
[![Live Demo](https://img.shields.io/badge/Live_MVP-Try_Interactive_Demo-1a234e?style=flat)](https://3li-mo7sen.github.io/shamel-management-system/)

> **Graduation Project — Faculty of Computers & Information, Luxor University**  
> **Academic Supervisor:** Dr. Bassem Abdelatty Eldeeb  
> **Status:** Term 1 Complete (Documentation, Architecture & Interactive MVP) → Term 2 Production Implementation Ready

---

## Live Interactive MVP

**Try the interactive First-Term MVP directly in your browser (Arabic RTL & English LTR):**  
**[https://3li-mo7sen.github.io/shamel-management-system/](https://3li-mo7sen.github.io/shamel-management-system/)**

The MVP implements all **4 RBAC portals** backed by an interactive client-side domain engine matching `FR-01` through `FR-37`:
- **Student Portal:** Interactive 2-level `Building → Apartment` selection (no rooms/beds), Points Wallet & Single Daily Meal Booking with encrypted single-use QR, Nightly Attendance QR & Overnight Leave Permits, Fawry Monthly Net Fee (`Base Fee X − Saved Points Y`), Maintenance Tickets, and End-of-Year Clearance status.
- **Building Supervisor Portal:** Nightly QR Attendance Session control, QR & Manual Visual Identity Verification, **Live Auto-Reconciliation Engine** (automatically cancels absent students' next-day meals, refunds excused leaves, forfeits unexcused points + logs violations, and recalculates kitchen prep totals), Leave Permit approval, Maintenance tracking, and End-of-Year Apartment Inspection & Damage Fines.
- **Cafeteria Staff Portal:** Single Daily Meal QR Scanner with visual photo verification and one-time burn protection, plus Live Daily Meal Pickup & Kitchen Prep Quantities.
- **Admin Portal:** Executive KPIs, Live Kitchen Preparation Aggregation, Al-Zahraa Admission Priority Ranking Engine, Login-Only RBAC & Supervisor Delegation management, Buildings/Apartments & Daily Menu administration, and Fawry Financial monitoring.

---

## Locked System Architecture Baseline

Every deliverable in this repository enforces the team's 6 locked architectural rules:

1. **2-Level Housing Hierarchy:** `Building → Apartment` only (interactive apartment selection showing empty spots and resident faculty/level; no room or bed granularity).
2. **Single Daily Meal QR (`Single Pickup`):** Students compose all daily meal items in one daily booking and receive a single encrypted, non-transferable, single-use QR burned immediately upon serving (`FR-15`–`FR-18`).
3. **Login-Only RBAC:** Admin provisions accounts for all four actors and may delegate Student account control to Building Supervisors (`FR-01`–`FR-04`). No self-registration.
4. **Software-Only, Online Web Platform:** Responsive Bilingual React SPA (Arabic RTL / English LTR). No native mobile app, no offline sync, no AI module, and no physical RFID hardware gates.
5. **Target Production Stack (Term 2):** React + TypeScript SPA · ASP.NET Core Web API (.NET 8 LTS / C#) · Entity Framework Core · ASP.NET Core Identity & JWT · Hangfire · Microsoft SQL Server · Fawry Pay API (Signed HTTPS Webhooks) · Docker & Docker Compose.
6. **Monthly Billing Formula:** `Net Monthly Fee = Base Fee (X) − Saved Points Value (Y)` (+ any unpaid Damage Fines blocking electronic clearance).

### System Architecture (`Section 4.3`)

![Shamel System Architecture](docs/architecture/Ch4_4.3_System_Architecture_AliMohsen_Batch3.png)

---

## Repository Structure

```text
shamel-management-system/
├── .github/                  # CI/CD workflows (lint, build, GitHub Pages MVP deploy) & issue/PR templates
├── apps/
│   └── mvp/                  # Term 1 Interactive Bilingual MVP (React + TypeScript + Tailwind + Vite)
├── docs/
│   ├── architecture/         # Verified Ch4 4.3 System Architecture & 4.5.1 Sequence Diagrams (.png, .drawio, .pdf)
│   ├── requirements/         # Unified System Specification (FR-01..FR-37, NFRs, Database Schema mapping)
│   └── roadmap/              # Term 1 Completed Work vs In-Progress Alignment vs Term 2 Backlog
├── services/
│   └── api/                  # Term 2 ASP.NET Core Web API (.NET 8 LTS) implementation blueprint & scaffold
├── docker-compose.yml        # Containerized local stack blueprint for Term 2
├── CONTRIBUTING.md           # Branching strategy, Conventional Commits, and PR guidelines
└── ROADMAP.md                # Full project milestones (Term 1 → Term 2)
```

---

## Quick Start (Run MVP Locally)

```bash
git clone git@github.com:3li-mo7sen/shamel-management-system.git
cd shamel-management-system/apps/mvp
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Use the **1-click Demo Actor** cards on the Login screen (or the top **Role Switcher** bar) to experience cross-role workflows end-to-end.

---

## Project Team

| Team Member | Primary Responsibilities |
| :--- | :--- |
| **Ali Mohsen** | Functional & Non-Functional Requirements (`3.7`), Platform Components (`3.9`), System Architecture (`4.3`), Sequence Diagrams (`4.5.1`), Repository & MVP Lead |
| **Fadel Ramadan** | Introduction & Motivation, Admin/Engine Use Cases (`4.2.3`), Class Diagram (`4.6.1`), ERD & Database Schema (`4.7`) |
| **Hussein Yasser** | Problem Statement, Risks & Constraints (`3.3`), Quality Assurance (`3.6`), State Diagrams (`4.4.1`), DFDs (`4.4.2`–`4.4.3`) |
| **Mariam Talaat** | Project Plan & Gantt Chart, Feasibility (`3.4`–`3.5`), Supervisor/Cafeteria Use Cases (`4.1`–`4.2.2`), Staff/Admin UI Mockups (`4.8.2`–`4.8.3`) |
| **Mark Refaat** | Aim & Objectives, Related Work (`2.1`–`2.2`), Student Use Cases (`4.1.1.1`–`4.2.1`), Student UI Mockups (`4.8.1`) |
| **Mena Amir** | Master Book Compilation, Cross-Chapter Formatting & Final Document Integration |

---

## Documentation & Links

- [Master Documentation Index](docs/README.md)
- [System Specification (`FR-01`–`FR-37` & Locked Rules)](docs/requirements/SYSTEM_SPECIFICATION.md)
- [Term 1 → Term 2 Status & Backlog](docs/roadmap/TERM1_TO_TERM2_STATUS.md)
- [Contribution Guide](CONTRIBUTING.md)
- [Project Roadmap](ROADMAP.md)
