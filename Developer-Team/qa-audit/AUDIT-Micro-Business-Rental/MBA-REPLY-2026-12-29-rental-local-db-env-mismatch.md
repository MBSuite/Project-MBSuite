# MBA Reply — Rental Local DB Env / Tenant Constraint Mismatch

- วันที่ตอบ: 2026-12-29
- ผู้ตอบ: MBA (read-only check; ไม่เขียน DB, ไม่แตะ `_prisma_migrations`, ไม่แตะโค้ด Rental)
- อ้างอิงรายงาน: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS/RENTAL-2026-12-29-local-db-env-mismatch.md`
- ขอบเขตที่ตรวจ: Local Docker `mbs-rental-dev-pg` @ `127.0.0.1:54334` / DB `micro_rental` เท่านั้น (ไม่แตะ Neon/Production/Vercel)

## สรุปคำตอบ (สั้น)

- **สาเหตุหลักของ 2 เคสที่ fail (`expected 23505 got 23502`, `expected 23514 got 23502`) = schema drift ของ local Docker DB (`mbs_rental_shops`) ไม่ตรงกับ migration/schema ใน repo** — ไม่ใช่ปัญหา env ชี้ผิดไป Neon.
- ตาราง `mbs_rental_shops` ใน local DB มี `updated_at NOT NULL` แต่ **ไม่มี DEFAULT** (ค่า default ว่าง) ขณะที่ migration ใน repo กำหนด `updated_at ... NOT NULL DEFAULT CURRENT_TIMESTAMP`. สคริปต์ tenant insert โดยไม่ส่ง `updated_at` จึงชน `23502 (not_null_violation)` ก่อนถึง unique (`23505`) / check (`23514`).
- env ของ Rental ในเครื่องนี้ชี้ local Docker ถูกต้อง (`DATABASE_URL`/`DIRECT_URL` = `127.0.0.1:54334/micro_rental`, `sslmode=disable`, local=true). **ไม่มี `TEST_DATABASE_URL` และไม่มี `BASE_URL`** ใน `.env`.

## หลักฐาน Read-Only (DB)

ตรวจด้วย `docker exec mbs-rental-dev-pg psql -U postgres -d micro_rental ...` (SELECT/pg_catalog เท่านั้น)

### 1) ตารางที่มีอยู่
`mbs_rental_shops`, `mbs_rental_users`, `shops`, `users` มีอยู่จริง (`to_regclass` ยืนยันตามรายงาน Tharn).

### 2) โครงสร้าง `mbs_rental_shops` (local DB จริง)
| column | nullable | default | type |
|---|---|---|---|
| code | NO | (none) | text |
| name | NO | (none) | text |
| owner_name | NO | (none) | text |
| owner_email | NO | (none) | text |
| core_company_id | YES | (none) | text |
| created_at | NO | CURRENT_TIMESTAMP | timestamp without time zone |
| updated_at | NO | **(none)** | timestamp without time zone |
| bridge_key_enc | YES | (none) | text |

จุดผิดปกติ: `updated_at` ไม่มี default (แต่ NOT NULL).

### 3) Constraints / Indexes (`mbs_rental_shops`)
- `mbs_rental_shops_pkey` PRIMARY KEY (`code`) — มีอยู่ ✅
- `mbs_rental_shops_code_format_check` CHECK (`code ~ '^[1-9][0-9]*$' OR code ~ '^R[A-HJ-NP-Z2-9]{6}$'`) — มีอยู่ ✅
- Index: `mbs_rental_shops_pkey` (unique, code) ✅
- Index: `mbs_rental_shops_core_company_id_idx` (btree, non-unique) — มีอยู่ แต่ **ไม่ใช่ unique**

### 4) เทียบกับ migration ใน repo (source of truth ฝั่งโค้ด)
ไฟล์: `00-PRODUCTS/Micro-Business-Rental/prisma/migrations/mbs_rental_1_add_shops/migration.sql`
- กำหนด `updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP` (มี default)
- กำหนด `CREATE UNIQUE INDEX ... mbs_rental_shops_core_company_id_key ON mbs_rental_shops(core_company_id)`

**ความต่าง (schema drift):**
- local DB: `updated_at` default หาย / unique index `core_company_id` หาย (กลายเป็น index ธรรมดาชื่อ `..._core_company_id_idx`)
- repo migration: มี default + มี unique index

### 5) ประวัติ `_prisma_migrations` (read-only)
- `mbs_rental_add_shops` = finished (`t`), not rolled back — **มี record**
- แต่ชื่อใน DB history เป็น `mbs_rental_add_shops` ขณะที่ไฟล์ใน repo คือ `mbs_rental_1_add_shops` (ชื่อไม่ตรงกัน)
- `_prisma_migrations` ของ DB นี้มี migration หลายโมดูลปนกัน (fnb/hotel/pharmacy/retail/rental/service) — drift ด้าน migration-history (pattern เดิมที่เคยบันทึกไว้)

## ตอบคำถาม Tharn

### Q1) schema/constraints ของ local Rental DB (54334) — ทำไมได้ 23502 แทน 23505/23514?
- Unique ของ shop code: **มี** (`mbs_rental_shops_pkey` บน `code`) → ถ้าชนซ้ำควรได้ `23505`
- Format check ของรหัสร้าน: **มี** (`mbs_rental_shops_code_format_check`) → ถ้ารูปแบบผิดควรได้ `23514`
- แต่ insert ของ tenant script ใส่เฉพาะ `(code, name, owner_name, owner_email)` และไม่ส่ง `updated_at` → ชน NOT NULL บน `updated_at` (ไม่มี default ใน DB จริง) ก่อน จึงได้ **`23502` not_null_violation** ทั้งสองเคส. นี่คือสาเหตุเชิงกลที่อธิบายอาการได้ตรง.

### Q2) mismatch มาจาก migration/schema ของ Docker local หรือจาก seed/test script?
- **หลัก = schema drift ของ Docker local DB** (DB จริงไม่ตรง migration ใน repo: `updated_at` default หาย, unique index core_company_id หาย/เปลี่ยนชื่อเป็น non-unique).
- **script เองสอดคล้องกับ migration** (migration กำหนด default ให้ `updated_at` จึง insert แบบไม่ระบุคอลัมน์นี้ได้ตามเจตนา). ดังนั้นไม่ใช่ bug หลักของ script; เป็น script ที่เผยให้เห็น drift.
- มี drift ซ้อนเรื่องชื่อ migration (`mbs_rental_add_shops` ใน history vs `mbs_rental_1_add_shops` ใน repo) และ history ปนหลายโมดูล — เป็นสัญญาณว่า local DB นี้ไม่ได้อยู่ในสถานะเดียวกับ migration path ของ repo แบบสะอาด.

### Q3) env สำหรับ local replay (ไม่พิมพ์ secret)
ตรวจเฉพาะ metadata (host/port/dbname/sslmode/local) ไม่พิมพ์ค่า secret:
- `DATABASE_URL`: present, host=`127.0.0.1`, port=`54334`, db=`/micro_rental`, sslmode=`disable`, local=`true` ✅
- `DIRECT_URL`: present, host=`127.0.0.1`, port=`54334`, db=`/micro_rental`, sslmode=`disable`, local=`true` ✅
- `TEST_DATABASE_URL`: **MISSING** ❌
- `BASE_URL`: **MISSING** ❌
- `NEXT_PUBLIC_APP_URL`: present, host=`localhost`, port=`3000`, local=`true` (ไม่ใช่ DB env)

สรุป: DB env ชี้ local Docker เท่านั้น (ไม่ชี้ Neon/Production). แต่ไม่มี `TEST_DATABASE_URL` และไม่มี `BASE_URL` ใน `.env` — ตรงกับที่ Tharn รายงานว่า tenant test ต้องส่ง `TEST_DATABASE_URL` เองและ HTTP/E2E ถูก skip เพราะไม่มี `BASE_URL`.

### Q4) ถ้าต้องแก้ schema gap — read-only precheck ที่จำเป็นก่อน write (MBA สรุป)
> **ยังไม่อนุมัติ write.** ถ้าจะซ่อม local Docker DB ให้ตรง migration repo ต้องทำภายใต้ guardrail: CR/Ticket + TOTP + backup/rollback plan + ไม่แตะ `_prisma_migrations`.

Precheck (read-only) ก่อนแตะ write:
1. ยืนยัน owner/schema ปัจจุบัน: `SELECT tableowner FROM pg_tables WHERE schemaname='public' AND tablename='mbs_rental_shops';` และสิทธิ์ role ที่จะรัน
2. ยืนยันว่าคอลัมน์ `updated_at` ทุกแถวไม่เป็น NULL (ก่อนตั้ง default/constraint เพิ่ม): `SELECT count(*) FILTER (WHERE updated_at IS NULL) FROM mbs_rental_shops;`
3. ยืนยันไม่มีกระบวนการอื่นใช้ตาราง (lock risk) ในช่วงแก้
4. สำรอง schema/data local ที่เกี่ยวข้อง (pg_dump เฉพาะตาราง/DB local) ก่อน ALTER
5. เปรียบเทียบ full schema `mbs_rental_shops` กับ migration repo อีกครั้ง (รวม index/constraint ทุกตัว) ไม่ใช่แค่ `updated_at`

Write ที่คาดว่าจะต้องทำ (เฉพาะเมื่ออนุมัติ) — ตัวอย่างแนวทาง (ห้ามรันเองในรอบนี้):
- เพิ่ม default ให้ `updated_at` ให้ตรง migration (`DEFAULT CURRENT_TIMESTAMP`) และพิจารณา trigger/รูปแบบที่ repo ใช้จริง
- คืน unique index `core_company_id` ให้ตรง migration (ตรวจค่าซ้ำก่อนสร้าง unique)
- ตรวจสอบ/บันทึก drift ชื่อ migration (`mbs_rental_add_shops` vs `mbs_rental_1_add_shops`) — **ห้ามแก้ `_prisma_migrations`**

## ข้อจำกัด/ข้อควรระวัง
- ผลนี้เป็น **Local Docker verification เท่านั้น** ไม่ใช่ Production/Neon.
- ผมไม่ได้แก้ DB, ไม่ได้แก้ `_prisma_migrations`, ไม่ได้แก้โค้ด Rental, ไม่ได้แตะ 18 ไฟล์ล็อก.
- เพราะ local migration history ปนหลายโมดูลและชื่อ migration ไม่ตรง repo การ "migrate deploy" ตรง ๆ อาจไม่ปลอดภัย — ต้องวางแผนแยก.
