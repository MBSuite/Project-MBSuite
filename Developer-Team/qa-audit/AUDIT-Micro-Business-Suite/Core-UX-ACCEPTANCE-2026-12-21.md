# UX/UI Acceptance — Core (Micro-Business-Suite) — อัปเดต 2026-12-25

> ตรวจบน deployed https://micro-business-suite.vercel.app ด้วย browser จริง (คลิก/กรอกจริง) · หลักฐาน: `screenshots/`

## 1. ผลตัดสิน: ✅ ผ่าน (ปิดปัญหาที่ยืนยันแล้ว)

## 2. ที่ตรวจและผ่าน (ยืนยันด้วยการคลิก/กรอกจริง)
- Login จริง U01-U03 ผ่านทุกบัญชี + เข้า `/` dashboard ได้ปกติ (หลัง MBA แก้ DB mapping)
- `/settings` เข้าได้สำหรับ admin (U01/U02) และถูกบล็อกตามสิทธิ์สำหรับ U03 (ถูกต้อง)
- สร้างข้อมูลจริงผ่าน UI: contact, category, product, invoice (+preview), quotation (+preview), service, payment, expense
- `/help` มีฟอร์มและกรอกได้
- Not-found/empty state ใช้งานได้: `/invoices/edit/19`, `/payments/edit/1`, `/payments/print/1`, `/contacts/edit/3`
- สวีป 80 route มีหลักฐาน screenshot (`screenshots/`)

## 3. ปิดแล้ว
| ID | สถานะ | หมายเหตุ |
|---|---|---|
| CORE-UX-P1-2026-12-23 | ✅ ปิด | Dashboard โหลดไม่ได้หลัง login U01-U03 — แก้ที่ DB mapping (MBA) + defensive code `CompanyMappingError` (`b54433f`) รีเทสต์ผ่าน |
| CORE-UX-P2-2026-12-23 | ✅ ปิด | `/settings` โหลดไม่ได้สำหรับ U01 — เหตุเดียวกับ P1 รีเทสต์ผ่าน |
| CORE-UX-04 (เดิม) | ✅ ปิด | Inventory ว่าง — เป็นสภาพข้อมูลว่าง ไม่ใช่บั๊ก; สร้างสินค้า QA ผ่าน UI ได้แล้ว |

## 4. หมายเหตุ (ไม่บล็อกการรับงาน)
- หน้า detail ที่ id ไม่มีข้อมูลบาง route แสดง 404 (พฤติกรรม Next.js) บาง route แสดงข้อความไม่พบ — ไม่สม่ำเสมอแต่ไม่ crash
- ฟอร์มบางหน้าหลังบันทึก feedback/redirect ไม่ชัด (แต่ข้อมูลบันทึกจริง)
- Branches เคย POST 500 และรีเทสต์หลัง MBA แก้แล้วไม่เจอ 500; เคส QA01 ซ้ำได้ 409 (ข้อมูลค้าง) — ไม่ใช่ blocker เดิม
