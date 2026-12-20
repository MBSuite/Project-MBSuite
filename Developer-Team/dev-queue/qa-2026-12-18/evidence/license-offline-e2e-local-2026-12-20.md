# License offline E2E (local) + การแก้ข้อสรุปผิดเรื่อง public key (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง · TOTP ยืนยันแล้วสำหรับงาน license นี้

## สิ่งที่พิสูจน์

1. **MBA ออก key V2 จริงได้** — ที่ deployed MBA (`/admin/licenses` → Issue License) ออก license V2 (`MBS2.…`) สำเร็จด้วย private key บน Vercel
2. **FNB ตรวจ signed key แบบ offline ได้** (local, ไม่ตั้ง MBA URL):
   - ใช้ `createLicenseKeyV2()` ของ MBA (โค้ดผู้ถือจริง) เซ็นด้วยคู่กุญแจทดสอบที่สร้างในเครื่อง
   - ตั้ง `MBA_LICENSE_PUBLIC_KEY` ของ public key ทดสอบ + ใส่ key ใน `mbs_fnb_store_settings`
   - เปิด `/staff/ingredients` → **ไม่มีแบนเนอร์โหมดอ่านอย่างเดียว** (valid จาก offline verify)
   - แก้ key 1 ตัวอักษร → หลัง cache 60 วิ → **โหมดอ่านอย่างเดียว: "License key signature ไม่ถูกต้อง"** ✅
   - คืนค่า: ลบแถว licenseKey ทดสอบและไฟล์ key ชั่วคราวแล้ว (ไม่ถาวรใน DB)

## ⚠️ แก้ข้อสรุปผิดก่อนหน้า

เมื่อ 2026-12-20 ผมเคยรายงานว่า "public key ของ MBA กับ FNB เป็นดอกเดียวกัน (sha256 ตรงกัน)" — **ผิด**: ค่าที่ `vercel env pull` ได้จาก env ชนิด Sensitive คือ `[SENSITIVE]` (11 ตัวอักษร) ทำให้ 2 ค่าที่เทียบกันเป็น placeholder เหมือนกัน ไม่ใช่กุญแจจริง สรุปที่ถูกคือ: **ยังไม่ทราบว่าตรงกันหรือไม่ เพราะอ่านค่าจริงไม่ได้**

## ข้อจำกัด

- private/public key บน Vercel เป็น **Sensitive** → AI อ่านค่าไม่ได้โดยออกแบบ จึงยังทดสอบ offline ด้วย key จริงของ production ไม่ได้
- การทดสอบ offline บน deployed ทำไม่ได้ (ตัดเน็ตไม่ได้) และการเอาค่า key จริงไปใส่ใน DB ของ deployed ต้องมีเจ้าของยืนยัน

## หลักฐานคำสั่ง

- `node --test tests/license-key.test.mjs` (FNB/Pharmacy/Retail/Service/Hotel/Rental) ผ่าน 9/9 มาก่อนหน้านี้
- รอบนี้: browser local `/staff/ingredients` ไม่มีแบนเนอร์ → แก้ key → แบนเนอร์ "signature ไม่ถูกต้อง"
