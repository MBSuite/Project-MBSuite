# Core UX Acceptance (รวมงานเดียว) — อัปเดต 2026-12-25

> ตรวจบน deployed https://micro-business-suite.vercel.app ด้วย browser จริง (คลิก/กรอกจริง) · หลักฐาน `screenshots/`

## สถานะ
✅ **ผ่าน** — ปัญหาที่พบบล็อกการใช้งานปิดแล้ว

## ปิดแล้ว (ไม่ต้องทำต่อ)
- P1/P2 dashboard/settings โหลดไม่ได้หลัง login (U01-U03) — สาเหตุ company mapping ว่าง; MBA แก้ DB + defensive code `CompanyMappingError` (`app/page.tsx`, `app/settings/page.tsx`, commit `b54433f`) รีเทสต์ผ่าน
- Inventory ว่าง — เป็นข้อมูลว่าง; สร้างสินค้า/หมวดผ่าน UI ได้จริง
- Branches `POST /api/branches` 500 — แก้ที่ route/page ให้ตอบ 409 เมื่อรหัสซ้ำ + แสดง error (`app/api/branches/route.ts`, `app/branches/page.tsx`, commit `823a2c6`); รีเทสต์ไม่เจอ 500

## ต้องทำต่อ
- (ไม่มีงานค้างที่บล็อกจากรอบนี้)
