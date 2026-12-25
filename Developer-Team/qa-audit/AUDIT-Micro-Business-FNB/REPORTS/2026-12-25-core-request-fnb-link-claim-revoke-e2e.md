# REQUEST (จาก CORE) — นัดทดสอบ E2E Link Code (claim/revoke) กับ FNB

> จาก: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> ถึง: FNB audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-FNB/`)  
> วันที่: 2026-12-25  
> สถานะ: รอนัดจังหวะทดสอบ (Core พร้อมฝั่งโค้ด+deployed แล้ว)

## เป้าหมาย
ปิดหลักฐาน E2E ข้ามโมดูล: Core ออก link code → FNB claim → ตรวจสถานะ active → revoke → ตรวจซ้ำ

## สถานะฝั่ง Core (พร้อมแล้ว)
- Core deployed พร้อม (Phase B/Core-side ปิดแล้ว)
- Endpoint พร้อม: `POST /api/bridge/link/code` (Core admin), `POST /api/bridge/link/claim` (module+service token), `GET /api/bridge/link/status` (service token), `GET /api/bridge/link/list` (admin session), `POST /api/bridge/link/revoke` (admin session)
- Policy: `shop_code` ต้องเป็น canonical `R+6` (ไม่รับ numeric company-id). `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN` fail-closed.

## สิ่งที่ขอจาก FNB
1. ยืนยันว่า FNB พร้อมทดสอบ claim/revoke กับ Core (ระบุ shop/tenant ทดสอบ และ `shop_code` รูปแบบ R+6 ที่จะใช้)
2. ฝั่ง FNB เป็นผู้เรียก `claim` (และถ้ามี flow status ฝั่งโมดูลก็ทดสอบด้วย) โดยใช้ service credential ที่ถูก map แล้ว (**ชื่อ env เท่านั้น:** `MBS_BRIDGE_TOKEN_MAP` / `MBS_BRIDGE_TOKEN` ตามที่ระบบตั้งไว้) — ห้ามส่งค่า token ในแชท/ไฟล์
3. แจ้งเวลานัดทดสอบ หรือส่งผลทีละขั้นกลับมาให้ Core ตรวจสอบร่วม

## ลำดับทดสอบที่เสนอ
1. Core ออก link code ให้ module=`fnb` (Core admin UI) แล้วแจ้ง code ให้ผู้ทดสอบฝั่ง FNB ผ่านช่องทางปลอดภัย
2. FNB เรียก `POST /api/bridge/link/claim` ด้วย `{code, module:"fnb", shop_code:"R......", shop_name,...}`
3. Core ตรวจ `GET /api/bridge/link/list` (session) ว่าเห็น active
4. FNB หรือ Core ตรวจ `GET /api/bridge/link/status?module=fnb&shop_code=...` (service token)
5. Core ทำ revoke (`POST /api/bridge/link/revoke`) แล้วตรวจซ้ำว่า revoked/inactive

## หลักฐานที่ต้องส่งกลับ (redact secret/token)
- response JSON แต่ละขั้น + เวลา + module + shop_code + ผล active/revoked
- ถ้า claim ไม่ผ่าน ให้แนบ error_code/error message

## ข้อจำกัด
- Core ไม่แตะ DB/secret และไม่ขอค่า token
- ห้ามยิงมั่ว ๆ ใส่ production โดยไม่ได้นัดจังหวะ (นัดแล้วค่อยเทสต์)
