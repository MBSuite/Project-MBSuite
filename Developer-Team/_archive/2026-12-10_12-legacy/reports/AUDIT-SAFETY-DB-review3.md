# AUDIT-SAFETY-DB-review3

## Task ID
- ID: EXECUTION-ORDER-2026-12-11 / ขั้น 4
- Assignee: ธาร
- Date: 2026-12-11
- Status: FAIL
- Commit ที่รีวิว:
  - `2b6e42f8327655d777b88eedc46b86f2579ab234` — `fix(guard): check the URL actually used (POSTGRES_URL first)`
  - `e2f76bc` — `feat(tax): phase 1b profile-driven VAT at call sites` (อยู่บน tree ใหม่ แต่ไม่เกี่ยวกับ SAFETY/DB)

## Summary
- สรุปผล: **FAIL 1 ข้อ / PASS 2 ข้อ**
- ข้อ 1: ผ่าน เพราะทุกสคริปต์ write ส่ง URL ที่ใช้ต่อ connection จริงให้ guard ตรวจ; สคริปต์ direct-client ใช้ `DATABASE_URL` ทั้งสองฝั่ง ส่วน `bootstrap-seed-admin` ใช้ `lib/db.ts` ที่เลือก `POSTGRES_URL` ก่อน และ guard ใช้ precedence เดียวกัน
- ข้อ 2: ผ่าน เพราะ `CREATE TABLE ... AS TABLE` สำเนาทุกคอลัมน์ของตาราง จึงใช้ 1 backup ต่อตารางได้ และ validator ตรวจ rollback ต่อคอลัมน์
- ข้อ 3: ยังไม่ผ่าน เพราะ validator ไม่มีการตรวจลำดับ `backup ก่อน ALTER`; fixture จำลองที่วาง `ALTER` ก่อน `CREATE TABLE` ยังคืน violations ว่าง

## Findings

### 1) assertSafeWriteTarget ตรวจ URL ตัวเดียวกับ connection จริง
- ผล: **PASS**
- หลักฐาน:
  - [scripts/_lib/db-target-guard.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/_lib/db-target-guard.mjs:62) มี default precedence `POSTGRES_URL || DATABASE_URL`
  - [scripts/bootstrap-init-db.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs:72) กำหนด `connectionString` จาก `DATABASE_URL` เท่านั้น
  - [scripts/bootstrap-init-db.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs:79) ส่ง `DATABASE_URL` ให้ guard และ [บรรทัด 85](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs:85) ใช้ URL เดียวกันต่อ `new Client`
  - [scripts/apply-column-type-fix.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/apply-column-type-fix.mjs:41) กำหนด `connectionString` จาก `DATABASE_URL` เท่านั้น
  - [scripts/apply-column-type-fix.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/apply-column-type-fix.mjs:48) ส่ง `DATABASE_URL` ให้ guard และ [บรรทัด 72](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/apply-column-type-fix.mjs:72) ใช้ URL เดียวกันต่อ `new Client`
  - [scripts/bootstrap-seed-admin.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-seed-admin.mjs:23) ไม่ส่ง URL ชัดเจน จึงใช้ precedence ของ helper; [lib/db.ts](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/lib/db.ts:10) ใช้ `POSTGRES_URL || DATABASE_URL` จึงตรงกัน
- ข้อสรุป: เกณฑ์นี้ตรวจว่า guard ตรวจ URL ที่ connection ใช้จริง ไม่ได้บังคับให้ทุกสคริปต์ใช้ env ชื่อเดียวกัน; สคริปต์ direct-client ส่ง `DATABASE_URL` ทั้งสองฝั่ง ส่วน `bootstrap-seed-admin` ใช้ default precedence ที่ตรงกับ `lib/db.ts`
- สคริปต์ write ทั้งหมดใน `scripts/` ที่พบ:
  - `bootstrap-init-db.mjs` — guard และ connection ใช้ `DATABASE_URL` เดียวกัน
  - `apply-column-type-fix.mjs` — guard และ connection ใช้ `DATABASE_URL` เดียวกัน
  - `bootstrap-seed-admin.mjs` — มี guard และใช้ precedence ตรงกับ `lib/db.ts`
- สคริปต์ที่ไม่เขียน DB:
  - `check-column-types.mjs`, `audit-company-mappings.mjs` เป็น read-only
  - `backup-prod.mjs` เรียก `pg_dump` เท่านั้น
  - `auto-backup.mjs`/`dashboard-sheet.mjs` ใช้ DB pool สำหรับ read query และเขียน Google Sheets/backup file ไม่ใช่ DDL/DML DB

### 2) Per-ALTER migration validator และ backup/rollback
- ผล: **PASS**
- หลักฐาน:
  - [migrations/manual/fix_column_types.sql](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types.sql:23) สร้าง `expenses_bak_20261210 AS TABLE expenses` ก่อน [ALTER](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types.sql:25)
  - [migrations/manual/fix_column_types.sql](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types.sql:35) สร้าง `invoices_bak_20261210 AS TABLE invoices` ก่อน [ALTER](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types.sql:37)
  - [migrations/manual/fix_column_types.sql](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types.sql:47) สร้าง `payment_vouchers_bak_20261210 AS TABLE payment_vouchers` ก่อน [ALTER](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types.sql:49)
  - `CREATE TABLE ... AS TABLE` คัดลอกทุกคอลัมน์ของตาราง จึง 1 backup ต่อตารางเพียงพอ
  - [tests/migration-safety.test.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/tests/migration-safety.test.mjs:137) หา backup ต่อตารางและ [บรรทัด 141](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/tests/migration-safety.test.mjs:141) ตรวจ rollback แบบอ้าง backup + table + column สำหรับแต่ละ ALTER
  - [migrations/manual/fix_column_types_rollback.sql](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types_rollback.sql:20) ระบุ backup/table/column แยกแต่ละรายการ และ [บรรทัด 43](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types_rollback.sql:43) คืนค่าต่อคอลัมน์
- Fixture จำลองหลาย ALTER ในตารางเดียว:
  - มี backup เดียวสำหรับ `expenses`
  - `expense_date` มี rollback
  - `amount` ไม่มี rollback
  - ผล: validator คืน violation สำหรับ `expenses.amount` จึงพิสูจน์ว่า rollback เป็น per-column และ backup เดียวต่อตารางไม่ทำให้ false-positive

### 3) บังคับลำดับ backup ก่อน ALTER
- ผล: **FAIL**
- หลักฐาน:
  - [tests/migration-safety.test.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/tests/migration-safety.test.mjs:123) parse ALTER และหา evidence โดยไม่ตรวจตำแหน่ง/ลำดับ
  - [tests/migration-safety.test.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/tests/migration-safety.test.mjs:137) ใช้ backup name ต่อตาราง แต่ [บรรทัด 141](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/tests/migration-safety.test.mjs:141) ตรวจเฉพาะการอ้าง rollback ไม่ตรวจว่า backup statement อยู่ก่อน ALTER
- ผล fixture: SQL ที่มี `ALTER TABLE ... TYPE` ก่อน `CREATE TABLE ... AS TABLE` ยังคงได้ violations `[]`
- คำแนะนำ: **ควรปิด** เพราะไม่ปิดลำดับนี้ validator จะอนุมัติ migration ที่สร้าง backup หลัง ALTER แล้วทำให้ไม่มีจุดกู้คืนเมื่อ ALTER ล้มเหลว; การตรวจควรเป็น per-ALTER/per-table และยืนยันตำแหน่ง backup ก่อน ALTER ภายใน guard block เดียวกัน

## What Was Checked
- คำสั่งที่รัน:
  - `git -C ... status --short --branch`
  - `git -C ... log -3 --oneline --decorate`
  - `git -C ... show --stat 2b6e42f`
  - `rg` ไล่ DB write entry point และ SQL keyword ใน `scripts/`
  - `node --test tests/db-target-guard.test.mjs tests/migration-safety.test.mjs`
  - Fixture จำลองหลาย ALTER/rollback และ fixture ที่วาง ALTER ก่อน backup ผ่าน exported `validateMigrationSafety`
- ผลลัพธ์:
  - Focused tests: **18/18 ผ่าน**
  - Fixture missing second rollback: **พบ violation ที่ถูกต้องสำหรับ `expenses.amount`**
  - Fixture ALTER-before-backup: **ผ่านโดยไม่มี violation** จึงยืนยันช่องโหว่ลำดับ
  - Worktree หลังตรวจ: clean (`## main...origin/main [ahead 9]`)
  - ไม่รันคำสั่งที่เชื่อม DB จริง
  - ไม่แก้โค้ดหรือไฟล์ใดใน repo ที่รีวิว

## Files Changed / Created
- รายงานนี้: `Developer-Team/reports/AUDIT-SAFETY-DB-review3.md`
- ไม่มีไฟล์โค้ดถูกแก้

## Compliance Check
- [x] รีวิว read-only เท่านั้น
- [x] ตรวจบน commit ใหม่หลังขั้น 1
- [x] ไม่เขียนทับรายงาน review2
- [x] ไม่แตะ TH-Main / production DB / env จริง / secret
- [x] ไม่ commit / push / deploy
- [x] ไม่เดาข้อมูลที่ไม่มีหลักฐาน
- [x] ทุกข้ออ้างอิงมี path และบรรทัด

## Risks / Unknowns
- ไม่มีความเสี่ยงจาก URL ที่ guard ตรวจไม่ตรงกับ connection ในสคริปต์ write ที่พบ
- Validator ยังอนุญาต migration ที่มี backup หลัง ALTER
- ไม่ได้รัน SQL กับ DB จริงตามข้อจำกัดของงาน; ผลตรวจเป็น static + unit fixture

## Next Recommendation
- ไม่ต้องแก้ข้อ 1; คงการส่ง URL ที่ใช้จริงให้ guard และทดสอบต่อเมื่อมีการปรับสคริปต์
- เพิ่ม validator ตรวจลำดับ backup ก่อน ALTER ต่อบล็อก/ต่อคอลัมน์ และเพิ่ม negative test สำหรับกรณีนี้
- รัน `node --test tests/db-target-guard.test.mjs tests/migration-safety.test.mjs` หลังแก้ และรีวิว commit ใหม่อีกครั้ง
