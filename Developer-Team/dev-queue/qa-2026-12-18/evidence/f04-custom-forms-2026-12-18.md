# F-04 Custom Forms / Form Builder — 2026-12-18

## สรุป
หน้า `/custom-forms` ไม่ใช่หน้าเปล่าแล้ว: มี Form Builder จริง (สร้าง/แก้ไข/ลบ/เปิด-ปิดฟิลด์, เลือกโมดูล, live preview) และเก็บ definitions ใน DB ตามที่เจ้าของอนุมัติ

## Schema (prod Neon)
- Migration: `migrations/mbs_core_custom_field_defs.sql` (เพิ่มใน `scripts/bootstrap-init-db.mjs` แล้ว)
- ตาราง `custom_field_defs`: `company_id`, `module`, `field_key`, `label`, `field_type` (text/textarea/number/date/select/checkbox), `options`, `required`, `sort_order`, `is_active`, timestamps; unique `(company_id, module, field_key)` + index
- Apply กับ production Neon เมื่อ 2026-12-18 หลังเจ้าของอนุมัติ + ยืนยัน TOTP (`OK`) — ตรวจแล้วตารางมีจริง (`information_schema` = 1)
- ตรวจ SQL + ทดสอบเต็มวงจรบน disposable DB `core_f04_test` (127.0.0.1:54329) ก่อน

## โค้ด (Micro-Business-Suite)
- `lib/custom-fields.shared.ts` (types/constants/validation, client-safe) + `lib/custom-fields.ts` (DB functions)
- API: `GET/POST /api/custom-fields`, `PATCH/DELETE /api/custom-fields/[id]` (auth + admin + company scope + schema check)
- UI: `app/custom-forms/page.tsx` (server) + `app/custom-forms/CustomFormsBuilder.tsx` (client, toast, aria-label, preview)

## ตรวจจริงด้วย browser (Playwright)
- บน disposable DB (dev 3215, admin seed): login ✅ · page-loads ✅ · create ✅ · preview ✅ · edit ✅ · toggle active ✅ · delete (confirm) ✅ · duplicate key ถูกบล็อก 409 ✅
- บน prod-DB dev (3213, บัญชีทดสอบเดิม): `/custom-forms` โหลดได้ (ไม่ขึ้น "schema missing") ✅ · สร้างฟิลด์ทดสอบได้ (POST 201, 12.5s เพราะ Neon cold start) · ลบแล้ว (ข้อมูลทดสอบเหลือ 0 แถว) ✅
- `npx tsc --noEmit` ✅ · `npx eslint` (ไฟล์ใหม่) ไม่มี error ✅ · `npx next build` ✅

## ยังครอบไม่ถึง
- การผูกค่าที่ผู้ใช้กรอกเข้ากับเอกสารจริง (contact/invoice/...) — ตอนนี้เป็น definitions + preview เท่านั้น; ต้องตกลงว่าจะเก็บ values ที่ตารางใด/JSONB ใด

## ข้อสังเกต
- การ POST ครั้งแรกบน Neon ใช้เวลา ~12.5 วิ (cold start/connection timeout) ครั้งถัดไป ~4 วิ → สอดคล้องกับ F-05 ที่เป็น latency ของ Neon ไม่ใช่ logic

## อัปเดต 2026-12-19: เก็บค่าฟิลด์แล้ว (จบ F-04)
- เพิ่มตาราง `custom_field_values` (company_id, field_id → custom_field_defs ON DELETE CASCADE, entity_type, entity_id, value, unique ต่อ field+entity) — migration `migrations/mbs_core_custom_field_values.sql`
- Apply บน prod Neon แล้ว (เจ้าของอนุมัติ + TOTP `OK`) และทดสอบบน disposable ก่อน
- API `GET/POST /api/custom-field-values` (auth + admin + company scope + ตรวจว่า field เป็นของบริษัทนั้น)
- `/contacts/new`: โหลดฟิลด์ของ module contact, แสดง input ตามชนิด (text/textarea/number/date/select/checkbox), บันทึกค่าหลังสร้าง contact สำเร็จ
- ทดสอบ browser จริง (prod DB): สร้างฟิลด์ `qa_cf_155200` → ฟอร์ม contact แสดงฟิลด์ → สร้าง contact + กรอก `CT-2026-001` → ตรวจ DB ได้ค่า `qa_cf_155200|contact|CT-2026-001` ✅ → ลบข้อมูลทดสอบแล้ว (field id 3, contact id 4)
- `tsc` ผ่าน · `next build` ผ่าน · commit Core `ac67e07`
