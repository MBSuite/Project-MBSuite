# AUDIT-DB-001 Review — Commit 507c1d4a55a6a9f47084e8364cfcec0b1a760167

- วันที่ตรวจ: 2026-12-10
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- Commit: `507c1d4a55a6a9f47084e8364cfcec0b1a760167`
- Follow-up docs commit: `36927005e7c4624ef9ca5aeefe99a2953a7cc8e0` (ปรับข้อความ runbook เท่านั้น)
- ประเภท: read-only diff review
- ผลรวม: **FAIL**

## ผลตรวจแต่ละข้อ

| # | หัวข้อ | ผล | เหตุผล |
|---|---|---|---|
| 1 | Bootstrap ไม่มีทางแตะชนิดคอลัมน์แล้ว | **PASS** | migration `fix_column_types*.sql` ถูกย้ายไป `migrations/manual/` และไม่อยู่ใน `FILES`; bootstrap มี warning แต่ไม่รันไฟล์เหล่านี้ |
| 2 | Backup table สร้างจริงก่อน ALTER | **PASS** | ทั้ง 3 column conversion มี `CREATE TABLE IF NOT EXISTS ... AS TABLE ...` ก่อน `ALTER TABLE ... ALTER COLUMN ... TYPE` |
| 3 | Guard `IF EXISTS` ครบ | **PASS** | ทั้ง 6 ALTER ใน 2 manual migration มี guard `IF EXISTS` บน `information_schema.columns` ที่ตรวจ table/column/data_type |
| 4 | Rollback กู้ได้จริง | **PASS** | rollback ตรวจ backup table, คืนชนิดจาก backup, แล้วคืนค่าจริงด้วย `UPDATE ... FROM ... WHERE b.id = e.id`; ไม่มี destructive SQL |
| 5 | ไม่มี `DROP`/`TRUNCATE`/`DELETE` | **PASS** | diff ของ SQL/JS ที่เพิ่มไม่มีคำสั่ง `DROP`, `TRUNCATE`, หรือ `DELETE FROM` |
| 6 | migration-safety test ดักได้จริง | **FAIL** | test ตรวจ `IF EXISTS` แบบ generic และ `CREATE TABLE` แบบ generic; ไม่ยืนยันว่า guard เป็น `information_schema.columns` และไม่ผูก guard/backup กับ ALTER แต่ละตัว |

## หลักฐานข้อ 1

[scripts/bootstrap-init-db.mjs](../../00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs#L15) ไม่มี path:

- `migrations/fix_column_types.sql`
- `migrations/fix_column_types_date_timestamp.sql`

ไฟล์ทั้งสองอยู่ใน `migrations/manual/` และ bootstrap แสดง warning ว่าไม่รัน โดย [scripts/bootstrap-init-db.mjs](../../00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs#L56)

## หลักฐานข้อ 2

[migrations/manual/fix_column_types.sql](../../00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types.sql#L19) และ [migrations/manual/fix_column_types_date_timestamp.sql](../../00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types_date_timestamp.sql#L19) แต่ละ conversion ทำลำดับ:

1. guard `IF EXISTS` บน `information_schema.columns`
2. `CREATE TABLE IF NOT EXISTS ... AS TABLE ...`
3. `ALTER TABLE ... ALTER COLUMN ... TYPE ... USING ...`

ครอบ:

- `expenses.expense_date`
- `invoices.created_at`
- `payment_vouchers.issue_date`

## หลักฐานข้อ 3

ทุก ALTER มี guard ที่ตรวจ:

- `table_name`
- `column_name`
- `data_type IN ('character varying','text')`

จึงไม่แตะคอลัมน์ที่เป็นชนิดเป้าหมายแล้วหรือชนิดอื่น

## หลักฐานข้อ 4

[migrations/manual/fix_column_types_rollback.sql](../../00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types_rollback.sql#L14):

- ตรวจว่าตาราง backup มีอยู่
- อ่าน `data_type` จาก backup table
- คืนชนิดคอลัมน์ด้วย `ALTER TABLE ... TYPE`
- คืนค่าจริงด้วย `UPDATE ... FROM backup WHERE b.id = e.id`

Rollback จึงกู้ข้อมูลจาก snapshot ที่สร้างก่อน ALTER และไม่ใช้ full database restore

## หลักฐานข้อ 5

สแกน diff ที่เพิ่มของ `.sql`/`.mjs` ไม่พบ:

- `DROP`
- `TRUNCATE`
- `DELETE FROM`

## หลักฐานข้อ 6

[tests/migration-safety.test.mjs](../../00-PRODUCTS/Micro-Business-Suite/tests/migration-safety.test.mjs#L10) ใช้:

- `IF_EXISTS_RE = /IF\s+EXISTS/`
- `CREATE_TABLE_RE = /CREATE\s+TABLE/`

จึงยอมรับกรณี unsafe เช่น:

```sql
IF EXISTS (SELECT 1 FROM pg_tables);
CREATE TABLE backup AS TABLE target;
ALTER TABLE target ALTER COLUMN value TYPE DATE;
```

แม้ `IF EXISTS` ไม่ได้ตรวจ `information_schema.columns` แต่ test จะผ่าน

นอกจากนี้ test เก็บ `hasGuard`/`hasBackup` แบบทั่วทั้งไฟล์ จึงไม่ผูก guard และ backup กับ ALTER แต่ละตัว; ลำดับที่ผิดก็อาจผ่านได้เมื่อมี guard/backup ที่เกี่ยวข้องกับ ALTER อื่นมาก่อน

## ผลรัน

- `node --test tests/migration-safety.test.mjs`: 4/4 PASS
- `pnpm test`: 49 PASS, 20 SKIP, 0 FAIL
- `pnpm typecheck`: PASS
- `pnpm lint`: PASS; มี warnings เดิม
- Negative-case analysis: พบ unsafe fixture ที่ test ยอมผ่าน

## ผลสรุป

**FAIL**

โค้ด migration/rollback ของ commit มี safety ที่ต้องการหลัก ๆ แต่ migration-safety test ไม่ดักกรณี guard ผิดประเภทหรือ guard/backup ที่ไม่ผูกกับ ALTER เดิม จึงยังไม่ถือว่า regression guard ดักได้จริง
