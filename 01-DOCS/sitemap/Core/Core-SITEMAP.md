# Site Map ละเอียด — Core (Micro-Business-Suite)

> ตรวจจริงด้วย browser บน deployed 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 80/80) · รีเทสต์: `screenshots-retest/` (80/80) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> URL: https://micro-business-suite.vercel.app · บัญชีที่ใช้: admin (superadmin)

## สรุป

- **80 route patterns** (นับจาก `app/**/page.tsx`) แบ่งเป็น หน้าหลัก/เมนู 29 · หน้าย่อย detail/edit/new/preview 11 · หน้าอื่นที่ไม่อยู่ในเมนู (auth, legal, module scaffold, integration ฯลฯ) 40
- คลิกเปิดจริงครบทั้ง 80 route และรีเทสต์ซ้ำอีกครั้งครบ 80 route (2026-12-21)
- รอบแรก: ✅ ใช้งานได้ปกติ 73 · 🟠 มีปัญหา 7 หน้า
- **รอบรีเทสต์ (รอ 4 วิก่อนตัดสิน):** ✅ ใช้งานได้ครบทุกหน้า · ✅ แก้แล้ว 5 หน้า + 1 ข้อ (Terms/Privacy/Help ใน sidebar) · ⛔ 404 เพราะ id ไม่มีข้อมูล 2 หน้า (ดูหัวข้อ 10)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ | สถานะรีเทสต์ 2026-12-21 |
|---|---|---|---|---|---|
| CORE-21-01 | `/admin/groups`, `/admin/members` | เปิดครั้งแรกเห็น "กำลังโหลด..." หลายวินาทีก่อนรายการขึ้น | 🟠 Friction | ต้องขึ้นรายการ/spinner ชัดเจนภายในไม่กี่วินาที | ✅ PASS (รีเทสต์ 4: ขึ้นภายใน ≤4 วิ) |
| CORE-21-02 | `/payments/edit/1`, `/payments/print/1` | ค้างที่ "กำลังโหลด..." ตลอด ไม่มีข้อความ "ไม่พบข้อมูล" | 🟠 Friction | id ที่ไม่มีอยู่ต้องขึ้นข้อความไม่พบข้อมูล ไม่ใช่ค้าง | ✅ PASS (รีเทสต์ 4: ขึ้น "ไม่พบข้อมูล") |
| CORE-21-03 | `/invoices/edit/19` | เนื้อหาหน้าว่างเปล่า (เฉพาะ layout) ไม่มีฟอร์ม | 🔴 Blocker | ต้องแสดงฟอร์มแก้ไขหรือข้อความไม่พบ | ✅ PASS (รีเทสต์ 4: ฟอร์มขึ้นครบ Grand Final ฿1,605) |
| CORE-21-04 | `/expenses/1/wht53`, `/inventory/edit/1` | 404 ถูกต้องตาม id ที่ไม่มีอยู่ แต่รายการต้นทางไม่แสดงลิงก์ edit ให้เข้า | 🟠 Friction | ต้องเข้าได้จากรายการจริง (หรือระบุ id ที่ใช้ได้) | ⛔ รอข้อมูล id จริง |
| CORE-21-05 | ทั่วทั้งแอป | Terms/Privacy/Help ไม่มีลิงก์ใน sidebar (และไม่มีที่ footer) ทั้งที่เงื่อนไขกำหนดว่าต้องมี | 🟠 Friction | ต้องมีลิงก์ 3 หน้าใน sidebar | ✅ PASS |
| CORE-21-06 | ทั่วทั้งแอป | เซสชันหลุดบ่อยระหว่างใช้งาน | 🟠 Friction | ต้องไม่หลุดก่อนหมดอายุโดยไม่มีสาเหตุ | 🟠 อธิบายได้: JWT อายุ 1 วัน ไม่ต่ออายุ · logout ไม่ revoke token ฝั่ง server · `NEXTAUTH_SECRET` rotate 2026-12-21 ทำให้ token เดิมหลุดพร้อมกัน |
| CORE-21-07 | `/help` | เดิมมีแค่ mailto ไม่มีฟอร์มส่งข้อความ | 🟠 Friction | ต้องมีช่องทางส่งข้อความ/ติดต่อในหน้า | ✅ PASS (2026-12-23: มี `<form>` จริง · TESTER ส่งได้ SUP-00005 · Dev ยืนยัน SUP-00004) |

## 1) หน้าหลัก

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | Dashboard หลัก "Your Company" (Professional Insight Solutions) — สรุปยอด | ✅ |

## 2) SALES

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/quotations`](screenshots/quotations.png) | รายการใบเสนอราคา (Quotations) | ✅ |
| [`/quotations/new`](screenshots/quotations__new.png) | สร้างใบเสนอราคาใหม่ (New Quotation) | ✅ |
| [`/quotations/edit/[id]`](screenshots/quotations__edit__1.png) | แก้ไขใบเสนอราคา: QT26-001 | ✅ |
| [`/quotations/[id]/preview`](screenshots/quotations__1__preview.png) | พรีวิวใบเสนอราคา (หัวเอกสาร Your Company) | ✅ |
| [`/invoices`](screenshots/invoices.png) | รายการใบแจ้งหนี้ (Invoices) | ✅ |
| [`/invoices/new`](screenshots/invoices__new.png) | Invoice Creation — Billing Day Console | ✅ |
| [`/invoices/edit/[id]`](screenshots/invoices__edit__19.png) | หน้าว่างเปล่า ไม่มีฟอร์ม | 🔴 CORE-21-03 |
| [`/invoices/preview/[id]`](screenshots/invoices__preview__19.png) | พรีวิวใบแจ้งหนี้/ใบกำกับภาษี | ✅ |
| [`/invoices/wht50/[id]`](screenshots/invoices__wht50__19.png) | หนังสือรับรองการหักภาษี ณ ที่จ่าย (มาตรา 50 ทวิ) | ✅ |
| [`/recurring`](screenshots/recurring.png) | ระบบแจ้งหนี้รายเดือนอัตโนมัติ | ✅ |
| [`/receipts`](screenshots/receipts.png) | ใบเสร็จรับเงิน (Receipts) | ✅ |
| [`/reports/sales-analytics`](screenshots/reports__sales-analytics.png) | วิเคราะห์ยอดขาย Daily/Monthly/Top Products/Peak Hours | ✅ |

## 3) OPERATIONS

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/expenses`](screenshots/expenses.png) | ค่าใช้จ่ายองค์กร (Expenses) | ✅ |
| [`/expenses/[id]/wht53`](screenshots/expenses__1__wht53.png) | 404 ที่ id=1 (ไม่มีข้อมูล) | 🟠 CORE-21-04 |
| [`/payroll`](screenshots/payroll.png) | รายการค่าแรง (HR) + API contract | ✅ |
| [`/vouchers`](screenshots/vouchers.png) | ใบสำคัญจ่าย (Payment Vouchers) | ✅ |
| [`/vouchers/new`](screenshots/vouchers__new.png) | ออกใบสำคัญจ่ายใหม่ | ✅ |
| [`/journals`](screenshots/journals.png) | ศูนย์รวมสมุดบัญชี 5 เล่ม | ✅ |
| [`/journals/new`](screenshots/journals__new.png) | บันทึกใบสำคัญ (Voucher) | ✅ |
| [`/bank-reconcile`](screenshots/bank-reconcile.png) | กระทบยอดธนาคาร (AI Bank Reconcile) | ✅ |
| [`/mrp`](screenshots/mrp.png) | การผลิต (MRP) — BOM / ใบสั่งผลิต | ✅ |
| [`/accounting/reconciliation`](screenshots/accounting__reconciliation.png) | การตรวจสอบบัญชี (Reconciliation) | ✅ |

## 4) MASTER DATA

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/inventory`](screenshots/inventory.png) | การจัดการคลังสินค้า (Inventory) | ✅ |
| [`/inventory/categories`](screenshots/inventory__categories.png) | จัดการประเภทสินค้า | ✅ |
| [`/inventory/new`](screenshots/inventory__new.png) | ลงทะเบียนสินค้าใหม่ | ✅ |
| [`/inventory/edit/[id]`](screenshots/inventory__edit__1.png) | 404 ที่ id=1 | 🟠 CORE-21-04 |
| [`/inventory/variants`](screenshots/inventory__variants.png) | สต็อกแยกสี/ไซส์/ประเภท | ✅ |
| [`/services`](screenshots/services.png) | ราคากลางบริการ | ✅ |
| [`/admin/coa`](screenshots/admin__coa.png) | Chart of Accounts | ✅ |
| [`/contacts`](screenshots/contacts.png) | ลูกค้าและคู่ค้า (CRM) | ✅ |
| [`/contacts/new`](screenshots/contacts__new.png) | ลงทะเบียนคู่ค้าใหม่ | ✅ |
| [`/contacts/edit/[id]`](screenshots/contacts__edit__3.png) | แก้ไขข้อมูลคู่ค้า | ✅ |
| [`/custom-forms`](screenshots/custom-forms.png) | ปรับแต่งฟอร์ม/รายงาน (Custom Fields) | ✅ |

## 5) REPORTS

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/tax-reports`](screenshots/tax-reports.png) | E-Filing Dashboard (VAT, ภ.ง.ด., ภ.พ.30) | ✅ |
| [`/reports/profit-loss`](screenshots/reports__profit-loss.png) | รายงานกำไรขาดทุน ปีงบ 2026 | ✅ |
| [`/cash-flow`](screenshots/cash-flow.png) | กระแสเงินสด (Cash Flow) | ✅ |
| [`/reports/employee-sales`](screenshots/reports__employee-sales.png) | ยอดขายรายพนักงาน | ✅ |

## 6) ADMIN / ตั้งค่า

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/admin/members`](screenshots/admin__members.png) | จัดการสมาชิก (Member Management) | 🟠 โหลดช้า |
| [`/admin/members/new`](screenshots/admin__members__new.png) | เพิ่มสมาชิกใหม่ | ✅ |
| [`/admin/members/edit/[id]`](screenshots/admin__members__edit__21.png) | ฟอร์มแก้ไขสมาชิก + ปุ่มยืนยันการเปลี่ยนแปลง | ✅ |
| [`/admin/groups`](screenshots/admin__groups.png) | จัดการกลุ่มผู้ใช้ (Dynamic RBAC) | 🟠 โหลดช้า |
| [`/admin/permissions`](screenshots/admin__permissions.png) | จัดการสิทธิ์การเข้าถึง (Canonical RBAC) | ✅ |
| [`/admin/modules`](screenshots/admin__modules.png) | เปิด/ปิดเมนูและโมดูลตามโครงองค์กร | ✅ |
| [`/admin/plugins`](screenshots/admin__plugins.png) | ปลักอิน / Add-on / Extension ต่อ company | ✅ |
| [`/admin/backup`](screenshots/admin__backup.png) | Database Management / สำรองข้อมูล | ✅ |
| [`/admin/customers`](screenshots/admin__customers.png) | ลูกค้า & Subscription Console | ✅ |
| [`/admin/company`](screenshots/admin__company.png) | ข้อมูลบริษัท (หัวเอกสาร) | ✅ |
| [`/admin/support`](screenshots/admin__support.png) | Support Inbox | ✅ |
| [`/admin/bridge-link-management`](screenshots/admin__bridge-link-management.png) | จัดการลิงก์โมดูล Core (core-link) | ✅ |
| [`/admin/bridge-sync`](screenshots/admin__bridge-sync.png) | ตาราง log การซิงก์ (Idempotency Key / Created / Detail) | ✅ |
| [`/profile`](screenshots/profile.png) | ข้อมูลโปรไฟล์ผู้ใช้ | ✅ |
| [`/settings`](screenshots/settings.png) | ตั้งค่าระบบ (Settings) | ✅ |
| [`/settings/patterns`](screenshots/settings__patterns.png) | ตั้งค่าแพทเทิร์นรหัสเอกสาร 5 เล่ม | ✅ |

## 7) หน้าใช้งานทั่วไป / โมดูล / อื่น ๆ

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/ai`](screenshots/ai.png) | AI ผู้ช่วยด้านบัญชี & ภาษี | ✅ |
| [`/billing`](screenshots/billing.png) | ค่าบริการและใบเสร็จ (ต่อสาขา) | ✅ |
| [`/branches`](screenshots/branches.png) | หลายสาขา (Multi-Branch) | ✅ |
| [`/calendar`](screenshots/calendar.png) | Calendar & Planning + แจ้งเตือน | ✅ |
| [`/crm`](screenshots/crm.png) | CRM / สมาชิก / สะสมคะแนน | ✅ |
| [`/payments`](screenshots/payments.png) | ประวัติการชำระเงิน (Payments) | ✅ |
| [`/payments/new`](screenshots/payments__new.png) | บันทึกรับเงิน | ✅ |
| [`/payments/edit/[id]`](screenshots/payments__edit__1.png) | ค้าง "กำลังโหลด..." | 🟠 CORE-21-02 |
| [`/payments/print/[id]`](screenshots/payments__print__1.png) | ค้าง "กำลังโหลด..." | 🟠 CORE-21-02 |
| [`/pos`](screenshots/pos.png) | POS คิดเงินด่วน (scan barcode/SKU/ชื่อ) | ✅ |
| [`/promotions`](screenshots/promotions.png) | โปรโมชัน/ส่วนลด (Rules Engine) | ✅ |
| [`/offline`](screenshots/offline.png) | โหมด Offline (On-Premise sync) | ✅ |
| [`/integrations/delivery`](screenshots/integrations__delivery.png) | เชื่อมต่อ Delivery (GrabFood/LINE MAN/Foodpanda) | ✅ |
| [`/integrations/ecommerce`](screenshots/integrations__ecommerce.png) | เชื่อมต่อ E-commerce (Shopee/Lazada/เว็บร้าน) | ✅ |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน (ใช้ร่วมทุกแอป) | ✅ |
| [`/fb`](screenshots/fb.png) | หน้าโมดูล F&B ใน Core | ✅ |
| [`/hotel`](screenshots/hotel.png) | หน้าโมดูล Hotel ใน Core (scaffold) | ✅ |
| [`/pharmacy`](screenshots/pharmacy.png) | หน้าโมดูล Pharmacy ใน Core (scaffold) | ✅ |
| [`/rental`](screenshots/rental.png) | หน้าโมดูล Rental ใน Core (scaffold) | ✅ |
| [`/service`](screenshots/service.png) | หน้าโมดูล Service ใน Core (scaffold) | ✅ |

## 8) Auth / Public

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/login`](screenshots/login.png) | หน้าเข้าสู่ระบบ (เปิดได้แม้ล็อกอินอยู่) | ✅ |
| [`/register`](screenshots/register.png) | MicroAccount — สร้างบัญชีผู้ใช้งานใหม่ | ✅ |
| [`/register/promote`](screenshots/register__promote.png) | Promote Administrator (ตั้ง superadmin) | ✅ |
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ | ✅ |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมาย | ✅ |

## 9) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติม) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ✅ มี (มุมล่าง sidebar) | 12 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · **ทรัพย์สินทางปัญญา** · **การคืนเงินและการยกเลิก** · กฎหมายที่ใช้บังคับ |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ✅ มี (มุมล่าง sidebar) | ครบตาม PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · แก้ไขนโยบาย · **ติดต่อผู้ควบคุมข้อมูล / DPO** |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ มี (มุมล่าง sidebar) | ช่องทางติดต่อ · คำถามที่พบบ่อย · เอกสารที่เกี่ยวข้อง |

**สรุปให้พี่ฆัง:** ทั้ง 3 หน้ามีอยู่จริงและเปิดได้ และ **รอบรีเทสต์ 2026-12-21 พบลิงก์ทั้ง 3 อยู่ใน sidebar แล้ว (มุมล่าง)** → CORE-21-05 ผ่าน

## 10) รีเทสต์ทุกหน้า 2026-12-21 (คลิกใหม่ทั้ง 80 route)

> หลักฐาน: `screenshots-retest/` (80 ภาพ) · ไม่ตัดสินจากความจำหรือ diff แต่เปิดหน้า deployed ใหม่ทุกหน้า
> รีเทสต์รอบ 2: `screenshots-retest2/` (หลังพบ commit ใหม่ในเครื่อง)

| ผล | จำนวน | หน้า |
|---|---|---|
| ✅ ผ่าน (เหมือนเดิม) | 72 | หน้าอื่นทั้งหมดที่ไม่มีปัญหา |
| ✅ แก้แล้วผ่าน | 3 ข้อ | Terms/Privacy/Help อยู่ใน sidebar · Terms มีหัวข้อ IP + คืนเงิน/ยกเลิก · Privacy มีช่องทางติดต่อ DPO |
| ✅ แก้แล้วผ่าน (รีเทสต์ 4) | 5 หน้า | groups · members · payments edit/print · invoices edit |

| Route | ปัญหาเดิม | ผลรีเทสต์วันนี้ | หลักฐาน |
|---|---|---|---|
| [`/admin/groups`](screenshots-retest2/admin__groups.png) | โหลดช้า | ❌ ยังค้าง "กำลังโหลด..." แม้รอหลายรอบ | ภาพรีเทสต์ 2 |
| [`/admin/members`](screenshots-retest2/admin__members.png) | โหลดช้า | ❌ ยังค้าง "กำลังโหลด..." แม้รอหลายรอบ | ภาพรีเทสต์ 2 |
| [`/payments/edit/1`](screenshots-retest2/payments__edit__1.png) | ค้างกำลังโหลด | ❌ ยังค้าง "กำลังโหลด..." | ภาพรีเทสต์ 2 |
| [`/payments/print/1`](screenshots-retest2/payments__print__1.png) | ค้างกำลังโหลด | ❌ ยังค้าง "กำลังโหลด..." | ภาพรีเทสต์ 2 |
| [`/invoices/edit/19`](screenshots-retest2/invoices__edit__19.png) | หน้าว่าง | ❌ ยังว่างเปล่า ไม่มีฟอร์ม | ภาพรีเทสต์ 2 |
| [`/expenses/1/wht53`](screenshots-retest/expenses__1__wht53.png) | 404 | ⛔ ไม่มีข้อมูล id นี้ (404 ถูกต้อง) | ภาพรีเทสต์ |
| [`/inventory/edit/1`](screenshots-retest/inventory__edit__1.png) | 404 | ⛔ ไม่มีข้อมูล id นี้ (404 ถูกต้อง) | ภาพรีเทสต์ |

**หน้าที่แก้แล้วจริงบน deployed (คลิกยืนยัน):** Terms (`/terms`) มีหัวข้อ "10. ทรัพย์สินทางปัญญา" และ "11. การคืนเงินและการยกเลิก" · Privacy (`/privacy`) มีหัวข้อ "11. ติดต่อผู้ควบคุมข้อมูล / DPO" · Sidebar มีลิงก์ Terms/Privacy/Help
**ยังไม่ผ่านบน deployed:** อาการค้าง/หน้าว่าง/โหลดช้าทั้ง 5 หน้า แม้ในเครื่องจะมี commit `7b561c6 feat(ux): immediate loading state for slow detail and admin pages` → ต้อง deploy/ตรวจว่าทำงานจริงก่อนถือว่าผ่าน

### รีเทสต์รอบ 3 (หลัง commit `9bcf37d`/`e076d53`/`5b43192` เรื่อง invoice edit)

> หลักฐาน: `screenshots-retest3/` · ล็อกอินใหม่แล้วคลิกทุกหน้าซ้ำ · นับ snapshot ซ้ำ 5 ครั้งต่อหน้า

| Route | ผล | หลักฐาน |
|---|---|---|
| [`/invoices/edit/19`](screenshots-retest3/invoices__edit__19.png) | ❌ เปลี่ยนจากหน้าว่างเป็น "กำลังโหลดใบแจ้งหนี้..." แต่ค้างไม่จบ | ภาพรีเทสต์ 3 |
| [`/payments/edit/1`](screenshots-retest3/payments__edit__1.png) | ❌ ค้าง "กำลังโหลด..." | ภาพรีเทสต์ 3 |
| [`/payments/print/1`](screenshots-retest3/payments__print__1.png) | ❌ ค้าง "กำลังโหลด..." | ภาพรีเทสต์ 3 |
| [`/admin/groups`](screenshots-retest3/admin__groups.png) | ❌ ค้าง "กำลังโหลด..." | ภาพรีเทสต์ 3 |
| [`/admin/members`](screenshots-retest3/admin__members.png) | ❌ ค้าง "กำลังโหลด..." | ภาพรีเทสต์ 3 |

**หมายเหตุ:** ระหว่างเริ่มรีเทสต์รอบนี้เซสชันเดิมหลุด (หน้าเด้งไป login) จึงล็อกอินใหม่ก่อนตรวจ

### รีเทสต์รอบ 4 (แก้ผลตัดสินรอบ 3) — รออย่างน้อย 4 วินาทีก่อนตัดสิน

> หลักฐาน: `screenshots-retest4/` · ใช้ `browser_wait_for` รอจริง 4 วินาทีหลังโหลดหน้า
> **แก้คำตัดสินก่อนหน้า:** รอบ 2–3 ผมตัดสินจาก snapshot ทันทีซึ่งไม่รอให้ fetch เสร็จ → สรุปผิดว่าค้าง รอบนี้วัดแบบรอจริงแล้ว

| Route | ผลวัดจริง | หลักฐาน |
|---|---|---|
| [`/admin/groups`](screenshots-retest4/admin__groups.png) | ✅ ขึ้น "จัดการกลุ่มผู้ใช้" ภายใน ≤4 วิ | ภาพรีเทสต์ 4 |
| [`/admin/members`](screenshots-retest4/admin__members.png) | ✅ ขึ้น "จัดการสมาชิก" ภายใน ≤4 วิ | ภาพรีเทสต์ 4 |
| [`/payments/edit/1`](screenshots-retest4/payments__edit__1.png) | ✅ ขึ้น "ไม่พบข้อมูล" (id 1 ไม่มีจริง) | ภาพรีเทสต์ 4 |
| [`/payments/print/1`](screenshots-retest4/payments__print__1.png) | ✅ ขึ้น "ไม่พบข้อมูล" | ภาพรีเทสต์ 4 |
| [`/invoices/edit/19`](screenshots-retest4/invoices__edit__19.png) | ✅ ฟอร์มขึ้นครบ Total Pre-VAT ฿1,500 · VAT ฿105 · Grand Final ฿1,605 | ภาพรีเทสต์ 4 |

**สรุปสุดท้าย:** ทั้ง 5 หน้าใช้งานได้จริงหลังรอ 2–6 วินาที (ยังช้าเพราะ Vercel+Neon cold start แต่ไม่ค้าง) → 4 ข้อปิดได้ เหลือเพียง CORE-21-04 ที่ต้องมี id จริงของ expenses/inventory edit

### รีเทสต์รอบ 5 (2026-12-21 หลัง commit ชุด `37146db`, `a274488`, `015fa06`, `57e9129`)

> หลักฐาน: `screenshots-retest5/` · รอ 5 วินาทีก่อนตัดสินทุกหน้า · ล็อกอิน admin ใหม่

| Route | ผล | หมายเหตุ |
|---|---|---|
| [`/admin/groups`](screenshots-retest5/admin__groups.png) | ✅ ขึ้นรายการ | |
| [`/admin/members`](screenshots-retest5/admin__members.png) | ✅ ขึ้นรายการ (บางครั้งใช้เวลาถึง ~5–6 วินาที) | ยังช้า แต่ไม่ค้าง |
| [`/payments/edit/1`](screenshots-retest5/payments__edit__1.png) | ✅ "ไม่พบข้อมูล" | |
| [`/payments/print/1`](screenshots-retest5/payments__print__1.png) | ✅ "ไม่พบข้อมูล" | |
| [`/invoices/edit/19`](screenshots-retest5/invoices__edit__19.png) | ✅ "ไม่พบใบแจ้งหนี้" + ลิงก์กลับรายการ | id 19 ไม่มีในระบบแล้ว แต่แสดง not-found ชัดเจน |

**ผลอื่น:** `/help` ([ภาพ](screenshots-retest5/help.png)) ยังมีช่องทางติดต่อเป็นอีเมล `grids@microtronic.biz` เท่านั้น (ไม่มีฟอร์มส่งข้อความในหน้า) · `/terms`, `/privacy`, `/legal` แสดงชื่อนิติบุคคล/ที่อยู่/เลขภาษีจริงของ MICROTRONIC (THAILAND) แล้ว

## 11) ผลการล็อกอิน และข้อมูลจริง (2026-12-21)

| บัญชี | ระบบ | ผล |
|---|---|---|
| `admin@mbsuite.app` | Core / MBA | ✅ เข้าได้ (ใช้ตรวจทั้ง 80 หน้า) — แต่ **เซสชันหลุดบ่อย** ต้องล็อกอินใหม่ 4 ครั้งในงานเดียว |
| `superadmin@exa.example.test` (U01) | Core | ❌ 401 — TEST-DATA-MASTER 20 user ยังไม่ถูก seed |
| QA owner ของ FNB/Retail/Hotel/Rental/Service/Pharmacy | 6 module | ✅ เข้าได้ (ตามทะเบียนบัญชีทดสอบ) |

**ข้อมูลที่เห็นในระบบตอนตรวจล่าสุด:**
- ใบแจ้งหนี้: 0 รายการ ("ยังไม่มีรายการใบแจ้งหนี้") → id 19 จึงไม่พบ
- การชำระเงิน: 0 รายการ
- สมาชิก: มีผู้ใช้ไม่กี่ราย (admin + QA ที่สร้างไว้)
- ค่าใช้จ่าย: ไม่มีรายการ → `/expenses/[id]/wht53` ไม่มี id ให้เข้า

## 12) สรุป: อะไรที่ Dev ยังไม่ได้แก้

| # | รายการ | สถานะ |
|---|---|---|
| 1 | หน้า detail ที่ id ไม่มีข้อมูล (`/expenses/[id]/wht53`, `/inventory/edit/[id]`) ยัง 404 และรายการไม่มีลิงก์ให้เข้า | ⛔ ยังเปิด (ต้องมี id จริงหรือปรับ empty state) — 2026-12-23 `/inventory` ว่างจริงและ `/inventory/edit/2` = 404 |
| 2 | ~~`/help` ยังไม่มีฟอร์มส่งข้อความ support ในหน้า~~ | ✅ ปิดแล้ว 2026-12-23: `/help` มีฟอร์มจริง (SUP-00004/SUP-00005) |
| 3 | ความช้า 2–6 วินาทีต่อหน้า (cold start Vercel+Neon) | 🟠 คงอยู่ (dev แจ้งว่าเป็น overhead ภายนอก) |
| 4 | เซสชันหลุดบ่อยระหว่างใช้งาน | 🟠 อธิบายได้บางส่วน: JWT 1 วันไม่ต่ออายุ + secret rotate 2026-12-21 + ไม่มี server-side revoke; ยังไม่พบหลักฐานหลุดก่อน 24 ชม.หลังล็อกอินใหม่ |
| 5 | ชุด 20 user ของ TEST-DATA-MASTER ยังไม่ seeded (401) | ❌ เป็นเรื่องข้อมูล ไม่ใช่โค้ด |
| 6 | **Contrast ต่ำกว่า AA** (วัดจริง 2026-12-23): ป้ายหมวด sidebar 12px = 3.75:1 · หน้าแรก 19 คู่ · `/help` 8 · `/inventory` 17 | ❌ ยังเปิด (ใหม่) |

## 13) อัปเดต 2026-12-23: Autosave draft ของฟอร์ม (ทำโดย DEV)

- Hook กลาง: `hooks/useFormDraft.ts` (ใน repo Core) — draft แยกตามผู้ใช้ (`/api/me`), หมดอายุ 7 วัน, debounce 500ms, ล้างเมื่อบันทึกสำเร็จ
- Component: `components/DraftRestoreNotice.tsx` — แจ้ง "กู้คืนข้อมูลที่กรอกค้างไว้" + ปุ่ม "เริ่มใหม่"
- ฟอร์มที่ต่อแล้ว 6 หน้า: `/quotations/new` · `/invoices/new` · `/payments/new` · `/inventory/new` · `/journals/new` · `/vouchers/new`
- Commit: `5e24b4d` (feature) · `3f0f0e5` (docs)
- ตรวจ: `tsc` ผ่าน · `eslint` ผ่าน · ทดสอบ browser จริง (quotations, payments: กรอก → reload → ค่ากลับมา + แจ้งเตือนกู้คืน) ภาพ `screenshots-retest6/autosave-v2-restored.png`
- deploy แล้ว: ตรวจบน deployed 2026-12-23 ด้วยการกรอก→reload ที่ /quotations/new → ค่ากลับมาครบ + แจ้งเตือนกู้คืน (ภาพ screenshots-retest6/autosave-v2-restored.png)

## 14) ตรวจซ้ำ 2026-12-23 (เปิด deployed จริง ไม่ได้อ่านจากเอกสาร)

> ล็อกอิน `admin@mbsuite.app` สำเร็จ · รอ 5 วินาทีก่อนตัดสินทุกหน้า

| Route | ผลที่เห็นจริงวันนี้ |
|---|---|
| `/help` | ✅ มี `<form>` ส่งข้อความ support จริง (พร้อม mailto) |
| `/admin/groups` | ✅ ขึ้น "จัดการกลุ่มผู้ใช้" ภายใน 5 วิ |
| `/admin/members` | ✅ ขึ้นรายการสมาชิกภายใน 5 วิ |
| `/payments/edit/1` | ✅ "ไม่พบข้อมูล" |
| `/payments/print/1` | ✅ "ไม่พบข้อมูล" |
| `/invoices/edit/19` | ✅ "ไม่พบใบแจ้งหนี้" + ลิงก์กลับรายการ |
| `/inventory` | ⚠️ "The Warehouse is Empty" — ไม่มีแถวสินค้าและไม่มีลิงก์ edit |
| `/inventory/edit/2` | ⛔ 404 (ถูกต้องตาม id ที่ไม่มีใน production) |
| Sidebar | ✅ มี Terms / Privacy / Help (มุมล่าง) |

**Contrast วัดจริง (deployed):** หน้าแรก **19 คู่**, `/help` **8 คู่**, `/inventory` **17 คู่** ต่ำกว่า AA · ตัวอย่างซ้ำทุกหน้า: ป้ายหมวด sidebar 12px = **3.75:1** (ต้อง ≥4.5:1)

**Session:** JWT อายุ 1 วัน (`lib/auth.ts:252`) ไม่ต่ออายุ · `POST /api/logout` มีอยู่จริงแต่ลบแค่ cookie (ไม่มี server-side revoke)

> หมายเหตุ: ตารางรีเทสต์ในหัวข้อ 10 เป็นบันทึกประวัติ รอบ 2–3 ที่ยัง ❌ ถูกแก้ผลในรอบ 4–5 และตรวจซ้ำวันนี้แล้วว่า ✅
