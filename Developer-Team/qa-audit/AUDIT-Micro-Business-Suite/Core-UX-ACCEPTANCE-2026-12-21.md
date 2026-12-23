# UX/UI Acceptance — Core (Micro-Business-Suite) — รีวิว 2026-12-23

> ตรวจบน deployed https://micro-business-suite.vercel.app ด้วย browser จริง (คลิก/กรอกจริง) · หลักฐาน: `screenshots/`

## 1. ผลตัดสิน: ⚠️ ผ่านมีเงื่อนไข (มีบั๊กต้องแก้)

สวีป 80 route แล้วส่วนใหญ่ใช้งานได้ แต่พบปัญหาใหม่ที่กระทบการใช้งานจริงของผู้ใช้ master (U01)

## 2. ขอบเขตที่ตรวจรอบนี้
- เปิด 80/80 route บน deployed พร้อม screenshot ใหม่ทุกหน้า
- ทดสอบ login จริงด้วย U01 master (`superadmin@exa.example.test`) กรอกฟอร์ม+กดเข้าสู่ระบบ
- กรอกฟอร์ม `/help` จริง (หัวข้อ+รายละเอียด)
- คลิก/นำทางจริงผ่าน browser

**ยังไม่ได้ตรวจ:** ส่ง `/help` จนสร้าง ticket ใหม่, CRUD เต็ม flow ทุกฟอร์ม, contrast แบบแนบรายงานวัด, screen reader, keyboard เต็ม flow, zoom 200%, cross-browser

## 3. ปัญหาที่พบ (เรียงความรุนแรง)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|
| CORE-UX-P1-2026-12-23 | S1 Blocker | `/` (dashboard) หลัง login U01 master | กรอก login U01 แล้วกดเข้าสู่ระบบ → redirect ไป `/` แสดง "This page couldn’t load" ซ้ำได้ 2 ครั้ง (`screenshots/_evidence__login-filled-master.png`, `_evidence__login-submit-error.png`, `_evidence__home-error-u01.png`, `_evidence__home-error-u01-repeat.png`) แต่หน้าอื่นของ U01 ใช้งานได้ | ผู้ใช้ล็อกอินแล้วต้องเข้า dashboard ได้ | login ด้วย `superadmin@exa.example.test` แล้วดู `/` |
| CORE-UX-P2-2026-12-23 | S2 Major | `/settings` สำหรับ U01 master | แสดง "This page couldn’t load" (`screenshots/_evidence__settings-error-u01.png`) | หน้า settings ต้องเปิดได้ | login U01 แล้วเข้า `/settings` |
| CORE-UX-03 (เดิม) | S3 Minor | `/expenses/1/wht53`, `/inventory/edit/1`, `/invoices/preview/19`, `/invoices/wht50/19`, `/quotations/edit/1` | 404/ไม่สมบูรณ์เมื่อ id ไม่มีข้อมูล (`screenshots/expenses__1__wht53.png`, `screenshots/inventory__edit__1.png`, `screenshots/invoices__preview__19.png`, `screenshots/invoices__wht50__19.png`, `screenshots/quotations__edit__1.png`) | ควรมี not-found state สม่ำเสมอ | เปิด route ด้วย id ที่ไม่มี |
| CORE-UX-04 (เดิม) | S3 Minor | `/inventory` | คลังว่าง "The Warehouse is Empty" ทำให้ทดสอบ flow แก้ไขสินค้าไม่ได้ (`screenshots/inventory.png`) | ต้องมีข้อมูลทดสอบหรือ empty state ที่พาไปสร้างได้ชัดเจน | เปิด `/inventory` |
| CORE-UX-06 (เดิม) | S2 Major (ค้างยืนยัน) | sidebar/ป้ายหมวด | รอบก่อนอ้าง contrast ต่ำกว่า AA แต่ **ไม่มีไฟล์รายงานการวัดแนบในเครื่อง**; โครงสร้างป้ายหมวดตรง CODE (`components/Sidebar.tsx` ใช้ `text-xs text-slate-500 opacity-40`, `lib/module-registry.ts`) | WCAG 1.4.3 ≥4.5:1 | วัด contrast จริงและแนบหลักฐาน |

## 4. สิ่งที่ผ่าน (ยืนยันรอบนี้)
- Login U01 master กรอกจริง+submit สำเร็จ (session ถูกต้อง) — หลักฐาน `_evidence__help-u01-loggedin.png`
- `/help` มีฟอร์มจริง กรอกได้ — `_evidence__help-form-filled.png`, `screenshots/help.png`
- Not-found state ใช้งานได้: `/invoices/edit/19`, `/payments/edit/1`, `/payments/print/1`, `/contacts/edit/3`
- `/admin/members`, `/admin/groups` โหลดรายการได้
- Terms/Privacy/Legal/Help เปิดได้
- สวีป 80 route มี screenshot หลักฐานครบ (`screenshots/`)

## 5. ต้องแก้ก่อนรับงาน
1. **แก้ `/` dashboard ให้โหลดได้สำหรับ U01 master** (S1)
2. **แก้ `/settings` ให้โหลดได้สำหรับ U01 master** (S2) — ตรวจ error log/ข้อมูล company ของ user นี้
3. ทำ not-found state ให้สม่ำเสมอสำหรับ route detail ที่ id ไม่มี
4. วัด contrast จริงและแนบหลักฐาน (หรือแก้สีตามโค้ด)

## หมายเหตุ
- การสวีป 80 หน้า (screenshots หลัก) ทำใน session `admin@mbsuite.app` ที่ active อยู่; การทดสอบ master U01 ทำแยก tab และพบ P1/P2 เฉพาะ U01
- ไม่ได้กดส่งฟอร์ม `/help` เพื่อไม่สร้าง ticket ซ้ำซ้อน
