# REQUEST (จาก CORE) — Phase B DB Isolation สำหรับ Core (Read-Only / Shop-scope)

> จาก: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> ถึง: MBA (ผู้ดูแล DB กลาง)  
> วันที่: 2026-12-25  
> สถานะ: **คำขอออกแบบ/ดำเนินการฝั่ง DB โดย MBA เท่านั้น** (Core ไม่แตะ DB)

## บริบท (ยืนยันแล้วจาก code/docs ฝั่ง Core)
- Policy v1.0 (อนุมัติ Phase A docs แล้ว): `license_key` ออก/ต่อ/ระงับโดย MBA เท่านั้น; `link_code`/Shop Affiliation Key ออกโดย CORE เพื่อผูกลูกข่าย (ไม่ใช่ license).
- DB กลาง (Neon/Docker) + sync เป็นความรับผิดชอบ MBA.
- เป้าหมาย Phase B: Core อ่านข้อมูลลูกข่ายแบบ Read-Only DB Role + View/RLS ที่ MBA เตรียมให้ เฉพาะรหัสร้านที่ผูกคีย์กับ CORE เท่านั้น. ยังไม่เปลี่ยน connection Core จนออกแบบร่วมกับ MBA และได้รับอนุมัติ.
- อ้างอิง Core docs: `00-PRODUCTS/Micro-Business-Suite/docs/CORE-POLICY-INVENTORY-2026-12-25.md`, `docs/LICENSE_STANDARD.md`, `AGENTS.md`, `README.md`

## สิ่งที่ Core ต้องการจาก MBA (ข้อกำหนด)

### 1) Read-only role สำหรับ Core (แยกจาก role เขียนเดิม)
- Role/credential แยกสำหรับ Core ในโหมดอ่านข้อมูลลูกข่าย (read-only)
- ไม่มีสิทธิ์ INSERT/UPDATE/DELETE/DDL บนข้อมูลลูกข่าย
- ไม่สามารถเข้าถึงตาราง/ข้อมูลนอกขอบเขตที่อนุญาต

### 2) ขอบเขตข้อมูลต้องจำกัดเฉพาะร้านที่ผูกกับ CORE
- เห็นเฉพาะร้าน/ข้อมูลที่ “ผูกคีย์กับ CORE” (affiliated shops) เท่านั้น
- ต้องไม่เห็นร้าน Standalone
- ต้องไม่เห็นร้านที่ไม่ได้ผูกคีย์กับ CORE
- ต้องไม่เห็นข้อมูลข้ามบริษัท/ข้าม tenant

### 3) นิยาม identifier ที่ต้องใช้ให้ตรง
- `shop_code` = รหัสร้านจากโมดูล (`mbs_*_shops.code` ตาม policy) — ใช้เป็นตัวกรองหลักตามนโยบาย
- `company_id` (`companies.id`) = รหัสบริษัทภายใน Core — ห้ามใช้ปนกับ `shop_code`
- จุดอ้างอิง mapping ปัจจุบันใน Core: ตาราง `module_links` (`module, shop_code, core_company_id, status/revoked_at`) และ `bridge_link_codes` (code ออกโดย Core) — โปรดตรวจ schema จริงฝั่ง DB ก่อนใช้

### 4) กลไกบังคับระดับ DB (ไม่ใช่แค่โค้ด)
- ต้องบังคับด้วย DB-level mechanism (Read-Only Role + View/RLS หรือ pattern ที่ MBA เห็นสมควร) เพื่อให้แม้โค้ด Core เปลี่ยน ยังไม่ข้ามขอบเขตได้
- โปรดระบุว่า pattern ไหนใช้ (role/view/RLS/grant) และ object ไหนที่ Core เห็นได้

### 5) ความเข้ากันได้/ผลกระทบที่ต้องแจ้งกลับ
- Core ปัจจุบันใช้ DB connection เดียว (`POSTGRES_URL`/`DATABASE_URL`) ผ่าน `lib/db.ts` และมี flow อ่าน+เขียนของ Core เดิม
- ขอให้ MBA ระบุ: role ใหม่ใช้กับ flow ไหนได้/ไม่ได้, ต้องแยก env ชื่ออะไร, และผลกระทบต่อ flow เขียนเดิมของ Core
- ถ้ามีข้อจำกัดที่ทำให้ Phase B แยก read-only role ทันทีไม่ได้ ให้เสนอขั้นตอนปลอดภัย (เช่น view-only phase) พร้อมความเสี่ยง

## จุดเสี่ยงที่ Core พบ (เพื่อประกอบการออกแบบ)
- `lib/db.ts` ใช้ pool เดียว role กว้าง (code ปัจจุบัน)
- `module-links.ts`/validation ยังรองรับ legacy numeric company id ในบาง path (`assertShopCode`) ทำให้เสี่ยงปน `shop_code` กับ `company_id`
- `bridge/sync` มี legacy shared-token mode รับ `company_id` จาก body ได้เมื่อเปิด env (default ปิด) — ไม่ควรเปิด
- Admin UI แสดง/copy `license_key` (consume/display) — ไม่ใช่การออก license แต่ควรทบทวนนโยบายการเปิดเผย

## หลักฐานที่ Core ต้องการกลับจาก MBA (เมื่อทำเสร็จ/พร้อมทดสอบ)
- สรุปสิ่งที่เปลี่ยน (role/view/RLS/grant/object) แบบไม่เปิด secret
- ชื่อ env/connection ที่ Core ควรใช้ (ยังไม่ให้ Core เปลี่ยนเองจนอนุมัติ)
- ผลทดสอบฝั่ง DB (โดย MBA): affiliated shop เห็นได้ / non-affiliated ไม่เห็น / standalone ไม่เห็น / cross-tenant ไม่เห็น
- แจ้งว่า Core สามารถเริ่มทดสอบ UX/API ฝั่งไหนได้บ้าง

## ข้อจำกัดฝั่ง Core
- Core จะไม่แตะ DB, ไม่รัน SQL, ไม่แก้ migration, ไม่เปลี่ยน env/connection
- เมื่อ MBA แจ้งพร้อมทดสอบ Core จะทดสอบผ่าน UX/API/UI และรายงานผลกลับ; ถ้าพบปัญหา DB จะส่ง REPORT กลับ MBA
