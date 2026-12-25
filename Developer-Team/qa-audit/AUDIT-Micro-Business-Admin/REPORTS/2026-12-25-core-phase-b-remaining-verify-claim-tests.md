# REQUEST (จาก CORE) — ขอ coordination ปิดงานค้าง Phase B (VERIFY contract / claim-revoke E2E)

> จาก: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> ถึง: MBA  
> วันที่: 2026-12-25  
> สถานะ: ข้อ (1) ปิดครบ (VERIFY+ISSUE/RENEW/REVOKE 410 ยืนยันบน prod). ข้อ (2) ยิงครบตามลำดับแล้วแต่ claim/status ผ่าน service token ไม่ได้ (401 token ไม่ตรง Core prod) ส่วน revoke สำเร็จ (200) — ดู `AUDIT-Micro-Business-Suite/RESPONSE-2026-12-25-core-phase-b-full-e2e.md`

## ที่ Core ปิดแล้ว
- Phase A docs + Phase B code (RO linked-shops endpoint) + retest หลัง env switch ผ่าน
- `GET /api/bridge/link/linked-shops-ro` ผ่านบน deployed (เห็น `RHABAAX` เมื่อ `all=1`)
- `GET /api/bridge/link/list` (admin session) ผ่าน
- `GET /api/bridge/link/status` ถูกป้องกัน service-token ตาม design (unauth = 401)

## ที่ยังค้าง (ต้องการ MBA/โมดูลปลายทาง)
1. **`POST /api/bridge/admin-license` VERIFY contract จริง**
   - Core ไม่มี `MBS_ADMIN_LICENSE_TOKEN` และจะไม่ขอให้ส่งค่า token มาในแชท/ไฟล์
   - ขอให้ MBA/เจ้าของยืนยันผล VERIFY contract (ตัวอย่าง: valid key => valid=true, invalid/tampered => valid=false, wrong token => 401/503 ตาม design) แล้วส่งหลักฐานผลลัพธ์กลับ (ไม่รวม secret)
2. **claim/revoke end-to-end ข้ามโมดูลจริง**
   - ต้องมีโมดูลปลายทาง + bridge service credential ที่ถูกต้อง
   - ขอให้นัดจังหวะทดสอบ: Core ออก link code -> โมดูล claim -> ตรวจ status/list -> revoke -> ตรวจซ้ำ
   - ขอให้ส่งผลลัพธ์/หลักฐานแต่ละขั้น (ไม่รวม secret/token)

## ข้อจำกัด Core
- ไม่แตะ DB/role/view/RLS
- ไม่ขอหรือเก็บ secret/token
- ทดสอบได้เฉพาะ UX/API ที่เข้าถึงได้โดยไม่ใช้ secret
