# AUDIT-CORE-001 Review 2 — Commit e2964df3fbbc877a8c32d7948f9749d174247793

- วันที่ตรวจ: 2026-12-10
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- Commit: `e2964df3fbbc877a8c32d7948f9749d174247793`
- ประเภท: read-only diff review
- ผลรวม: **PASS**

## ผลตรวจแต่ละข้อ

| # | หัวข้อ | ผล | เหตุผล |
|---|---|---|---|
| 1 | `_archives/license-cli` ยังสร้าง `MBS.<payload>.<sig>` ได้ไหม | **PASS** | ทั้งสองไฟล์ไม่มี HMAC, salt, หรือ key assembly; เรียกจริงแล้ว exit 1 และ throw ข้อความย้ายไป MBA |
| 2 | Guard ครอบ `_archives` และ allowlist แคบเกินไหม | **PASS** | guard scan ทั้ง repo รวม `_archives`; skip เฉพาะ build/generated dirs และ hidden dirs; allowlist เป็น exact-file mapping ไม่ใช่ wildcard/โฟลเดอร์ |
| 3 | `tests/license-authority.test.mjs` เป็น runtime จริงหรือแค่ grep | **PASS** | test import archive modules แล้วเรียกฟังก์ชันจริง; มี negative fixture ที่รัน guard จริงและยืนยัน exit 1 |
| 4 | ไม่แตะ DB/env/secret และไม่ amend `59f032d` | **PASS** | commit เปลี่ยนเฉพาะ archive, guard, test; parent คือ `dbf20fda...`; `59f032d` ยังอยู่เป็น commit เดิมและไม่ถูกแก้ |

## หลักฐานข้อ 1

- [_archives/license-cli/issue-license.mjs](../../00-PRODUCTS/Micro-Business-Suite/_archives/license-cli/issue-license.mjs#L1)
- [_archives/license-cli/issue-license-quick.mjs](../../00-PRODUCTS/Micro-Business-Suite/_archives/license-cli/issue-license-quick.mjs#L1)

ทั้งสองไฟล์:

- ไม่มี `crypto.createHmac`
- ไม่มี `LICENSE_SALT`
- ไม่มีการประกอบ `MBS.<payload>.<sig>`
- มี `issueLicense()`/`issueLicenseQuick()` ที่ throw เสมอ

รันจริง:

- `node _archives/license-cli/issue-license.mjs` → exit `1`
- `node _archives/license-cli/issue-license-quick.mjs` → exit `1`

## หลักฐานข้อ 2

[scripts/guard-no-license-signing.mjs](../../00-PRODUCTS/Micro-Business-Suite/scripts/guard-no-license-signing.mjs#L12):

- scan จาก repo root โดยไม่จำกัด `app/`, `lib/`, `scripts/`
- รวม `_archives/license-cli`
- skip เฉพาะ `node_modules`, `.next`, `.git`, `dist`, `coverage`, และ hidden directory
- allowlist ระบุชื่อไฟล์เต็ม 3 รายการ:
  - guard ตัวเอง
  - `tests/admin-license-bridge.test.mjs`
  - `tests/license-authority.test.mjs`
- HMAC allowlist ระบุเฉพาะ `lib/license.ts`

รันจริง: `pnpm check:license-authority` สแกน 329 ไฟล์และ exit 0

## หลักฐานข้อ 3

[tests/license-authority.test.mjs](../../00-PRODUCTS/Micro-Business-Suite/tests/license-authority.test.mjs#L1):

- import และเรียก archive functions จริงเพื่อยืนยันว่า throw
- สแกน repo จริงเพื่อยืนยันไม่มี key assembly
- รัน guard กับ repo จริงและยืนยัน exit 0
- สร้าง temporary fixture ที่มี `createHmac` + key assembly แล้วรัน guard จริงและยืนยัน exit 1

จึงไม่ใช่เพียง static grep ของ commit

## หลักฐานข้อ 4

ไฟล์ที่ commit เปลี่ยน:

- `_archives/license-cli/README.md`
- `_archives/license-cli/issue-license.mjs`
- `_archives/license-cli/issue-license-quick.mjs`
- `scripts/guard-no-license-signing.mjs`
- `tests/license-authority.test.mjs`

ไม่มีไฟล์ DB migration, `.env`, secret, credential หรือ token ที่ถูกเพิ่ม/แก้

Commit graph:

- `e2964df` parent: `dbf20fda33de741865dcc32196567ad1e5c21bb6`
- `59f032df520092811431039921e966436874213e` ยังคงเป็น commit เดิม
- ไม่มีการ rewrite/amend ของ `59f032d`

## ผลรัน

- `node --test tests/license-authority.test.mjs`: 4/4 PASS
- `pnpm check:license-authority`: PASS, สแกน 329 ไฟล์
- archived CLI execution: ทั้งสอง exit 1 ตามที่กำหนด
- secret/env mutation scan: ไม่พบ
- worktree: ไม่ถูกแก้โดยการรีวิว

## ผลสรุป

**PASS**

Commit นี้ปิดช่องเซ็น license ใน archive, ขยาย guard ครอบ repo โดย allowlist แบบ exact-file, และทดสอบด้วย runtime/negative fixture จริง โดยไม่มีการแตะ DB/env/secret หรือ amend commit เดิม
