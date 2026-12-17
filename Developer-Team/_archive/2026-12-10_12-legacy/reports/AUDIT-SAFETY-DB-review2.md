# AUDIT-SAFETY-DB-review2

## Task ID
- ID: EXECUTION-ORDER-ROUND2-2026-12-10 / ขั้น 6
- Assignee: ธาร
- Date: 2026-12-10
- Status: FAIL
- Commits ที่รีวิว:
  - `f3f447e` — TASK-SAFETY-001: guard DB scripts against accidental prod writes
  - `0f38fe9` — TASK-DB-001 round 2: harden migration-safety validator per-ALTER

## Summary
- สรุปผล: **FAIL**
- Guard ของ SAFETY-001 ยังไม่ครอบทุกสคริปต์ write เพราะ `bootstrap-seed-admin.mjs` ตรวจ `DATABASE_URL` แต่เชื่อมผ่าน `lib/db.ts` ที่เลือก `POSTGRES_URL` ก่อน จึงมีกรณีที่ guard ตรวจ DB A แต่เขียน DB B ได้
- Migration validator รอบ 2 ยังมี false-positive เมื่อไฟล์มีหลาย `ALTER COLUMN ... TYPE` ในตารางเดียว เพราะเลือก backup name แรกของตารางมาใช้กับทุก ALTER
- Error/log ที่เพิ่มใน commit ไม่มี password/credential หลุด
- Rollback คืน type/typmod ด้วย `format_type(atttypid, atttypmod)` และใช้ full type ใน `ALTER ... TYPE` จึงผ่านการตรวจแบบ static

## Findings

### 1) Guard production ครอบทุกสคริปต์ write
- ผล: **FAIL**
- หลักฐาน:
  - [scripts/_lib/db-target-guard.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/_lib/db-target-guard.mjs:62) ตรวจเฉพาะ `process.env.DATABASE_URL`
  - [scripts/bootstrap-seed-admin.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-seed-admin.mjs:22) เรียก guard ก่อน import DB layer
  - [lib/db.ts](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/lib/db.ts:10) เลือก `POSTGRES_URL || DATABASE_URL`
- ผลกระทบ: ถ้า `DATABASE_URL` ชี้ DB ที่ไม่ใช่ production แต่ `POSTGRES_URL` ชี้ production, guard จะผ่านและ `lib/db.ts` จะเชื่อม production จริง
- สคริปต์ write ที่ครอบตรงกัน:
  - [scripts/bootstrap-init-db.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs:79)
  - [scripts/apply-column-type-fix.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/apply-column-type-fix.mjs:48)
  - [scripts/bootstrap-seed-admin.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-seed-admin.mjs:23) — มี guard แต่ใช้ URL ไม่ตรงกับ connection
- สคริปต์ read-only ที่ใช้ target display: `audit-company-mappings.mjs`, `check-column-types.mjs`, `google-auth.mjs`, `backup-prod.mjs`
- `auto-backup.mjs` และ `dashboard-sheet.mjs` ใช้ `dbPool()` จาก `google-auth.mjs` ซึ่งเป็น read-only query

### 2) Error/log ไม่มี password/credential หลุด
- ผล: **PASS**
- [scripts/_lib/db-target-guard.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/_lib/db-target-guard.mjs:29) สร้าง label จาก username/host/database โดยไม่ใส่ password
- Error ของ guard แสดงเฉพาะ masked label และคำแนะนำ
- Unit test `log/label output never contains password` ตรวจค่าปลอม `supersecret` ไม่อยู่ใน label/error
- สคริปต์ write ไม่พิมพ์ `connectionString` หรือ password โดยตรง

### 3) Migration-safety test จับ ALTER ที่ไม่มี backup จริง
- ผล: **FAIL**
- Negative fixture สำหรับไม่มี backup และ wrong-column ผ่านและคืน violation
- แต่ validator [tests/migration-safety.test.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/tests/migration-safety.test.mjs:58) เลือก backup name แรกของแต่ละตาราง แล้ว [ใช้ชื่อเดียวกันกับทุก ALTER ของตารางนั้น](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/tests/migration-safety.test.mjs:139)
- Fixture จำลองที่มี:
  - `expenses.expense_date` มี backup/rollback ที่ถูกต้อง
  - `expenses.amount` มี guard/ALTER แต่ไม่มี backup/rollback ของตัวเอง
- ผล validator: `[]` (ไม่มี violation) ทำให้ไม่เป็น per-ALTER จริง
- จึงไม่ผ่านเกณฑ์ “ทุก ALTER ต้องมีชุด guard + backup + rollback ของตัวเอง”

### 4) Rollback คืน varchar length/typmod
- ผล: **PASS**
- [fix_column_types_rollback.sql](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types_rollback.sql:28) อ่าน type จาก backup table ด้วย `format_type(a.atttypid, a.atttypmod)`
- [บรรทัด 39](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/migrations/manual/fix_column_types_rollback.sql:39) ใช้ full type ที่ได้ใน `ALTER TABLE ... TYPE ... USING ...`
- ดังนั้น `varchar(50)` จะคืนเป็น `character varying(50)` ไม่ใช่ `character varying` แบบไม่มี length
- ไม่รัน SQL กับ DB ตามข้อจำกัดของ task

## What Was Checked
- คำสั่งที่รัน:
  - `git status --short`
  - `git log -8 --oneline --decorate`
  - `git show --stat` สำหรับ `f3f447e` และ `0f38fe9`
  - `rg` ไล่ DB client/write entry point ใน `scripts/`
  - `node --test tests/db-target-guard.test.mjs tests/migration-safety.test.mjs`
  - Fixture จำลองเพื่อตรวจ validator แบบหลาย ALTER ในตารางเดียว
  - `git diff --check f3f447e^..0f38fe9`
- ผลลัพธ์:
  - Focused tests: 14/14 ผ่าน
  - `git diff --check`: ผ่าน
  - Worktree: clean
  - ไม่รันสคริปต์ที่เชื่อม DB จริง
  - ไม่แก้ไฟล์ใน repo ที่รีวิว

## Files Changed / Created
- รายงานนี้: `Developer-Team/reports/AUDIT-SAFETY-DB-review2.md`
- ไม่มีไฟล์โค้ดถูกแก้

## Compliance Check
- [x] รีวิว read-only เท่านั้น
- [x] ตรวจเฉพาะสอง commit ที่กำหนด
- [x] ไม่แตะ TH-Main / production DB / env จริง / secret
- [x] ไม่ commit / push / deploy
- [x] ไม่เดาข้อมูลที่ไม่มีหลักฐาน
- [x] รายงานอ้างอิง path และบรรทัดหลักฐาน

## Risks / Unknowns
- `bootstrap-seed-admin.mjs` มีช่องทางข้าม production guard เมื่อ `POSTGRES_URL` และ `DATABASE_URL` ชี้คนละ DB
- Migration validator ยังไม่พิสูจน์ per-ALTER แบบสมบูรณ์สำหรับหลาย ALTER ในตารางเดียว
- Rollback typmod ตรวจด้วย static SQL เท่านั้น เพราะ task ห้ามรัน SQL กับ DB ใด ๆ

## Next Recommendation
- แก้ guard ให้ตรวจ URL ตัวเดียวกับ `lib/db.ts` หรือรับ URL/target จาก connection layer แบบเดียวกันก่อนเชื่อม
- แก้ validator ให้จับ backup name ต่อ ALTER/ต่อคอลัมน์ และเพิ่ม negative fixture สำหรับหลาย ALTER ในตารางเดียว
- หลังแก้ให้รัน focused tests และรีวิว commit ใหม่อีกครั้ง
