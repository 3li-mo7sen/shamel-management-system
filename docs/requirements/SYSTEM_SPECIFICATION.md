# Shamel Management System — Unified System Specification

This document is the **Single Source of Truth** for both the First-Term Interactive MVP (`apps/mvp`) and the Second-Term Production Implementation (`services/api`). It prevents specification drift across contributors and AI sessions.

---

## 1. Six Locked Architectural Rules

1. **2-Level Housing Hierarchy:** `Building → Apartment` only. Accepted students browse available apartments showing empty spots and the college & academic level of current residents. No room or bed granularity.
2. **Single Daily Meal QR (`Single Pickup`):** Students select next-day food components in **one daily booking** (`FR-15`), deduct points into the **Immutable Wallet Ledger**, and receive **one encrypted, non-transferable, single-use QR code** burned immediately upon serving (`FR-16`, `FR-18`).
3. **Login-Only RBAC:** Four actors only — `Student`, `Building Supervisor`, `Cafeteria Staff`, `Admin`. Admin manages all accounts and may delegate Student account creation/control to a Building Supervisor (`FR-01`–`FR-04`). No self-registration.
4. **Software-Only, Online Web Platform:** Responsive Bilingual React SPA (Arabic RTL & English LTR). No native mobile app, no offline sync, no AI module, and no hardware/RFID gates.
5. **Target Production Tech Stack:** React SPA + **ASP.NET Core Web API (.NET 8 LTS / C#)** + Entity Framework Core + ASP.NET Core Identity/JWT + **Hangfire** + **Microsoft SQL Server** + **Fawry Pay API** (Signed HTTPS Webhooks) + **Docker & Docker Compose**.
6. **Monthly Billing & Clearance Formula:**
   - `Net Monthly Fee = Base Fee (X) − Saved Points Value (Y)` (`0 ≤ Y ≤ X`)
   - Electronic end-of-year clearance is automatically blocked if any monthly fee or apartment damage fine remains unpaid (`FR-36`–`FR-37`).

---

## 2. Functional Requirements Summary (`FR-01`–`FR-37`)

### Module 1 — Authentication & Account Management
- `FR-01`: Login-only authentication for all 4 actors enforcing RBAC.
- `FR-02`: Admin creates, updates, activates, and deactivates accounts.
- `FR-03`: Admin grants or revokes Student account management delegation to Building Supervisors.
- `FR-04`: Authorized Building Supervisors create, update, and control Student accounts.

### Module 2 — Admission Coordination & Interactive Apartment Selection
- `FR-05`: Freshman & returning students submit Al-Zahraa-compliant electronic housing applications.
- `FR-06`: Admin configures admission coordination settings, reviews applications, and publishes decisions.
- `FR-07`: System computes objective Al-Zahraa priority rankings (geographic distance via lat/lng, academic GPA/score, age, behavioral record).
- `FR-08`: Applicants inquire about admission status using National ID.
- `FR-09`: Accepted students browse available apartments (building, floor, empty spots, residents' college & academic level).
- `FR-10`: First-come, first-served apartment selection within an Admin-configured deadline.
- `FR-11`: Concurrency locking prevents two students from claiming the last empty spot simultaneously.
- `FR-12`: Automatic fallback apartment assignment when the selection deadline expires.

### Module 3 — Points Wallet, Daily Meal Booking & Single-Use QR
- `FR-13`: Admin defines daily menu food components and point prices.
- `FR-14`: Monthly fee payment confirmation credits the fixed monthly points allocation in the Immutable Wallet Ledger.
- `FR-15`: Student views next-day components and submits one single daily booking covering all daily meals.
- `FR-16`: System deducts points, appends an Immutable Wallet Ledger record, and generates an encrypted single-use personal QR code.
- `FR-17`: System aggregates confirmed bookings into Kitchen Preparation Reports showing exact ingredient/component quantities.
- `FR-18`: Cafeteria Staff scan the student's meal QR, verify exact booked components & student photo, and immediately burn the QR.
- `FR-19`: Unspent month-end points convert into `Saved Points Value (Y)` discounting the next month's invoice.

### Module 4 — Nightly QR Attendance & Overnight Leave Permits
- `FR-20`: Resident students submit electronic overnight leave permit requests (dates & reason).
- `FR-21`: Building Supervisor reviews and approves or rejects overnight leave permits.
- `FR-22`: Building Supervisor opens, controls, and closes a Nightly QR Attendance Session after gate closure.
- `FR-23`: Opening a session automatically issues temporary QR codes to resident students not on an approved leave.
- `FR-24`: Building Supervisor scans each student's temporary QR during apartment rounds, verifies official photo, and burns the QR.
- `FR-25`: Manual check-in fallback with visual photo verification for exception cases (e.g., dead battery).
- `FR-26`: Admin monitors nightly attendance reports and unauthorized overnight absence violation logs.

### Module 5 — Attendance-to-Cafeteria Auto-Reconciliation Engine
- `FR-27`: Closing a Nightly Attendance Session automatically scans all absent students holding next-day meal bookings.
- `FR-28`: Absent with **approved leave** → cancel next-day meal booking, refund full points to wallet, log refund in Immutable Ledger.
- `FR-29`: Absent **without leave** → cancel next-day meal booking, forfeit points as immediate penalty in Immutable Ledger, log an Unauthorized Absence Violation.
- `FR-30`: Recalculate and publish updated next-day kitchen preparation totals immediately.

### Module 6 — Fawry Billing, Maintenance Tickets & Electronic Clearance
- `FR-31`: Generate monthly Fawry payment code using `Net Monthly Fee = Base Fee (X) − Saved Points Value (Y)`.
- `FR-32`: Signed Fawry payment confirmation updates invoice status, credits next month's points, and writes to Immutable Ledger.
- `FR-33`: Admin monitors monthly payments, saved-points discounts, and financial summaries.
- `FR-34`: Students submit apartment maintenance tickets (Electrical, Plumbing, Furniture, General) with optional fault photo and track repair status.
- `FR-35`: Admin and Building Supervisor manage and update maintenance tickets (`Pending`, `In Progress`, `Resolved`).
- `FR-36`: End-of-year apartment inspection by Building Supervisor recording damages and Damage Fines.
- `FR-37`: Electronic Clearance Gate verifies zero unpaid fees or damage fines before issuing official clearance certificate.

---

## 3. Core Relational Schema Entities (Aligned to 2-Level Hierarchy)

`Users` · `Staff_Profiles` · `Students` · `Buildings` · `Apartments` · `Residency_Enrollments (FK apartment_id)` · `Menu_Components` · `Daily_Meal_Bookings` · `Booking_Items` · `Leave_Permits` · `Attendance_Sessions` · `Attendance_Records` · `Absence_Violations` · `Immutable_Wallet_Ledger` · `Monthly_Invoices` · `Maintenance_Tickets` · `Damage_Fines` · `Clearance_Certificates`.
