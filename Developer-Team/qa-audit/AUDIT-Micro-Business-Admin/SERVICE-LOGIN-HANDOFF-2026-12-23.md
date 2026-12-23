# Service Login Handoff (2026-12-23)

## สรุปสั้น
- โมดูล: **Micro-Business-Service** (deployed `https://micro-business-service.vercel.app`)
- บัญชีทดสอบ (จาก `TEST-DATA-MASTER.md`): U18 `owner.service@exu.example.test` / `Test@EX2618` (shop master `RSUAAAX`, companyId จริงที่พบใน response: `RTFVHNA`)

## อาการที่พบ (TESTER)
- กรอกล็อกอินแล้วกดเข้าสู่ระบบ → บางครั้งหน้าเว็บค้างที่ `/login` ไม่พาเข้า `/staff/dashboard` และไม่มีข้อความ error บนหน้า
- หลักฐาน: `Developer-Team/qa-audit/AUDIT-Micro-Business-Service/screenshots/u18-login-proof.png` (ค้างหน้า login) / `u18-master-login-after-click.png` (เข้าดashboard ได้)

## ตรวจแล้ว: **ไม่ใช่ปัญหา DB**
- Browser จับ response จริงของ `POST /api/auth/login` ได้ **HTTP 200** พร้อม user payload (`id=9108ec77-7d6f-4687-bff7-5e81e6641f77`, email ตรง, role=admin, companyId=`RTFVHNA`)
- แปลว่า: ข้อมูลบัญชีมีอยู่จริง, รหัสผ่านผ่าน, session ถูกสร้างสำเร็จ — **DB/auth data ปกติ ไม่ต้องให้ MBA แก้ DB**

## สาเหตุจริง (ฝั่ง Service frontend)
- `00-PRODUCTS/Micro-Business-Service/app/login/LoginForm.tsx` ใช้ `router.push(next); router.refresh()` (soft navigation) หลัง login สำเร็จ ทำให้บางจังหวะไม่พาเข้า dashboard แม้ cookie ถูกเซ็ตแล้ว

## การดำเนินการ
- แก้ local ใน Service repo แล้ว (commit `17a1cd6`): เปลี่ยนเป็น `window.location.assign(next)` (full navigation)
- สถานะ: **FIXED (รอรีเทส หลัง deploy)** — ยังไม่ deploy
- รายละเอียดอยู่ที่ `Developer-Team/qa-audit/AUDIT-Micro-Business-Service/Micro-Business-Service-SITEMAP.md` (LOGIN-U18)

## สิ่งที่ต้องการจาก MBA
- **ไม่มี** (ไม่ใช่เคส DB) — รายงานนี้แจ้งเพื่อทราบตาม flow เท่านั้น
