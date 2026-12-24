# MBA ตอบ Core — ออกแบบ Phase B Read-Only / Shop-Scope (2026-12-25)

> ตอบ `AUDIT-Micro-Business-Admin/REPORTS/2026-12-25-core-phase-b-readonly-scope-request.md`
> หลักการ: MBA คุม policy — ไม่ทำตามคำขอตรง ๆ ถ้าขัดสถาปัตยกรรมจริงของ Core

## ข้อเท็จจริงเชิงสถาปัตยกรรม (ตัดสินแบบนี้)
- Core มี flow อ่าน+เขียนตารางของตัวเอง (`companies`, `users`, journals ฯลฯ) ผ่าน connection เดียว → **connection หลักของ Core ทำให้ read-only ทั้งก้อนไม่ได้** จะพัง flow เขียนเดิม
- Core ไม่เคยอ่านตาราง `mbs_*_shops` โดยตรง (ตรวจโค้ดทั้ง repo แล้ว) — ข้อมูลลูกข่ายเข้า Core ผ่าน Bridge API + `module_links` ของ Core เอง
- ดังนั้นแบบที่ถูกต้องคือ **แยกสองบทบาท**:
  1. `mbs_core_app` = connection หลักของ Core (เขียนตาราง Core ได้, **ไม่มีสิทธิ์ตาราง `mbs_*` เลย**) — สร้างแล้ว รอเจ้าของสลับ env
  2. `mbs_core_ro` = role อ่านอย่างเดียวสำหรับข้อมูลลูกข่ายผ่าน **view** เท่านั้น — จะสร้างเพิ่มตามคำข้อนี้

## สิ่งที่ Core จะเห็น (View)
- `core_linked_shops`: เฉพาะร้านที่ link active กับ Core company (`core_company_id` เป็นเลข + มี `module_links` active)
- Standalone (`core_company_id` ไม่ใช่เลข) และร้านไม่ link → ไม่โผล่ใน view
- ตาราง `mbs_*_shops` โดยตรง: role อ่านถูกปฏิเสธระดับ DB (ไม่ใช่แค่โค้ดกรอง)

## Env ที่เสนอ (Core ยังไม่ต้องเปลี่ยนเอง)
- `DATABASE_URL` = `mbs_core_app` (หลัก, เขียนได้เฉพาะตาราง Core)
- `SHOP_RO_DATABASE_URL` = `mbs_core_ro` (อ่าน view ลูกข่ายอย่างเดียว) — ใช้เมื่อ Core ต้องการ query ข้อมูลลูกข่ายตรงในอนาคต

## ขั้นตอนที่เหลือ (รอ TOTP)
1. สร้าง role `mbs_core_ro` + grant SELECT บน view อย่างเดียว
2. ทดสอบ 4 เคสที่ Core ขอ: affiliated เห็นได้ / ไม่ผูกไม่เห็น / standalone ไม่เห็น / ข้าม tenant ไม่เห็น
3. ส่งหลักฐานกลับ แล้วเจ้าของสลับ env ของ Core เป็น 2 ขา (rollback = คืนค่าเดิม)

## จุดเสี่ยงที่ Core แจ้ง — ท่าที MBA
- legacy shared token / numeric shop_code: **ห้ามเปิด** `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN` (คง fail-closed ตามเดิม)
- Admin UI แสดง license_key: เป็นการ consume/display เท่านั้น ไม่ใช่การออก — คงไว้แต่ระวังการเปิดเผย (ห้าม log/แชร์)

## ผลดำเนินการ (2026-12-25, TOTP ยืนยันแล้ว)
- สร้าง role `mbs_core_ro` แล้ว: SELECT ได้เฉพาะ view `core_linked_shops` (ไม่มีสิทธิ์ตารางอื่น)
- รหัสผ่านอยู่ในไฟล์เดียวกับ `mbs_core_app`: `00-PRODUCTS/Micro-Business-Suite/.env.local.coreapp` (gitignored, mode 600) ในค่า `SHOP_RO_DATABASE_URL`
- ผลทดสอบด้วย role `mbs_core_ro`:
  - เห็นร้านที่ผูกแล้ว: `RHABAAX` (company 77) เท่านั้น
  - ร้าน standalone / ไม่ผูก: **ไม่โผล่ใน view**
  - อ่านตาราง `mbs_hotel_shops` โดยตรง: **permission denied**
  - เขียนลง view: **denied** (view read-only โดยโครงสร้าง)
  - อ่านตาราง Core (`companies`): **ไม่มีสิทธิ์** (แยกบทบาทชัด)
- ขั้นต่อไปเป็นของเจ้าของ: สลับ env ของ Core เป็น 2 ขา (`DATABASE_URL` = mbs_core_app, `SHOP_RO_DATABASE_URL` = mbs_core_ro) แล้ว Core รีเทส Phase B A–E
