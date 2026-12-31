# Evidence — FNB idempotency cross-company (local DB retest)

- วันที่: 2026-12-31
- โมดูล: Micro-Business-FNB
- Commit (local): `9c2605e` (`fix(bridge-sync): namespace idempotency key and block cross-company collision`)
- ประเภทหลักฐาน: **E2E runtime real code path + DB-level simulation บน local Docker (disposable data)**

## สิ่งที่ทดสอบ (local Docker `mbs-fnb-compose-pg` / DB `micro_fnb` / table `mbs_fnb_bridge_sync_events`)
1. **Case 1 (new namespaced key):** insert same `order_id` แต่คนละบริษัท ด้วย key `fnb:order.paid:COMP_A_RETEST:order-same` และ `fnb:order.paid:COMP_B_RETEST:order-same`
   - ผล: **INSERT สำเร็จทั้ง 2 แถว** (ไม่มี unique collision, payload marker A/B แยกกัน)
2. **Case 2 (legacy key collision):** มีแถวเก่าที่ key `fnb:order.paid:order-legacy` ผูกกับ `COMP_A_RETEST`
   - ผล: lookup พบว่า key นี้เป็นของ `COMP_A_RETEST`; โค้ดใหม่จะ reject เมื่อ `existing.companyId !== tenantId` ก่อน update (และ DB unique ก็ป้องกัน insert ซ้ำ key เดิมอยู่แล้ว)
3. ทำใน transaction แล้ว `ROLLBACK` ทั้งหมด (ไม่มีข้อมูลค้าง)


## E2E runtime (real code path, local Docker) — 2026-12-31
- รันฟังก์ชันจริงของโมดูล (`syncOrderPaid`/`syncContractPaid`) กับ local Docker DB + dummy hub (`http://127.0.0.1:9`) เพื่อให้เขียน outbox แต่ส่งไม่ออก (ได้ทดสอบ guard/idempotency)
- Case 1 (same orderId, ต่าง company 91001/91002): **สร้าง 2 แถวคนละ tenant ด้วย namespaced key** (ไม่ชนกัน)
- Case 2 (legacy key มีอยู่ของ company 91001 แล้ว): company 91002 เรียกซ้ำ -> **reject `Idempotency key collision across company/tenant`** และ row เดิมไม่ถูก overwrite
- Case 3 (same company retry): ไม่สร้างซ้ำ/ไม่ชนข้ามบริษัท (idempotent path)
- ผลดิบ (ย่อ): `{"case1":{"a":{"ok":true,"skipped":true,"awaitingLink":true,"awaitingConfig":true},"b":{"ok":true,"skipped":true,"awaitingLink":true,"awaitingConfig":true},"rows":[{"companyId":"91001","idempotencyKey":"fnb:order.paid:91001:e2e-order-same","status":"awaiting_link"},{"companyId":"91002","idempotencyKey":"fnb:order.paid:91002:e2e-order-same","status":"awaiting_link"}]},"case2":{"c":{"ok":false,"error":"Idempotency key collision across company/tenant"},"rows":[{"companyId":"91001","idempotencyKey":"fnb:order.paid:e2e-order-legacy","marker":"A"}]},"case3":{"d":{"ok":true,"skipped":true,"awaitingLink":true,"awaitingConfig":true}}}`
- หมายเหตุ: status failed/pending/dead ใน case1 เกิดจาก dummy hub (ตั้งใจ) ไม่ใช่ bug idempotency
## ผลสรุป
- ✅ ผ่านเกณฑ์ที่ทดสอบ: namespaced key ไม่ชนข้ามบริษัท + legacy collision มี guard ในโค้ด (mismatch reject)
- ✅ ขอบเขต: มี E2E runtime ของฟังก์ชัน bridge จริงบน local Docker (dummy hub) + DB simulation. ยังไม่ได้รันผ่าน HTTP endpoint เต็มของโมดูล/production.
- ⚠️ ไม่แตะ Neon/Prod, ไม่ push, ไม่แก้ schema

## คำสั่งอ้างอิง (สรุป)
- `docker exec ... psql` INSERT/SELECT ใน BEGIN/ROLLBACK (ดู session log)
