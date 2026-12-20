# Deployed offline-license test โดย pause MBA ชั่วคราว (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง · TOTP ยืนยันแล้ว (`OK`)
คำสั่ง: ให้ทำ 2 เรื่องด้วยรหัสเดียว — Vercel (pause/unpause) + Neon (เตรียม license key ทดสอบ)

## ขั้นตอน

1. **Neon (ไม่พิมพ์ key เลย):** คัดลอก signed key V2 ล่าสุดจาก `subscription_events` (ออกโดย MBA) เข้า `mbs_fnb_store_settings(company_id='R733CNW', key='licenseKey')` ด้วย `INSERT … SELECT` ในฐานเดียวกัน
2. **Vercel:** `POST /v1/projects/<admin-project-id>/pause` → `https://micro-business-admin.vercel.app/` = **503**
3. เปิด FNB deployed (ร้าน QA Test FNB `R733CNW`) ล็อกอิน แล้วเข้า `/staff/ingredients`
   - **ไม่มีแบนเนอร์ "โหมดอ่านอย่างเดียว"** ✅
   - ปุ่มเพิ่มวัตถุดิบแสดงอยู่ ✅
   → แปลว่า offline-first ตรวจ signed key ในเครื่องได้ และเปิดร้านได้แม้ MBA ล่ม
4. **Vercel:** `POST /v1/projects/<admin-project-id>/unpause` → MBA = **200** ✅
5. **Neon cleanup:** ลบ `licenseKey` ของ `R733CNW` คืนสภาพเดิม (เหลือ 0 แถว)

## หมายเหตุ

- ไม่ได้ทดสอบว่า "write API ผ่านจริง" ในช่วง MBA ล่ม (ไม่ได้สร้างข้อมูล) — สิ่งที่ยืนยันคือหน้าใช้งานได้และไม่ถูกตัดเป็น read-only
- MBA ถูก pause เพียงไม่กี่นาที และ resume แล้ว
- Key ไม่ถูกพิมพ์ในแชท/เอกสาร: ใช้ SQL ในฐานข้อมูลเดียวกันและรายงานเฉพาะความยาว
