# TASK-SAFETY-001 Report — กันสคริปต์เขียนลง Production โดยไม่ตั้งใจ

- Task: `Developer-Team/tasks/TASK-SAFETY-001-prod-write-guard.md`
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- วันที่: 2026-12-10
- ผู้ทำ: Iceman (implement) / ธารตรวจ read-only ตาม task
- สถานะ: ทำครบชั้น 1-4 (local) — ไม่ push / ไม่ deploy / ไม่แตะ DB จริง / ไม่แก้ `.env.local`

## สิ่งที่ทำ

### ชั้น 1 — Guard กลาง
- เพิ่ม `scripts/_lib/db-target-guard.mjs`
  - `resolveDbTarget(url)` → `{ username, host, database, isProduction, label }` (masked, ไม่มี password/url เต็ม)
  - `assertSafeWriteTarget({ allowProd=false, confirm })` → throw ทันทีถ้า production
  - `formatTargetLabel(target)` → `TARGET: user@host/database  (production|non-production)`
- กติกา production: host ขึ้นต้น `ep-delicate-base-b31rx7ol` หรือ `NODE_ENV=production`
- Override โดยเจตนาเท่านั้น: `ALLOW_PROD_WRITE=1` + `CONFIRM_DB=<ชื่อ DB จริง>` (confirm ต้องตรงชื่อ DB)
- ข้อความ error มี host/db/วิธีเลี่ยง และไม่พิมพ์ credential/password

### ชั้น 2 — ครอบสคริปต์ที่เชื่อม DB
สคริปต์ที่เชื่อม DB โดยตรง (grep `client.connect()|new Pool|pg.Client|from "pg"`):

| Script | ประเภท | Guard |
|---|---|---|
| `scripts/bootstrap-init-db.mjs` | WRITE (รัน migration SQL) | `assertSafeWriteTarget()` ก่อน `client.connect()` |
| `scripts/apply-column-type-fix.mjs` | WRITE (ALTER COLUMN TYPE) | `assertSafeWriteTarget()` ก่อน `client.connect()` |
| `scripts/bootstrap-seed-admin.mjs` | WRITE (INSERT admin/company) | `assertSafeWriteTarget()` ก่อน import/use `lib/db.ts` |
| `scripts/audit-company-mappings.mjs` | READ-ONLY | `resolveDbTarget()` + print target (ไม่บล็อก) |
| `scripts/check-column-types.mjs` | READ-ONLY | `resolveDbTarget()` + print target (ไม่บล็อก) |
| `scripts/google-auth.mjs` | READ-ONLY (SELECT) | `resolveDbTarget()` + print target (ไม่บล็อก) |
| `scripts/backup-prod.mjs` | READ-ONLY (pg_dump) | `resolveDbTarget()` + print target (ไม่บล็อก) |

สคริปต์ที่ไม่เชื่อม DB โดยตรง: `auto-backup.mjs`/`dashboard-sheet.mjs` ใช้ `dbPool()` จาก `google-auth.mjs` (ซึ่ง print target แล้ว); `smoke-test-bridge.mjs` เป็น HTTP เท่านั้น; `verify-knowledge-sync.mjs`, `weekly-consistency-audit.mjs`, `guard-no-license-signing.mjs`, `print-db-target.mjs` ไม่แตะ DB.

ผล grep ยืนยัน:
- `grep -rn "assertSafeWriteTarget" scripts/` = ครอบ write scripts 3 ตัว (`bootstrap-init-db.mjs`, `bootstrap-seed-admin.mjs`, `apply-column-type-fix.mjs`) + definition ใน guard
- `grep -rn "resolveDbTarget" scripts/` = ครอบ read-only/print scripts (`audit-company-mappings.mjs`, `check-column-types.mjs`, `google-auth.mjs`, `backup-prod.mjs`, `print-db-target.mjs`) + guard

### ชั้น 3 — พิมพ์เป้าหมายก่อนทำ
- ทุกสคริปต์ที่แตะ DB พิมพ์ `TARGET: user@host/database  (production|non-production)` ก่อน connect/ทำงาน
- เพิ่ม `pnpm db:target` (`scripts/print-db-target.mjs`) สำหรับตรวจเป้าหมายอย่างเดียว (ไม่เชื่อม DB)

### ชั้น 4 — Test + Docs
- เพิ่ม `tests/db-target-guard.test.mjs` (unit ล้วน, ไม่เชื่อม DB) ครอบ 8 เคส:
  - production host URL ถูก flag เป็น production + masked
  - dev/local URL ไม่ใช่ production
  - production URL → throw
  - production URL + `ALLOW_PROD_WRITE=1` แต่ confirm ผิด → throw
  - production URL + `ALLOW_PROD_WRITE=1` + confirm ถูก → ผ่าน
  - dev/local URL → ผ่าน
  - `NODE_ENV=production` บังคับจัดเป็น production
  - log/label/error ไม่มี password/credential
- อัปเดต docs: `README.md`, `docs/HANDOFF.md`, `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md` (กฎ `pnpm db:target` ก่อนสคริปต์ write ทุกครั้ง)

## ผลตรวจรับ (รันจริง)

```bash
node --test tests/db-target-guard.test.mjs
# => 8/8 pass, 0 fail

pnpm db:target
# => TARGET: neondb_owner@ep-delicate-base-b31rx7ol-pooler.c-4.ap-southeast-1.aws.neon.tech/neondb  (production)
# (masked, ไม่มี password)

DATABASE_URL="postgres://fake:fake@ep-delicate-base-b31rx7ol-pooler.example.neon.tech/fakedb?sslmode=require" node scripts/bootstrap-init-db.mjs
# => Error: Refusing to access production database target fake@ep-delicate-base-b31rx7ol-pooler.example.neon.tech/fakedb. ...
# => ไม่มีคำว่า "connected" (abort ก่อนเชื่อม DB)

pnpm typecheck  # pass
pnpm lint       # 0 errors, 334 warnings (warnings เดิม; ไม่มี error)
pnpm test       # 37 pass, 0 fail (รวม db-target-guard.test.mjs ผ่าน glob)
```

## ข้อจำกัด / หมายเหตุ
- ไม่ได้รันสคริปต์ที่เชื่อม DB จริง (ตาม task) — ตรวจด้วย unit test + fake prod URL abort proof
- ไม่ได้แก้ `.env.local` (เจ้าของตัดสินใจ)
- ไม่ได้ push/deploy/แตะ env production
- ไม่ได้ลบสคริปต์เดิม
- มีการแก้เล็กน้อยนอกเหนือ guard: ลบ import ที่ไม่ได้ใช้ใน `tests/taxProfile.test.ts` (lint warning จากงาน TAX-001 ก่อนหน้า) เพื่อให้ lint ไม่มี warning ใหม่จากไฟล์ที่แตะ
