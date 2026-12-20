# Decision: Bridge key ต้องเป็นของแต่ละร้าน ไม่ใช่ env ของ deployment (2026-12-20)

เจ้าของ: พี่ฆัง · ผู้ทำ: SubQ Savant (opencode) · สถานะ: ยืนยันโมเดลแล้ว รอลงมือ

## เจตนาของเจ้าของ (ยืนยัน 2026-12-20)

1. มีหน้าฝั่ง Core/เจ้าของกิจการสำหรับ **ออกคีย์ให้ลูกข่าย** (สาขา/บริษัทลูก)
2. **ร้านค้าเป็นคนกรอกคีย์เองในหน้า UI ของโปรแกรมตัวเอง** ไม่ใช่ developer เข้าไปแก้ env ที่ Vercel ของร้าน
3. คีย์เป็น **ของแต่ละร้าน/แต่ละบริษัท** ไม่ใช่ token เดียวใช้ร่วมทุกเจ้า
4. **เปลี่ยน/rotate คีย์ของร้านหนึ่งต้องไม่กระทบร้านอื่น** (เช่น ร้านขายยา 10 แห่ง คนละเจ้าของ)
5. ห้ามเก็บคีย์ใน env ของ deployment — ต้องเก็บแบบต่อร้าน (ฐานข้อมูล) และ developer ต้องไม่เป็นคนถือ/ใส่คีย์แทนลูกค้า

เหตุผล: deployment เดียวให้บริการหลายร้าน (multi-tenant) ถ้าใช้ env token ร่วม ร้านหนึ่งมีสิทธิ์ส่งข้อมูลในนามร้านอื่น และการ rotate จะกระทบทุกคนทันที

## สถานะโค้ดปัจจุบัน (ข้อเท็จจริง)

- Service: `lib/bridge-sync.ts` / `lib/core-link.ts` อ่าน `MBS_HUB_URL` + `MBS_BRIDGE_TOKEN` จาก **env ของ deployment**
- Core: `lib/bridge-auth.mjs` ตรวจ Bearer token จาก `MBS_BRIDGE_TOKEN` / `MBS_BRIDGE_TOKEN_MAP` (env)
- รหัสลิงก์ (`bridge_link_codes` → `module_links`) เป็นแบบต่อร้านอยู่แล้ว แต่ **คีย์ที่ใช้ส่งจริง** ยังเป็น env ร่วม
- `mbs_service_shops` มีแค่ `core_company_id` ไม่มีที่เก็บคีย์ต่อร้าน

## สิ่งที่ต้องเปลี่ยน (ภาพรวม)

### ฝั่ง Core
- เพิ่มตารางเก็บคีย์ต่อ company (เช่น `bridge_credentials`: company_id, key_hash, prefix/label, created_at, revoked_at, created_by) หรือขยาย `module_links`
- หน้า Admin ใน Core: ออกคีย์ (แสดงครั้งเดียว), ดูรายการ, revoke/rotate ต่อ company
- `bridge-auth.mjs`: ตรวจจาก DB (hash) แทน/เสริม env map; คง env เดิมไว้ช่วงเปลี่ยนผ่าน
- Migration + tests

### ฝั่ง Module (Service เป็นตัวอย่างแรก)
- เพิ่มคอลัมน์เก็บคีย์ต่อร้านใน `mbs_service_shops` (เข้ารหัส at-rest + key version) หรือตารางแยก
- หน้า UI "เชื่อมต่อ Core": ช่องกรอกคีย์โดยร้านเอง + ปุ่มบันทึก/ทดสอบ/ยกเลิก
- `bridge-sync.ts` / `core-link.ts`: เลือกคีย์ตาม shop ของ request ไม่ใช่ env
- Migration + tests + tenant isolation test (ร้าน A ใช้คีย์ของ B ไม่ได้)

## คำถามที่ต้องตัดสินก่อนลงมือ

1. ใครเป็นคน generate คีย์: Core ออกให้ หรือร้าน generate แล้ว Core รับ?
2. เก็บฝั่ง module เป็น plaintext เข้ารหัส หรือ hash (ต้องใช้ส่งจริง → ต้องเข้ารหัส ไม่ใช่ hash)
3. การ rotate: ร้านอื่นต้องไม่กระทบ — revoke เฉพาะ company
4. ร้านที่ยังไม่เชื่อม Core ต้องใช้งาน standalone ได้เหมือนเดิม

## ผลกระทบถ้าไม่แก้

- rotate token ครั้งเดียว = ทุกร้านที่เชื่อมอยู่หยุดส่งข้อมูลพร้อมกัน (outbox เป็น dead แต่ replay ได้)
- developer ต้องแก้ env ให้ลูกค้าทุกราย = ร้านกลายเป็น "ลูกข่ายของ developer" ในทางปฏิบัติ
- ไม่มี tenant isolation ของคีย์

## งานที่ทำแล้วในวันนี้ (ไม่กระทบ")

- `service.contract.paid` producer/consumer + ปุ่มชำระ + retry (local E2E ผ่าน) — commit Service `eea8dce`, `2e1bb58`; Core `78dd5eb`
- ไม่มีการ rotate token และไม่มีการแก้ Vercel ของลูกค้าในงานนี้

## ความคืบหน้า (2026-12-21)

- พอร์ตโค้ดเข้า 5 โมดูลแล้ว (subagent ทำ ตรวจ typecheck/lint/test ผ่าน): FNB `72b252d` · Retail `2a3e488` · Rental `e6755c3` · Hotel `9f72052` · Pharmacy `763e033`
- Production Neon: เพิ่ม `bridge_key_enc` และ drop unique `core_company_id` ครบทั้ง 5 โมดูล (apply ด้วย role `mbs_*_migrator` + บันทึก ledger แล้ว)
- Deploy ขึ้น Vercel Production ทั้ง 5 โมดูล และตรวจว่า `/api/core-link/credential` ตอบ 401 (มี route จริง) ทุกโมดูล
- UI click-through: ตรวจหน้า "เชื่อมต่อ Core" ของ Pharmacy บน deployed เห็นช่องคีย์ + สถานะถูกต้อง
- ยังเหลือ: ผูก/ทดสอบ cross-company ต่อโมดูล (ต้องมีร้านลูกข่ายจริงต่อโมดูล), push commits (เจ้าของ)
