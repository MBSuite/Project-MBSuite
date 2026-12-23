# Rental Handoff — ช่องข้อมูลสัญญาขาด (ต้องแก้ DB/Schema) (2026-12-23)

> จาก: QA/TESTER sweep โมดูล Micro-Business-Rental (local dev `localhost:3108`, HEAD `32a0075`, dev DB `mbs-rental-dev-pg:54334`)
> ถึง: MBA (Micro-Business-Admin / ผู้ดูแล DB/schema)
> สถานะ: **หยุดที่รายงานนี้ (ไม่แก้ DB/schema เอง)** ตามคำสั่งพี่ฆัง

## สรุปปัญหา (DB-impact)

| ID | ระดับ | ปัญหา | ผลกระทบ | หลักฐาน |
|---|---|---|---|---|
| RENTAL-23-DATA-01 | 🟠 (ช่องข้อมูลธุรกิจขาด) | ฟอร์ม/API/DB ของสัญญาเช่าไม่มีฟิลด์ **เบอร์โทรผู้เช่า** และ **เงินมัดจำ** | ผู้ใช้บันทึกข้อมูลผู้เช่า/มัดจำไม่ได้ (ข้อมูลธุรกิจหายจาก flow จริง) | `screenshots-live/contract-form-filled.png`, `review-contract-form-filled.png` (ฟอร์มมีแค่ ทรัพย์สิน, ชื่อผู้เช่า, วันเริ่ม/สิ้นสุด, ค่าเช่า, สถานะ) |

## ข้อเท็จจริงจากโค้ด (ยืนยันแล้ว)

- UI form: `00-PRODUCTS/Micro-Business-Rental/app/staff/contracts/page.tsx` — schema/form มี `assetId, tenantName, startDate, endDate, rentAmount, status` เท่านั้น (ไม่มี phone/deposit)
- API: `00-PRODUCTS/Micro-Business-Rental/app/api/contracts/route.ts` — Zod schema รับเฉพาะฟิลด์ข้างต้น และ `POST` create บันทึกเฉพาะฟิลด์ข้างต้น
- DB schema (Prisma): `00-PRODUCTS/Micro-Business-Rental/prisma/schema.prisma` model `Contract` (`mbs_rental_contracts`) มี `tenantName,startDate,endDate,rentAmount,status` — **ไม่มี `tenantPhone` / `depositAmount`**

## สิ่งที่ต้องทำ (เสนอให้ MBA พิจารณา)

1. ออกแบบ migration เพิ่มฟิลด์ใน `mbs_rental_contracts` (เช่น `tenant_phone`, `deposit_amount`) + อัปเดต Prisma schema
2. อัปเดต API (`POST`/`PATCH`/`GET` shape) ให้รับ/ส่งฟิลด์ใหม่
3. อัปเดต UI form/list/detail ให้กรอก/แสดงฟิลด์ใหม่ (UI แก้ได้หลัง DB พร้อม)
4. ตรวจผลกระทบข้อมูลเดิม/รายงาน

> หมายเหตุ: เป็นการเปลี่ยน schema DB — ต้องทำตามกฎอนุมัติ/สำรองข้อมูล/TOTP ตามบริบทงานจริง ห้าม AI รัน migration บน prod เอง

## ปัญหาอื่นที่พบ (ไม่ใช่ DB)

- `RENTAL-23-DEV-01` (🟡 dev-only): console error `eval() is not supported...` ทุกหน้า `/staff/*` บน dev เพราะ CSP nonce ไม่อนุญาต `unsafe-eval` แต่ Next.js dev mode ใช้ eval — ทำให้ dev overlay แสดง issue; ไม่พบหลักฐานว่าเป็น bug ผู้ใช้ production. ยังไม่แก้โค้ด.

## หลักฐานอ้างอิง
- Rental SITEMAP: `Developer-Team/qa-audit/AUDIT-Micro-Business-Rental/Micro-Business-Rental-SITEMAP.md` (section 11-12)
- Screenshots: `Developer-Team/qa-audit/AUDIT-Micro-Business-Rental/screenshots-live/contract-form-filled.png`, `review-contract-form-filled.png`

## อัปเดต 2026-12-24: แก้แล้วและรีเทสผ่าน

- MBA แก้แล้ว: commit `294be71 feat(contracts): add tenant phone and deposit amount (RENTAL-23-DATA-01)` (+ `5fa38d3`) ใน repo Micro-Business-Rental
- schema มี `tenantPhone` / `depositAmount` แล้ว และมี migration `prisma/migrations/20261223_contract_tenant_phone_deposit/migration.sql`
- dev DB ที่แอปใช้ (`127.0.0.1:54329/mbs_master_test`) และ dev DB `mbs-rental-dev-pg:54334/micro_rental` apply คอลัมน์แล้วระหว่างรีเทส (dev/test data)
- รีเทสด้วย U11 (TEST-DATA-MASTER): กรอกเบอร์ `0899998888` + มัดจำ `12000` → บันทึกสำเร็จ → ตรวจ DB ได้ `tenant_phone=0899998888`, `deposit_amount=12000.00` → เปิดฟอร์มแก้ไข prefill ถูก → มัดจำติดลบถูก validation บล็อก
- หลักฐาน: `Developer-Team/qa-audit/AUDIT-Micro-Business-Rental/screenshots-live/retest-contract-*.png`
- สถานะ: **ปิด handoff นี้**
