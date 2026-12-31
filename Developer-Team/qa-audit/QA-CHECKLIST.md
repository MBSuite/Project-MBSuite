# 📋 Master QA Audit Checklist — MBSuite (9 เว็บแอปพลิเคชัน)

> **อัปเดตล่าสุด:** 2026-12-13 00:49:33 +07:00
> **วิธีใช้เมื่อโควตาอัลหมด:** ดูตารางสรุปด้านล่างว่าแอปไหน/หน้าไหนยังเป็น `⬜` หรือ `🔄` แล้วรัน `python3 Developer-Team/qa-audit/qa_audit.py next` เพื่อทำต่อจากจุดเดิมโดยไม่ซ้ำซ้อน
> **OWASP Level 2 (ทั้งระบบ):** ดูภาพรวม/เกณฑ์/dispatch ที่ `Developer-Team/qa-audit/OWASP-LEVEL2-SYSTEM-OVERVIEW.md` (เป้าหมาย: ทุกโมดูลผ่าน Level 2 พร้อมหลักฐาน)

## 1. ภาพรวมทั้ง 9 แอป

| # | รหัส | แอปพลิเคชัน | ธุรกิจ | สถานะ | หน้าเว็บ (เสร็จ/ทั้งหมด) | ภารกิจที่ตรวจแล้ว | URL ที่ตรวจ | รายงานละเอียด |
|---|---|---|---|---|---|---|---|---|
| 1 | `core` | Micro-Business-Suite (Core) | ระบบบัญชีกลาง / SME | 🔄 in_progress | 4/75 | 3 | `https://micro-business-suite.vercel.app/` | [core-UX-AUDIT.md](reports/core-UX-AUDIT.md) |
| 2 | `fnb` | Micro-Business-FNB | ร้านอาหาร (QR/โต๊ะ/ครัว/แคชเชียร์) | 🔄 in_progress | 13/26 | 5 | `https://micro-business-fnb.vercel.app/` | [fnb-UX-AUDIT.md](reports/fnb-UX-AUDIT.md) |
| 3 | `hotel` | Micro-Business-Hotel | โรงแรม (ห้องพัก/จอง/แม่บ้าน) | 🔄 in_progress | 9/15 | 2 | `https://micro-business-hotel.vercel.app/` | [hotel-UX-AUDIT.md](reports/hotel-UX-AUDIT.md) |
| 4 | `pharmacy` | Micro-Business-Pharmacy | ร้านขายยา (GPP/สต็อก/จ่ายยา) | 🔄 in_progress | 10/14 | 2 | `https://micro-business-pharmacy.vercel.app/` | [pharmacy-UX-AUDIT.md](reports/pharmacy-UX-AUDIT.md) |
| 5 | `rental` | Micro-Business-Rental | ห้องเช่า + คอนโด (สัญญา/ค่าเช่า/ซ่อม) | 🔄 in_progress | 8/16 | 3 | `https://micro-business-rental.vercel.app/` | [rental-UX-AUDIT.md](reports/rental-UX-AUDIT.md) |
| 6 | `retail` | Micro-Business-Retail | ร้านโชวห่วย / POS | 🔄 in_progress | 10/12 | 2 | `https://micro-business-retail.vercel.app/` | [retail-UX-AUDIT.md](reports/retail-UX-AUDIT.md) |
| 7 | `service` | Micro-Business-Service | เต็นท์รถ / งานบริการ | ✅ done | 10/10 | 2 | `https://micro-business-service.vercel.app/` | [service-UX-AUDIT.md](reports/service-UX-AUDIT.md) |
| 8 | `admin` | Micro-Business-Admin | ศูนย์ควบคุมภายใน (Internal Admin) | 🔄 in_progress | 9/14 | 2 | `https://micro-business-admin.vercel.app/` | [admin-UX-AUDIT.md](reports/admin-UX-AUDIT.md) |
| 9 | `devsite` | MBSuite.Dev | เว็บเอกสาร / โบชัวแนะนำสินค้า | ✅ done | 1/1 | 0 | `https://mbsuite.vercel.app/` | [devsite-UX-AUDIT.md](reports/devsite-UX-AUDIT.md) |

**ความคืบหน้ารวม:** `74/183` หน้า (40.4%) · บันทึกผลภารกิจแล้ว `21` รายการ

---

## 2. เช็คลิสต์รายหน้าแยกตามแอป

### 🔄 Micro-Business-Suite (Core) (`core`) — 4/75 หน้า

- [x] ✅ `/` — ตรวจหน้าแรก + #features + #modules แล้ว
- [ ] ⬜ `/accounting/reconciliation`
- [ ] ⬜ `/admin/backup`
- [ ] ⬜ `/admin/bridge-link-management`
- [ ] ⬜ `/admin/bridge-sync`
- [ ] ⛔ `/admin/coa` — Blocker: กดแล้วเด้งกลับ / เงียบๆ ไม่มีแจ้งเตือน
- [ ] ⬜ `/admin/company`
- [ ] ⬜ `/admin/customers`
- [ ] ⬜ `/admin/groups`
- [ ] ⬜ `/admin/members`
- [ ] ⬜ `/admin/members/edit/[id]`
- [ ] ⬜ `/admin/members/new`
- [ ] ⬜ `/admin/modules`
- [ ] ⬜ `/admin/permissions`
- [ ] ⬜ `/admin/plugins`
- [ ] ⬜ `/admin/support`
- [ ] ⬜ `/ai`
- [ ] ⬜ `/bank-reconcile`
- [ ] ⬜ `/branches`
- [ ] ⬜ `/calendar`
- [ ] ⬜ `/cash-flow`
- [ ] ⬜ `/contacts`
- [ ] ⬜ `/contacts/edit/[id]`
- [ ] ⬜ `/contacts/new`
- [ ] ⬜ `/crm`
- [ ] ⬜ `/custom-forms`
- [ ] ⬜ `/expenses`
- [ ] ⬜ `/expenses/[id]/wht53`
- [ ] ⬜ `/fb`
- [ ] ⬜ `/hotel`
- [ ] ⬜ `/integrations/delivery`
- [ ] ⬜ `/integrations/ecommerce`
- [ ] ⬜ `/inventory`
- [ ] ⬜ `/inventory/categories`
- [ ] ⬜ `/inventory/edit/[id]`
- [ ] ⬜ `/inventory/new`
- [ ] ⬜ `/inventory/variants`
- [x] ✅ `/invoices` — เปิดได้ปกติ สถานะว่าง (ไม่รั่วข้ามบริษัท)
- [ ] ⬜ `/invoices/edit/[id]`
- [ ] ⬜ `/invoices/new`
- [ ] ⬜ `/invoices/preview/[id]`
- [ ] ⬜ `/invoices/wht50/[id]`
- [ ] ⬜ `/journals`
- [ ] ⬜ `/journals/new`
- [x] ✅ `/login` — เข้าสู่ระบบด้วยบัญชีสมัครใหม่ได้สำเร็จ
- [ ] ⬜ `/mrp`
- [ ] ⬜ `/offline`
- [ ] ⬜ `/payments`
- [ ] ⬜ `/payments/edit/[id]`
- [ ] ⬜ `/payments/new`
- [ ] ⬜ `/payments/print/[id]`
- [ ] ⬜ `/payroll`
- [ ] ⬜ `/pharmacy`
- [ ] ⬜ `/pos`
- [ ] ⬜ `/profile`
- [ ] ⬜ `/promotions`
- [ ] ⬜ `/quotations`
- [ ] ⬜ `/quotations/[id]/preview`
- [ ] ⬜ `/quotations/edit/[id]`
- [ ] ⬜ `/quotations/new`
- [ ] ⬜ `/receipts`
- [ ] ⛔ `/recurring` — Blocker: บัญชีที่สมัครเปิดบริษัทใหม่ได้สิทธิ์ไม่ถึง Admin เข้าหน้านี้ไม่ได้
- [x] ✅ `/register` — ตรวจหน้าลงทะเบียนแล้ว (มี Friction ปุ่ม/หัวข้อ)
- [ ] ⬜ `/register/promote`
- [ ] ⬜ `/rental`
- [ ] ⬜ `/reports/employee-sales`
- [ ] ⬜ `/reports/profit-loss`
- [ ] ⬜ `/reports/sales-analytics`
- [ ] ⬜ `/service`
- [ ] ⬜ `/services`
- [ ] ⛔ `/settings` — Blocker: กดไอคอนเฟืองแล้วเด้งกลับ / เงียบๆ ไม่มีแจ้งเตือน
- [ ] ⬜ `/settings/patterns`
- [ ] ⬜ `/tax-reports`
- [ ] ⬜ `/vouchers`
- [ ] ⬜ `/vouchers/new`

### 🔄 Micro-Business-FNB (`fnb`) — 13/26 หน้า

- [x] ✅ `/` — ตรวจหน้าแรกแล้ว (ชัด แต่ไม่มีปุ่มสมัครเปิดร้านใหม่)
- [x] ✅ `/customer/login` — ตรวจคลิกจริงครบแล้ว (2026-12-12)
- [ ] ⬜ `/customer/orders`
- [ ] ⬜ `/customer/register`
- [x] ✅ `/login` — ตรวจหน้าล็อกอินแล้ว (แจ้ง error ชัดเมื่อรหัสผิด)
- [ ] ⬜ `/menu/[tableId]`
- [x] ✅ `/order` — ตรวจคลิกจริงครบแล้ว (2026-12-12)
- [ ] ⬜ `/receipt/[id]`
- [x] ✅ `/register` — สมัครร้านกาแฟใหม่สำเร็จ และเข้าสู่ระบบอัตโนมัติได้
- [ ] ⬜ `/staff/bills/merge`
- [ ] ⛔ `/staff/cashier` — Blocker: กด + สั่งอาหารให้ลูกค้า แล้วขึ้น 'ยังไม่มีเมนูในร้านนี้'
- [ ] ⬜ `/staff/customers`
- [x] ✅ `/staff/dashboard` — ตรวจแล้ว (เมนูซ้าย 15 รายการ, อีเมลยาวล้นขอบ)
- [ ] ⬜ `/staff/expenses`
- [ ] ⬜ `/staff/ingredients`
- [x] ✅ `/staff/kitchen` — เปิดดูคิวได้ (ไฟสถานะ เชื่อมต่อสด ชัด)
- [ ] ⬜ `/staff/manager/daily`
- [ ] ⬜ `/staff/manager/monthly`
- [x] ✅ `/staff/products` — สร้างเมนู ลาเต้เย็น ได้ (หลังบันทึกเด้งไปหน้าระบุสูตร)
- [x] ✅ `/staff/recipes` — เปิดป๊อปอัปใส่สูตรทั้งที่ยังไม่มีวัตถุดิบ
- [x] ✅ `/staff/reports` — ตรวจคลิกจริงครบแล้ว (2026-12-12)
- [ ] ⛔ `/staff/server` — Blocker: กด + สั่งอาหารให้ลูกค้า แล้วขึ้น 'ยังไม่มีเมนูในร้านนี้' และโต๊ะว่าง
- [x] ✅ `/staff/settings` — แยก 6 แท็บชัด
- [x] ✅ `/staff/tables` — สร้างโต๊ะ T01 ได้ แต่ต้องรีโหลดหน้าถึงจะโผล่
- [ ] ⬜ `/staff/tables/[id]/print`
- [x] ✅ `/staff/users` — จัดการสิทธิ์ง่าย 1 คลิก

### 🔄 Micro-Business-Hotel (`hotel`) — 9/15 หน้า

- [x] ✅ `/` — ตรวจหน้าแรกแล้ว (3 วินาทีชัด แต่ขาดลิงก์สมัคร)
- [x] ✅ `/login` — เข้าสู่ระบบด้วยบัญชีใหม่ได้สำเร็จ (ต้องกรอกรหัสโรงแรมเอง)
- [ ] ⬜ `/menu/[tableId]`
- [ ] ⬜ `/receipt/[id]`
- [x] ✅ `/register` — สมัครเปิดโรงแรมใหม่สำเร็จ ได้รหัส RZASMNE
- [x] ✅ `/staff/dashboard` — ตรวจแล้ว (คำว่า มีผู้เข้าพัก/กำลังเข้าพัก คล้ายกัน)
- [ ] ⬜ `/staff/products`
- [ ] ⬜ `/staff/reports`
- [x] ✅ `/staff/settings` — ตรวจแล้ว (Friction: ข้อความปนร้านอาหาร 'หมวดหมู่เมนู/ข้อมูลร้าน')
- [ ] ⬜ `/staff/tables`
- [ ] ⬜ `/staff/tables/[id]/print`
- [x] ✅ `/staff/users` — ตรวจแล้ว (Friction: ข้อความปนร้านอาหาร 'แม่ครัว/แคชเชียร์')
- [x] ✅ `/staff/rooms` — เพิ่มห้อง 101 และยืนยันสถานะกลับมาว่างหลังแม่บ้านทำเสร็จ
- [x] ✅ `/staff/bookings` — จอง->เช็กอิน->เช็กเอาต์ (กดซ้ำไม่พัง, Friction: ยอดรวมไม่คำนวณเอง)
- [x] ✅ `/staff/housekeeping` — งานแม่บ้านอัตโนมัติ->เริ่มทำ->เสร็จแล้ว (กดซ้ำไม่พัง)

### 🔄 Micro-Business-Pharmacy (`pharmacy`) — 10/14 หน้า

- [x] ✅ `/` — ตรวจหน้าแรกแล้ว (3 ปุ่มชัดมาก Delight)
- [ ] ⬜ `/login`
- [x] ✅ `/owner/dashboard` — ตรวจแล้ว (ทางลัด 4 ปุ่มชัด)
- [x] ✅ `/owner/login` — เข้าสู่ระบบเจ้าของร้านสำเร็จ
- [ ] ⬜ `/receipt/[id]`
- [x] ✅ `/register` — สมัครเปิดร้านใหม่สำเร็จ ได้รหัสร้าน R9VH4HU
- [x] ✅ `/staff/dashboard` — ตรวจแล้ว (แสดงใบสั่งยารอตรวจและล็อตใกล้หมดอายุอัตโนมัติ)
- [ ] ⬜ `/staff/login`
- [x] ✅ `/staff/products` — สร้างยาได้หลังไปสร้างหมวดหมู่ก่อน (Blocker: ช่องหมวดหมู่ว่างไม่บอกผู้ใช้)
- [ ] ⬜ `/staff/reports`
- [x] ✅ `/staff/settings` — ตรวจ 4 แท็บและเพิ่มหมวดหมู่สำเร็จ
- [x] ✅ `/staff/users` — ตรวจหน้าบุคลากรแล้ว
- [x] ✅ `/staff/prescriptions` — เห็นยาใน dropdown แต่ราคาไม่ดึงมาอัตโนมัติ (บันทึกเป็น 0 บาท)
- [x] ✅ `/staff/stock-batches` — รับเข้าล็อต LOT-2026-01 และวันหมดอายุสำเร็จ

### 🔄 Micro-Business-Rental (`rental`) — 8/16 หน้า

- [x] ✅ `/` — ตรวจหน้าแรกแล้ว (ชัดใน 3 วินาที)
- [ ] ⛔ `/login` — รอพี่ฆังล็อกอินเพื่อเข้าตรวจ P0 F-01 modal
- [ ] ⬜ `/menu/[tableId]`
- [ ] ⬜ `/receipt/[id]`
- [ ] ⬜ `/register`
- [x] ✅ `/staff/assets` — ตรวจแล้ว (Friction: มีตัวเลือก 'ห้องธรรมชาติ', ไม่มีช่องค้นหา)
- [x] ✅ `/staff/contracts` — ตรวจแล้ว (Friction: ช่องทรัพย์สินว่าง ไม่มีคำแนะนำ)
- [x] ✅ `/staff/dashboard` — ตรวจแล้ว (Friction: การ์ดว่างไม่มีทางลัด)
- [x] ✅ `/staff/maintenance` — ตรวจแล้ว (แท็บสถานะครบ, ฟอร์มไม่มี hint)
- [ ] ⬜ `/staff/products`
- [x] ✅ `/staff/rents` — ตรวจ P0 F-01 modal แล้ว (มี Friction ป้ายฟิลด์/ปุ่มโหลดซ้ำ)
- [ ] ⬜ `/staff/reports`
- [x] ✅ `/staff/settings` — ตรวจแล้ว (Friction: ข้อความปนร้านอาหาร 'หมวดหมู่เมนู')
- [ ] ⬜ `/staff/tables`
- [ ] ⬜ `/staff/tables/[id]/print`
- [x] ✅ `/staff/users` — ตรวจแล้ว (Friction: ข้อความปนร้านอาหาร 'แม่ครัว/แคชเชียร์')

### 🔄 Micro-Business-Retail (`retail`) — 10/12 หน้า

- [x] ✅ `/` — ตรวจหน้าแรกแล้ว (3 วินาทีชัด แต่ขาดปุ่มสมัครแยก)
- [x] ✅ `/login` — เข้าสู่ระบบได้ (Friction: ค้างโครงร่างว่าง ต้องรีเฟรช)
- [ ] ⬜ `/receipt/[id]`
- [x] ✅ `/register` — สมัครเปิดร้านใหม่สำเร็จ ได้รหัสร้าน RHUP5GM
- [x] ✅ `/staff/dashboard` — ตรวจแล้ว (ตัวเลขสินค้า/สต็อกอัปเดตตามจริง)
- [ ] ⛔ `/staff/pos` — Blocker: กดชำระเงิน (เงินสด/QR) ขึ้น 'เกิดข้อผิดพลาดในการบันทึกการชำระเงิน'
- [x] ✅ `/staff/products` — สร้างสินค้าได้หลังไปสร้างหมวดหมู่ที่ตั้งค่าก่อน
- [x] ✅ `/staff/reports` — ตรวจแล้ว (ยอดขาย ฿0.00 เพราะ POS ชำระไม่ผ่าน)
- [x] ✅ `/staff/settings` — ตรวจครบ 4 แท็บและเพิ่มหมวดหมู่สำเร็จ
- [x] ✅ `/staff/stock` — รับเข้าสต็อก +20 ชิ้นสำเร็จ (Delight)
- [x] ✅ `/staff/users` — ตรวจหน้าพนักงานแล้ว
- [x] ✅ `/staff/promotions` — ตรวจแล้ว (มีหมายเหตุยังไม่ผูกคำนวณยอดขายอัตโนมัติ)

### ✅ Micro-Business-Service (`service`) — 10/10 หน้า

- [x] ✅ `/` — ตรวจหน้าแรกแล้ว (3 วินาทีชัด แต่ขาดปุ่มสมัครโดยตรง)
- [x] ✅ `/login` — เข้าสู่ระบบได้ (Friction: ไม่มีตัวหมุนโหลดตอนกด)
- [x] ✅ `/register` — สมัครเปิดร้านใหม่สำเร็จ ได้รหัสร้าน RJVAFUK
- [x] ✅ `/staff/bookings` — สร้างนัดหมายได้ (Friction: สถานะขึ้น pending)
- [x] ✅ `/staff/contracts` — สร้างเอกสารและการต่ออายุสำเร็จ (Delight)
- [x] ✅ `/staff/dashboard` — ตรวจแล้ว (เมนูซ้ายไม่มี รายการบริการ)
- [x] ✅ `/staff/products` — สร้างบริการได้หลังไปสร้างหมวดหมู่ก่อน (Blocker: ช่องหมวดหมู่ว่างไม่บอกผู้ใช้)
- [x] ✅ `/staff/reminders` — แจ้งเตือนต่ออายุรวมอัตโนมัติ (Delight)
- [x] ✅ `/staff/settings` — ตรวจครบ 3 แท็บและเพิ่มหมวดหมู่สำเร็จ
- [x] ✅ `/staff/users` — ตรวจหน้าทีมงานแล้ว

### 🔄 Micro-Business-Admin (`admin`) — 9/14 หน้า

- [x] ✅ `/` — เข้าสู่ระบบได้และตรวจหน้า Login แล้ว
- [x] ✅ `/admin` — ตรวจ Admin Dashboard แล้ว (4 การ์ด + Quick Stats)
- [x] ✅ `/admin/licenses` — ตรวจแล้ว (Friction: ตารางล้นขวา + ป้าย Active ขัดกับ หมดอายุแล้ว)
- [x] ✅ `/admin/licenses/[id]` — ตรวจหน้ารายละเอียด License แล้ว (อ่านง่าย)
- [x] ✅ `/admin/licenses/issue` — ตรวจหน้าออก License แล้ว (Friction: ราคา 699 vs 500)
- [x] ✅ `/admin/merchant-lines` — ตรวจแล้ว (Friction: ตารางล้นขวา + ศัพท์เทคนิค)
- [x] ✅ `/admin/permissions` — ตรวจแล้ว (พอดีจอ อ่านง่าย Delight)
- [x] ✅ `/admin/shops` — ตรวจแล้ว (Friction: ปุ่ม Actions ขอบขวาถูกตัด)
- [ ] ⬜ `/admin/shops/[id]/edit`
- [ ] ⬜ `/admin/shops/create`
- [x] ✅ `/admin/users` — ตรวจแล้ว (Friction: ตารางล้นขวา)
- [ ] ⬜ `/admin/users/[id]/edit`
- [ ] ⬜ `/admin/users/create`
- [ ] ⬜ `/login`

### ✅ MBSuite.Dev (`devsite`) — 1/1 หน้า

- [x] ⏭️ `/` — ไม่ต้องตรวจตามคำสั่งพี่ฆัง
