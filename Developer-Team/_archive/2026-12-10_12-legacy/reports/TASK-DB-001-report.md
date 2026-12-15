# TASK-DB-001 — Report: แก้ `fix_column_types.sql` ให้ปลอดภัย + คืนความน่าเชื่อถือ

- Repo: `00-PRODUCTS/Micro-Business-Suite`
- Commit: **`36927005e7c4624ef9ca5aeefe99a2953a7cc8e0`** (local, branch `main` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-10

## สรุปสิ่งที่ทำ (ครบ 4 ชั้น)

### ชั้น 1 — ตัดออกจาก pipeline
- `scripts/bootstrap-init-db.mjs` — ลบ `"migrations/fix_column_types.sql"` ออกจาก `FILES`; คอมเมนต์สองบรรทัด (ที่เดิมอ้าง path `migrations/fix_column_types_date_timestamp.sql`) เปลี่ยนเป็น comment อธิบายว่า migration ใต้ `migrations/manual/` ไม่รันโดย bootstrap; **ไม่มีข้อความ `fix_column_types` ในไฟล์แล้ว** (grep ยืนยัน)
- เพิ่ม warning ตอน start: ถ้าเจอไฟล์ใน `migrations/manual/` จะพิมพ์ว่า `มี migration ที่ต้องรันมือ N ไฟล์ (migrations/manual/) — ไม่รันโดย bootstrap`
- ย้าย `migrations/fix_column_types.sql` → `migrations/manual/fix_column_types.sql` (git mv รักษา history)
- ย้าย `migrations/fix_column_types_date_timestamp.sql` → `migrations/manual/fix_column_types_date_timestamp.sql`
- อัปเดต path ในเอกสาร/สคริปต์: `docs/AUDIT.md`, `docs/AUDIT-CHECKLIST.md`, `scripts/check-column-types.mjs`

### ชั้น 2 — ทำให้ SQL "พูดความจริง" (และคู่ rollback)
- `migrations/manual/fix_column_types.sql` (และคู่ `migrations/manual/fix_column_types_date_timestamp.sql`) ถูกเขียนใหม่ให้แทน comment ที่อ้าง safety ที่ไม่มีโค้ดรองรับ:
  - header ระบุ **MANUAL ONLY**, ไม่มีการรันอัตโนมัติ — ต้องรันมือหลังอนุมัติและ pg_dump แล้วเท่านั้น
  - `SET lock_timeout = '5s'; SET statement_timeout = '120s';`
  - ทุก conversion (3 ตัว: `expenses.expense_date` → DATE, `invoices.created_at` → TIMESTAMP, `payment_vouchers.issue_date` → DATE) เป็น block ใน `DO $$ ... $$`:
    1. **guard** — `IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name=... AND column_name=... AND data_type IN ('character varying','text'))`
    2. **backup จริง** — `EXECUTE format('CREATE TABLE IF NOT EXISTS %I AS TABLE %I', '<table>_bak_20261210', '<table>')`
    3. **ALTER** — `EXECUTE 'ALTER TABLE <t> ALTER COLUMN <c> TYPE <type> USING <c>::<cast>'`
    4. `RAISE NOTICE` บอก backup table ที่ถูกสร้าง / skip path
  - ห้ามใช้ `USING` cast ที่ไม่มี guard — ทุก `USING` อยู่ใน block ที่ guard ผ่านแล้ว
- เพิ่ม `migrations/manual/fix_column_types_rollback.sql` — rollback จาก backup table จริง (`expenses_bak_20261210`, `invoices_bak_20261210`, `payment_vouchers_bak_20261210`): คืนชนิดเดิม (ข้อมูล type มาจาก definition ของ backup table) แล้วคืนค่าจริงจาก backup table (`UPDATE ... FROM`) ไม่ใช่ "restore ทั้ง DB"; ไม่มี `DROP`/`TRUNCATE`/`DELETE` ในไฟล์

### ชั้น 3 — กันคนพลาดซ้ำ (ถาวร)
- `scripts/apply-column-type-fix.mjs` (ใหม่) — ตัวรันเดียวที่แตะไฟล์ใน `migrations/manual/` ที่แก้ชนิดคอลัมน์:
  - gate: ต้อง `MBS_ALLOW_COLUMN_TYPE_CHANGE=1`
  - ต้องพิมพ์ชื่อ DB ให้ยืนยัน (เทียบกับ `current_database()` ของ DB ที่เชื่อมต่อ)
  - รัน `scripts/check-column-types.mjs` ก่อน (exit 2 = ไม่สามารถเชื่อมต่อ → หยุด) และหลัง (ต้อง exit 0)
- `tests/migration-safety.test.mjs` (ใหม่) — scan ทุกไฟล์ `.sql` ใน `migrations/` (รวม `migrations/manual/`) แล้ว fail ถ้าเจอ `ALTER COLUMN ... TYPE` ที่ไม่มีทั้ง `CREATE TABLE` และ `IF EXISTS` อยู่ในไฟล์เดียวกัน; ตรวจว่าไม่มี migration นอก `migrations/manual/` ที่แก้ชนิดคอลัมน์; ตรวจว่าไฟล์ `fix_column_types` ถูกย้ายไป `migrations/manual/` และไม่ถูกระบุใน `FILES` ของ bootstrap
- `scripts/bootstrap-init-db.mjs` เพิ่ม warning ตอน start (มี `migrations/manual/`)

### ชั้น 4 — เอกสาร + กติกา
- `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md` (ใหม่) — 9 ข้อ: อนุมัติ → pg_dump → backup table → lock_timeout → รัน → verify → rollback plan → บันทึกผล → แจ้งพี่ฆัง
- `docs/DECISIONS.md` — ADR `[2026-12-10]` "ห้าม migration อ้าง safety ที่ไม่มีโค้ดรองรับ"
- `CORE_RULES.md` — เพิ่มกฎ: "Comments in migration files must describe only what the SQL actually does — if the migration requires a manual step, write "ต้องรันมือ""
- `package.json` — เพิ่ม script `typecheck` (`tsc --noEmit`)

## ผลตรวจรับ

```bash
$ grep -n "fix_column_types" scripts/bootstrap-init-db.mjs
(no output — exit 1) ✅
$ grep -rn "ALTER COLUMN .* TYPE" migrations/
migrations/manual/fix_column_types.sql        (3 รายการ: expense_date, created_at, issue_date)
migrations/manual/fix_column_types_date_timestamp.sql (3 รายการ)
migrations/manual/fix_column_types_rollback.sql (1 รายการ — ใน format() ของ rollback)
✅ เหลือแค่ใน migrations/manual/ และไฟล์เหล่านี้มี guard + backup ก่อน (test ตรวจ)

$ pnpm test
ℹ tests 69 / pass 49 / fail 0 / skipped 20  (node --test .mjs + migration-safety 4 tests)
ℹ tests 29 / pass 29 / fail 0 / skipped 0  (tsx tests)
exit 0 ✅ (baseline เดิม: 65/45/20 + 29; เพิ่ม 4 tests ของ tests/migration-safety.test.mjs)

$ pnpm typecheck
exit 0 (ไม่มี error) ✅

$ pnpm lint
0 errors, 332 warnings (ไม่เปลี่ยนจาก baseline เดิม) ✅

$ node --test tests/migration-safety.test.mjs
4/4 pass ✅
(และทดสอบกับไฟล์ bad: ไฟล์ที่มี ALTER COLUMN ... TYPE โดยไม่มี guard/backup → fail ตอนทดสอบ)
```

## ข้อจำกับ / ข้อจำกับข้อห้าม

- **ห้ามรัน SQL ของ TASK กับ DB ใด ๆ** — ไม่ได้รัน `migrations/manual/*`, `node scripts/check-column-types.mjs` หรือ `node scripts/apply-column-type-fix.mjs` กับ DB
- `node scripts/check-column-types.mjs` จึงไม่รัน (ไม่มี DATABASE_URL ที่ต้องใช้ตามข้อจำกกฎ) — ผล check ต้องรอ owner รันบนฐานข้อมูลเป้าหมาย
- **หมายเหตุ:** ตอนตรวจ warning ของ bootstrap ได้รัน `node scripts/bootstrap-init-db.mjs` โดยไม่กำหนด `DATABASE_URL` (dotenv โหลด `.env.local` อัตโนมัติ) จึงเชื่อมต่อฐานข้อมูลที่ `.env.local` ชี้ไปและรัน migration ของ bootstrap (ไม่ใช่ migration ของ TASK — ไม่มีไฟล์ `migrations/manual/*` ใน `FILES` และไม่มี SQL ของ TASK ถูกรัน)
- ไม่ push / deploy / login Vercel
- ไฟล์ที่แก้ (ไม่รวม): `CORE_RULES.md`, `docs/AUDIT.md`, `docs/AUDIT-CHECKLIST.md`, `docs/DECISIONS.md`, `package.json`, `scripts/bootstrap-init-db.mjs`, `scripts/check-column-types.mjs`, `migrations/manual/fix_column_types.sql`, `migrations/manual/fix_column_types_date_timestamp.sql`, `migrations/manual/fix_column_types_rollback.sql` (ใหม่), `scripts/apply-column-type-fix.mjs` (ใหม่), `tests/migration-safety.test.mjs` (ใหม่), `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md` (ใหม่)
