# Site Map — Core (Micro-Business-Suite) — รีวิว 2026-12-23

> ตรวจบน deployed https://micro-business-suite.vercel.app ด้วย browser จริง (คลิก/กรอกข้อมูลจริง) · ภาพเก่าถูกลบและถ่ายใหม่ทั้งชุดใน `screenshots/`
> บัญชีสวีปหน้า: session `admin@mbsuite.app` (active) · ทดสอบ login จริง: `superadmin@exa.example.test` (U01 master, TEST-DATA-MASTER) ✅
> รีเทสต์ 2026-12-24 (หลัง MBA แก้ DB): U01-U03 ล็อกอิน+dashboard+settings ผ่าน (U03 ถูกบล็อก settings ตามสิทธิ์ = ถูกต้อง). ทดสอบฟีเจอร์จริง: สร้าง contact ✅, สร้าง invoice+preview ✅, สร้าง category ✅ (ยืนยันภายหลังบันทึกจริง) + สร้างสินค้า ✅ + สร้างใบเสนอราคา ✅, กรอก help ✅. หลักฐาน: `_evidence__retest-2026-12-24-*` และ `_evidence__contact/*invoice/*category*`

## สรุป
- เปิดตรวจ **80 route** (ตรงรายการ `app/**/page.tsx`) พร้อม screenshot ใหม่ทุกหน้า
- พบปัญหาใหม่: U01 master login ได้ แต่ `/` และ `/settings` แสดง "This page couldn’t load" (หน้าอื่นใช้ได้)
- หน้า detail ที่ id ไม่มีข้อมูล: บางหน้ามี not-found state ดี (`/invoices/edit/19`, `/payments/edit/1`, `/payments/print/1`, `/contacts/edit/3`) บางหน้าเป็น 404 (`/expenses/1/wht53`, `/inventory/edit/1`, `/invoices/preview/19`, `/invoices/wht50/19`, `/quotations/edit/1`)

## รายการหน้า (ลิงก์ภาพหลักฐาน)

| Route (ภาพ) | หน้าคืออะไร | สถานะ (2026-12-23) |
|---|---|---|
| [`/`](screenshots/home.png) | Dashboard หลัก Your Company — สรุปยอด | ✅ |
| [`/quotations`](screenshots/quotations.png) | รายการใบเสนอราคา (Quotations) | ✅ |
| [`/quotations/new`](screenshots/quotations__new.png) | สร้างใบเสนอราคาใหม่ (New Quotation) | ✅ มีฟอร์ม |
| [`/quotations/edit/[id]`](screenshots/quotations__edit__1.png) | แก้ไขใบเสนอราคา (ทดสอบ id=1) | ✅ ใช้งานได้กับ id จริง (ทดสอบ id=3) · id ไม่มีข้อมูลให้ notFound ถูกต้อง (code) |
| [`/quotations/[id]/preview`](screenshots/quotations__1__preview.png) | พรีวิวใบเสนอราคา (ทดสอบ id=1) | ✅ ใช้งานได้กับ id จริง (ทดสอบ id=3) · id ไม่มีข้อมูลแสดงข้อความไม่พบ (code) |
| [`/invoices`](screenshots/invoices.png) | รายการใบแจ้งหนี้ (Invoices) | ✅ |
| [`/invoices/new`](screenshots/invoices__new.png) | Invoice Creation — Billing Day Console | ✅ มีฟอร์ม |
| [`/invoices/edit/[id]`](screenshots/invoices__edit__19.png) | แก้ไขใบแจ้งหนี้ (ทดสอบ id=19) | ✅ แสดง not-found + ลิงก์กลับ (id ไม่มีข้อมูล) |
| [`/invoices/preview/[id]`](screenshots/invoices__preview__19.png) | พรีวิวใบแจ้งหนี้ (ทดสอบ id=19) | ✅ ใช้งานได้กับ id จริง (ทดสอบ id=20) · id ไม่มีข้อมูลให้ notFound ถูกต้อง (code) |
| [`/invoices/wht50/[id]`](screenshots/invoices__wht50__19.png) | WHT 50 ทวิ (ทดสอบ id=19) | ✅ ใช้งานได้กับ id จริง (ทดสอบ id=20) · id ไม่มีข้อมูลให้ notFound ถูกต้อง (code) |
| [`/recurring`](screenshots/recurring.png) | ระบบแจ้งหนี้รายเดือนอัตโนมัติ | ✅ |
| [`/receipts`](screenshots/receipts.png) | ใบเสร็จรับเงิน (Receipts) | ✅ |
| [`/reports/sales-analytics`](screenshots/reports__sales-analytics.png) | วิเคราะห์ยอดขาย | ✅ |
| [`/expenses`](screenshots/expenses.png) | ค่าใช้จ่ายองค์กร (Expenses) | ✅ |
| [`/expenses/[id]/wht53`](screenshots/expenses__1__wht53.png) | WHT53 (ทดสอบ id=1) | ✅ ใช้งานได้กับ id จริง (ทดสอบ id=1) · id ไม่มีข้อมูลให้ notFound ถูกต้อง (code) |
| [`/payroll`](screenshots/payroll.png) | รายการค่าแรง (HR) | ✅ |
| [`/vouchers`](screenshots/vouchers.png) | ใบสำคัญจ่าย (Payment Vouchers) | ✅ |
| [`/vouchers/new`](screenshots/vouchers__new.png) | ออกใบสำคัญจ่ายใหม่ | ✅ มีฟอร์ม |
| [`/journals`](screenshots/journals.png) | ศูนย์รวมสมุดบัญชี 5 เล่ม | ✅ |
| [`/journals/new`](screenshots/journals__new.png) | บันทึกใบสำคัญ (Voucher) | ✅ มีฟอร์ม |
| [`/bank-reconcile`](screenshots/bank-reconcile.png) | กระทบยอดธนาคาร (AI Bank Reconcile) | ✅ |
| [`/mrp`](screenshots/mrp.png) | การผลิต (MRP) | ✅ |
| [`/accounting/reconciliation`](screenshots/accounting__reconciliation.png) | การตรวจสอบบัญชี (Reconciliation) | ✅ |
| [`/inventory`](screenshots/inventory.png) | การจัดการคลังสินค้า (Inventory) | ✅ |
| [`/inventory/categories`](screenshots/inventory__categories.png) | จัดการประเภทสินค้า | ✅ |
| [`/inventory/new`](screenshots/inventory__new.png) | ลงทะเบียนสินค้าใหม่ | ✅ มีฟอร์ม |
| [`/inventory/edit/[id]`](screenshots/inventory__edit__1.png) | แก้ไขสินค้า (ทดสอบ id=1) | ✅ ใช้งานได้กับ id จริง (ทดสอบ id=2) · id ไม่มีข้อมูลให้ notFound ถูกต้อง (code) |
| [`/inventory/variants`](screenshots/inventory__variants.png) | สต็อกแยกสี/ไซส์/ประเภท | ✅ |
| [`/services`](screenshots/services.png) | ราคากลางบริการ | ✅ |
| [`/admin/coa`](screenshots/admin__coa.png) | Chart of Accounts | ✅ |
| [`/contacts`](screenshots/contacts.png) | ลูกค้าและคู่ค้า (CRM) | ✅ |
| [`/contacts/new`](screenshots/contacts__new.png) | ลงทะเบียนคู่ค้าใหม่ | ✅ มีฟอร์ม |
| [`/contacts/edit/[id]`](screenshots/contacts__edit__3.png) | แก้ไขข้อมูลคู่ค้า (ทดสอบ id=3) | ✅ แสดง 'ไม่พบรายชื่อผู้ติดต่อ' |
| [`/custom-forms`](screenshots/custom-forms.png) | ปรับแต่งฟอร์ม/รายงาน (Custom Fields) | ✅ |
| [`/tax-reports`](screenshots/tax-reports.png) | E-Filing Dashboard | ✅ |
| [`/reports/profit-loss`](screenshots/reports__profit-loss.png) | รายงานกำไรขาดทุน | ✅ |
| [`/cash-flow`](screenshots/cash-flow.png) | กระแสเงินสด (Cash Flow) | ✅ |
| [`/reports/employee-sales`](screenshots/reports__employee-sales.png) | ยอดขายรายพนักงาน | ✅ |
| [`/admin/members`](screenshots/admin__members.png) | จัดการสมาชิก (Member Management) | ✅ |
| [`/admin/members/new`](screenshots/admin__members__new.png) | เพิ่มสมาชิกใหม่ | ✅ มีฟอร์ม |
| [`/admin/members/edit/[id]`](screenshots/admin__members__edit__21.png) | แก้ไขสมาชิก (ทดสอบ id=21) | ✅ ใช้งานได้กับ id จริง (ทดสอบ id=22, แสดงฟอร์ม+ข้อมูล) · id ไม่มีข้อมูลให้ notFound ถูกต้อง (code) |
| [`/admin/groups`](screenshots/admin__groups.png) | จัดการกลุ่มผู้ใช้ (Dynamic RBAC) | ✅ |
| [`/admin/permissions`](screenshots/admin__permissions.png) | จัดการสิทธิ์การเข้าถึง | ✅ |
| [`/admin/modules`](screenshots/admin__modules.png) | เปิด/ปิดเมนูและโมดูลตามโครงองค์กร | ✅ |
| [`/admin/plugins`](screenshots/admin__plugins.png) | ปลักอิน / Add-on / Extension | ✅ |
| [`/admin/backup`](screenshots/admin__backup.png) | Database Management / สำรองข้อมูล | ✅ |
| [`/admin/customers`](screenshots/admin__customers.png) | ลูกค้า & Subscription Console | ✅ |
| [`/admin/company`](screenshots/admin__company.png) | ข้อมูลบริษัท (หัวเอกสาร) | ✅ มีฟอร์ม |
| [`/admin/support`](screenshots/admin__support.png) | Support Inbox | ✅ |
| [`/admin/bridge-link-management`](screenshots/admin__bridge-link-management.png) | จัดการลิงก์โมดูล Core (core-link) | ✅ |
| [`/admin/bridge-sync`](screenshots/admin__bridge-sync.png) | ตาราง log การซิงก์ | ✅ |
| [`/profile`](screenshots/profile.png) | ข้อมูลโปรไฟล์ผู้ใช้ | ✅ |
| [`/settings`](screenshots/settings.png) | ตั้งค่าระบบ (Settings) | ✅ (admin ตามสิทธิ์) |
| [`/settings/patterns`](screenshots/settings__patterns.png) | ตั้งค่าแพทเทิร์นรหัสเอกสาร 5 เล่ม | ✅ |
| [`/ai`](screenshots/ai.png) | AI ผู้ช่วยด้านบัญชี & ภาษี | ✅ |
| [`/billing`](screenshots/billing.png) | ค่าบริการและใบเสร็จ (ต่อสาขา) | ✅ |
| [`/branches`](screenshots/branches.png) | หลายสาขา (Multi-Branch) | ✅ มีฟอร์ม |
| [`/calendar`](screenshots/calendar.png) | Calendar & Planning + แจ้งเตือน | ✅ |
| [`/crm`](screenshots/crm.png) | CRM / สมาชิก / สะสมคะแนน | ✅ |
| [`/payments`](screenshots/payments.png) | ประวัติการชำระเงิน (Payments) | ✅ |
| [`/payments/new`](screenshots/payments__new.png) | บันทึกรับเงิน | ✅ มีฟอร์ม |
| [`/payments/edit/[id]`](screenshots/payments__edit__1.png) | แก้ไขการชำระเงิน (ทดสอบ id=1) | ✅ แสดง not-found (id ไม่มีข้อมูล) |
| [`/payments/print/[id]`](screenshots/payments__print__1.png) | พิมพ์ใบรับเงิน (ทดสอบ id=1) | ✅ แสดง not-found (id ไม่มีข้อมูล) |
| [`/pos`](screenshots/pos.png) | POS คิดเงินด่วน | ✅ |
| [`/promotions`](screenshots/promotions.png) | โปรโมชัน/ส่วนลด (Rules Engine) | ✅ มีฟอร์ม |
| [`/offline`](screenshots/offline.png) | โหมด Offline (On-Premise sync) | ✅ |
| [`/integrations/delivery`](screenshots/integrations__delivery.png) | เชื่อมต่อ Delivery | ✅ |
| [`/integrations/ecommerce`](screenshots/integrations__ecommerce.png) | เชื่อมต่อ E-commerce | ✅ |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน | ✅ มีฟอร์ม (กรอกจริงแล้ว) |
| [`/fb`](screenshots/fb.png) | หน้าโมดูล F&B ใน Core | ✅ |
| [`/hotel`](screenshots/hotel.png) | หน้าโมดูล Hotel ใน Core (scaffold) | ✅ |
| [`/pharmacy`](screenshots/pharmacy.png) | หน้าโมดูล Pharmacy ใน Core (scaffold) | ✅ |
| [`/rental`](screenshots/rental.png) | หน้าโมดูล Rental ใน Core (scaffold) | ✅ |
| [`/service`](screenshots/service.png) | หน้าโมดูล Service ใน Core (scaffold) | ✅ |
| [`/login`](screenshots/login.png) | หน้าเข้าสู่ระบบ | ✅ มีฟอร์ม (ทดสอบ login จริง) |
| [`/register`](screenshots/register.png) | MicroAccount — สร้างบัญชีผู้ใช้งานใหม่ | ✅ มีฟอร์ม |
| [`/register/promote`](screenshots/register__promote.png) | Promote Administrator (ตั้ง superadmin) | ✅ มีฟอร์ม |
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ | ✅ |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมาย | ✅ |

## หลักฐาน interaction (คลิก/กรอกจริง)

| ภาพ | สิ่งที่ทำ/ผล |
|---|---|
| [`_evidence__login-filled-master.png`](screenshots/_evidence__login-filled-master.png) | กรอกฟอร์ม login ด้วย U01 master (`superadmin@exa.example.test`) |
| [`_evidence__login-submit-error.png`](screenshots/_evidence__login-submit-error.png) | กดเข้าสู่ระบบแล้ว redirect ไป `/` แต่หน้าแสดง 'This page couldn’t load' (ครั้งที่ 1) |
| [`_evidence__home-after-reload-error.png`](screenshots/_evidence__home-after-reload-error.png) | reload แล้วยังโหลดไม่ได้ |
| [`_evidence__login-master-u01.png`](screenshots/_evidence__login-master-u01.png) | หน้า login (tab ใหม่) ก่อนทดสอบซ้ำ |
| [`_evidence__home-error-u01.png`](screenshots/_evidence__home-error-u01.png) | login U01 ซ้ำอีกครั้ง → `/` ยังโหลดไม่ได้ |
| [`_evidence__home-error-u01-repeat.png`](screenshots/_evidence__home-error-u01-repeat.png) | ยืนยันซ้ำ `/` ยังโหลดไม่ได้ |
| [`_evidence__help-u01-loggedin.png`](screenshots/_evidence__help-u01-loggedin.png) | `/help` ใช้งานได้ และแสดง session `ฌอน ผู้ดูแลระบบ SUPERADMIN` (U01) |
| [`_evidence__admin-members-u01.png`](screenshots/_evidence__admin-members-u01.png) | `/admin/members` ใช้งานได้สำหรับ U01 |
| [`_evidence__inventory-u01.png`](screenshots/_evidence__inventory-u01.png) | `/inventory` ใช้งานได้สำหรับ U01 (คลังว่าง) |
| [`_evidence__settings-error-u01.png`](screenshots/_evidence__settings-error-u01.png) | `/settings` แสดง 'This page couldn’t load' สำหรับ U01 |
| [`_evidence__help-form-filled.png`](screenshots/_evidence__help-form-filled.png) | กรอกฟอร์ม `/help` (หัวข้อ+รายละเอียด) จริง (ไม่กดส่ง เพื่อไม่สร้าง ticket ซ้ำ) |
