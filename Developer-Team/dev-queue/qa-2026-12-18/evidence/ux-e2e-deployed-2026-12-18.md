# UX/E2E deployed audit (browser จริง) — 2026-12-18

หลักฐานประกอบ F-02 + T-03 (ตามคำสั่งพี่ฆัง 2026-12-18: ทำ browser UX audit จริงแล้วปิดงาน)

## สภาพแวดล้อม
- Browser ในแอป OpenCode desktop (Chromium), เครื่องนี้, 2026-12-18
- Deployed aliases: `micro-business-{suite,admin,fnb,hotel,pharmacy,rental,retail,service}.vercel.app`
- Screenshots (local เท่านั้น; `*.png` ถูก gitignore): `ux-suite-dashboard.png`, `ux-fnb-dashboard.png`, `ux-admin-dashboard.png` อยู่ที่ `qa-2026-12-18/evidence/`

## Login (คลิก/กรอกจริงใน browser)
| App | บัญชีทดสอบ | ผล |
|---|---|---|
| Suite | `admin@mbsuite.app` / `admin123` | ✅ เข้า dashboard ได้ |
| Admin | `admin@mbsuite.app` / `admin123` | ✅ เข้า `/admin` ได้ |
| FNB | `qa.test.fnb.1797108810902@example.com` | ✅ เข้า `/staff/dashboard` ได้ |
| Hotel | `qa.test.hotel...` + รหัสโรงแรม | ✅ |
| Pharmacy | `qa.test.pharm...` + รหัสร้าน `RYTZ5YJ` (`/owner/login`) | ✅ |
| Rental / Retail / Service | `qa.test.{rental,retail,service}...` + รหัสร้าน | ✅ |

หมายเหตุ: `/login` ของ Pharmacy เป็นหน้าเลือกช่องทาง (owner/staff) ไม่มีฟอร์มเอง — ต้องเข้า `/owner/login` หรือ `/staff/login` ก่อน

## Route walk (ทุกเมนูหลักที่ sidebar ลิงก์, ไม่มี 4xx/5xx/error overlay)
- **Suite 28 หน้า**: `/`, quotations, invoices, recurring, receipts, sales-analytics, expenses, payroll, vouchers, journals, bank-reconcile, mrp, inventory, services, admin/coa, contacts, custom-forms, tax-reports, profit-loss, cash-flow, admin/{members,groups,modules,backup,customers,company,plugins}, profile
- **FNB 15 หน้า**: dashboard, server, kitchen, cashier, tables, products, ingredients, recipes, reports, manager/daily, manager/monthly, expenses, users, customers, settings (2 หน้ารอบแรก timeout ชั่วคราว แล้วโหลดผ่านเมื่อลองซ้ำ)
- **Hotel 6 หน้า**: dashboard, rooms, bookings, housekeeping, users, settings
- **Retail 8 หน้า**: dashboard, pos, products, promotions, stock, reports, users, settings
- **Rental 7 หน้า**: dashboard, assets, contracts, rents, maintenance, users, settings
- **Service 7 หน้า**: dashboard, bookings, contracts, reminders, users, settings, products
- **Pharmacy 5 หน้า**: owner/dashboard, staff/{products,users,settings,dashboard}
- **Admin 6 หน้า**: admin, merchant-lines, licenses, users, shops, permissions

## Create-flow smoke (สร้างจริงบน deployed test data)
| App | flow | ผล |
|---|---|---|
| Retail | + เพิ่มสินค้า (`QA UX Product 2026-12-18` / SKU `QA-UX-1218`) | ✅ ปรากฏในรายการหลัง reload |
| Hotel | + เพิ่มห้อง (`QA-202` Deluxe 750, `QA-203` Standard 450) | ✅ 2 ห้องในรายการ |
| Rental | + เพิ่มทรัพย์สิน (`QA-RM-301`, ห้องธรรมชาติ, 1200) | ✅ ปรากฏหลัง reload |
| Service | สร้างหมวดหมู่ `QA Category` ที่ settings → + เพิ่มบริการ `QA Service 2026-12-18` | ✅ (ต้องสร้างหมวดหมู่ก่อน) |
| FNB | + เพิ่มเมนู `QA UX Menu 2026-12-18` (หมวด ข้าว, 120) | ✅ |
| Pharmacy | สร้างหมวดหมู่ `QA Category` ที่ settings → + เพิ่มรายการยา `QA Paracetamol 500` (15) | ✅ (ต้องสร้างหมวดหมู่ก่อน) |
| Suite | `/admin/customers` → สร้างลูกค้า `QA UX Company 2026-12-18` | ✅ (แต่เป็น `window.prompt()` — prompt text: "ชื่อบริษัทลูกค้า (create พร้อม trial 30 วัน):") |

## Findings (ยืนยันซ้ำได้จาก browser)
1. 🟠 **/admin/customers ใช้ `window.prompt()`** สร้างบริษัท ไม่มีฟอร์ม/validation (F-02 เดิม) — ยืนยันสด
2. 🟠 **Service/Pharmacy**: กด "+ เพิ่ม..." เปิดฟอร์มได้ แต่ถูกบล็อกเพราะยังไม่มีหมวดหมู่ ต้องไปสร้างที่ settings ก่อน (ข้อความบอกชัด แต่เป็น friction หลายคลิก) — ยังไม่มี deep-link จากฟอร์มไปหน้าสร้างหมวดหมู่
3. 🟡 FNB 2 หน้า timeout ชั่วคราว (15s/60s) ตอน navigate ครั้งแรก แต่โหลดผ่านเมื่อลองซ้ำ — ควรจับตาเรื่อง performance
4. ℹ️ Admin "Quick Stats" แสดง `…` (Total Users / Active Licenses) ไม่โหลดค่า — หน้านี้อ่านได้แต่ stats ไม่ขึ้น

## ขอบเขตที่ไม่ครอบคลุม (ตามจริง)
- ไม่ได้กดทุกปุ่ม ทุก modal ทุก role (เช่น staff/cashier/kitchen role แยก) ทุก state — ครอบเฉพาะ route หลัก + flow critical ที่ทำได้ใน browser รอบนี้
- T-03 on-site network resilience (WAN cut, restart/power-loss, conflict resolution, branch CA) ไม่สามารถยืนยันได้จาก browser audit นี้ — พี่ฆังสั่งปิดเพราะไม่มี pilot จริง; ต้องทดสอบหน้างานถ้าจะเปิด pilot
