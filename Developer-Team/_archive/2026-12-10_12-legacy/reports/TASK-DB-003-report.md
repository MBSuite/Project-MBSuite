# TASK-DB-003 — Report: ปิดช่อง bypass ของ migration-safety validator

- Task: `Developer-Team/tasks/TASK-DB-003-migration-validator-bypasses.md`
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- Commit: **`4996590b5429e4b56b8cc3ec67fd126688c59b2d`** (local, branch `main` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-11
- ผู้ทำ: Flint

## สิ่งที่แก้ (`tests/migration-safety.test.mjs`)

### 1) strip comment ก่อนวิเคราะห์ (quote-aware)
- เพิ่ม `stripComments(src)` — ลบ `-- ...` (ถึงท้ายบรรทัด) และ `/* ... */` แต่ไม่โดน `--` ที่อยู่ใน string literal (`'...'`, `"..."`) หรือ dollar-quote `$$ ... $$`
- ใช้ source ที่ strip แล้วทุกตัววิเคราะห์: file source (`validateMigrationSafety` loop) และ rollback source (`rollbackHasActualDdl` ลบ comment ก่อน check DDL)
- B1 (backup ถูกคอมเมนต์) ตอนนี้ไม่ถือเป็น evidence → violation "ไม่มี backup"

### 2) parse ทุก syntactic form ของ ALTER column type change
- `ALTER_RE` ขยาย: `ALTER TABLE [ONLY] [schema.]table ALTER [COLUMN] col TYPE|SET DATA TYPE ...` (รวม `SET DATA TYPE`)
- `parseAlterItems` คืน `{ items, unparsed }`; `findUnparsedAlters` เป็น fail-closed — `ALTER TABLE ...` ที่พยายาม `ALTER COLUMN ... TYPE`/`SET DATA TYPE` แต่ parse ไม่ได้ → violation `unparsed ALTER ...`
- schema qualification (`public.expenses`) → parse เป็น table `expenses` (column ตรงตาม pattern)
- `ADD COLUMN` ฯลฯไม่ใช่รูป column type change → ไม่ถูก flag

### 3) rollback ต้องมี DDL จริงของ `table.column`
- เพิ่ม `rollbackHasActualDdl(rollbackSrc, table, column)` — ต้องมี literal `ALTER TABLE ... ALTER COLUMN <c> TYPE|SET DATA TYPE` ของ `table.column` หรือ dynamic `ALTER TABLE %I ALTER COLUMN %I TYPE ...` (พร้อม binding ของ table/column จริง)
- `rollbackOk` ตอนนี้ต้องผ่านทั้ง `rollbackReferencesBackup` (อ้าง backup/table/column) **และ** `rollbackHasActualDdl`
- ผล: rollback ที่เป็น mock (`SELECT 'expenses_bak expenses expense_date';`) → violation `... rollback has no actual DDL (rollback อ้าง backup/table/column แต่ไม่มี DDL จริง)`
- `findRollbackSources` แก้: คู่ rollback เป็น explicit `<base>_rollback.sql` sibling; fallback เป็น `*.sql` ใน directory เดียว โดย **ไม่รวมไฟล์ migration เองเข้าเป็น rollback** (เดิม `endsWith("_rollback.sql")` ทำให้ไฟล์ชื่อ `bad_mock_rollback.sql` ถูกนับเป็น rollback ของตัวเอง ทำให้ DDL ใน src ของ migration ผ่าน check)

### 4) fixture ใหม่ (4 negative cases B1–B4)
- B1 `migration-safety NEGATIVE: B1 backup is commented out must fail` — backup ถูกคอมเมนต์ (`-- EXECUTE 'CREATE TABLE expenses_bak AS TABLE expenses';`) พร้อม mock rollback (เพื่อให้ validator เดิม "ผ่าน" จริง — ผลรันทดสอบบน commit `efbbe4c` ได้ 0 violations) → validator ใหม่ fail (ไม่มี backup)
- B2 `migration-safety NEGATIVE: B2 schema-qualified ALTER (public.expenses) must fail (no backup)` — `ALTER TABLE public.expenses ALTER COLUMN expense_date TYPE DATE` ต้อง parse (table `expenses`) แล้ว fail เพราะไม่มี backup
- B3 `migration-safety NEGATIVE: B3 SET DATA TYPE must be parsed (missing backup)` — `ALTER TABLE expenses ALTER COLUMN expense_date SET DATA TYPE DATE` ต้อง parse เป็น ALTER item แล้ว fail เพราะไม่มี backup
- B4 `migration-safety NEGATIVE: B4 rollback is a mock (no actual DDL) must fail` — rollback `SELECT 'expenses_bak_mock expenses expense_date';` → violation "rollback has no actual DDL"
- ตรวจสอบเพิ่ม: บน validator เดิม (`efbbe4c`) ทั้ง 4 fixture นี้ให้ violations = 0 (MISSED) → test ใหม่ fail บน validator เก่า; บน validator ใหม่ 12/12 pass

## ผลตรวจรับ

```bash
$ node --test tests/migration-safety.test.mjs
ℹ tests 12
ℹ pass 12
ℹ fail 0
✅ (8 เดิม + 4 negative B1–B4 ใหม่)

$ npx eslint tests/migration-safety.test.mjs
(no output, exit 0) ✅
$ node --check tests/migration-safety.test.mjs
SYNTAX_OK ✅
$ pnpm typecheck
(exit 0) ✅
$ pnpm lint
0 errors (มี warnings เดิมในไฟล์อื่นใน repo) ✅
$ pnpm test
(exit 0; node --test tests/**/*.test.mjs → 93 tests (73 pass / 0 fail / 20 skipped — ต้องตั้ง env ของ integration-style tests); tsx --test → 50 tests pass (50/50)) ✅
```

- หลักฐานว่า fixture ใหม่จับได้จริง:
  - B1–B4: assertion ว่า `violations.some(...)` เป็นจริง (violation จากกติกาจริง: ไม่มี backup / parse จาก schema / parse SET DATA TYPE / rollback has no actual DDL)
  - Positive tests เดิมทั้งหมดยังผ่าน (`assert.deepEqual(violations, [])`)
  - `migrations/manual/fix_column_types.sql`, `fix_column_types_date_timestamp.sql`, `fix_column_types_rollback.sql` ยังผ่าน (0 violations) — รวม dynamic `EXECUTE format(...)` แบบของจริง
  - unparsed ALTER (ตัวอย่าง `ALTER TABLE expenses ALTER COLUMN expense_date TYPE;` หรือ column ที่ parse ไม่ได้) ถูก flag เป็น "unparsed ALTER" (ตรวจด้วย script ชั่วคราว ไม่ใช่ test ใน suite)

## ไฟล์ที่แก้
- `tests/migration-safety.test.mjs`
- `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md` (อัปเดตกติกา: strip comment, รับ ALTER form ครบ, unparsed ALTER fail-closed, rollback ต้องมี DDL จริง)
- `docs/AUDIT-CHECKLIST.md` (อัปเดตรายการ validator)
- `docs/DECISIONS.md` (เพิ่ม ADR `[2026-12-11]` TASK-DB-003)

## ข้อจำกัด
- ห้ามแก้ `migrations/manual/*.sql` (ของจริงผ่านอยู่แล้ว; git diff ยืนยันไม่มีไฟล์ migration ถูกแก้)
- ไม่รัน SQL กับ DB ใด ๆ (รวม local/prod/Neon) — งานเป็น static analysis ของ fixture ใน tmpdir
- ไม่แตะ DB / production / env / secret / ไม่ push / deploy
- ยังไม่ปิดช่อง "source order ≠ runtime order" (backup อยู่ใน `IF EXISTS` คนละบล็อกกับ ALTER) — ยอมรับเป็นข้อจำกัดของ validator (เขียนไว้ใน task)
