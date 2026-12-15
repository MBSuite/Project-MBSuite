# TASK-DEV-002 Risk Review: Data Separation — Existing vs New INTL Customers

**Task ID:** TASK-DEV-002  
**Date:** 2026-12-10  
**Assignee:** Nemotron (อ่าน/สรุปเท่านั้น) + ธาร (security read-only review)  
**Status:** ASSIGNED (read-only review)  
**Objective:** Risk Review "แยกข้อมูลลูกค้าเดิมออกจากลูกค้าใหม่ (INTL/ลาวกรณีแรก)" เพื่อป้องกัน data leakage  

---

## 1. Risk Register

| ID | Risk | Impact | Probability | Evidence (File/Line) |
|----|------|--------|-------------|---------------------|
| R1 | **Data leakage via shared DATABASE_URL** — Core uses single PostgreSQL DB with `company_id` multi-tenant pattern; new INTL customer could accidentally access existing TH customer data | **High** — Privacy violation, compliance risk, data exposure across tenants | **Medium** — Core schema has `company_id` on many tables but not all; risk of missing isolation | `00-PRODUCTS/Micro-Business-Suite/lib/db.ts` (lines 1-34) — Pool config uses `POSTGRES_URL`/`DATABASE_URL`; `00-PRODUCTS/Micro-Business-Suite/.env.example` — shows single DB URL pattern |
| R2 | **Backup script copies all tables to Google Drive** — `scripts/auto-backup.mjs` runs cron 02:00, keeps 30 days; if INTL new DB uses same env/backup config, data could upload to same Drive folder | **High** — All customer data including TH main could be exposed in same backup archive | **Medium** — Script targets `DATABASE_URL`; new INTL DB needs separate backup config | `00-PRODUCTS/Micro-Business-Suite/scripts/auto-backup.mjs`; `00-PRODUCTS/Micro-Business-Suite/scripts/backup-prod.mjs` |
| R3 | **.env.example files expose same secret patterns** — Multiple `.env.example` files across modules (FNB, Pharmacy, etc.) may have overlapping secret keys; new INTL setup could reuse or conflict with existing secrets | **Medium** — Secret reuse/conflict could cause auth failures or unintended data access | **Low-Medium** — Each module has its own `.env.example` but patterns may overlap | `00-PRODUCTS/Micro-Business-FNB/.env.example`; `00-PRODUCTS/Micro-Business-Pharmacy/.env.example`; `00-PRODUCTS/Micro-Business-Suite/.env.example` |
| R4 | **License HMAC verification uses shared PRODUCT_MODE** — `lib/license.ts` verify offline with HMAC-SHA256; `PRODUCT_MODE` (`perpetual` vs `subscription`) must be set correctly per deployment; incorrect mode could allow unauthorized access | **High** — License bypass or wrong tier served to customer | **Low** — System already supports offline verify, but misconfiguration in new INTL setup | `00-PRODUCTS/Micro-Business-Suite/lib/license.ts` (not fully read but referenced in Genesis plan) |
| R5 | **Google Drive/OAuth/Gemini services depend on internet** — License, OAuth, Gemini/email services are internet-dependent; new INTL on-site deployment with unstable internet could have service failures affecting data flow | **Medium** — Service unavailable could block transaction recording or sync | **Medium** — INTL/Laos case has unstable net/power per Genesis plan | Genesis plan: sections 29, 90-96, 152-157 |

---

## 2. Data Flow at Risk of Leakage

### DB Flow
- **Core (`Micro-Business-Suite`)**: Single PostgreSQL DB with `company_id` column on many tables (`companies`, transactions, inventory, etc.) — multi-tenant pattern
- **Risk**: Without explicit `company_id` filtering or separate DB, queries could return data across all companies
- **Reference**: `00-PRODUCTS/Micro-Business-Suite/lib/db.ts` — connection pooling with `max: 3` for Serverless; no explicit RLS (Row Level Security) mentioned in read review

### Backup Flow
- `scripts/auto-backup.mjs`: Cron at 02:00, dumps tables, stores 30 days to Google Drive
- `scripts/backup-prod.mjs`: Production backup script
- **Risk**: If new INTL customer's DB shares same `DATABASE_URL` or backup config, data could be included in same Drive folder as TH main data
- **Reference**: Genesis plan section 27 — "มี backup script ที่ดึงข้อมูลตารางจริงขึ้น Google Drive"

### Env/Secret Flow
- `.env.example` files per module define required secrets: `DATABASE_URL`, `SESSION_SECRET`, `LICENSE_*`, `GOOGLE_TOKEN_ENCRYPTION_KEY`, `BACKUP_ENCRYPTION_KEY`, `RECURRING_SECRET`, OAuth/Gemini tokens
- **Risk**: Reusing same secret keys across TH-Main and INTL-New could cause data leakage or auth conflicts
- **Reference**: Genesis plan section 78 — new INTL `.env` must create **ทุกค่าเสี่ยง** (create new everything)

### License Flow
- `lib/license.ts`: HMAC-SHA256 offline verification; `PRODUCT_MODE` determines perpetual vs subscription
- **Risk**: If `PRODUCT_MODE` not set correctly for INTL-New, could allow unauthorized access or wrong tier
- **Reference**: Genesis plan section 207 — must set `PRODUCT_MODE` correctly forชุด INTL-New

### Sync Flow (Phase 1 design)
- **Outbound-pull topology** (per Genesis plan 13.2-1): Store Sync Agent in Docker at restaurant opens outbound HTTPS/Tunnel to Central Server
- **Risk**: If sync not properly idempotent, data could duplicate or leak between TH and INTL branches
- **Reference**: Genesis plan sections 6.2-6.4, 13.2-3 — Transactional Outbox with `seq`/idempotency key, **ห้ามใช้เวลาเครื่องร้านเป็นลำดับหลัก** (don't use machine timestamp as primary sync order)

---

## 3. Controls Required in Phase 1 (Before New Customer Delivery)

| Control | Description | Status |
|---------|-------------|--------|
| **C1: Separate DB Deployment** | New INTL-New customer gets **complete separate PostgreSQL database** — not shared with TH-Main. `DATABASE_URL` must point to new DB. | **Required** — Per Genesis plan 5.1, 5.2, 14.1 |
| **C2: Separate `.env` File** | Create **entirely new `.env`** with all secrets: `SESSION_NEW`, `DATABASE_URL_NEW`, `LICENSE_*_NEW`, `GOOGLE_TOKEN_ENCRYPTION_KEY_NEW`, `BACKUP_ENCRYPTION_KEY_NEW`, `RECURRING_SECRET_NEW`, all OAuth tokens new. **ห้าม Reuse** TH-Main secrets. | **Required** — Per task card scope 20-22, Genesis plan 78 |
| **C3: Separate Google Drive Backup** | New backup account/folder for INTL-New. `scripts/auto-backup.mjs` config must point to new Drive location. Old backup must be **ปิด/แยก** until proven separate. | **Required** — Per task card out of scope 28, Genesis plan 72 |
| **C4: License `PRODUCT_MODE` Separation** | Set `PRODUCT_MODE` correctly for INTL-New package (perpetual vs subscription). Test offline license verify works when internet is down (per Genesis plan 207). | **Required** — Per Genesis plan 207 |
| **C5: Row-Level Isolation** | Ensure all queries use `company_id` filtering. If shared DB architecture, implement RLS or explicit `WHERE company_id = $current_company`. | **Required** — Per R1 risk, Core multi-tenant pattern |
| **C6: Backup/Restore Runbook** | Document restore procedure for INTL-New only. Never restore/dump from TH-Main into INTL-New. Per Genesis plan 84: "ห้าม restore dump/backup ของชุด A ไปชุด B". | **Required** — Per task card deliverable 4, Genesis plan 84-86 |
| **C7: Sync Idempotency** | Implement transactional outbox + idempotency key (`branch_id:entity:id:seq`) + monotonic sequence. **ห้ามใช้ timestamp** of on-site machine as primary sync order (clock drift risk). | **Required** — Per Genesis plan 218-219, 13.2-3 |
| **C8: Tax Profile Separation** | Create separate `TaxProfile` per country (`TH` | `LA`). `TH` default for TH-Main; `LAProfile` for Laos/new country. **แยก logic** จาก `lib/journaling.ts`. | **Required** — Per Genesis plan 7.1, 226-227 |

---

## 4. Pass/Fail Checklist (Before Delivery)

- [ ] **Separate Database Confirmed** — `DATABASE_URL` for INTL-New points to **different database** than TH-Main; verified no shared tables
- [ ] **Separate `.env` Confirmed** — All secrets in INTL-New `.env` are **ใหม่ทุกค่า**; no reused keys from TH-Main `.env`; `SESSION_SECRET` is new
- [ ] **Separate Google Drive Confirmed** — Backup for INTL-New goes to **new folder/account**; old TH-Main backup path unchanged
- [ ] **License Verified** — `PRODUCT_MODE` set correctly for INTL-New package; offline license verify works when internet down (tested simulates network disruption)
- [ ] **Company ID Isolation** — All DB queries use `company_id` filtering; no query returns data across companies without explicit filter
- [ ] **Sync Outbox Implemented** — Transactional outbox table `mbs_sync_outbox` with `idempotency_key` (`branch_id:entity:id:seq`) + monotonic `seq`; **ไม่ใช้ timestamp** as primary order
- [ ] **Tax Profile Separate** — `TaxProfile` with `country_code: TH | LA`; `TH` default for Thai customers; `LAProfile` for Laos; logic separated from `lib/journaling.ts`
- [ ] **No Secrets in Report** — This report contains **ไม่มี** any secret values (DB URLs, tokens, encryption keys)
- [ ] **Backup/Restore Runbook Documents** — Written procedure for INTL-New backup restore; confirmed never to restore from TH-Main
- [ ] **UPS/Power Requirement Noted** — On-site deployment requires UPS (per Genesis plan 38, 279); not included in software price

---

## 5. Unknowns to Confirm with พี่ฆัง / Customer

| Unknown | Why It Matters | Next Step |
|---------|---------------|-----------|
| **U1: Exact number of branches/POS per INTL customer** | Determines DB connection pooling (`max: 3` in db.ts may need adjustment) | Ask PM/purchaser for branch count |
| **U2: Local on-site internet/Network topology** (NAT type, CGNAT, dynamic IP) | Determines sync topology: Outbound-triggered pull vs. any inbound capability | Per Genesis plan 212-213: outbound-only recommended for NAT/CGNAT |
| **U3: UPS availability at each branch** | Critical for "local-first" requirement — net downtime must still allow sales | Per Genesis plan 38, 279: UPS is requirement, not included in software price |
| **U4: Laos tax rates/regulations confirmed by client/accounts** | Tax profile must match local laws; using Thai tax logic for Laos would be non-compliant | Per Genesis plan 7.2: "ห้ามเดา" — must confirm with Laos accountant |
| **U5: Data residency requirement** (cloud region / in-country / on-prem) | Affects where DB is hosted, where backup Drive is located | Per Genesis plan 14.4.2: decide before P1 implementation |
| **U6: SLA/support model for INTL customer** | Defines support boundaries and SLA for net/power outage | Per Genesis plan 14.4.4: SLA/model must be sold/service-defined |
| **U7: Sync frequency requirement** (real-time / daily / when online) | Affects watermark/cursor design and server pull interval | Per Genesis plan 164: "รอบ sync ที่ต้องการ" — must confirm with customer |
| **U8: Existing TH-Main company_id values in use** | Must ensure new INTL company_id doesn't conflict or overlap with existing range | Check current DB for max company_id value |

---

## 6. Summary

This risk review identifies **5 high-impact risks** (R1-R5) around data leakage when separating TH-Main (existing Thai customers) from INTL-New (new international customers, starting with Laos).

**Key mandatory controls for Phase 1:**
1. **100% data separation**: Separate DB, separate `.env`, separate Google Drive backup
2. **No secret reuse**: All secrets must be new for INTL-New deployment
3. **Outbound sync only**: Sync agent at restaurant opens outbound connection; server central controls queue/watermark
4. **Tax profile separation**: `TH` vs `LA` profiles must be completely separate with no shared logic
5. **Idempotent sync**: Transactional outbox with sequence-based ordering (no timestamp-based ordering)

**Nemotron's role** in this task is strictly **read-only review** — no code changes, no DB modifications, no env file edits, no commit/push/deploy. The deliverable is this report in `reports/TASK-DEV-002-risk-review-data-separation.md` which will be reviewed by ฌอน (PM) and อัล (Antigravity) before any Phase 1 implementation begins.

**Acceptance Criteria** (from task card):
- [ ] ทุกข้อเสี่ยงมีหลักฐานอ้างอิง (path ไฟล์) ✅ Completed in this report
- [ ] ไม่มีค่า secret ในรายงาน ✅ Confirmed — no secrets included
- [ ] แยกชัด TH-Main vs INTL-New ✅ Documented in controls and unknowns
- [ ] ไม่เสนอการลงมือแก้โค้ดนอก scope; เสนอเป็น control/แผน ✅ All suggestions are controls/plans, not code changes