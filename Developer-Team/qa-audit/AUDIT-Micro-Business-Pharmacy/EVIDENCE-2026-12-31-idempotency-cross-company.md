# Evidence — Pharmacy idempotency cross-company (local DB retest)

- วันที่: 2026-12-31
- โมดูล: Micro-Business-Pharmacy
- Commit (local): `059ff31` (`fix(bridge-sync): namespace idempotency key and block cross-company collision`)
- ประเภทหลักฐาน: **DB-level simulation บน local Docker/disposable data (transaction + ROLLBACK)** + code/typecheck evidence (ไม่ใช่ end-to-end HTTP harness ของโมดูลนี้)

## สิ่งที่ทดสอบ (local Docker `mbs-pharmacy-dev-pg` / DB `micro_pharmacy` / table `mbs_pharmacy_bridge_sync_events`)
1. **Case 1 (new namespaced key):** insert same `order_id` แต่คนละบริษัท ด้วย key `pharmacy:order.paid:COMP_A_RETEST:order-same` และ `pharmacy:order.paid:COMP_B_RETEST:order-same`
   - ผล: **INSERT สำเร็จทั้ง 2 แถว** (ไม่มี unique collision, payload marker A/B แยกกัน)
2. **Case 2 (legacy key collision):** มีแถวเก่าที่ key `pharmacy:order.paid:order-legacy` ผูกกับ `COMP_A_RETEST`
   - ผล: lookup พบว่า key นี้เป็นของ `COMP_A_RETEST`; โค้ดใหม่จะ reject เมื่อ `existing.companyId !== tenantId` ก่อน update (และ DB unique ก็ป้องกัน insert ซ้ำ key เดิมอยู่แล้ว)
3. ทำใน transaction แล้ว `ROLLBACK` ทั้งหมด (ไม่มีข้อมูลค้าง)

## ผลสรุป
- ✅ ผ่านเกณฑ์ที่ทดสอบ: namespaced key ไม่ชนข้ามบริษัท + legacy collision มี guard ในโค้ด (mismatch reject)
- ⚠️ ขอบเขต: ยังไม่ใช่ runtime HTTP end-to-end ของโมดูลนี้; เป็นหลักฐานเชิง DB+code. หากต้องการ E2E ให้รัน flow จริงของโมดูลบน local Docker แล้วเก็บ log เพิ่ม
- ⚠️ ไม่แตะ Neon/Prod, ไม่ push, ไม่แก้ schema

## คำสั่งอ้างอิง (สรุป)
- `docker exec ... psql` INSERT/SELECT ใน BEGIN/ROLLBACK (ดู session log)
