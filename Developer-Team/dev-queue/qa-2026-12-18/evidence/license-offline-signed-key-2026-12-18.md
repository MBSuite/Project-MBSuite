# License offline signed key (FNB first) — 2026-12-18

## ทำอะไรแล้ว
- `Micro-Business-FNB/lib/license-key.mjs`: ตัวตรวจ signed license key แบบ offline
  - รูปแบบ `base64url(payloadJson).base64url(signature)` · Ed25519
  - ตรวจ signature **ก่อน** parse payload (กัน payload ปลอม)
  - รับ public key เป็น PEM หรือ base64url DER (SPKI) จาก `MBA_LICENSE_PUBLIC_KEY`
  - ตรวจวันหมดอายุ (signed `expiresAt`; `null` = ถาวร) และผูกกับ `shopCode`
  - **ไม่มี private key / ไม่มี logic เซ็น / ไม่มี hash ที่คำนวณเองแล้วปลอมได้**
- `lib/license.ts` `getShopLicense()`: offline-first
  - signed key + public key ตั้งค่า → ตรวจในเครื่องก่อน
  - signature ผิด / หมดอายุ / ผูกร้านอื่น → read-only ทันที (ไม่ต้องรอเน็ต)
  - valid แต่ MBA ติดต่อไม่ได้ → ใช้งานได้ (valid, `unverified` + ข้อความออฟไลน์) ตามตารางแผน
  - MBA ออนไลน์ → MBA ยังเป็น authority (revoked/invalid → read-only)
  - ไม่ใช่ signed key หรือไม่มี public key → พฤติกรรมเดิมทุกอย่าง (online ผ่าน MBA)
- `.env.example`: เพิ่ม `MBA_LICENSE_PUBLIC_KEY` (คอมเมนต์ไว้)

## ทดสอบ
- `node --test tests/license-key.test.mjs` = 9/9 ผ่าน: valid (PEM/DER), permanent, expired, tampered payload, bad signature, wrong shop, not configured, malformed
- `npx tsc --noEmit` ผ่าน · `eslint` ไฟล์ที่แตะผ่าน

## ยังไม่ทำ
- MBA ออก signed key จริง (ต้องมี private key ที่ MBA เท่านั้น) และการแจก `MBA_LICENSE_PUBLIC_KEY` ให้แต่ละ deployment
- โมดูลอื่น (Rental/Retail/Hotel/Service/Pharmacy) ยังใช้ online-only
- กันการย้อนนาฬิกา (last-seen timestamp) ยังไม่ทำ
- ยังไม่ deploy / ไม่ push
