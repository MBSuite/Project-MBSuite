# AUDIT-SAFETY-DB-review4

## Task ID
- ID: EXECUTION-ORDER-2026-12-11 / ขั้น 4 / ตอบข้อโต้แย้ง review3
- Assignee: ธาร
- Date: 2026-12-11
- Status: PASS
- Commit ที่รีวิว:
  - `2b6e42f8327655d777b88eedc46b86f2579ab234` — `fix(guard): check the URL actually used (POSTGRES_URL first)`
  - `e2f76bc` — `feat(tax): phase 1b profile-driven VAT at call sites` (อยู่บน tree ใหม่ แต่ไม่เกี่ยวกับ SAFETY/DB)

## Summary
- สรุปผลข้อ 1: **PASS**
- ฌอนยืนยันถูกต้อง: ไม่มีกรณีที่ guard ตรวจ URL A แต่สคริปต์ต่อ URL B ใน write scripts ปัจจุบัน
- `bootstrap-init-db.mjs` และ `apply-column-type-fix.mjs` ใช้ `DATABASE_URL` ทั้งสำหรับ `new Client()` และ `assertSafeWriteTarget({ databaseUrl })`
- `bootstrap-seed-admin.mjs` ไม่ส่ง `databaseUrl` ชัดเจน จึงให้ guard ใช้ default `POSTGRES_URL || DATABASE_URL`; `lib/db.ts` ใช้ precedence เดียวกัน
- ไม่พบเคส guard ตรวจ URL A แต่ต่อ URL B จึงไม่มีหลักฐานที่จะยืนยันข้อ 1 เป็น FAIL

## Finding

### 1) Guard ตรวจ URL ตัวเดียวกับที่ connection ใช้จริง
- ผล: **PASS**
- โค้ดจริง:
  - [scripts/bootstrap-init-db.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs:72) กำหนด `connectionString = process.env.DATABASE_URL`
  - [scripts/bootstrap-init-db.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs:79) เรียก guard และ [บรรทัด 81](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs:81) ส่ง `databaseUrl: process.env.DATABASE_URL`
  - [scripts/bootstrap-init-db.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-init-db.mjs:85) สร้าง `new Client({ connectionString })` ด้วยตัวแปรเดียวกัน
  - [scripts/apply-column-type-fix.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/apply-column-type-fix.mjs:41) กำหนด `connectionString = process.env.DATABASE_URL`
  - [scripts/apply-column-type-fix.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/apply-column-type-fix.mjs:48) เรียก guard และ [บรรทัด 50](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/apply-column-type-fix.mjs:50) ส่ง `databaseUrl: process.env.DATABASE_URL`
  - [scripts/apply-column-type-fix.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/apply-column-type-fix.mjs:72) สร้าง `new Client({ connectionString })` ด้วยตัวแปรเดียวกัน
  - [scripts/bootstrap-seed-admin.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/bootstrap-seed-admin.mjs:23) เรียก `assertSafeWriteTarget()` โดยไม่ส่ง URL ชัดเจน
  - [scripts/_lib/db-target-guard.mjs](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/_lib/db-target-guard.mjs:66) ใช้ `process.env.POSTGRES_URL || process.env.DATABASE_URL` เมื่อไม่ได้ส่ง `databaseUrl`
  - [lib/db.ts](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/lib/db.ts:10) ใช้ `process.env.POSTGRES_URL || process.env.DATABASE_URL` และ [บรรทัด 27](/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/lib/db.ts:27) ส่ง URL นี้เข้า `new Pool({ connectionString })`
- สรุปการเทียบ:
  - `bootstrap-init-db.mjs`: guard URL = `DATABASE_URL`; connection URL = `DATABASE_URL`
  - `apply-column-type-fix.mjs`: guard URL = `DATABASE_URL`; connection URL = `DATABASE_URL`
  - `bootstrap-seed-admin.mjs`: guard URL = `POSTGRES_URL || DATABASE_URL`; `lib/db.ts` connection URL = `POSTGRES_URL || DATABASE_URL`

## What Was Checked
- คำสั่งที่รัน:
  - อ่าน `Developer-Team/reports/AUDIT-2026-12-11-while-away.md` §4.1
  - `rg` ไล่ทุก `assertSafeWriteTarget()` ใน `scripts/`
  - `node --test tests/db-target-guard.test.mjs`
  - Fixture env: `POSTGRES_URL` ชี้ production, `DATABASE_URL` ชี้ development
    - direct-client path ส่ง `DATABASE_URL` ให้ guard และได้ target `user@localhost/dev_db`
    - default guard path ตรวจ `POSTGRES_URL` และถูกบล็อก production
- ผลลัพธ์:
  - `db-target-guard.test.mjs`: **12/12 ผ่าน**
  - Fixture ยืนยัน direct-client ตรวจ URL ที่ใช้จริง
  - Fixture ยืนยัน default guard และ `lib/db.ts` ใช้ precedence เดียวกัน
  - ไม่พบ write script ที่ guard ตรวจ URL A แต่ต่อ URL B
  - Worktree Core ณเวลาตรวจ: **ไม่ clean** (`M lib/tax.ts`, `M tests/migration-safety.test.mjs`) — ไฟล์เหล่านี้ไม่ได้ถูกแก้โดยงานนี้
  - ไม่รันคำสั่งที่เชื่อม DB จริง
  - ไม่แก้โค้ดหรือไฟล์นอกรายงาน

## Files Changed / Created
- รายงานนี้: `Developer-Team/reports/AUDIT-SAFETY-DB-review4.md`
- ไม่ได้ทับ `Developer-Team/reports/AUDIT-SAFETY-DB-review3.md`
- ไม่มีไฟล์โค้ดถูกแก้

## Compliance Check
- [x] รีวิว read-only เท่านั้น
- [x] ตอบข้อ 1 ด้วย path:line และโค้ดจริง
- [x] ไม่เขียนทับ review3
- [x] ไม่แตะ TH-Main / production DB / env จริง / secret
- [x] ไม่ commit / push / deploy
- [x] ไม่เดาข้อมูลที่ไม่มีหลักฐาน

## Risks / Unknowns
- ไม่มีกรณี guard/connection mismatch ใน write scripts ที่พบ ณ tree ปัจจุบัน
- Core worktree มีการแก้ไขที่ไม่เกี่ยวข้องสองไฟล์; ไม่ได้ตรวจหรือแก้ไฟล์เหล่านั้นในงานนี้
- การเปลี่ยนสคริปต์ในอนาคตต้องทดสอบให้ guard ส่ง URL ตัวเดียวกับ connection อีกครั้ง

## Next Recommendation
- ปิดข้อ 1 ของ review3 เป็น **PASS** ตามหลักฐานนี้
- คงข้อ 3 ที่ยัง FAIL: เพิ่มการตรวจลำดับ backup ก่อน ALTER และ negative fixture
