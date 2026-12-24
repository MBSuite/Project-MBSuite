# Audit Context — Core (Micro-Business-Suite) · อัปเดต 2026-12-25

> ตรวจจริงบน deployed ด้วย browser จริง (คลิก/กรอกจริง) · ไม่เดา

## ระบบ
- แอป: Core / Micro-Business-Suite — `00-PRODUCTS/Micro-Business-Suite`
- URL: https://micro-business-suite.vercel.app
- บัญชีทดสอบ: U01 `superadmin@exa.example.test` / `Test@EX2601`, U02 `admin.core@exa.example.test` / `Test@EX2602`, U03 `user.core@exa.example.test` / `Test@EX2603` (TEST-DATA-MASTER)

## สถานะล่าสุด (2026-12-25 QA recheck + DEV fix)
- ✅ สวีป 80 route บน deployed พร้อม screenshot ใหม่ (`screenshots/` อ้างอิง `Core-SITEMAP.md`)
- ✅ Login U01-U03 / dashboard / settings ตามสิทธิ์ ผ่าน
- ✅ CRUD จริงผ่าน: contact (สร้าง/แก้ไข), category, product, invoice(+preview), quotation(+preview), service, payment, expense
- ⚠️ แก้โค้ดแล้ว รอตรวจ deployed:
  - Contacts create/edit ไม่มี feedback/redirect หลังบันทึก → แก้ `app/contacts/new/page.tsx`, `app/contacts/edit/[id]/EditContactClient.tsx` (replace+refresh ทันที)
  - Contacts ปุ่มลบ icon-only ไม่ทำงาน → เพิ่ม `deleteContact` + `ContactDeleteButton` (`app/actions/contacts.ts`, `app/contacts/ContactDeleteButton.tsx`, `app/contacts/page.tsx`)
  - Promotions สร้างแล้วไม่เห็น feedback/รายการชัด → เพิ่ม success/error notice + await reload (`app/promotions/page.tsx`)
- ✅ ปิดแล้ว (deployed retest 2026-12-25): Branches QA01 แสดงในรายการ, POST ซ้ำได้ 409 และ UI แสดง error ชัดเจน (`_evidence__branches-list-shows-qa01-after-deploy.png`, `_evidence__branches-duplicate-409-error-shown-2026-12-25.png`)

## หลักฐานบั๊ก
- `_evidence__contact-new-after-save-still-on-form.png`
- `_evidence__contact-edit-after-save-still-on-form.png`
- `_evidence__contact-list-shows-new-customer.png`
- `_evidence__contact-delete-click-no-effect.png`
- `_evidence__promotion-create-attempt.png`
- `_evidence__branch-create-500-recheck.png`
- `_evidence__branch-retest-409-not-listed.png`

## กติกา
- ทำตาม `AGENTS.md` โฟลเดอร์นี้
- ห้าม push/ห้ามแตะ DB/ห้ามแก้ secret; ปัญหา DB แจ้ง `../AUDIT-Micro-Business-Admin/REPORTS/`
