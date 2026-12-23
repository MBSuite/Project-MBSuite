# FNB Login Check — 2026-12-23 (TEST-DATA-MASTER)

> MODE: TESTER · ทดสอบจริงบน deployed `https://micro-business-fnb.vercel.app`
> วิธี: เปิด `/login` บน browser (Playwright) กรอกอีเมล/รหัสผ่านตาม `TEST-DATA-MASTER.md` กด “เข้าสู่ระบบ” จริง แล้วตรวจผลด้วย URL + `/api/auth/me` + screenshot
> ขอบเขต: เฉพาะโมดูล FNB (ผู้รับผิดชอบงานนี้)

## ผลทดสอบล็อกอิน (FNB users ใน master)

| ID | Email | รหัสร้านใน master | ผลล็อกอิน | companyId จาก /api/auth/me | ตรงกับ master | Screenshot |
|---|---|---|---:|---|---:|---|
| U04 | owner.fnb@exa.example.test | RFAABCX | ✅ ผ่าน (เข้า `/staff/dashboard`) | RFAABCX | ✅ ตรง | `screenshots/login-test-U04-owner-fnb.png` |
| U05 | kitchen.fnb@exa.example.test | RFAABCX | ✅ ผ่าน (session valid, /me=200) | RFAABCX | ✅ ตรง | `screenshots/login-test-U05-kitchen-fnb.png` |
| U06 | cashier.fnb@exa.example.test | RFAABCX | ✅ ผ่าน (เข้า `/staff/dashboard`) | RFAABCX | ✅ ตรง | `screenshots/login-test-U06-cashier-fnb.png` |
| U07 | waiter.fnb@exa.example.test | RFAABCX | ✅ ผ่าน (เข้า `/staff/dashboard`) | RFAABCX | ✅ ตรง | `screenshots/login-test-U07-waiter-fnb.png` |
| U19 | owner.fnb.standalone@exu.example.test | RFUAAAX | ✅ ผ่าน (เข้า `/staff/dashboard`) | RFUAAAX | ✅ ตรง | `screenshots/login-test-U19-owner-standalone-fnb.png` |
| SG01 | signup.happy@signup.example.test | (master: ได้ shopCode ใหม่ R+6) | ✅ ผ่าน (เข้า `/staff/dashboard`) | RLBZU6N | ✅ ตรง (ค่าจริงบน deployed = RLBZU6N) | `screenshots/login-test-SG01-signup-happy-fnb.png` |

## สรุป
- **ครบทุก user FNB ที่อยู่ใน master (U04-U07, U19, SG01): ล็อกอินผ่านทั้งหมด** บน deployed
- **รหัสร้านตรงกับ master**: U04-U07 = `RFAABCX`, U19 = `RFUAAAX`, SG01 = `RLBZU6N` (ตรงค่าจริงที่ deployed ออกให้/ใช้งานอยู่)
- ไม่พบปัญหาการล็อกอินในรอบทดสอบนี้

## หมายเหตุสำคัญ (แก้รายงานก่อนหน้า)
- รายงานก่อนหน้านี้ที่แจ้งว่า U04-U07/U19 ได้ 401 จาก curl batch เป็น **ผลตรวจที่ผิดพลาด/ไม่น่าเชื่อถือ** (อาจเกิดจากการทดสอบ batch/สภาพแวดล้อมชั่วคราว) — เมื่อตรวจซ้ำด้วย browser จริง + curl เดี่ยว + `/api/auth/me` ทุกบัญชีล็อกอินผ่านจริง
- Screenshot เป็นไฟล์ `.png` (อาจถูก ignore โดย `.gitignore` ของ repo) แต่ถูกบันทึกไว้ในโฟลเดอร์ `screenshots/` เพื่อเป็นหลักฐาน
