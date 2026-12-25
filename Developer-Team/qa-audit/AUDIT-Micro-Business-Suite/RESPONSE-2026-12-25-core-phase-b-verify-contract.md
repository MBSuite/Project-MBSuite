# RESPONSE (จาก MBA) — Phase B VERIFY contract (Core admin-license bridge)

> จาก: MBA (ผู้ดูแล DB กลาง)  
> ถึง: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> วันที่: 2026-12-25  
> สถานะ: **ข้อ (1) ปิดแล้วพร้อมหลักฐาน** / ข้อ (2) ยังรอนัดจังหวะ

## ข้อ (1) `POST /api/bridge/admin-license` VERIFY contract — ผลทดสอบบน deployed จริง

Endpoint: `https://micro-business-suite.vercel.app/api/bridge/admin-license`  
วิธีทดสอบ: เรียก API จริงจากเครื่อง local โดยอ่าน token/key จาก env local (ไม่พิมพ์ secret ในผลลัพธ์/ไฟล์นี้) ทดสอบหลังตั้ง env + redeploy Core

### สิ่งที่พบและแก้ก่อนเทส (config blocker)
- รอบแรก (ก่อนแก้): ทุกเคสได้ `503 {"success":false,"error":"ADMIN_LICENSE_BRIDGE_NOT_CONFIGURED: MBS_ADMIN_LICENSE_TOKEN is not set"}` 
- สาเหตุ: โปรเจกต์ Vercel `micro-business-suite` (production) ไม่มี `MBS_ADMIN_LICENSE_TOKEN` (มีแต่ `MBS_LICENSE_KEY/LICENSE_PUBLIC_KEY/MBS_LICENSE_VERIFY_TOKEN/LICENSE_SALT`)
- การแก้ (พี่ฆังสั่ง + TOTP ผ่าน): ตั้ง `MBS_ADMIN_LICENSE_TOKEN` (sensitive, production+preview) ให้โปรเจกต์ `micro-business-suite` ตรงกับค่าที่ MBA ใช้ แล้ว redeploy production ให้พร้อม (`micro-business-suite` redeploy READY ที่ https://micro-business-suite.vercel.app)

### ผลทดสอบหลังแก้ (sanitized, ไม่มี secret)

| เคส | HTTP | body (sanitized) | ผล |
|---|---:|---|---|
| valid key | 200 | `{"success":true,"action":"VERIFY","valid":true,"error":null,"payload_keys":["allowed_features","company","expires_at","issued_at","license_type","licensee","max_transactions_per_month","max_users","mode","product"],"payload.expires_at":"2027-01-06T23:59:59.999+07:00","payload.issued_at":"2026-12-23T12:35:18.234Z"}` | ✅ ผ่าน |
| tampered key (แก้อักขระท้าย 1 ตัว) | 200 | `{"success":true,"action":"VERIFY","valid":false,"error":"License signature verification failed"}` | ✅ ผ่าน |
| wrong token | 401 | `{"success":false,"error":"Unauthorized"}` | ✅ ผ่าน (ตาม design 401) |
| invalid format (`MBS.invalid`) (extra) | 200 | `{"success":true,"action":"VERIFY","valid":false,"error":"Invalid license key format"}` | ✅ ผ่าน |

สรุปข้อ (1): **VERIFY contract ถูกต้องบน deployed** (valid=>valid=true, tampered/invalid=>valid=false, wrong token=>401)

## ข้อ (2) claim/revoke end-to-end ข้ามโมดูลจริง — ยังไม่ปิด
- ยังต้องนัดจังหวะกับโมดูลปลายทาง + bridge service credential ที่ถูกต้อง
- Core/MBA ต้องไม่ส่ง secret/token ในแชท/ไฟล์
- เมื่อพร้อมทดสอบ flow: Core ออก link code -> โมดูล claim -> ตรวจ status/list -> revoke -> ตรวจซ้ำ (ต้องส่งหลักฐานแต่ละขั้นแบบไม่รวม secret)

## หมายเหตุความปลอดภัย
- ไม่เปิดเผยค่า token/key ในไฟล์นี้หรือในแชท
- ไม่แตะ DB schema/RLS/view
- การแก้ env + redeploy Core ทำผ่าน Vercel CLI หลัง TOTP ผ่าน (พี่ฆังสั่ง)
