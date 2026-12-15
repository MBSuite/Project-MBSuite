# 05 — Database, Schema & Migration

## Connection pattern (copy จาก `Micro-Business-Suite/lib/db.ts`)

```ts
const databaseUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("FATAL: ...");   // fail-fast ห้าม fallback localhost

const connectionUrl = new URL(databaseUrl);
const sslMode = connectionUrl.searchParams.get("sslmode") || "require";
connectionUrl.searchParams.delete("sslmode");
const ssl = sslMode === "disable" ? false : { rejectUnauthorized: true };

const pool = new Pool({
  connectionString: connectionUrl.toString(),
  ssl,
  max: 3,                    // serverless ใช้ น้อย
  min: 0,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 15000,   // micro-admin เดิมใช้ 5000 + rejectUnauthorized:false → ต้องแก้
});
```

**ห้าม** log `params` (password/hash/token หลุดได้); log เฉพาะ `text` หรือ redact ให้ชัด

## 🚨 ข้อควรระวัง: `scripts/backup.sql` ไม่ใช่ schema live

ตรวจพบ discrepancy 2026-11-21 (snapshot เก่า/มีจุดผิด) → **ต้อง `SELECT ... information_schema` ก่อนใช้จริงเสมอ**

| ตาราง | ตาม `backup.sql` | ตาม canonical docs / migration ภายหลัง |
|---|---|---|
| `users` | `id, email, password, name, role DEFAULT 'User', status DEFAULT 'Active', created_at, company_id, group_id` | role/status ต้อง **lowercase** `user`/`active` (`CORE_RULES.md:10,203`); + `password_changed_at`, `totp_*` (2026-11-21) |
| `group_permissions` | `group_id ... UNIQUE` + `module ... UNIQUE` **แยกกัน** (ผิด — ทำให้มีได้แค่ 1 group/1 module) | ต้องเป็น `UNIQUE(group_id, module)` composite (`CORE_RULES.md:263`) |
| `user_groups` | `user_id UNIQUE`, `group_id UNIQUE` + composite | ควรเป็น composite อย่างเดียว (CORE_RULES:267-274) |
| `companies` | `id, name, plan_type, max_users, subscription_status, expiry_date, created_at, updated_at` | + `license_key, trial_end, last_renewed_at, price_amount, price_currency, notes, is_audit` (`LICENSE_STANDARD.md` §4) |
| `subscription_events` | **ไม่มีใน backup.sql** | มีจริงหลัง migration `mbs_core_add_audit_license.sql` |

→ ใช้ `backup.sql เป็น "แนวทาง" เท่านั้น; live คือความจริง

## Schema ที่ยืนยันได้ (จาก backup.sql + CORE_RULES)

### `users` (Core-owned — แหล่งตัวตนของ micro-admin)
```
id integer | email varchar(255) UNIQUE | password varchar(255) | name varchar(255)
role varchar(50)  -- superadmin|admin|user (lowercase!) 
status varchar(20)  -- active|pending|inactive (lowercase ตาม standard)
company_id integer | group_id integer | created_at timestamptz
+ password_changed_at, totp_* (live ต้องเช็ค)
```
**ไม่มี** `password_hash`, `role_id`, `is_active`, `shop_id`, `totp_enabled` ที่ micro-admin migration เดิมคาด

### RBAC groups
```
groups(id, name, permissions jsonb, is_system, color, created_by, created_at, updated_at)
user_groups(id, user_id, group_id, assigned_by, assigned_at, UNIQUE(user_id,group_id))
group_permissions(id, group_id, module,
                  can_create, can_read, can_update,
                  can_delete, can_export, can_manage,
                  created_at, updated_at, UNIQUE(group_id,module))
activity_log(id, user_id, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent, created_at)
```

**6 system groups** (CORE_RULES:215-223): 1 Superadministrators, 2 Administrators, 3 Accountants, 4 Sales Team, 5 Warehouse Team, 6 Viewers
**18 modules**: Dashboard, Quotations, Invoices, Recurring, Receipts, Inventory, Expenses, Journals, Vouchers, Contacts, Payments, Tax Reports, Reports, Calendar, Settings, Member Management, Permissions, Groups

⚠️ **superadmin privilege มาจาก `users.role = 'superadmin'` เท่านั้น** — การอยู่ group 1 ไม่ได้ elevate (CORE_RULES:311)

### บริบทอื่น
- `companies` = license gate ที่ Core ใช้ (`lib/company-gate.ts`, `lib/license-check.ts`) → 7 module อ่านผ่าน Core
- `company_settings`, `company_module_settings` (tenant-scoped), `chart_of_accounts`, `journal_entries`, `expenses`, `invoices`, `contacts`, `items`

## Sample companies (owner-designated)

id 1 `Your Company`, id 2 `innovation`, id 3 `บริษัท ทดสอบ จำกัด` — ใช้เป็น test identity ได้ **ห้ามเขียน test data ลง retained/live DB**

## Table prefix / ownership contract (MODULE_MIGRATION_RUNBOOK.md)

- ทุก `mbs_<module>_*` ต้อง owned by `mbs_<module>_migrator`
- รัน DDL แบบ `SET LOCAL ROLE mbs_<module>_migrator` (**ห้าม** รันในนาม db owner)
- ตารางใหม่ต้อง `GRANT SELECT, INSERT, UPDATE, DELETE ... TO mbs_<module>_app` + `GRANT USAGE, SELECT ON SEQUENCE`
- ชื่อ migration folder ต้อง `mbs_<module>_<what_it_does>`
- **failed migration = stop** — capture error, ตรวจ partial DDL, report owner; **ห้าม** `prisma migrate resolve` เอง
- ไม่เก็บ migrator credential ใน repo — ถ้าไม่มีให้ถามเจ้าของ (guess nothing)

## Authorization matrix (Core AGENTS.md:63-72)

**Pre-approved (ไม่ต้องขอใหม่ทุกครั้ง):**
- read-only ทุก environment (health, `pg_catalog`, `prisma migrate status`)
- module migrations บน **Dev (Neon)** ตาม runbook
- disposable local Docker / Neon test DB (reset ได้)
- fix defect เล็กที่ verify ได้ทันที

**ต้องขออนุมัติทุกครั้ง:**
- Production DB migration / data change (Neon `ep-delicate-base-b31rx7ol`)
- Vercel / environment variable changes
- deploy, `git push`
- destructive operation (drop table/schema, truncate, delete data, force push)
- backup + owner approval ก่อน prod migration เสมอ

## CORE_RULES forbidden ops (`CORE_RULES.md:18-24`)

- ❌ `DROP TABLE` ใน production code
- ❌ `WIPE DATA` / `TRUNCATE TABLE`
- ❌ `DELETE FROM` ไม่มี WHERE
- ❌ แก้ type ของ column ที่มีอยู่ใน prod
- ❌ สร้าง role ใหม่โดยไม่มีอนุมัติ

## Multi-tenant / Bridge

- ทุกตารางของ module มี `company_id`; query ต้อง scope ตาม session company (ไม่ใช่ env `MBS_COMPANY_ID` — seed-only)
- Bridge idempotency key unique **per `(company_id, idempotency_key)`** (`migrations/add_bridge_sync_tenant_scope.sql`, 2026-11-21)
- ห้าม module เขียน/อ่านตาราง Core ตรง ๆ → ใช้ authenticated Bridge
- `tests/integration/run.mjs` reset เฉพาะ container `mbs-integration-pg` — **ห้ามชี้ไป Neon**
- runtime ใช้ pooled URL; migration ใช้ direct/unpooled URL บน Neon branch ที่ตรวจแล้ว

## สำหรับ micro-admin

- ใช้ `users`/`groups`/`user_groups`/`group_permissions` ของ Core **ตรง ๆ** (D2) — ห้ามสร้าง `roles`/`permissions`/`role_permissions` ซ้ำ
- `companies` อ่านได้ (GET) แต่ **ห้าม UPDATE/INSERT/DELETE** (D3 revised)
- migration 001 เดิมใช้ `CREATE TABLE IF NOT EXISTS users/companies` → จะ **silent skip** เพราะชื่อซ้ำแล้ว query column ที่ไม่มี → ต้องเขียนทับ (Phase 5) และ **ห้ามรันกับ DB จริงจนกว่าพี่ฆังอนุมัติ** (Gate G1)
