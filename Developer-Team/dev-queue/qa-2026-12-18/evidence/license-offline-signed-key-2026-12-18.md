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

## อัปเดต 2026-12-19: ตรงกับ MBA v2 จริง
- MBA มี signed key v2 อยู่แล้ว: `MBS2.<payloadB64>.<Ed25519 sig>` ใน `Micro-Business-Admin/lib/license-authority.ts` (private key จาก `LICENSE_PRIVATE_KEY`, public จาก `LICENSE_PUBLIC_KEY`)
- ปรับ FNB `lib/license-key.mjs` ให้ตรวจรูปแบบนี้ (verify signature บน bytes ของ payloadB64, หมดอายุตาม `expires_at`, ไม่บังคับ shopCode ถ้า payload ไม่มี)
- Cross-repo test: เซ็นด้วย `createLicenseKeyV2()` จริงของ MBA (keypair ทดสอบที่สร้างชั่วคราว) → FNB verifier ตอบ `valid`, type STANDARD, maxUsers 3, expiresAt 2027-06-30; ตรวจหลังวันหมดอายุ = `expired` ✅
- FNB unit tests 9/9 · `tsc` ผ่าน · commits FNB `1102450`→`c69e46b`
- ยังเหลือ: ตั้ง `LICENSE_PRIVATE_KEY`/`LICENSE_PUBLIC_KEY` บน MBA จริง, แจก public key ให้ deployment ของโมดูล, ต่อโมดูลอื่นให้ตรวจแบบเดียวกัน

## อัปเดต 2026-12-19: ตั้ง key จริงบน Vercel + deploy
- เจ้าของอนุมัติ + TOTP (`OK`) → สร้าง Ed25519 keypair ใหม่สำหรับ MBA
  - private key: `~/.config/mbs-pki/mba-license/license-private-key.b64` (0600, นอก repo)
  - public key: `~/.config/mbs-pki/mba-license/license-public-key.b64`
- ตั้ง Vercel Production env:
  - `micro-business-admin`: `LICENSE_PRIVATE_KEY`, `LICENSE_PUBLIC_KEY`
  - `micro-business-fnb`: `MBA_LICENSE_PUBLIC_KEY` (public key เดียวกัน)
- Deploy Production ทั้งสองโปรเจกต์ด้วย Vercel CLI: `micro-business-admin` = 200, `micro-business-fnb` = 200
- ข้อควรระวัง: private key ต้องสำรองแบบ offline และห้ามหลุด; ถ้าหายจะออก license v2 ใหม่ไม่ได้
