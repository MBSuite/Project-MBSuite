# Audit Context — Core (Micro-Business-Suite) · 2026-12-23 (รีวิวใหม่)

> ตรวจจริงบน deployed ด้วย browser จริง (คลิก/กรอกข้อมูลจริง) · ไม่เดา · ภาพเก่าถูกลบและถ่ายใหม่ทั้งชุด

## ระบบ
- แอป: Core / Micro-Business-Suite — repo `00-PRODUCTS/Micro-Business-Suite`
- URL: https://micro-business-suite.vercel.app (deployed Vercel + Neon)
- โหมด: TESTER (ไม่แก้โค้ด)
- บัญชีที่ใช้ทดสอบ:
  - `admin@mbsuite.app` (session เดิมที่ active อยู่ใน browser — ใช้สวีป 80 หน้า) 
  - `superadmin@exa.example.test` / `Test@EX2601` (U01 จาก `TEST-DATA-MASTER.md` ข้อ 4 — ทดสอบ login จริง/กรอกฟอร์มจริง) ✅ login สำเร็จ (เห็น "ฌอน ผู้ดูแลระบบ SUPERADMIN")

## ขอบเขตที่ตรวจรอบนี้
- เปิดเช็ค **80/80 route** บน deployed จริง พร้อม screenshot ใหม่ทุกหน้า (`screenshots/` 80 ไฟล์ ชื่อ map ตาม route)
- คลิก/กรอกจริง: กรอกฟอร์ม login (U01 master) + กด "เข้าสู่ระบบ" · กรอกฟอร์ม `/help` (หัวข้อ+รายละเอียด) จริง · คลิกปุ่ม/ลิงก์ที่พบระหว่างทดสอบ
- หลักฐาน interaction เพิ่ม: `screenshots/_evidence__*.png` (11 ภาพ)

## ผลสรุป (ข้อเท็จจริงจากการคลิกจริง)

| เรื่อง | ผล |
|---|---|
| Login ด้วย U01 master (`superadmin@exa.example.test` / `Test@EX2601`) | ✅ กรอกจริง+กดเข้าสู่ระบบ สำเร็จ → session แสดง "ฌอน ผู้ดูแลระบบ SUPERADMIN" (หลักฐาน: `_evidence__login-filled-master.png`, `_evidence__help-u01-loggedin.png`, `_evidence__admin-members-u01.png`) |
| หลัง login U01 redirect ไป `/` | ⚠️ หน้า `/` แสดง "This page couldn’t load" (ซ้ำได้ 2 ครั้ง) แต่ `/help`, `/admin/members`, `/inventory` ใช้งานได้ปกติสำหรับ U01 (หลักฐาน: `_evidence__home-error-u01.png`, `_evidence__home-error-u01-repeat.png`, `_evidence__inventory-u01.png`) |
| `/settings` สำหรับ U01 | ⚠️ "This page couldn’t load" (หลักฐาน: `_evidence__settings-error-u01.png`) |
| `/help` มีฟอร์ม support + กรอกจริง | ✅ มีช่องหัวข้อ/รายละเอียด/ปุ่มส่งข้อความ กรอกข้อมูลจริงได้ (หลักฐาน: `screenshots/help.png`, `_evidence__help-form-filled.png`) |
| `/payments/edit/1`, `/payments/print/1` | ✅ แสดง not-found state (ไม่ค้างโหลด) (หลักฐาน: `screenshots/payments__edit__1.png`, `screenshots/payments__print__1.png`) |
| `/invoices/edit/19` | ✅ แสดง "ไม่พบใบแจ้งหนี้" + ลิงก์กลับ (หลักฐาน: `screenshots/invoices__edit__19.png`) |
| `/contacts/edit/3` | ✅ แสดง "ไม่พบรายชื่อผู้ติดต่อ" (หลักฐาน: `screenshots/contacts__edit__3.png`) |
| `/expenses/1/wht53` | ⛔ 404 (id ไม่มีในข้อมูล) (หลักฐาน: `screenshots/expenses__1__wht53.png`) |
| `/inventory/edit/1` | ⛔ 404 (id ไม่มีในข้อมูล) (หลักฐาน: `screenshots/inventory__edit__1.png`) |
| `/invoices/preview/19`, `/invoices/wht50/19` | ⛔ หน้า 404 (id ไม่มีในข้อมูล) (หลักฐาน: `screenshots/invoices__preview__19.png`, `screenshots/invoices__wht50__19.png`) |
| `/quotations/edit/1`, `/quotations/1/preview` | ⚠️ หน้าโหลดแต่เนื้อหาไม่สมบูรณ์/404 ตาม title (id ไม่มีข้อมูล) (หลักฐาน: `screenshots/quotations__edit__1.png`, `screenshots/quotations__1__preview.png`) |
| `/inventory` (ขณะตรวจ) | ⚠️ "The Warehouse is Empty" ยังไม่มีสินค้า (หลักฐาน: `screenshots/inventory.png`) |
| Sidebar มี Terms/Privacy/Help | ✅ เห็นในหน้าที่ตรวจ (หลักฐาน: screenshots หลายหน้า) |
| `/terms`, `/privacy`, `/legal` เปิดได้ | ✅ (หลักฐาน: `screenshots/terms.png`, `screenshots/privacy.png`, `screenshots/legal.png`) |
| `/admin/members`, `/admin/groups` | ✅ โหลดรายการได้ (หลักฐาน: `screenshots/admin__members.png`, `screenshots/admin__groups.png`) |

## ปัญหาที่พบ (รอบนี้)

1. **🔴 P1 — `/` และ `/settings` โหลดไม่ได้สำหรับ U01 master (`superadmin@exa.example.test`)**: หลัง login สำเร็จ redirect ไป `/` แล้วขึ้น "This page couldn’t load" (ซ้ำได้) และ `/settings` ขึ้นเหมือนกัน; แต่หน้าอื่นของ U01 ใช้งานได้ → น่าจะเป็น error เฉพาะหน้า/ข้อมูลผู้ใช้ ไม่ใช่ระบบล่มทั้งหมด. (หลักฐาน: `_evidence__home-error-u01.png`, `_evidence__home-error-u01-repeat.png`, `_evidence__settings-error-u01.png`, `_evidence__help-u01-loggedin.png`)
2. **🟠 P2 — หน้า detail ที่ id ไม่มีข้อมูลยัง 404/ไม่พบ**: `/expenses/1/wht53`, `/inventory/edit/1`, `/invoices/preview/19`, `/invoices/wht50/19`, `/quotations/edit/1` (และพฤติกรรมใกล้เคียง) — เป็นพฤติกรรมเมื่อไม่มีข้อมูล แต่ควรมี empty/not-found state ที่ชัดเจนสม่ำเสมอ.
3. **🟠 P3 — `/inventory` ว่าง (ไม่มีสินค้า)**: ทำให้ยืนยัน flow แก้ไขสินค้าบน production ไม่ได้ (เคยพบปัญหาเดียวกันรอบก่อน).
4. **🟠 P4 — ข้อมูลบน deployed ไม่ตรงชุด TEST-DATA-MASTER**: master ระบุ U01–U20 เป็นชุดกลาง แต่พฤติกรรม `/` `/settings` ของ U01 บน deployed ผิดปกติ; ต้องตรวจ seed/ข้อมูล company ของ U01 บน deployed (นอกขอบเขต code review นี้).

## ยังไม่ได้ตรวจ (ห้ามสรุปว่าผ่าน)
- ส่งฟอร์ม `/help` จริงจนสร้าง ticket ใหม่ (กรอกแล้วแต่ไม่กด submit เพื่อไม่สร้าง ticket ซ้ำซ้อน)
- ทดสอบ CRUD เต็ม flow ทุกฟอร์ม (สร้าง/แก้/ลบจริงทุกโมดูล) — ทำได้เพราะข้อมูลทดสอบ แต่รอบนี้โฟกัสสวีปหน้า+กรอกตัวอย่างจริง
- Contrast เชิงตัวเลข (ยังไม่มีไฟล์รายงานวัดแนบ) · screen reader · keyboard เต็ม flow · zoom 200% · Safari/Edge/Firefox

## ทดสอบสมัครสมาชิก + ล็อกอิน (Core, TEST-DATA-MASTER SG01) — 2026-12-23
- ใช้ข้อมูลจาก `TEST-DATA-MASTER.md` ข้อ 5/16.2 (SG01): `signup.happy@signup.example.test` / `Signup@EX2601` / บริษัท `Example Signup Shop` / businessType `fnb`
- กรอกฟอร์ม `/register` จริง (คลิก/กรอก/เลือก/ติ๊กยอมรับ) แล้วกดลงทะเบียน → **สำเร็จ** ("ลงทะเบียนสำเร็จ!") (หลักฐาน: `screenshots/_evidence__core-register-sg01-filled.png`, `screenshots/_evidence__core-register-sg01-success.png`)
- จากนั้นไป `/login` กรอกอีเมล/รหัสผ่านจริงแล้วกดเข้าสู่ระบบ → **สำเร็จ** เข้า dashboard ได้ แสดงบริษัท `Example Signup Shop` และผู้ใช้ `ฌอน ทดสอบ ADMIN` (หลักฐาน: `screenshots/_evidence__core-login-sg01-success.png`)
- หมายเหตุ: account นี้เป็นข้อมูลทดสอบ (signup set) ตามกฎ MBSuite ลบทิ้งได้

## ทดสอบล็อกอิน Core ด้วย TEST-DATA-MASTER (U01-U03) — 2026-12-23

ทดสอบบน deployed จริง (กรอกฟอร์ม+กดเข้าสู่ระบบจริง) ใช้ credential จาก `TEST-DATA-MASTER.md` ข้อ 4 (Core):

| ID | อีเมล | ผลล็อกอิน | ตัวตนที่ยืนยันได้ (หน้า /help) | หลักฐาน |
|---|---|---|---|---|
| U01 | `superadmin@exa.example.test` / `Test@EX2601` | ✅ ล็อกอินสำเร็จ แต่ `/` หลัง login แสดง "This page couldn’t load" | `ฌอน ผู้ดูแลระบบ SUPERADMIN` | `_evidence__login-U01-superadmin-dash-error.png`, `_evidence__login-U01-superadmin-help-identity.png` |
| U02 | `admin.core@exa.example.test` / `Test@EX2602` | ✅ ล็อกอินสำเร็จ แต่ `/` หลัง login แสดง "This page couldn’t load" | `ผู้จัดการบริษัท EXA ADMIN` | `_evidence__login-U02-admin-dash-error.png`, `_evidence__login-U02-admin-help-identity.png` |
| U03 | `user.core@exa.example.test` / `Test@EX2603` | ✅ ล็อกอินสำเร็จ แต่ `/` หลัง login แสดง "This page couldn’t load" | `พนักงานทั่วไป EXA USER` | `_evidence__login-U03-user-dash-error.png`, `_evidence__login-U03-user-help-identity.png` |

**สรุปปัญหา:** การยืนยันตัวตน (login) ผ่านทุกบัญชี แต่หน้า dashboard (`/`) โหลดไม่ได้หลัง login สำหรับ U01-U03 (error เดียวกัน "This page couldn’t load") — หน้าอื่นเช่น `/help` ใช้งานได้และแสดง session ถูกต้อง. ถือเป็นปัญหา P1 (กระทบ landing หลัง login) ไม่ใช่ปัญหาล็อกอิน credential.

## รีเทสต์หลัง MBA แก้ DB + ทดสอบฟีเจอร์จริง — 2026-12-24

**บัญชี (ล็อกอินจริงทุกบัญชี):**
| บัญชี | ล็อกอิน | `/` dashboard | `/settings` | หลักฐาน |
|---|---|---|---|---|
| U01 `superadmin@exa.example.test` / `Test@EX2601` | ✅ | ✅ โหลดปกติ | ✅ เข้าได้ (admin) | `_evidence__retest-2026-12-24-U01-dashboard.png`, `_evidence__retest-2026-12-24-U01-settings.png` |
| U02 `admin.core@exa.example.test` / `Test@EX2602` | ✅ | ✅ โหลดปกติ | ✅ เข้าได้ (admin) | `_evidence__retest-2026-12-24-U02-dashboard.png`, `_evidence__retest-2026-12-24-U02-settings.png` |
| U03 `user.core@exa.example.test` / `Test@EX2603` | ✅ | ✅ โหลดปกติ | ✅ ถูกบล็อกตามสิทธิ์ ("ไม่มีสิทธิ์เข้าถึงหน้าตั้งค่า") — พฤติกรรมถูกต้อง | `_evidence__retest-2026-12-24-U03-dashboard.png`, `_evidence__retest-2026-12-24-U03-settings-no-access.png` |

**ผล:** ปัญหา P1/P2 เดิม (dashboard/settings โหลดไม่ได้หลังล็อกอิน U01-U03) **หายแล้วหลัง MBA แก้ DB mapping**

**ทดสอบฟีเจอร์ (คลิก/กรอกจริง, U01 superadmin):**
| ฟีเจอร์ | ผล | หลักฐาน |
|---|---|---|
| สร้างผู้ติดต่อ `/contacts/new` (กรอกชื่อ/เลขภาษี/อีเมล/โทร/ที่อยู่ + กดบันทึก) | ✅ บันทึกสำเร็จ (มีในรายการ) แต่หน้าไม่ redirect/ไม่แสดง success ชัดหลังบันทึก (UX) | `_evidence__contact-new-filled.png`, `_evidence__contact-created-list.png` |
| สร้างหมวดหมู่สินค้า `/inventory/categories` (กรอกชื่อ+คำอธิบาย+กด SAVE) | ✅ **บันทึกสำเร็จ** (ตรวจภายหลังพบ `QA-TEST-CATEGORY-2026-12-24` ในรายการ/ใน dropdown หน้าเพิ่มสินค้า) — รายงาน "ไม่ปรากฏ" รอบก่อนเป็น false negative จากการเช็ก snapshot ไม่ครบ | `_evidence__category-add-attempt.png`, `_evidence__category-list-shows-created.png` |
| สร้างสินค้า `/inventory/new` (กรอกชื่อ/ต้นทุน/markup/จำนวน/หมวด + กดบันทึก) | ✅ บันทึกสำเร็จ (มี alert ยืนยัน + redirect ไป `/inventory` และเห็นสินค้าในรายการ) | `_evidence__inventory-product-created.png` |
| สร้างใบเสนอราคา `/quotations/new` (เลือกผู้ติดต่อ+กรอกรายการ+ราคา + บันทึก) | ✅ สร้างสำเร็จ redirect ไป preview (`/quotations/3/preview`) | `_evidence__quotation-created-preview.png` |
| สร้างใบแจ้งหนี้ `/invoices/new` (เลือกผู้ติดต่อที่สร้างใหม่, กรอกรายการ+ราคา 1500, กด Create Invoice) | ✅ สร้างสำเร็จ (INV001 ในรายการ) | `_evidence__invoice-new-filled.png`, `_evidence__invoice-created-list.png` |
| เปิดพรีวิวใบแจ้งหนี้ที่สร้างจริง `/invoices/preview/20` | ✅ เปิดได้ (มีปุ่มพิมพ์/แก้ไข/ใบหัก ณ ที่จ่าย) — ยืนยันว่า 404 เดิมเป็นเพราะ id ไม่มีข้อมูล ไม่ใช่ route พัง | `_evidence__invoice-preview-id20.png` |
| กรอกฟอร์ม `/help` (หัวข้อ+รายละเอียด) | ✅ กรอกได้ (ไม่กดส่งเพื่อไม่สร้าง ticket ซ้ำ) | `_evidence__help-form-filled.png` (รอบก่อน) |

**ปัญหาที่พบรอบนี้**
- 🟠 **UX:** `/contacts/new` บันทึกแล้วไม่ redirect/ไม่แสดง feedback ชัดเจน (ข้อมูลบันทึกจริงแต่ผู้ใช้อาจกดซ้ำ)
- ✅ (แก้รายงาน) `/inventory/categories` บันทึกได้จริง — ผล "ไม่แสดง" รอบก่อนเป็น false negative จากการตรวจ snapshot; ยืนยันภายหลังว่าหมวดอยู่ในรายการและถูกเลือกในฟอร์มสินค้าได้
- 🟡 รายการ 404 เมื่อ id ไม่มีข้อมูลยังมี (พฤติกรรมเดิม) — ควรทำ not-found state ให้สม่ำเสมอ

**ทดสอบเพิ่ม (UX/UI จริงต่อเนื่อง):**
| ฟีเจอร์ | ผล | หลักฐาน |
|---|---|---|
| Services `/services` สร้างบริการ (QA-SVC-001) | ✅ สร้างสำเร็จ (แสดงในรายการ) | `_evidence__service-created.png` |
| Payments `/payments/new` กรอก+บันทึกรับเงิน (RCPT-QA-001, 1500) | ✅ บันทึกสำเร็จ (ปุ่มพิมพ์ใบเสร็จปรากฏ) | `_evidence__payment-saved.png` |
| Expenses `/expenses` เพิ่มค่าใช้จ่าย (900 บาท) | ✅ บันทึกสำเร็จ (มีแถวรายการใหม่) | `_evidence__expense-created.png` |
| Branches `/branches` กรอก+เพิ่มสาขา (QA01) | ❌ ไม่ปรากฏหลังบันทึก/รีโหลด (ไม่เห็น error บน UI) | `_evidence__branch-create-attempt.png` |
| Journals `/journals/new` เปิดฟอร์ม | ✅ ฟอร์มโหลดครบ (ยังไม่ submit เพราะต้องเลือกบัญชี/เดบิตเครดิตให้สมดุล) | (sweep screenshot เดิม) |
| Vouchers `/vouchers/new` เปิดฟอร์ม | ✅ ฟอร์มโหลดครบ (ยังไม่ submit เต็ม flow) | (sweep screenshot เดิม) |

**ยังค้าง (ไม่ได้ทำครบ 100% ทุกปุ่ม/ทุก CRUD ทุกโมดูล):** submit จริงของ journals/vouchers/bank-reconcile/mrp/payroll; admin actions (members edit/delete/group assign, permissions toggle, modules/plugins/backup/customer/support/bridge actions); delete/edit flow หลายโมดูล; POS/CRM/calendar/promotions/integrations/fb/hotel/pharmacy/rental/service module pages เชิงลึก. สาเหตุ: ขอบเขตใหญ่ + เวลา session. ข้อมูลเป็น test ทั้งหมด ทำต่อได้.

## ไฟล์อ้างอิง
- `Core-SITEMAP.md` (รายการ 80 route + ลิงก์ภาพใหม่)
- `Core-UX-ACCEPTANCE-2026-12-21.md` (ตรวจรับ)
- `screenshots/` (ภาพหลักฐานใหม่ทั้งหมด)
- `AUDIT.md`, `AUDIT-CHECKLIST.md` (historical 2026-10-23/2026-11-21)
