# Shamel Backend API (`services/api` — Term 2 Implementation)

This directory is reserved for the **Term 2 Production Backend** designed in [`docs/architecture/Ch4_4.3_System_Architecture_AliMohsen_Batch3.png`](../../docs/architecture/Ch4_4.3_System_Architecture_AliMohsen_Batch3.png).

## Target Architecture & Stack
- **Runtime:** ASP.NET Core Web API (.NET 8 LTS / C#) — Clean Architecture / Modular Monolith
- **Persistence:** Microsoft SQL Server + Entity Framework Core 8 (Code-First Migrations + RowVersion Concurrency Locking for `FR-11`)
- **Authentication & Authorization:** ASP.NET Core Identity + JWT Bearer Tokens (`Login-Only RBAC` across 4 roles: `Student`, `BuildingSupervisor`, `CafeteriaStaff`, `Admin`)
- **Background Jobs:** Hangfire (Auto-Reconciliation Engine `FR-27`–`FR-30`, Selection Deadline Fallback Assignment `FR-12`, Month-End Saved Points Rollover `FR-19`)
- **Payments:** Fawry Pay API with HMAC-SHA256 Signed HTTPS Webhooks (`FR-31`–`FR-32`)
- **Security:** HMAC-SHA256 Single-Use QR Token Signing & Atomic Burn (`FR-16`, `FR-18`, `FR-24`) + Append-Only SQL Trigger on `Immutable_Wallet_Ledger`

## Planned Solution Layout (Term 2 Sprint 1)

```text
services/api/
├── Shamel.sln
├── src/
│   ├── Shamel.Domain/          # Entities, Value Objects, Domain Events
│   ├── Shamel.Application/     # CQRS Use Cases (FR-01..FR-37), Validators, DTOs
│   ├── Shamel.Infrastructure/  # EF Core DbContext, SQL Migrations, Hangfire, Fawry Client, QR Crypto
│   └── Shamel.WebApi/          # Controllers, RBAC Policies, Swagger/OpenAPI, Middlewares
└── tests/
    ├── Shamel.UnitTests/
    └── Shamel.IntegrationTests/
```
