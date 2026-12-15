# TASK-DB-001 Report — Round 2 (migration-safety validator hardening)

- Task: `Developer-Team/tasks/TASK-DB-001-fix-column-types-safety.md` §6
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- วันที่: 2026-12-10
- ผู้ทำ: Iceman
- สถานะ: แก้ครบ 4 ข้อใน §6 (local) — ไม่รัน SQL กับ DB ใด ๆ / ไม่ push

## สิ่งที่แก้

### 1) Validator เป็น per-ALTER (ไม่ใช่ per-file boolean)
แก้ `tests/migration-safety.test.mjs`:
- parse ทุก `ALTER TABLE <t> ALTER COLUMN <c> TYPE ...` เป็นรายการ (จับทั้ง literal และใน `EXECUTE '...'`)
- ตรวจ **ต่อ ALTER แต่ละรายการ** ว่ามีหลักฐานครบ 3 อย่างในไฟล์ชุดเดียวกัน:
  - (ก) guard `IF EXISTS` + `information_schema.columns` ที่อ้าง `<table>` + `<column>` เดียวกัน
  - (ข) `CREATE TABLE ... AS TABLE <table>` (backup) — รองรับทั้ง literal SQL และ `format('CREATE TABLE IF NOT EXISTS %I AS TABLE %I', '<bak>', '<table>')`
  - (ค) rollback (`*_rollback.sql` ใน `migrations/manual/`) ที่อ้าง backup name + table + column เดียวกัน
- ถ้าหลักฐานขาด → fail พร้อมระบุ `table.column` และเหตุที่ขาด

### 2) Negative fixture tests (tmpdir, ไม่แตะ DB)
เพิ่ม 2 เคสใน `tests/migration-safety.test.mjs`:
- `ALTER ... TYPE` มี guard แต่ **ไม่มี backup** → validator fail (จับ `expenses.expense_date` + "backup")
- มี backup แต่ guard/ALTER อ้าง **คนละคอลัมน์** (`amount` vs `expense_date`) → validator fail

พิสูจน์ manual เพิ่มเติม (import validator ตรง ๆ กับ fixture ผิดชั่วคราว):
- ผล: `violations= 1` / `migrations/manual/bad.sql: expenses.expense_date มี ALTER COLUMN ... TYPE แต่ไม่มี CREATE TABLE ... AS TABLE expenses (backup)`

### 3) Rollback คืน typmod
แก้ `migrations/manual/fix_column_types_rollback.sql`:
- เปลี่ยนจาก `information_schema.columns.data_type` → `format_type(a.atttypid, a.atttypmod)` (จาก `pg_attribute`/`pg_class`/`pg_namespace`)
- คง `USING %I::%s` กับ full type ที่คืนมา เพื่อรักษา typmod (เช่น `varchar(50)` ไม่กลายเป็น `varchar`)

### 4) RUNBOOK อัปเดต
อัปเดต `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md`:
- ระบุเกณฑ์ per-ALTER (guard + backup + rollback evidence) และ negative fixture
- ระบุ rollback ใช้ `format_type(atttypid, atttypmod)`

## ผลตรวจรับ

```bash
node --test tests/migration-safety.test.mjs
# 6 tests, 6 pass, 0 fail (รวม 2 negative fixture cases)

grep -n "format_type" migrations/manual/fix_column_types_rollback.sql
# 11:-- หมายเหตุ: คืนชนิดด้วย format_type(atttypid, atttypmod) จาก pg_attribute
# 27:      -- 1) คืนชนิดเดิม ... ใช้ format_type เพื่อรักษา typmod
# 28:      SELECT format_type(a.atttypid, a.atttypmod) INTO target_type

pnpm typecheck  # pass
pnpm lint       # 0 errors, 333 warnings (เดิม)
```

## ข้อจำกัด
- ไม่ได้รัน SQL กับ DB ใด ๆ (งาน test/code/docs ล้วน)
- ไม่ push / ไม่ deploy
- ไม่ได้แตะ `.env.local` / secret
