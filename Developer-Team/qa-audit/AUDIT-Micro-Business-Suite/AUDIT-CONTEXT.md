# Audit Context — Core (Micro-Business-Suite) · อัปเดต 2026-12-25

> ตรวจจริงบน deployed ด้วย browser จริง (คลิก/กรอกข้อมูลจริง) · ไม่เดา

## ระบบ
- แอป: Core / Micro-Business-Suite — `00-PRODUCTS/Micro-Business-Suite`
- URL: https://micro-business-suite.vercel.app
- บัญชีทดสอบ (TEST-DATA-MASTER): U01 `superadmin@exa.example.test` / `Test@EX2601`, U02 `admin.core@exa.example.test` / `Test@EX2602`, U03 `user.core@exa.example.test` / `Test@EX2603`

## สถานะ (ปิดงาน)
- ✅ P1/P2 ปิด: U01-U03 ล็อกอินได้ และเข้า `/` dashboard ได้ปกติหลัง MBA แก้ DB mapping; `/settings` ได้ตามสิทธิ์ (U03 ถูกบล็อก = ถูกต้อง). Defensive code จัดการ `CompanyMappingError` แล้ว (`00-PRODUCTS/Micro-Business-Suite/app/page.tsx`, `app/settings/page.tsx`, commit `b54433f`).
- ✅ ทดสอบสร้างข้อมูลจริงผ่าน UI สำเร็จ: contact, category, product, invoice (+preview), quotation (+preview), service, payment, expense
- ✅ `/help` ฟอร์มกรอกได้
- ✅ สวีป 80 route มี screenshot ใน `screenshots/` (อ้างอิง `Core-SITEMAP.md`)

## หลักฐานสำคัญ
- Login/dashboard/settings: `_evidence__retest-2026-12-24-U01-*.png`, `_evidence__retest-2026-12-24-U02-*.png`, `_evidence__retest-2026-12-24-U03-*.png`
- Feature create: `_evidence__contact-*.png`, `_evidence__category-list-shows-created.png`, `_evidence__inventory-product-created.png`, `_evidence__invoice-*.png`, `_evidence__quotation-created-preview.png`, `_evidence__service-created.png`, `_evidence__payment-saved.png`, `_evidence__expense-created.png`

## ไฟล์อ้างอิง
- `Core-SITEMAP.md` (80 route + สถานะ)
- `Core-UX-ACCEPTANCE-2026-12-21.md` (ผลตรวจรับ)
- `screenshots/` (หลักฐาน)
