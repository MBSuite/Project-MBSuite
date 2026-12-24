# Service S10 Login / DB Handoff (2026-12-24)

## สรุป
- โมดูล: **Micro-Business-Service** (deployed `https://micro-business-service.vercel.app`)
- ผู้ทดสอบ: TESTER (UX/UI click จริง)

## ปัญหาที่พบ (เกี่ยวข้อง DB/data seed)

ทดสอบล็อกอินตาม `TEST-DATA-MASTER.md`:
- S09 / U18: `owner.service@exu.example.test` / `Test@EX2618` / shopCode `RSUAAAX` → **ล็อกอินสำเร็จ** เข้า dashboard ได้
- S10 (master ระบุ owner คนเดียวกัน): `owner.service@exu.example.test` / `Test@EX2618` / shopCode `RSUBBBX` → **ล็อกอินไม่สำเร็จ**

## หลักฐาน (browser จริง)

### รอบแรก (2026-12-24 sweep)
- หน้า login กรอก RSUBBBX: `Developer-Team/qa-audit/AUDIT-Micro-Business-Service/screenshots/sweep-U18-RSUBBBX-login-filled.png`
- หลังกดเข้าสู่ระบบ: `Developer-Team/qa-audit/AUDIT-Micro-Business-Service/screenshots/sweep-U18-RSUBBBX-after-login.png`
- API response (จับจาก browser): `HTTP 401` body `{"error":"อีเมลหรือรหัสผ่านไม่ถูกต้อง"}`

### รีเทสหลัง "อัพเดทแล้ว" (2026-12-24)
- หน้า login กรอก RSUBBBX: `Developer-Team/qa-audit/AUDIT-Micro-Business-Service/screenshots/retest24-U18-RSUBBBX-login-filled.png`
- หลังกดเข้าสู่ระบบ: `Developer-Team/qa-audit/AUDIT-Micro-Business-Service/screenshots/retest24-U18-RSUBBBX-after-login.png`
- API response (จับจาก browser): `HTTP 401` body `{"error":"อีเมลหรือรหัสผ่านไม่ถูกต้อง"}`
- ผล: **ยังล็อกอินไม่ได้เหมือนเดิม** (หน้าเว็บค้างที่ `/login`)

## การวิเคราะห์เบื้องต้น
- ไม่ใช่ปัญหา frontend เดิม (U18/RSUAAAX ล็อกอินผ่านได้ในรอบเดียวกัน)
- เป็นไปได้ว่า shop `RSUBBBX` (S10 "บริการซ่อมแอร์ standalone") หรือ mapping user↔shop ยังไม่ถูก seed/ผูกใน DB deployed ตาม `TEST-DATA-MASTER.md` ข้อ 3/4
- เนื่องจากเป็นประเด็นข้อมูล/DB จึงหยุดการทดสอบ account S10 และรายงานให้ MBA ตามคำสั่ง

## สิ่งที่ต้องการจาก MBA
- ตรวจสอบว่า shop `RSUBBBX` และความสัมพันธ์ user `owner.service@exu.example.test` สำหรับ S10 มีอยู่ใน DB deployed หรือไม่
- ถ้ายังไม่มี ให้ seed/ปรับให้ตรง `TEST-DATA-MASTER.md` (S10/U18) แล้วแจ้งกลับเพื่อรีเทส
