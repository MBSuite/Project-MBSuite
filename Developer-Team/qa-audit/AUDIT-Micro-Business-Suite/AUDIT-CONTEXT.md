# Audit Context — Core (Micro-Business-Suite) · อัปเดต 2026-12-26

> ตรวจจริงบน deployed ด้วย browser จริง (คลิก/กรอกจริง) · ไม่เดา

## ระบบ
- แอป: Core / Micro-Business-Suite — source โค้ด: `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Suite` (อยู่ในขอบเขตการทำงานของโฟลเดอร์นี้)
- URL (deployed): https://micro-business-suite.vercel.app
- บัญชีทดสอบ: U01 `superadmin@exa.example.test` / `Test@EX2601`, U02 `admin.core@exa.example.test` / `Test@EX2602`, U03 `user.core@exa.example.test` / `Test@EX2603` (TEST-DATA-MASTER)

## สถานะล่าสุด (2026-12-25 QA recheck + DEV fix + retest deployed)
- ✅ สวีป 80 route บน deployed พร้อม screenshot ใหม่ (`screenshots/` อ้างอิง `Core-SITEMAP.md`)
- ✅ Login U01-U03 / dashboard / settings ตามสิทธิ์ ผ่าน
- ✅ CRUD จริงผ่าน: contact (สร้าง/แก้ไข/ลบ), category, product, invoice(+preview), quotation(+preview), service, payment, expense
- ✅ ปิดแล้ว (deployed retest 2026-12-25): Contacts new redirect ทำงาน, Contacts edit redirect ทำงาน, Contacts delete ทำงาน (confirm+ลบจริง) (`_evidence__contact-new-redirect-works-2026-12-25.png`, `_evidence__contact-edit-redirect-works-2026-12-25.png`, `_evidence__contact-delete-works-2026-12-25.png`)
- ✅ ปิดแล้ว (deployed retest 2026-12-25): Promotions create แสดง success notice + รายการในตาราง (`_evidence__promotions-retest-no-result-2026-12-25.png`, network POST/GET 200)
- ✅ ปิดแล้ว (deployed retest 2026-12-25): Branches QA01 แสดงในรายการ, POST ซ้ำได้ 409 และ UI แสดง error ชัดเจน (`_evidence__branches-list-shows-qa01-after-deploy.png`, `_evidence__branches-duplicate-409-error-shown-2026-12-25.png`)

## ปัญหาใหม่ (2027-01-03, UAT financial E2E — ต้องแก้ก่อนปิด)
- 🔴 **FIN-01 (Critical):** รับเงิน 0 บาทได้ แล้วใบแจ้งหนี้ 2,140 บาทถูกเปลี่ยนเป็น "ชำระแล้ว" พร้อมออกใบเสร็จ 0 บาท (invoice 21 / payment 15) — logic การเงินผิด
- 🟠 **FIN-02 (Major):** กรอกยอดติดลบได้ (-500) ระบบคำนวณ VAT/ยอดสุทธิติดลบ และมี payment 16,17 เกิดขึ้น
- 🟠 **FIN-03 (Major):** กดบันทึกซ้ำทำให้เห็นข้อความ error ดิบจากฐานข้อมูล (`payments_payment_no_key`)
- 🟠 **FIN-04 (Major):** คำว่า "ยอดสุทธิ" ใช้คนละความหมายระหว่างรายการ/ใบเสร็จ (ก่อน VAT) กับหน้าพรีวิว/หน้าชำระ (รวม VAT)
- หลักฐาน/รายละเอียด: `REPORTS/2027-01-02-ONLINE-FINANCIAL-E2E-ISSUES.md`, `REPORTS/2027-01-03-DEV-HANDOFF-FINANCIAL-PAYMENT-VALIDATION.md` (ใบส่ง DEV), รายงาน UAT `MBSuite-UAT-TESTER/reports/2027-01-02-ONLINE-FINANCIAL-E2E-SUITE.md`
- มติพี่ฆัง 2027-01-03: "ไม่ถูก logic ต้องแก้" · (ก) **ทาง A = DEV Core นำเข้า 4 ไฟล์หลัก** (บันทึกแล้วในรอบนี้) · (ข) DEV ต้องแก้โค้ด + เก็บกวาดรายการทดสอบค้างบน staging แบบมีร่องรอย (ห้ามลบทิ้งเงียบ) · (ค) แก้เสร็จแล้วให้ UAT retest บน staging
- สถานะ: **Dev Complete (รอ deploy + UAT retest)** — แก้โค้ด local ใน `00-PRODUCTS/Micro-Business-Suite` commit `e765ffc`, `465dba5` (`typecheck` ผ่าน). **ยังไม่ได้เปิด UX/UI คลิกจริง** เพราะ env local ชี้ Neon production (`npm run db:target` = production) และต้องปฏิบัติตามกฎความปลอดภัย; ต้องทดสอบบน staging/disposable DB หลัง deploy.
- เก็บกวาด staging แล้ว 2027-01-03 (TOTP OK, ไม่ลบทิ้ง): invoice 20/21 `paid -> sent` + note audit trail; payment 15/18 `completed -> voided` + note audit trail; payment 16/17 ไม่พบแถวใน DB (ตรวจแล้ว).

## หลักฐานบั๊ก
- `_evidence__contact-new-after-save-still-on-form.png`
- `_evidence__contact-edit-after-save-still-on-form.png`
- `_evidence__contact-list-shows-new-customer.png`
- `_evidence__contact-delete-click-no-effect.png`
- `_evidence__promotion-create-attempt.png`
- `_evidence__branch-create-500-recheck.png`
- `_evidence__branch-retest-409-not-listed.png`

## ตรวจ Drift โค้ด vs เอกสาร (2026-12-31)
- ขอบเขตที่ตรวจ (code จริง): `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Suite` (git log ล่าสุดที่อ่านได้: `55abc46 fix: rate limit bridge link claims`)
- ✅ ตรง: route pages = 80 `page.tsx` ตรง `Core-SITEMAP.md`
- ✅ ตรง: มี endpoint/โค้ด Phase B ตามเอกสาร — `app/api/bridge/link/linked-shops-ro/route.ts` (+ `lib/linked-shops-ro.ts`, `lib/db-ro.ts` ใช้ `SHOP_RO_DATABASE_URL`/read-only), `app/api/bridge/admin-license/route.ts` (VERIFY only, ISSUE/RENEW/REVOKE -> 410 `LICENSE_AUTHORITY_MBA`), bridge link `code/list/status/claim/revoke` มีอยู่; status ใช้ service token/credential และเช็ก tenant ownership; `lib/bridge-auth.mjs` มี tenant-bound/fail-closed guard (`resolveBridgeCompany`)
- ✅ แก้แล้ว (code, 2026-12-31): DDL drift `app/api/intl-sync/push/route.ts` (เดิม CREATE TABLE IF NOT EXISTS 3 จุด) ถูกย้ายออกจาก runtime — เพิ่ม migration `migrations/add_intl_sync_tables.sql`, เพิ่มใน `scripts/bootstrap-init-db.mjs`, และเปลี่ยน route เป็น schema check แบบ read-only (`to_regclass`) คืน 503 ถ้าขาด schema. **ยังไม่ commit/ยังไม่ push/ยังไม่ได้รัน migration บน DB**
- หลักฐานตรวจขั้นต่ำหลังแก้: `npm run typecheck` ผ่าน; `DATABASE_URL=postgresql://test:test@127.0.0.1:1/test NEXTAUTH_SECRET=test-secret-only-for-unit-tests-32chars npx --no-install tsx --test tests/intl-sync-gateway-auth.test.ts` ผ่าน (2/2)
- หลักฐาน UX smoke (deployed, 2026-12-31): หน้า `/login` กรอก credential ผิดแล้ว submit จริง -> UI แสดง "เกิดข้อผิดพลาด / อีเมลหรือรหัสผ่านไม่ถูกต้อง" (ไม่หลุด technical error) — screenshot `screenshots/_evidence__smoke-login-unhappy-2026-12-31.png` (smoke ไม่ใช่ UAT ฟีเจอร์ intl-sync)

## งานโค้ดที่ทำเพิ่ม (2026-12-31, local commits — ไม่ push)
- `00acd75` fix(intl-sync): ย้าย runtime DDL ไป migration + schema check — **MBA รัน migration บน Neon แล้ว (2026-12-31, มีอนุมัติ+TOTP)**; ตาราง `intl_sync_inbox/applied/projection` พบครบ (หลักฐาน: `NOTE-FROM-MBA-2026-12-31-migration-applied.md`)
- `ca36daa` fix(security): CSP script-src เปลี่ยนเป็น nonce + `strict-dynamic` (ลบ `unsafe-inline` จาก script-src; style-src ยัง `unsafe-inline`) ใน `proxy.ts`/`next.config.ts`; typecheck ผ่าน; smoke local `/login` คลิก/กรอกจริงผ่าน (หลักฐาน text + `OWASP/screenshots/owasp-2026-12-31-login-local-csp-nonce.png`)
- `ff6bf4d` feat(security): central audit log foundation (`audit_logs` migration + `lib/audit-log.ts` + wire login/logout/admin-license)
- `37f487b` feat(security): extend audit log to bridge links + add admin read API (`/api/admin/audit-logs`)
- `a23aad5` feat(security): wire audit logs for admin/settings mutations (backup/restore/customers/modules/plugins/settings) 
- `1ef147b` feat(security): add audit log UI + wire google-sync action — ยังไม่ push; ทดสอบ local UI `/admin/audit-logs` แสดงข้อมูลจริง (`screenshots/_evidence__admin-audit-logs-ui-local-2026-12-31.png`)
- `e686a5d` feat(security): add audit logs menu link + filters (action/result/company_id/actor_user_id/from/to) — ยังไม่ push; ทดสอบ local จริง 2027-01-01: เมนู admin มีลิงก์ `Audit Logs`, หน้า `/admin/audit-logs` แสดงตาราง+ฟิลเตอร์ และกรอง `result=success` แล้วแสดงผลจริง (`screenshots/_evidence__admin-audit-logs-ui-filters-menu-local-2027-01-01.png`)
- **DB migrations (MBA ทำ):** `add_intl_sync_tables.sql` และ `add_audit_logs_table.sql` รันบน Neon สำเร็จ 2026-12-31 (audit_logs เดิมเป็น legacy ว่าง 0 rows ถูก DROP แล้วสร้างใหม่ตาม schema; schema/indexes ตรวจครบ) — หลักฐาน: `NOTE-FROM-MBA-2026-12-31-migration-applied.md`
- **E2E local (2026-12-31, code local ยังไม่ deploy):** login สำเร็จ -> `auth.login` ถูกบันทึก, logout -> `auth.logout` ถูกบันทึก, login ใหม่ -> ตรวจ `/api/admin/audit-logs?limit=5` เห็น 3 แถวจริง (id 1-3, actor_user_id=22, meta มี method=password) — หลักฐาน `screenshots/_evidence__audit-logs-api-local-2026-12-31.png` + browser evaluate API response
- **ยังค้าง:** ทดสอบ e2e บน deployed หลัง deploy (code ยังไม่ push/deploy), ทดสอบ admin-license verify (ต้องใช้ token จริง/flow ที่อนุมัติ) และ intl-sync push (ต้อง gateway proof), A02 style-src ยัง unsafe-inline

## กติกา
- ทำตาม `AGENTS.md` โฟลเดอร์นี้
- ห้าม push/ห้ามแตะ DB/ห้ามแก้ secret; ปัญหา DB แจ้ง `../AUDIT-Micro-Business-Admin/REPORTS/`

## Phase B (Policy v1.0 / DB isolation) — ปิดสมบูรณ์ (อัปเดต 2026-12-26)
- **ปิดจ็อบฝั่ง Core (โค้ด+เอกสาร+ตรวจ deployed เท่าที่ทำได้)** — ไม่ต้องตรวจซ้ำ
- ปิดแล้ว: Phase A docs policy v1.0, RO view endpoint (`core_linked_shops`) + fix schema mismatch + retest deployed, link-code create/list/status-protection, admin-license VERIFY contract tests (5/5), legacy shared token fail-closed ยืนยัน
- ✅ (2026-12-25) MBA ส่งหลักฐาน Production ปิด Part 1+2: admin-license VERIFY (valid/invalid) + ISSUE/RENEW/REVOKE=410 (`RESPONSE-2026-12-25-core-phase-b-full-e2e.md`) และ E2E claim/status/list/revoke hotel RHABAAX ผ่าน (`RESPONSE-2026-12-25-core-phase-b-full-e2e.md`)
- ✅ (2026-12-26) MBA rerun หลังหมุน `MBS_BRIDGE_TOKEN` บน Core Production: 2A/2B/2C/2E/2F ผ่านทุกข้อ (HTTP 200) — ปิด Phase B Part 2 (E2E hotel/RHABAAX) 100% (`RESPONSE-2026-12-26-phase-b-part2-rerun-post-token-rotate.md`)；ปลายทาง RHABAAX สถานะหลังรัน = revoked (ตามลำดับทดสอบ)
- งานค้างฝั่ง Core จาก Phase B: **ไม่มี**
