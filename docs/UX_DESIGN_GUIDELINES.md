# Shamel UX Design Guidelines (Consumer-Grade Standards)

This document codifies the UX rules enforced across the Shamel Management System web app so every screen feels effortless for normal students, supervisors, cafeteria staff, and administrators.

## Core UX Principles

1. **Zero Engineering Jargon:** Never display requirement codes (`FR-XX`), database terms (`Immutable Append-Only Ledger`, `Concurrency Locking`), or developer wording (`Webhook`, `RBAC`, `Demo Role`) to end users. Use everyday Arabic (Formal MSA) and plain English.
2. **70% Less Text (Scannability First):**
   - Page headers: 2–4 words max. No multi-sentence subtitle paragraphs.
   - Buttons: 1–3 action words + icon (`Book Meal`, `Pay Now`, `Serve`, `Approve`).
   - Status: Color-coded pill badges and visual occupancy dots (`● ● ○ ○`) instead of prose.
3. **One Primary Goal Per Screen (Progressive Disclosure):**
   - Separate viewing and creating using clean segmented tabs or slide-over/centered modals (`+ Request Leave`, `+ Report Issue`, `+ Add Fine`).
   - Never stack 3+ full tables and forms vertically on a single screen.
4. **Authentic Brand Identity:**
   - Display both the official **Luxor University** emblem and the **SHAMEL** system logo cleanly across light and `#1a234e` dark navy surfaces.
5. **Effortless Testing for Normal Users:**
   - Provide memorable real test accounts for all 4 actors (`student@shamel.edu`, `supervisor@shamel.edu`, `cafeteria@shamel.edu`, `admin@shamel.edu` · password `123456`) with both real credential login and 1-click sign-in + a clean header Account Switcher menu.
