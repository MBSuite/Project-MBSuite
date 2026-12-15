# UX Audit Report — Micro-Business-Suite (Core)

- **รหัสแอป:** `core`
- **ธุรกิจ:** ระบบบัญชีกลาง / SME
- **URL ที่ deploy จริง:** https://micro-business-suite.vercel.app/
- **บทบาทผู้ใช้:** <ยังไม่ได้ระบุ>
- **สถานะรวม:** 🔄 `in_progress`

## ตารางผลตรวจรับต่อภารกิจ (Human UX Tester)

| ภารกิจ | ทำเสร็จไหม | จำนวนคลิก | จุดที่งง (วินาทีที่เริ่มลังเล) | สิ่งที่เห็นบนจอ (คำพูด/ข้อความ) | ระดับ | Screenshot / Step ที่ค้าง |
|---|---|---|---|---|---|---|
| เปิดหน้าแรก ดูรายละเอียดฟีเจอร์ เลือกโมดูล และไปยังหน้าเข้าสู่ระบบ/ลงทะเบียน | ไม่ | 6 | 2-3 วินาที (ลังเลตอนกดการ์ดโมดูลที่คลิกไม่ได้ และรอเปลี่ยนหน้าไป /register) | หน้าแรกชัดมาก แต่การ์ด 6 โมดูลเขียนว่า 'เลือกโมดูลให้ตรงกับธุรกิจของคุณ' แต่กดเลือกไม่ได้, หน้า /register เปลี่ยนหัวเป็น MICROACCOUNT และปุ่มด้านล่างโดนตัดบนจอ 1280x800, หน้า /login ติดล็อกอิน | 🔴 Blocker | /home/neon13/.gemini/antigravity/brain/98acbeb9-dbcf-4791-86bc-dc98a691a9a8/browser_evidence/e1521309-7f2c-4ef5-a5d2-9629973819a6/final_step_23.png / หยุดที่หน้า /login เพื่อรอพี่ฆังล็อกอินหรือแจ้งบัญชีทดสอบ |
| สมัครบัญชีใหม่ (/register) และเข้าสู่ระบบ Core (/) | ใช่ | 9 | 3-5 วินาที (หลังสมัครเด้งมาหน้า /login เงียบๆ ไม่มีข้อความว่าสมัครสำเร็จ, และหน้าหลักสะกดผิด 'กระแสนเงินสด') | สมัครได้จริงและเข้าสู่ระบบได้, ข้อมูลแยกบริษัทถูกต้องเป็น ฿0 ไม่รั่วข้ามบริษัท, แต่เจอคำว่า 'กระแสนเงินสด' และขึ้น 'STATUS: PROFIT' ทั้งที่กำไร ฿0 | 🟠 Friction | /home/neon13/.gemini/antigravity/brain/98acbeb9-dbcf-4791-86bc-dc98a691a9a8/browser_evidence/e1521309-7f2c-4ef5-a5d2-9629973819a6/final_step_56.png |
| P0 Core recurring: เปิดตรวจหน้ารอบบิลอัตโนมัติ (/recurring), ผังบัญชี (/admin/coa), และตั้งค่า (/settings) ด้วยบัญชีเจ้าของบริษัทที่สมัครใหม่ | ไม่ | 4 | 2-5 วินาที (ตกใจที่ผู้สมัครเปิดบริษัท 1 คนเข้าหน้าของบริษัทตัวเองไม่ได้) | /recurring ขึ้น 'ไม่มีสิทธิ์เข้าถึงหน้านี้ — สงวนสำหรับผู้ดูแลระบบ (Admin) เท่านั้น'; กด ผังบัญชี และ ตั้งค่า เด้งกลับหน้าหลักเงียบๆ ไม่มีข้อความบอก; /invoices เปิดได้ปกติไม่รั่วข้ามบริษัท | 🔴 Blocker | /home/neon13/.gemini/antigravity/brain/98acbeb9-dbcf-4791-86bc-dc98a691a9a8/browser_evidence/e1521309-7f2c-4ef5-a5d2-9629973819a6/final_step_56.png / ผู้สมัครเปิดบริษัทใหม่ได้สิทธิ์ไม่ถึง Admin จึงตรวจไส้ใน /recurring ไม่ได้ |

## เช็คลิสต์รายหน้า

| Route | สถานะ | หมายเหตุ | อัปเดตล่าสุด |
|---|---|---|---|
| `/` | ✅ done | ตรวจหน้าแรก + #features + #modules แล้ว | 2026-12-11 20:52:03 +07:00 |
| `/accounting/reconciliation` | ⬜ pending | - | - |
| `/admin/backup` | ⬜ pending | - | - |
| `/admin/bridge-link-management` | ⬜ pending | - | - |
| `/admin/bridge-sync` | ⬜ pending | - | - |
| `/admin/coa` | ⛔ blocked | Blocker: กดแล้วเด้งกลับ / เงียบๆ ไม่มีแจ้งเตือน | 2026-12-12 23:28:40 +07:00 |
| `/admin/company` | ⬜ pending | - | - |
| `/admin/customers` | ⬜ pending | - | - |
| `/admin/groups` | ⬜ pending | - | - |
| `/admin/members` | ⬜ pending | - | - |
| `/admin/members/edit/[id]` | ⬜ pending | - | - |
| `/admin/members/new` | ⬜ pending | - | - |
| `/admin/modules` | ⬜ pending | - | - |
| `/admin/permissions` | ⬜ pending | - | - |
| `/admin/plugins` | ⬜ pending | - | - |
| `/admin/support` | ⬜ pending | - | - |
| `/ai` | ⬜ pending | - | - |
| `/bank-reconcile` | ⬜ pending | - | - |
| `/branches` | ⬜ pending | - | - |
| `/calendar` | ⬜ pending | - | - |
| `/cash-flow` | ⬜ pending | - | - |
| `/contacts` | ⬜ pending | - | - |
| `/contacts/edit/[id]` | ⬜ pending | - | - |
| `/contacts/new` | ⬜ pending | - | - |
| `/crm` | ⬜ pending | - | - |
| `/custom-forms` | ⬜ pending | - | - |
| `/expenses` | ⬜ pending | - | - |
| `/expenses/[id]/wht53` | ⬜ pending | - | - |
| `/fb` | ⬜ pending | - | - |
| `/hotel` | ⬜ pending | - | - |
| `/integrations/delivery` | ⬜ pending | - | - |
| `/integrations/ecommerce` | ⬜ pending | - | - |
| `/inventory` | ⬜ pending | - | - |
| `/inventory/categories` | ⬜ pending | - | - |
| `/inventory/edit/[id]` | ⬜ pending | - | - |
| `/inventory/new` | ⬜ pending | - | - |
| `/inventory/variants` | ⬜ pending | - | - |
| `/invoices` | ✅ done | เปิดได้ปกติ สถานะว่าง (ไม่รั่วข้ามบริษัท) | 2026-12-12 23:28:40 +07:00 |
| `/invoices/edit/[id]` | ⬜ pending | - | - |
| `/invoices/new` | ⬜ pending | - | - |
| `/invoices/preview/[id]` | ⬜ pending | - | - |
| `/invoices/wht50/[id]` | ⬜ pending | - | - |
| `/journals` | ⬜ pending | - | - |
| `/journals/new` | ⬜ pending | - | - |
| `/login` | ✅ done | เข้าสู่ระบบด้วยบัญชีสมัครใหม่ได้สำเร็จ | 2026-12-12 23:28:40 +07:00 |
| `/mrp` | ⬜ pending | - | - |
| `/offline` | ⬜ pending | - | - |
| `/payments` | ⬜ pending | - | - |
| `/payments/edit/[id]` | ⬜ pending | - | - |
| `/payments/new` | ⬜ pending | - | - |
| `/payments/print/[id]` | ⬜ pending | - | - |
| `/payroll` | ⬜ pending | - | - |
| `/pharmacy` | ⬜ pending | - | - |
| `/pos` | ⬜ pending | - | - |
| `/profile` | ⬜ pending | - | - |
| `/promotions` | ⬜ pending | - | - |
| `/quotations` | ⬜ pending | - | - |
| `/quotations/[id]/preview` | ⬜ pending | - | - |
| `/quotations/edit/[id]` | ⬜ pending | - | - |
| `/quotations/new` | ⬜ pending | - | - |
| `/receipts` | ⬜ pending | - | - |
| `/recurring` | ⛔ blocked | Blocker: บัญชีที่สมัครเปิดบริษัทใหม่ได้สิทธิ์ไม่ถึง Admin เข้าหน้านี้ไม่ได้ | 2026-12-12 23:28:40 +07:00 |
| `/register` | ✅ done | ตรวจหน้าลงทะเบียนแล้ว (มี Friction ปุ่ม/หัวข้อ) | 2026-12-11 20:52:03 +07:00 |
| `/register/promote` | ⬜ pending | - | - |
| `/rental` | ⬜ pending | - | - |
| `/reports/employee-sales` | ⬜ pending | - | - |
| `/reports/profit-loss` | ⬜ pending | - | - |
| `/reports/sales-analytics` | ⬜ pending | - | - |
| `/service` | ⬜ pending | - | - |
| `/services` | ⬜ pending | - | - |
| `/settings` | ⛔ blocked | Blocker: กดไอคอนเฟืองแล้วเด้งกลับ / เงียบๆ ไม่มีแจ้งเตือน | 2026-12-12 23:28:40 +07:00 |
| `/settings/patterns` | ⬜ pending | - | - |
| `/tax-reports` | ⬜ pending | - | - |
| `/vouchers` | ⬜ pending | - | - |
| `/vouchers/new` | ⬜ pending | - | - |
