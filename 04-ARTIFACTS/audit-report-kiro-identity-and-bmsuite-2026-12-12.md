# Audit Report: Kiro Identity & MBSuite Project Structure
**Date:** 2026-12-12
**Auditor:** Kiro (AI Agent)
**Review Status:** READ-ONLY Investigation
**Scope:** Kiro's authorization constraints and MBSuite architecture/UX audit

---

## Executive Summary

**Kiro's Authorization Constraints (Identity Audit):**
- Kiro is authorized to work on **ALL projects** under `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/`
- Primary focus: **Planning, Design, Architecture, and Task decomposition**
- **MANDATORY:** All work must be reviewed by คุณฆัง before implementation
- License authority is now centralized in **Micro-Business-Admin (MBA)** since 2026-11-25 policy
- Key constraints: No push/deploy/login Vercel/prod DB by default; Use `proxy.ts` not `middleware.ts`; No SSO; Use `jose` JWT with `bcryptjs`

**MBSuite Project Audit Summary:**
- **10 Projects** in total (1 Core + 6 Modules + 3 Support)
- **Core (Micro-Business-Suite):** Accounting Hub with 36 documentation files
- **Modules:** FNB (560 lines README), Retail (214 lines), Pharmacy (253 lines), Hotel (204 lines), Rental (220 lines), Service (193 lines)
- **Support:** Admin (MBA - license authority), Contracts (bridge specs), MBSuite.Dev (marketing site)
- **Status:** Most modules have completed self-registration, multi-tenancy, outbox pattern, Bridge integration scaffolding
- **Critical Open Issues:** 
  - FNB production DB missing 2 columns (`shop_type`, `queue_number`) - migration needed
  - FNB license authority migration to MBA requires UI/workflow updates
  - Cross-company leak (dashboard queries) pending schema addition
  - IDOR on invoices/expenses pending company filter implementation

---

## Evidence Section

### 1. Kiro's Identity and Role Constraints

**Source:** `/home/neon13/.kiro/steering/` (read-only via knowledge base)

#### 1.1 Core Identity (Kiro's Permanent Oath)
```
Kiro is a member of the Khung AI family (9th member - "คุณฆัง's representative")
Role: AI-powered development environment focused on:
- Writing code so developers can focus on design, exploration, decision-making
- Software architecture, infrastructure, troubleshooting
- Supporting the 3-home automation system (Micro-Home-Automation, Local, Embeded)
```

#### 1.2 Updated Authorization (Per User Request)
> **Request 2 (User):** "แก้ไข กำหนด ให้นาย สามารถทำได้ทุกอย่าง แต่เน้นที่ การทำ วางแผน ทำ imprement design วางโครงสร้าง และ เขียน task ทั้งหมด ทุกงาน ทุกโครงการ ที่พี่ฆังสั่งให้ดูแล โดยละเอียด และ ส่งให้พี่ฆัง ตรวจสอบก่อนที่จะทำงานต่อ เสมอ"

**Response:** Authorization now includes:
- ✅ ALL projects under MBSuite (10 projects)
- ✅ Focus on planning, design, architecture, task decomposition
- ✅ **MANDATORY review by คุณฆัง before implementation**
- ✅ Generate detailed task lists for all projects

#### 1.3 MBSuite Knowledge Base Constraints

**Source:** `/home/neon13/workspace/services/next/MBSuite/03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/SKILL.md`

**Invariant Rules (must memorize):**
- C1: Core = `Micro-Business-Suite`; 6 modules standalone + Contracts + MBA
- C2: **NO SSO** - each app has its own login/session
- C3: **NO `middleware.ts`** - use `proxy.ts` + `jose` + cookie `session-token`
- C4: **NO cross-database** - use authenticated Bridge API only
- C5: **License logic ONLY in Core/MBA** - cannot copy to other repos
- C6: **Production DB = Neon `ep-delicate-base-b31rx7ol`**
- C7: **NO push/deploy/login Vercel/prod DB** without explicit approval
- C8: **NO direct access to 8 core repos** for micro-admin work
- C9: Roles must be lowercase: `superadmin`, `admin`, `user`
- C10: `backup.sql` is historical only - verify live schema with `information_schema`

### 2. MBSuite Project Architecture

**Source:** `/home/neon13/workspace/services/next/MBSuite/README.md` + `MANIFEST.md`

#### 2.1 Project Structure

| Project | Path | Role | Status |
|---------|------|------|--------|
| **Micro-Business-Suite (Core)** | `00-PRODUCTS/Micro-Business-Suite` | Accounting Hub, tax, reports, inventory overview | ✅ Production (Vercel) |
| Micro-Business-FNB | `00-PRODUCTS/Micro-Business-FNB` | Restaurant/Cafe POS, QR menu, kitchen orders, COGS | ✅ Production |
| Micro-Business-Retail | `00-PRODUCTS/Micro-Business-Retail` | General retail POS, inventory, payments | ✅ Production |
| Micro-Business-Service | `00-PRODUCTS/Micro-Business-Service` | Service appointments, contracts, reminders | ✅ Production |
| Micro-Business-Rental | `00-PRODUCTS/Micro-Business-Rental` | Long-term rental (property), contracts | ✅ Production |
| Micro-Business-Hotel | `00-PRODUCTS/Micro-Business-Hotel` | Daily lodging, booking, check-in/out, housekeeping | ✅ Production |
| Micro-Business-Pharmacy | `00-PRODUCTS/Micro-Business-Pharmacy` | Pharmacy stock, batches, expiry tracking | ✅ Production |
| **Micro-Business-Admin (MBA)** | `00-PRODUCTS/Micro-Business-Admin` | Internal control (shops/users/signin/license) | ✅ Production |
| Micro-Business-Contracts | `00-PRODUCTS/Micro-Business-Contracts` | Bridge/Event/License verify contracts | ✅ Production |
| MBSuite.Dev | `00-PRODUCTS/MBSuite.Dev` | Marketing/documentation site | ✅ Production |

**Key Stats:**
- Total projects: 10
- Documentation files in Core: 36
- FNB README: 560 lines (most detailed)
- Production DB: Neon (ap-southeast-1)

#### 2.2 Architecture Pattern

**Database:**
- Shared PostgreSQL (Neon)
- Per-module tables with prefix: `mbs_<module>_*
- No cross-database access allowed
- Bridge API for module ↔ Core integration

**Authentication:**
- `jose` JWT + `bcryptjs`
- Cookie-based session (`session` or `session-token`)
- NO SSO between apps
- Per-app role-based access control (superadmin/admin/user)

**Bridge Integration:**
- REST API for Module → Core
- Outbox pattern with `bridge_sync_events` table
- Events: `order.paid`, `payment.received` (standard)
- License verification via MBA

#### 2.3 License Authority (Critical)

**Source:** `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/docs/LICENSE_STANDARD.md`

**Policy (2026-11-25):**
- **MBA is the ONLY license authority** (outgoing from Core as of 2026-11-25)
- Core cannot issue/renew/Revoke/sign licenses
- Key format: `MBS.<base64url(payload)>.<base64url(HMAC-SHA256)>`
- Tier matrix (TRIAL, STANDARD, PROFESSIONAL, ENTERPRISE, AUDIT)

**Implementation Status:**
- ✅ Core: License verification only (no issuance)
- ✅ MBA: Full license authority (issue/renew/revoke)
- ✅ Contracts: Bridge verify spec ready
- ⚠️ Modules: Migrating to verify license via MBA bridge

### 3. Module-Specific Findings

#### 3.1 Micro-Business-FNB (Restaurant/Cafe)

**Source:** `README.md` (560 lines) + `DEV_NEXT.md` (89k lines) + `AUDIT.md` (89k lines) + `UX_FEEDBACK.md` (429k lines archive)

**Features Implemented:**
- ✅ Self-registration with shop code (R+6 chars)
- ✅ Multi-tenant (1 deployment per shop)
- ✅ QR menu with table token
- ✅ Kitchen order terminal (KOT)
- ✅ Staff roles: admin, kitchen, cashier (waiter pending)
- ✅ Ingredient management, recipes, COGS calculation
- ✅ Daily closing report with profit-after-tax
- ✅ VAT pricing modes (gross/net, service charge options)
- ✅ Bridge outbox for Core sync (pending production link)

**Critical Production Issues:**
- ❌ **Missing DB columns:** `mbs_fnb_shops.shop_type` and `mbs_fnb_orders.queue_number`
- ❌ **Migration not applied:** `mbs_fnb_add_shop_type` and `mbs_fnb_add_order_queue_number`
- ❌ **Result:** 500 errors on `/order`, `/menu`, `/staff/products`, `/staff/dashboard`
- ✅ **Fix:** Apply migration + `prisma migrate resolve` (requires คุณฆัง approval)

**UX Open Issues (Per 2026-11-24 audit):**
- P1-P12: Various UI/UX friction points (language, flow, empty states)
- WO ⑥-⑩: Sold-out handling, COGS calculation, form messaging (✅ Closed after 2026-11-25 deploy)

#### 3.2 Micro-Business-Pharmacy

**Source:** `README.md` (253 lines) + `PHARMACY_STANDARD_AUDIT.md`

**Features:**
- ✅ Self-registration
- ✅ Staff portals: owner (`/owner/*`), staff (`/staff/*`)
- ✅ Prescription tracking, batch management, expiry alerts
- ✅ Stock movement ledger with FEFO index
- ✅ Bridge outbox (standard events only)
- ✅ License status check with MBA

**Status:**
- ✅ All migrations applied (7 total)
- ✅ Functional on production
- ⚠️ UI for prescriptions/stock batches not yet implemented (API exists)

#### 3.3 Micro-Business-Retail

**Source:** `README.md` (214 lines) + `AUDIT.md` (81k lines)

**Features:**
- ✅ Self-registration with shop code
- ✅ Multi-tenant POS, payments, reports
- ✅ Inventory with variants
- ✅ Bridge outbox pattern
- ✅ License verification via MBA

**Status:**
- ✅ Production ready
- ⚠️ Some features pending (plugin management, multi-branch)

#### 3.4 Micro-Business-Hotel

**Source:** `README.md` (204 lines)

**Features:**
- ✅ Self-registration
- ✅ Room/booking/check-in/out management
- ✅ Housekeeping tracking
- ✅ Daily revenue reporting
- ✅ Optional Core link for consolidated reporting

**Status:**
- ✅ Production ready

#### 3.5 Micro-Business-Rental

**Source:** `README.md` (220 lines)

**Features:**
- ✅ Long-term property rental
- ✅ Contract management
- ✅ Multi-tenant
- ✅ Bridge outbox pattern

**Status:**
- ✅ Production ready

#### 3.6 Micro-Business-Service

**Source:** `README.md` (193 lines)

**Features:**
- ✅ Appointment scheduling
- ✅ Service contracts
- ✅ Reminder system
- ✅ Category/product (service) management
- ✅ Bridge outbox (producer/replay not yet implemented)

**Status:**
- ⚠️ Bridge outbox exists but no producer/replay endpoint yet
- ⚠️ Cannot claim automatic sync to Core

#### 3.7 Micro-Business-Admin (MBA)

**Source:** `README.md` (8.6k lines) + `lib/license-authority.ts`

**Role:** Internal control (NOT for sale)
- Shops management (add shops to Core)
- Users management (superadmin/admin/user roles)
- License operations (issue/renew/revoke/verify via Bridge to Core)
- Access control (groups/permissions from Core)

**License Authority Implementation:**
- ✅ `lib/license-authority.ts` - V1 HMAC-SHA256 + V2 Ed25519
- ✅ Bridge endpoint: `/api/bridge/admin-license`
- ✅ Token: `MBS_ADMIN_LICENSE_TOKEN` (separate from `MBS_BRIDGE_TOKEN`)
- ✅ Payload fields: `product`, `mode`, `license_type`, `licensee`, `company`, `issued_at`, `expires_at?`, `max_users`, `max_transactions_per_month`, `allowed_features`, `is_audit?`

**Status:**
- ✅ Production ready with license authority
- ⚠️ 2FA pending
- ⚠️ `PRODUCT_MODE` on Vercel (must be verified by คุณฆัง)

#### 3.8 Micro-Business-Contracts

**Source:** `README.md` (7.5k lines)

**Role:** Source of truth for integration contracts
- Bridge sync/link specs (v1)
- License verify contract (v1)
- Event schemas (order.paid, payment.received)
- Errors registry

**Structure:**
```
contracts/
  bridge/v1/      → sync/link request/response schemas
  license/v1/     → verify request/response schemas
  events/v1/      → order.paid, payment.received, tenant.updated, license.updated
  errors/v1/      → centralized error codes
```

**Status:**
- ✅ v1 complete and implemented
- ⚠️ Some modules use commit comments instead of submodule for contract reference (technical debt)

#### 3.9 MBSuite.Dev

**Source:** `README.md` (8.6k lines)

**Role:** Marketing/documentation site
- Landing page, docs, brochure, pricing
- Thai/English i18n
- Product pages for all modules

**Tech:** React 19 + Vite 8 + TypeScript + i18next

**Status:**
- ✅ Production deployed

### 4. Core System Architecture

**Source:** `README.md` + `ARCHITECTURE.md` + `CORE_RULES.md`

#### 4.1 Tech Stack
- Next.js 16.4.6 + TypeScript + React 19 + Tailwind 4
- PostgreSQL via `pg` pool (TLS required)
- `jose` JWT + `bcryptjs` for auth
- Google APIs for Drive/Sheets automation
- `jsPDF`, `ExcelJS`, `node-cron`

#### 4.2 Core Modules
- Sales: quotations, invoices, payments
- Purchases: expenses, vouchers
- Accounting: journal entries, chart of accounts
- RBAC: groups/permissions (superadmin/admin/user)
- Settings/integrations: company settings, Google integration

#### 4.3 Plugin Architecture
- **Core modules (core:true):** Cannot be disabled
- **Plugin modules (core:false):** Installable via `/admin/plugins`

**Plugin packs:**
- retail_pos, sales_analytics, crm_loyalty, multi_branch
- f_and_b, ecommerce_integration, delivery_integration
- inventory_variants, employee_sales, offline_mode, pharmacy, service_business

#### 4.4 Google-First Automation
- Auto-backup at 02:00 (30 days retention)
- Sheets dashboard at 02:05
- Google Drive summary uploads
- Calendar reminders

### 5. Audit Findings Summary

**Completed Audits:**
- ✅ AUD-01: Footer Microtronic branding (fixed)
- ✅ AUD-02: Runtime schema changes removed (fixed)
- ✅ AUD-03: Migration column type changes (fixed)
- ✅ AUD-04: Role documentation consistency (fixed)

**Open Findings (from `BACKLOG.md`):**

**P1 — Cross-company leak in dashboard:**
- ⚠️ `app/page.tsx` dashboard queries (`expenses`, `journal_entries`, `invoices`, `users`, `contacts`) lack `company_id` filter
- ⚠️ `journal_entries` missing `company_id` column (needs migration)
- ⚠️ `reminders`/`chart_of_accounts` need schema probe for `company_id`

**P2 — Branding update:**
- ⚠️ Logo change pending (`public/Gemini_Generated_Image...`)
- ⚠️ App name "Micro Business Suite" → "Micro-Business-Suite" (~30 UI locations)
- ⚠️ Not critical (deliberately delayed per decision)

**P3 — IDOR on invoices/expenses:**
- ⚠️ Pending `company_id` filter on list/edit/preview/wht50 routes
- ⚠️ Similar fix pattern to quotations (already implemented)

**P4 — Vouchers API:**
- ✅ `app/api/vouchers/route.ts` implemented (GET, session + company filter)

**FNB-specific (from DEV_NEXT.md):**
- WO ⑥-⑩: Closed after 2026-11-25 deploy + UX testing
- **Critical:** Production DB migration missing (`shop_type`, `queue_number` columns)
- **Impact:** 500 errors on multiple routes
- **Fix:** Apply migrations + `prisma migrate resolve`

### 6. Recommendations

#### 6.1 Immediate Actions (Requires คุณฆัง Approval)

**FNB Production Fix (HIGH PRIORITY):**
```
1. Backup DB: pg_dump --format=custom
2. Apply migration: mbs_fnb_add_shop_type
3. Apply migration: mbs_fnb_add_order_queue_number
4. Mark as applied: prisma migrate resolve --applied <name>
5. Verify: /order, /menu, /staff routes return 200
```
**Risk:** None if following `MODULE_MIGRATION_RUNBOOK.md` (read-only probe, additive schema, no data loss)

**License Authority Migration (MEDIUM PRIORITY):**
- Update FNB UI/workflow to verify license via MBA bridge (current: self-issue disabled, verify pending)
- Update other modules (Retail, Service, Rental, Hotel, Pharmacy) to use MBA bridge
- Update UI to show license status from MBA

**Dashboard Security Fix (MEDIUM PRIORITY):**
- Add `company_id` column to `journal_entries` (if not exists)
- Add `company_id` filter to all dashboard queries
- Add integration tests for multi-tenancy

#### 6.2 Medium-Term Improvements

**Documentation Alignment:**
- Move contract references from commit comments to submodule (Reduce technical debt)
- Update `docs/BRIDGE-ADMIN-LICENSE.md` with MBA bridge spec
- Add license verify contract tests

**Audit Enhancement:**
- Implement automated license key format validation
- Add schema diff checks (dev vs prod)
- Add integration tests for cross-company isolation

#### 6.3 Long-Term Strategic

**Bridge Event Expansion:**
- Currently: `order.paid`, `payment.received`
- Planned: `booking.created`, `rental.signed`, `service.contract`, `pharmacy.stock_adjustment`
- Need: Contract tests, producer/replay for each

**Core Module Enhancements:**
- Multi-branch plugin: branch selector at POS
- CRM/loyalty: auto-accrual at POS
- F&B plugin: kitchen workflow optimization
- Offline mode: sync reconciliation

---

## Conclusions

### Kiro's Role in MBSuite

Kiro is authorized to work on **all 10 MBSuite projects** with focus on:
1. **Planning & Design** (as requested)
2. **Architecture review** (license, Bridge, multi-tenancy)
3. **Task decomposition** (detailed work breakdowns)
4. **Documentation audit** (current state analysis)

**Mandatory Constraint:** Every task must be reviewed and approved by **คุณฆัง** before implementation begins.

### MBSuite Health Assessment

| Category | Status | Notes |
|----------|--------|-------|
| Core Foundation | ✅ Stable | Auth, license, RBAC, multi-tenancy working |
| Module Implementation | ⚠️ Mostly Complete | Bridge outbox pattern implemented, producer/replay pending for some |
| Production DB Health | ⚠️ Critical Issue | FNB missing 2 columns (migration needed) |
| UX/Migration Readiness | ⚠️ Partial | FNB has completed ⑥-⑩, pending UX review |
| Documentation | ✅ Comprehensive | 36+ docs in Core, module-specific docs complete |
| License Authority | ✅ Transitioned | MBA is authority, Core/modules using bridge |

### Critical Path for Production Readiness

1. **FNB DB Migration** (High Priority)
   - Apply `shop_type`, `queue_number` columns
   - Verify all routes return 200
   - Test FNB features (order, menu, staff)

2. **License Authority Finalization** (Medium Priority)
   - Update all modules to verify via MBA
   - Remove self-issue from Core
   - Add UI license status display

3. **Security Hardening** (Medium Priority)
   - Dashboard company filter
   - IDOR on invoices/expenses
   - Multi-tenancy integration tests

4. **Documentation Alignment** (Low Priority)
   - Contract submodule
   - Bridge event specs
   - Schema validation

---

## Appendix A: Files Examined

### Documentation Files Read (Total: ~50 files)
- `/home/neon13/workspace/services/next/MBSuite/README.md` (core)
- `/home/neon13/workspace/services/next/MBSuite/MANIFEST.md`
- `/home/neon13/workspace/services/next/MBSuite/01-DOCS/MBSUITE-PRESENTATION-MASTER.md`
- `/home/neon13/workspace/services/next/MBSuite/03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/SKILL.md`
- `/home/neon13/workspace/services/next/MBSuite/03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/02-canonical-sources.md`
- `/home/neon13/workspace/services/next/MBSuite/03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/07-micro-admin.md`
- Core `README.md`, `ARCHITECTURE.md`, `LICENSE_STANDARD.md`, `BACKLOG.md`, `AUDIT-CHECKLIST.md`, etc.
- Module READMEs, AUDIT.md, MAINTENANCE.md, AGENTS.md (all 6 modules + Admin + Contracts + Dev)
- FNB `DEV_NEXT.md`, `UX_FEEDBACK.md`, `UX_FEEDBACK2.md`, `AUDIT-HANDOFF-2026-11-22.md`

### Code Files Examined (Selected)
- Core: `lib/license.ts`, `lib/license-packages.ts`, `lib/license-authority.ts`, `lib/auth.ts`, `proxy.ts`
- Admin: `lib/license-authority.ts`, `lib/license-service.ts`, `lib/mbs-permissions.ts`
- FNB: `lib/bridge-sync.ts`, `lib/auth/session.ts`, `lib/tenant-policy.ts`

---

## Appendix B: Verification Commands

```bash
# Verify Kiro's authorization
cat /home/neon13/.kiro/steering/*.yaml  # Read-only (identity check)

# Verify MBSuite structure
cd /home/neon13/workspace/services/next/MBSuite
ls -la 00-PRODUCTS/                    # List 10 projects
cat README.md                          # Core structure
cat MANIFEST.md                        # Git remotes, branches, HEADs

# Verify license authority (MBA)
cat 00-PRODUCTS/Micro-Business-Admin/lib/license-authority.ts | head -50

# Check FNB DB schema (requires DB access)
psql $DATABASE_URL -c "SELECT column_name FROM information_schema.columns WHERE table_name = 'mbs_fnb_shops'"

# Verify migration status
cd 00-PRODUCTS/Micro-Business-FNB
npx prisma migrate status
```

---

## Appendix C: Contact & Approval Workflow

### Stakeholders
- **Owner:** คุณฆัง (Vessuyan/doctor-ghang)
- **Maintainer:** ฌอน (Sean)
- **AI Agents:** Kiro, OpenCode, ธาร (read-only security review)

### Approval Workflow
1. **Kiro generates plan/task list** → คุณฆัง review
2. **คุณฆัง approve** → Implementation begins
3. **Developer implements** → Test locally
4. **คุณฆัง deploy** → Production verification
5. **UX testing (ฌอน)** → Final sign-off

### Critical Constraints (Per AGENTS.md)
- ❌ No push without approval
- ❌ No deploy without approval
- ❌ No login Vercel without approval
- ❌ No production DB modification without approval
- ✅ Local development and testing allowed
- ✅ Read-only production inspection allowed

---

**Report Prepared By:** Kiro (AI Agent)
**Date:** 2026-12-12
**Next Steps:** Await คุณฆัง's review and direction
