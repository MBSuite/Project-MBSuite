# AGENTS — AUDIT Micro-Business-Service

โฟลเดอร์นี้เป็นพื้นที่ตรวจสอบ (audit) ของโมดูล **Micro-Business-Service** (`00-PRODUCTS/Micro-Business-Service`).

## ไฟล์หลัก 3 ไฟล์ (ห้ามลบ · ใช้เป็นหลักเสมอ)

1. `Micro-Business-Service-SITEMAP.md` — sitemap/หน้าหลัก/flow ที่ตรวจ + ผลตรวจ + หลักฐานภาพ
2. `Micro-Business-Service-SECURITY-REVIEW.md` — ผลตรวจความปลอดภัย
3. `Micro-Business-Service-MOBILE-AUDIT.md` — ผลตรวจ mobile/MWG/UX

**กฎบังคับ**
- ห้ามลบ 3 ไฟล์นี้
- ทุกครั้งที่ทำงานตรวจ/แก้/รีเทสเสร็จ ให้ **อัปเดต 3 ไฟล์นี้ให้ตรงข้อเท็จจริง** (สถานะ, หลักฐาน, วันที่, สิ่งที่ยังค้าง) ก่อนจบงาน
- ห้ามสร้างไฟล์ทดแทนมั่ว; ถ้าจะเพิ่มหลักฐานให้ใส่โฟลเดอร์ `screenshots/` และลิงก์จาก 3 ไฟล์หลัก

## บริบทที่ต้องรู้

- Deployed: `https://micro-business-service.vercel.app`
- ข้อมูลทั้งหมดเป็น **ข้อมูลทดสอบ 100%** (ลบ/แก้/สร้างใหม่ได้)
- ข้อมูลทดสอบกลาง: `/home/neon13/workspaces/employee1/MBSuite/TEST-DATA-MASTER.md` (Service = U18 `owner.service@exu.example.test` / `Test@EX2618`, ร้าน S09 `RSUAAAX`, S10 `RSUBBBX`)
- ต้องล็อกอินด้วย **รหัสร้าน** ทุกครั้ง (นโยบายพี่ฆัง)
- `/register` (สมัครเปิดร้านเอง) = สำหรับเจ้าของร้าน/ลูกค้า ต้องเปิดไว้เสมอ; คนละเรื่องกับ flow แฟรนไชส์/Core

## วิธีตรวจ (บังคับ)

- ใช้ browser จริง คลิก/กรอกจริง (Playwright/headless ได้) บน deployed หรือ local ตามที่ระบุ
- ห้ามเดา ห้ามใช้แค่ API/curl แทน UX
- เก็บ screenshot หลักฐานใน `screenshots/` และอัปเดตลิงก์ในเอกสาร
- ถ้าพบปัญหา DB/data seed ให้หยุดและรายงานไปที่ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/` (ไม่แก้ DB เอง)

## คำตัดสินพี่ฆัง (ห้ามถามซ้ำ)

- Email verification / reset password: **ยังไม่ทำจนกว่าจะผ่านเทสทั้งหมด**
- Session revoke หลังเปลี่ยนรหัสผ่าน: **ยังไม่ทำ รอเทสผ่านหมด**
- Register rate limit: ใช้ **DB shared store มาตรฐานทุกโมดูล** (ไม่ใช้ in-memory เป็นปลายทาง, ไม่ใช้ Upstash)
- `/register` ต้องเปิดไว้ให้ลูกค้า/เจ้าของร้านสมัครเองได้

## งาน/สถานะ

- ดูสถานะล่าสุดใน 3 ไฟล์หลัก + `AUDIT-CONTEXT.md`
- ไฟล์ `RESOLUTION-*` / handoff ที่ปิดแล้วให้ลบทิ้ง (อย่าให้กองค้าง) เว้นแต่ยังมีงานค้างจริง

## กฎส่งต่อรายงาน (บังคับ)

- ถ้าตรวจแล้วพบงานที่ต้องแก้ **ฐานข้อมูล (DB) หรือ LICENSE หลัก** → ให้เขียน REPORT ไปที่ `/home/neon13/workspaces/employee1/MBSuite/Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS/` เท่านั้น **ห้ามแก้ DB เองเด็ดขาด**
- ถ้าเป็นเรื่องเกี่ยวกับ **Core / KEY / เฟรนไชส์** → ให้ส่ง REPORT ไปที่ `/home/neon13/workspaces/employee1/MBSuite/Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/REPORTS/` ให้ **Core จัดการเอง และ Core เป็นคนตัดสิน**
