# TASK-DB-002 — Report: ตรวจตำแหน่ง backup ก่อน ALTER ใน validator migration-safety

- Task: `Developer-Team/reports/AUDIT-SAFETY-DB-review3.md` ข้อ 3 (EXECUTION-ORDER-2026-12-11 / ขั้น 4)
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- Commit: **`efbbe4c0b719656d8f08acab04b0650592333cde`** (local, branch `main` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-11
- ผู้ทำ: Flint

## สิ่งที่แก้ (`tests/migration-safety.test.mjs`)

### 1) parse ตำแหน่งของ ALTER
- `parseAlterItems` บันทึก `index: m.index` ของแต่ละ `ALTER TABLE <t> ALTER COLUMN <c> TYPE ...` เพื่อเทียบตำแหน่งในไฟล์เดียวกัน

### 2) ค้น backup `CREATE TABLE ... AS TABLE <table>` พร้อมตำแหน่ง
- แทน `findBackupNameFor` (ค้นชื่อเพียงอยู่) ใช้ `findBackupCreateMatches(src, table)` ที่ค้นทุก statement `CREATE TABLE [IF NOT EXISTS] <bak> AS TABLE <table>` (literal) และ `format('CREATE TABLE ... %I AS TABLE %I', '<bak>', '<table>')` (dynamic) ของตาราง `<table>` แล้วคืน `{ name, index }`

### 3) กติกาตรวจตำแหน่ง (per-ALTER/per-table)
- ทุก `ALTER COLUMN ... TYPE` ต้องมี backup `CREATE TABLE ... AS TABLE <table>` ของตารางเดียวกัน **และต้องอยู่ก่อน** ตำแหน่งของ `ALTER` ในไฟล์เดียวกัน
- ถ้า backup อยู่หลัง ALTER → violation ที่ระบุ `table.column` + "backup after ALTER", เช่น:
  `migrations/manual/bad_backup_after_alter.sql: expenses.expense_date backup after ALTER (backup expenses_bak_neg ต้องมีตำแหน่งก่อน ALTER — CREATE TABLE ... AS TABLE expenses ต้องอยู่ก่อน ALTER)`

### 4) fixture ใหม่ (2 เคส)
- Negative: `migration-safety NEGATIVE: backup after ALTER must fail (position rule)` — fixture `bad_backup_after_alter.sql` (มี guard + ALTER ก่อน `EXECUTE format('CREATE TABLE ... AS TABLE ...')`) → validator ต้อง fail พร้อม violation "backup after ALTER"
- Positive: `migration-safety POSITIVE: backup before ALTER passes (position rule)` — fixture `pos_backup_before_alter.sql` (backup ก่อน ALTER) + rollback file `pos_backup_before_alter_rollback.sql` → ต้องผ่าน (0 violations)

## ผลตรวจรับ

```bash
$ node --test tests/migration-safety.test.mjs
ℹ tests 8
ℹ pass 8
ℹ fail 0
✅ (รวม 6 test เดิม + negative/positive fixture ใหม่ 2 ขั้น)

$ node --test tests/db-target-guard.test.mjs tests/migration-safety.test.mjs
ℹ tests 20
ℹ pass 20
ℹ fail 0
✅

$ npx eslint tests/migration-safety.test.mjs
(no output, exit 0) ✅
```

- หลักฐานว่า fixture ใหม่จับได้จริง:
  - Negative: assertion ว่า `violations.some(v => v.includes("expenses.expense_date") && v.includes("backup after ALTER"))` เป็นจริง → violation จากกติกาตรวจตำแหน่งจึงถูก emit จริง
  - Positive: `assert.deepEqual(violations, [])` ผ่าน → ไม่มี false-positive กับโครงสร้างที่ถูกต้อง (guard → backup → ALTER → rollback)

## ไฟล์ที่แก้
- `tests/migration-safety.test.mjs`
- `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md` (อัปเดตกติกา: backup ต้องอยู่ก่อน `ALTER COLUMN ... TYPE`)
- `docs/AUDIT-CHECKLIST.md` (อัปเดตรายการ validator)
- `docs/DECISIONS.md` (เพิ่ม ADR `[2026-12-11]` TASK-DB-002)

## ข้อจำกัด
- ห้ามแก้ `migrations/` จริง — ไม่มีไฟล์ migration ถูกแก้ (git diff ยืนยัน: 4 ไฟล์ ทั้งหมดเป็น test/docs)
- ไม่รัน SQL กับ DB ใด ๆ (รวม local/prod/Neon) — งานเป็น static analysis ของ fixture ใน tmpdir
- ไม่แตะ DB / production / env / secret
- ไม่ push / deploy
