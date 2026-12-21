# Site Map ละเอียด — Core (Micro-Business-Suite)

> ตรวจจริงด้วย browser บน deployed 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 80/80) · รีเทสต์: `screenshots-retest/` (80/80) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> URL: https://micro-business-suite.vercel.app · บัญชีที่ใช้: admin (superadmin)

## สรุป

- **80 route patterns** (นับจาก `app/**/page.tsx`) แบ่งเป็น หน้าหลัก/เมนู 29 · หน้าย่อย detail/edit/new/preview 11 · หน้าอื่นที่ไม่อยู่ในเมนู (auth, legal, module scaffold, integration ฯลฯ) 40
- คลิกเปิดจริงครบทั้ง 80 route และรีเทสต์ซ้ำอีกครั้งครบ 80 route (2026-12-21)
- รอบแรก: ✅ ใช้งานได้ปกติ 73 · 🟠 มีปัญหา 7 หน้า
- **รอบรีเทสต์:** ✅ ผ่านเหมือนเดิม 72 · ✅ แก้แล้วผ่าน 1 ข้อ (Terms/Privacy/Help ใน sidebar) · ❌ ยังไม่ผ่าน 5 หน้า · ⛔ 404 เพราะ id ไม่มีข้อมูล 2 หน้า (ดูหัวข้อ 10)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ | สถานะรีเทสต์ 2026-12-21 |
|---|---|---|---|---|---|
| CORE-21-01 | `/admin/groups`, `/admin/members` | เปิดครั้งแรกเห็น "กำลังโหลด..." หลายวินาทีก่อนรายการขึ้น | 🟠 Friction | ต้องขึ้นรายการ/spinner ชัดเจนภายในไม่กี่วินาที | ❌ FAIL (ยังโหลดช้า) |
| CORE-21-02 | `/payments/edit/1`, `/payments/print/1` | ค้างที่ "กำลังโหลด..." ตลอด ไม่มีข้อความ "ไม่พบข้อมูล" | 🟠 Friction | id ที่ไม่มีอยู่ต้องขึ้นข้อความไม่พบข้อมูล ไม่ใช่ค้าง | ❌ FAIL (ยังค้าง) |
| CORE-21-03 | `/invoices/edit/19` | เนื้อหาหน้าว่างเปล่า (เฉพาะ layout) ไม่มีฟอร์ม | 🔴 Blocker | ต้องแสดงฟอร์มแก้ไขหรือข้อความไม่พบ | ❌ FAIL (ยังว่างเปล่า) |
| CORE-21-04 | `/expenses/1/wht53`, `/inventory/edit/1` | 404 ถูกต้องตาม id ที่ไม่มีอยู่ แต่รายการต้นทางไม่แสดงลิงก์ edit ให้เข้า | 🟠 Friction | ต้องเข้าได้จากรายการจริง (หรือระบุ id ที่ใช้ได้) | ⛔ รอข้อมูล id จริง |
| CORE-21-05 | ทั่วทั้งแอป | Terms/Privacy/Help ไม่มีลิงก์ใน sidebar (และไม่มีที่ footer) ทั้งที่เงื่อนไขกำหนดว่าต้องมี | 🟠 Friction | ต้องมีลิงก์ 3 หน้าใน sidebar | ✅ PASS |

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
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ❌ ไม่มี (ไม่มีที่ footer ด้วย) | 10 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · กฎหมายที่ใช้บังคับ — **ยังไม่พบหัวข้อทรัพย์สินทางปัญญา และนโยบายคืนเงิน/ยกเลิกแยกชัดเจน** |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ❌ ไม่มี (ไม่มีที่ footer ด้วย) | ครบตาม PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · แก้ไขนโยบาย — **ควรตรวจว่ามีช่องทางติดต่อ DPO/ผู้ควบคุมข้อมูลหรือไม่** |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ❌ ไม่มี (ไม่มีที่ footer ด้วย) | ช่องทางติดต่อ · คำถามที่พบบ่อย · เอกสารที่เกี่ยวข้อง |

**สรุปให้พี่ฆัง:** ทั้ง 3 หน้ามีอยู่จริงและเปิดได้ และ **รอบรีเทสต์ 2026-12-21 พบลิงก์ทั้ง 3 อยู่ใน sidebar แล้ว (มุมล่าง)** → CORE-21-05 ผ่าน

## 10) รีเทสต์ทุกหน้า 2026-12-21 (คลิกใหม่ทั้ง 80 route)

> หลักฐาน: `screenshots-retest/` (80 ภาพ) · ไม่ตัดสินจากความจำหรือ diff แต่เปิดหน้า deployed ใหม่ทุกหน้า

| ผล | จำนวน | หน้า |
|---|---|---|
| ✅ ผ่าน (เหมือนเดิม) | 72 | หน้าอื่นทั้งหมดที่ไม่มีปัญหา |
| ✅ แก้แล้วผ่าน | 1 ข้อ | Terms/Privacy/Help อยู่ใน sidebar แล้ว |
| ❌ ยังไม่ผ่าน | 5 หน้า | ดูตารางล่าง |

| Route | ปัญหาเดิม | ผลรีเทสต์วันนี้ | หลักฐาน |
|---|---|---|---|
| [`/admin/groups`](screenshots-retest/admin__groups.png) | โหลดช้า | ❌ ยังขึ้น "กำลังโหลด..." หลายวินาที | ภาพรีเทสต์ |
| [`/admin/members`](screenshots-retest/admin__members.png) | โหลดช้า | ❌ ยังขึ้น "กำลังโหลด..." หลายวินาที | ภาพรีเทสต์ |
| [`/payments/edit/1`](screenshots-retest/payments__edit__1.png) | ค้างกำลังโหลด | ❌ ยังค้าง "กำลังโหลด..." | ภาพรีเทสต์ |
| [`/payments/print/1`](screenshots-retest/payments__print__1.png) | ค้างกำลังโหลด | ❌ ยังค้าง "กำลังโหลด..." | ภาพรีเทสต์ |
| [`/invoices/edit/19`](screenshots-retest/invoices__edit__19.png) | หน้าว่าง | ❌ ยังว่างเปล่า ไม่มีฟอร์ม | ภาพรีเทสต์ |
| [`/expenses/1/wht53`](screenshots-retest/expenses__1__wht53.png) | 404 | ⛔ ไม่มีข้อมูล id นี้ (404 ถูกต้อง) | ภาพรีเทสต์ |
| [`/inventory/edit/1`](screenshots-retest/inventory__edit__1.png) | 404 | ⛔ ไม่มีข้อมูล id นี้ (404 ถูกต้อง) | ภาพรีเทสต์ |

**หมายเหตุความจริง:** พบ commit ในเครื่อง `2fdb9f3 fix(ux): sidebar legal links, explicit not-found invoice edit, bounded payment fetches` แต่บน deployed ที่คลิกจริงวันนี้ แก้แล้วเฉพาะ sidebar links — หน้าอื่นยังไม่แสดงการแก้ (ยังไม่ deploy หรือ deploy แล้วไม่ครบ) ห้ามถือว่าผ่านจนกว่าจะคลิกยืนยันใหม่

