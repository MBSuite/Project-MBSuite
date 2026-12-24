# Core Sitemap — Micro-Business-Suite (QA recheck 2026-12-25)

> ตรวจ deployed `https://micro-business-suite.vercel.app` แบบ QA TEST MODE (คลิก/กรอกจริง) ด้วย U01 `superadmin@exa.example.test`.
> Screenshot ใหม่ทุกหน้าอยู่ใน `screenshots/` (ไฟล์ .png local, ถูก gitignore).

## สรุป
- รวม 80 route: ✅ 75 / ⚠️ 5

## บั๊ก/ข้อผิดพลาดที่พบ (หลักฐาน)
- **[แก้โค้ดแล้ว รอตรวจ deployed] Contacts create/edit ไม่มี feedback หลังบันทึก**: สาเหตุ UX — redirect ใช้ `setTimeout` + `router.push`. แก้เป็น `router.replace('/contacts') + router.refresh()` ทันทีหลังบันทึกสำเร็จ (`app/contacts/new/page.tsx`, `app/contacts/edit/[id]/EditContactClient.tsx`). หลักฐานเดิม: `screenshots/_evidence__contact-new-after-save-still-on-form.png`, `screenshots/_evidence__contact-edit-after-save-still-on-form.png`.
- **[แก้โค้ดแล้ว รอตรวจ deployed] Contacts ปุ่มลบไม่ทำงาน**: ปุ่มเดิมเป็น icon-only ไม่มี onClick. เพิ่ม `deleteContact` action + `ContactDeleteButton` (confirm + toast + refresh) (`app/actions/contacts.ts`, `app/contacts/ContactDeleteButton.tsx`, `app/contacts/page.tsx`). หลักฐานเดิม: `screenshots/_evidence__contact-delete-click-no-effect.png`.
- **[แก้โค้ดแล้ว รอตรวจ deployed] Promotions กดสร้างแล้วไม่เห็น feedback/รายการชัด**: เพิ่ม success/error notice ใน UI และ await reload หลังบันทึก (`app/promotions/page.tsx`). ถ้า deployed แล้วยังไม่ขึ้นรายการ ต้องตรวจ API/DB response. หลักฐานเดิม: `screenshots/_evidence__promotion-create-attempt.png`.
- **[ปิดแล้ว] Branches ซ้ำ QA01 ได้ 409 / UI แสดง error**: 500 เดิมปิดแล้ว. รีเทสต์ deployed 2026-12-25 พบ QA01 แสดงในรายการ, กดสร้างซ้ำได้ 409 และ UI แสดง "รหัสสาขา \"QA01\" มีอยู่ในบริษัทนี้แล้ว". หลักฐาน: `screenshots/_evidence__branches-list-shows-qa01-after-deploy.png`, `screenshots/_evidence__branches-duplicate-409-error-shown-2026-12-25.png`, MBA reply `MBA-REPLY-2026-12-25-branches-409-list.md` (ลบหลังปิดงาน).

## Route status

| Route | สิ่งที่ตรวจ | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | Dashboard หลัก — โหลดได้, เมนูใช้งานได้ | ✅ |
| [`/login`](screenshots/login.png) | หน้าเข้าสู่ระบบ — กรอก/submit จริง U01 ผ่าน | ✅ |
| [`/register`](screenshots/register.png) | หน้าสมัครใช้งาน | ✅ |
| [`/register/promote`](screenshots/register__promote.png) | หน้าสมัคร/โปรโมต | ✅ |
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการใช้งาน | ✅ |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลกฎหมาย | ✅ |
| [`/help`](screenshots/help.png) | ฟอร์มช่วยเหลือ — กรอกหัวข้อ/รายละเอียดได้ (ไม่ส่งจริง) | ✅ |
| [`/quotations`](screenshots/quotations.png) | รายการใบเสนอราคา | ✅ |
| [`/quotations/new`](screenshots/quotations__new.png) | สร้างใบเสนอราคา — ฟอร์มมี (ทดสอบสร้างก่อนหน้าแล้ว) | ✅ |
| [`/quotations/edit/[id]`](screenshots/quotations__edit__3.png) | แก้ไขใบเสนอราคา — id จริง (3) ใช้งานได้; id ไม่มีข้อมูล notFound (code) | ✅ |
| [`/quotations/[id]/preview`](screenshots/quotations__3__preview.png) | พรีวิวใบเสนอราคา — id จริง (3) ใช้งานได้ | ✅ |
| [`/invoices`](screenshots/invoices.png) | รายการใบแจ้งหนี้ | ✅ |
| [`/invoices/new`](screenshots/invoices__new.png) | สร้างใบแจ้งหนี้ — ฟอร์มมี (ทดสอบสร้างก่อนหน้าแล้ว) | ✅ |
| [`/invoices/edit/[id]`](screenshots/invoices__edit__20.png) | แก้ไขใบแจ้งหนี้ — id จริง (20) ใช้งานได้ | ✅ |
| [`/invoices/preview/[id]`](screenshots/invoices__preview__20.png) | พรีวิวใบแจ้งหนี้ — id จริง (20) ใช้งานได้ | ✅ |
| [`/invoices/wht50/[id]`](screenshots/invoices__wht50__20.png) | WHT50 — id จริง (20) ใช้งานได้ | ✅ |
| [`/recurring`](screenshots/recurring.png) | รอบบิลอัตโนมัติ | ✅ |
| [`/receipts`](screenshots/receipts.png) | ใบเสร็จรับเงิน | ✅ |
| [`/reports/sales-analytics`](screenshots/reports__sales-analytics.png) | วิเคราะห์ยอดขาย | ✅ |
| [`/expenses`](screenshots/expenses.png) | ค่าใช้จ่าย/ซัพพลายเออร์ — มีรายการที่สร้างไว้ | ✅ |
| [`/expenses/[id]/wht53`](screenshots/expenses__1__wht53.png) | WHT53 ค่าใช้จ่าย — id จริง (1) ใช้งานได้ | ✅ |
| [`/vouchers`](screenshots/vouchers.png) | ใบสำคัญจ่าย/รับ | ✅ |
| [`/vouchers/new`](screenshots/vouchers__new.png) | สร้างใบสำคัญจ่าย — ฟอร์มครบ | ✅ |
| [`/journals`](screenshots/journals.png) | สมุดรายวัน | ✅ |
| [`/journals/new`](screenshots/journals__new.png) | สร้างสมุดรายวัน — ฟอร์มครบ | ✅ |
| [`/bank-reconcile`](screenshots/bank-reconcile.png) | กระทบยอดธนาคาร | ✅ |
| [`/cash-flow`](screenshots/cash-flow.png) | กระแสเงินสด | ✅ |
| [`/mrp`](screenshots/mrp.png) | การผลิต (MRP) | ✅ |
| [`/inventory`](screenshots/inventory.png) | คลังสินค้า — มีสินค้าที่สร้างไว้ | ✅ |
| [`/inventory/new`](screenshots/inventory__new.png) | เพิ่มสินค้า — ฟอร์มครบ (ทดสอบสร้างก่อนหน้าแล้ว) | ✅ |
| [`/inventory/categories`](screenshots/inventory__categories.png) | หมวดหมู่สินค้า — มีหมวดทดสอบ | ✅ |
| [`/inventory/edit/[id]`](screenshots/inventory__edit__2.png) | แก้ไขสินค้า — id จริง (2) ใช้งานได้ | ✅ |
| [`/inventory/variants`](screenshots/inventory__variants.png) | ตัวเลือกสินค้า (variants) | ✅ |
| [`/services`](screenshots/services.png) | ราคากลางบริการ | ✅ |
| [`/settings`](screenshots/settings.png) | ตั้งค่าระบบ — admin เข้าได้ | ✅ |
| [`/settings/patterns`](screenshots/settings__patterns.png) | รูปแบบเอกสาร/ตั้งค่า | ✅ |
| [`/tax-reports`](screenshots/tax-reports.png) | รายงานภาษี | ✅ |
| [`/reports/profit-loss`](screenshots/reports__profit-loss.png) | งบกำไรขาดทุน | ✅ |
| [`/contacts`](screenshots/contacts.png) | ลูกค้า/คู่ค้า — สร้าง+แก้ไขข้อมูลผ่าน; ปุ่มลบเดิมไม่ทำงาน (แก้โค้ดแล้ว รอตรวจ deployed) | ⚠️ รอตรวจ deployed |
| [`/contacts/new`](screenshots/contacts__new.png) | เพิ่มคู่ค้า — กรอกครบ+บันทึกจริง; feedback/redirect เดิมไม่ชัด (แก้โค้ดแล้ว รอตรวจ deployed) | ⚠️ รอตรวจ deployed |
| [`/contacts/edit/[id]`](screenshots/contacts__edit__6.png) | แก้ไขคู่ค้า — id จริง (6) แก้ไข+บันทึกจริง; feedback เดิมไม่ชัด (แก้โค้ดแล้ว รอตรวจ deployed) | ⚠️ รอตรวจ deployed |
| [`/payments`](screenshots/payments.png) | ประวัติการชำระเงิน | ✅ |
| [`/payments/new`](screenshots/payments__new.png) | บันทึกการชำระ — ฟอร์มครบ | ✅ |
| [`/payments/edit/[id]`](screenshots/payments__edit__1.png) | แก้ไขการชำระ — id ไม่มีข้อมูลแสดง not-found state ถูกต้อง (id=1 ทดสอบ) | ✅ |
| [`/payments/print/[id]`](screenshots/payments__print__1.png) | พิมพ์ใบเสร็จ — id ไม่มีข้อมูลแสดง not-found state ถูกต้อง (id=1 ทดสอบ) | ✅ |
| [`/payroll`](screenshots/payroll.png) | เงินเดือนพนักงาน | ✅ |
| [`/reports/employee-sales`](screenshots/reports__employee-sales.png) | รายงานยอดขายพนักงาน | ✅ |
| [`/admin/members`](screenshots/admin__members.png) | จัดการสมาชิก | ✅ |
| [`/admin/members/new`](screenshots/admin__members__new.png) | เพิ่มสมาชิก — ฟอร์มครบ | ✅ |
| [`/admin/members/edit/[id]`](screenshots/admin__members__edit__22.png) | แก้ไขสมาชิก — id จริง (22) ใช้งานได้ | ✅ |
| [`/admin/groups`](screenshots/admin__groups.png) | จัดการกลุ่ม/สิทธิ์ | ✅ |
| [`/admin/permissions`](screenshots/admin__permissions.png) | สิทธิ์ | ✅ |
| [`/admin/modules`](screenshots/admin__modules.png) | โมดูล/ตั้งค่า | ✅ |
| [`/admin/plugins`](screenshots/admin__plugins.png) | ปลักอิน/Add-on | ✅ |
| [`/admin/backup`](screenshots/admin__backup.png) | Database Backup | ✅ |
| [`/admin/company`](screenshots/admin__company.png) | ข้อมูลบริษัท (หัวเอกสาร) | ✅ |
| [`/admin/customers`](screenshots/admin__customers.png) | ลูกค้า & Subscription | ✅ |
| [`/admin/support`](screenshots/admin__support.png) | Support/Tickets | ✅ |
| [`/admin/bridge-link-management`](screenshots/admin__bridge-link-management.png) | Bridge Link Management | ✅ |
| [`/admin/bridge-sync`](screenshots/admin__bridge-sync.png) | Bridge Sync | ✅ |
| [`/admin/coa`](screenshots/admin__coa.png) | ผังบัญชี (COA) | ✅ |
| [`/ai`](screenshots/ai.png) | AI (หน้าระบบ) | ✅ |
| [`/billing`](screenshots/billing.png) | Billing | ✅ |
| [`/branches`](screenshots/branches.png) | สาขา — 500 ปิดแล้ว; รีเทสต์ deployed 2026-12-25: QA01 แสดงในรายการ, POST ซ้ำได้ 409 และ UI แสดง error ชัดเจน | ✅ |
| [`/calendar`](screenshots/calendar.png) | ปฏิทิน/แผนงาน | ✅ |
| [`/crm`](screenshots/crm.png) | CRM | ✅ |
| [`/custom-forms`](screenshots/custom-forms.png) | ปรับแต่งฟอร์ม/รายงาน | ✅ |
| [`/fb`](screenshots/fb.png) | FB module | ✅ |
| [`/hotel`](screenshots/hotel.png) | Hotel module | ✅ |
| [`/integrations/delivery`](screenshots/integrations__delivery.png) | Integration Delivery | ✅ |
| [`/integrations/ecommerce`](screenshots/integrations__ecommerce.png) | Integration Ecommerce | ✅ |
| [`/offline`](screenshots/offline.png) | Offline | ✅ |
| [`/pharmacy`](screenshots/pharmacy.png) | Pharmacy module | ✅ |
| [`/pos`](screenshots/pos.png) | POS — โหลดได้มีสินค้า | ✅ |
| [`/profile`](screenshots/profile.png) | โปรไฟล์ผู้ใช้ | ✅ |
| [`/promotions`](screenshots/promotions.png) | โปรโมชัน — กรอก+กดสร้างแล้วไม่เห็น feedback/รายการชัด (แก้โค้ดเพิ่ม feedback+reload แล้ว รอตรวจ deployed) | ⚠️ รอตรวจ deployed |
| [`/rental`](screenshots/rental.png) | Rental module | ✅ |
| [`/service`](screenshots/service.png) | Service module | ✅ |
| [`/accounting/reconciliation`](screenshots/accounting__reconciliation.png) | Reconciliation | ✅ |
