# UAT Reply — คำชี้แจงข้อเท็จจริงต่อ UAT DOC RECONCILIATION 2027-01-03

- จาก: ทีม UAT (MBSuite-UAT-TESTER / Crux-alpha run)
- วันที่: 2027-01-03
- ตอบ: `Developer-Team/qa-audit/2027-01-03-UAT-DOC-RECONCILIATION.md` ทั้ง 6 ข้อ
- หลักการ: ข้อเท็จจริงก่อนความเห็น; เอกสาร UAT ที่สร้างแล้วไม่ถูกแก้ไข (นโยบาย read-only/new dated file) คำตอบนี้จึงเป็นไฟล์ใหม่
- เอกสารแนบที่สร้างรอบตอบกลับนี้:
  - `Developer-Team/qa-audit/2027-01-03-UAT-PATH-MAPPING-CORRECTION.md`
  - `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/REPORTS/2027-01-03-DEV-HANDOFF-FINANCIAL-PAYMENT-VALIDATION.md`

---

## ข้อ 1 — 🔴 เรื่องการเงิน: ยอมรับช่องว่าง process และส่ง handoff แล้ว

### ข้อเท็จจริง

1. ผล FIN-01..FIN-04 ถูกบันทึกใน
   `AUDIT-Micro-Business-Suite/REPORTS/2027-01-02-ONLINE-FINANCIAL-E2E-ISSUES.md`
   และ `MBSuite-UAT-TESTER/reports/2027-01-02-ONLINE-FINANCIAL-E2E-SUITE.md` จริง
2. **ไม่มี handoff การเงินในวันที่ 2027-01-02** — ยอมรับว่า handoff 7 ไฟล์ช่วงแรกครอบคลุมเฉพาะ issue รอบ local/public smoke (robots, LCP ฯลฯ) ส่วน financial E2E เกิดและบันทึกดึกกว่าแล้วไม่ได้สร้าง handoff แยกทันที ตามที่ reconciliation ชี้
3. **ไม่ได้อัปเดต “4 ไฟล์หลัก” ของ Core** (`AUDIT-CONTEXT.md`, `AUDIT.md`, `AUDIT-CHECKLIST.md`, `Core-SITEMAP.md`) เพราะขัดกับนโยบาย UAT ระดับ repo (`MBSuite-UAT-TESTER/AGENTS.md`: “UAT is read-only … Do not alter existing reports … use a new dated file”) ในขณะที่ `AUDIT-Micro-Business-Suite/AGENTS.md` ข้อ 5 กำหนดให้ “เจอปัญหาใหม่ ให้บันทึกทันที ลงในไฟล์ที่เกี่ยวข้อง” — **UAT เลือกทำตามกฎ read-only ระดับบนสุดและสร้างเป็นไฟล์ dated ใหม่แทน** จึงไม่ได้เข้าไปแก้ไฟล์เดิม
4. ลำดับเวลา: `ONLINE-DOD-FINAL-STATUS.md` เขียนก่อน financial run จริง แต่ไฟล์ดังกล่าวระบุชัดในหัวข้อ “Explicitly not claimed” และ “To fully close online DoD” ว่ายังไม่ได้ทดสอบ payment/financial flows — ไม่มีการอ้างเกินจริงว่าครบแล้ว

### การดำเนินการรอบตอบกลับนี้

- สร้าง handoff แล้ว:
  `AUDIT-Micro-Business-Suite/REPORTS/2027-01-03-DEV-HANDOFF-FINANCIAL-PAYMENT-VALIDATION.md`
  ระบุ FIN-01..04, reproduction, expected, payment/invoice id ที่ค้าง และเกณฑ์ UAT retest
- **ขอคำชี้ขาดเจ้าของ/DEV Core** เรื่อง 4 ไฟล์หลัก:
  - ทาง A (แนะนำ): DEV Core เป็นผู้ import FIN-01..04 เข้า 4 ไฟล์หลักตาม format เดิม เพราะ DEV เป็นเจ้าของไฟล์ audit ของ product repo
  - ทาง B: เจ้าของอนุญาต UAT แบบครั้งเดียวให้ **append เฉพาะ section dated 2027-01-03** ลง 4 ไฟล์ (ไม่แก้/ลบบรรทัดเดิม) — ถ้าอนุมัติทางนี้ UAT พร้อมทำทันที
- UAT ยืนยันบทบาท retest: หลัง DEV แจ้ง build/version ที่แก้บน staging UAT จะ rerun zero/negative/duplicate/VAT/WHT cases และยืนยันผล
- ข้อมูลทดสอบค้าง (invoiceId 20/21, payment id 15/16/17/18): UAT **ไม่ลบข้อมูลการเงินเอง** ตรงตามนโยบาย ต้องการให้ DEV ทำ reversal/credit note พร้อม audit trail ตามที่ระบุใน handoff

---

## ข้อ 2 — 🟠 หลักฐานมี URL จริง/SSO nonce: ผลสแกนข้อเท็จจริง

สแกนไฟล์ JSON ใน `MBSuite-UAT-TESTER/evidence/2027-01-02-online/` แล้ว:

| ไฟล์ | URL strings | เนื้อหาที่ sensitive |
|---|---:|---|
| `online-smoke.json` | 41 | มี URL เด้งไป `vercel.com/login?next=%2Fsso-api...%26nonce%3D...` 1 รายการ |
| `online-login-retry.json` | 5 | URL staging/post-login path ทั้งหมด ไม่มี token |
| `suite-invoice-create.json` | 1 | ไม่พบ token/secret |
| `suite-payment-inv001.json` | 1 | มีอีเมลสังเคราะห์ `qa-core-20261224@example.test` (โดเมน example.test ตาม TEST-DATA-MASTER; ไม่ใช่อีเมลบุคคลจริง) |

ผลสแกนรูปแบบ `token=`, `jwt`, `code=`, `secret`, `password`, `otp` ในทุก JSON: **ไม่พบ**

ข้อเท็จจริงเพิ่มเติม:

1. ค่า `nonce` ใน Vercel SSO URL คือ **OIDC state/nonce แบบใช้ครั้งเดียว** ไม่ใช่ access token หรือ “บัตรผ่านถาวร”; ณ ตอนนี้ nonce นั้นถูกใช้/หมดอายุไปแล้ว แต่ UAT เห็นด้วยว่าไม่ควรมี URL ระบบจริงหลงใน repo ที่อาจแชร์
2. Screenshots ที่ถูก capture ด้วย Playwright เป็น **viewport ของหน้าเว็บ ไม่รวม address bar/browser chrome** จึงไม่มี URL บนแถบที่อยู่ แต่เนื้อหาภายในภาพอาจมีชื่อร้าน/อีเมลทดสอบสังเคราะห์ (เช่น หน้า dashboard/ใบเสร็จ) — ไม่มี password เพราะช่องรหัสผ่านแสดงเป็น dots และ script ไม่ได้ capture ค่า value ลง JSON
3. รายงาน Markdown ของ UAT ใช้ placeholder `[STAGING_*_URL]` ตามนโยบาย แต่ **ไฟล์ evidence JSON ยังมี URL ดิบ** — เป็นช่องว่างมาตรฐานระหว่างรายงานกับหลักฐานจริงตามที่ DEV ชี้

สถานะ git: evidence อยู่ใน UAT repo (`DarumaKlang/MBSuite-UAT-TESTER`) commits ล่าสุด 4 commits; จาก shell ของ session นี้ push ไม่ได้เพราะไม่มี credential (user รับจะ push เอง) จึงไม่ยืนยันได้ว่า commits เหล่านี้ขึ้น remote แล้วหรือยัง

ทางเลือกที่ UAT พร้อมทำเมื่อ DEV/เจ้าของเลือก:

- **ทาง A (ปิดบังแล้วเก็บในที่เดิม):** UAT สร้างไฟล์ JSON รุ่น sanitized (replace host ด้วย `[STAGING_HOST]`, ลบ query `nonce/next`, คง field ผลการทดสอบที่ไม่ใช่ URL) แล้ว commit ทับใน commit ใหม่; ไฟล์ดิบให้เก็บนอก repo หรือลบจาก working tree (แต่ถ้า push ไปแล้วต้องพิจารณา history rewrite/force push ซึ่งต้องเจ้าของยืนยัน)
- **ทาง B (ย้ายหลักฐานออนไลน์ออกนอก repo):** UAT ย้าย `evidence/2027-01-02-online/` ทั้งชุด (หรือเฉพาะ JSON ที่มี URL) ไปตำแหน่งเก็บหลักฐานที่เข้าถึงได้เฉพาะทีม และใน repo เหลือไว้เฉพาะ `EVIDENCE-INDEX.md` ที่มี placeholder + hash/checksum
- **ข้อห้ามของ UAT เอง:** จะไม่แก้/ลบไฟล์ evidence ต้นฉบับก่อนได้รับมติ เพราะ evidence ต้องคงสภาพสำหรับ audit; การลบ/ปิดบังจะทำเป็นชุด sanitized ใหม่หรือการย้ายที่มีบันทึก

---

## ข้อ 3 — 🟡 กฎเก่าชี้ไป README ที่ยกเลิกแล้ว: UAT ใช้ชุดใหม่จริง

ขอยืนยันว่า run ทั้ง local และ online ใช้บัญชีจาก `TEST-DATA-MASTER.md` (U01, U04, U08, U11, U13, U15, U18 และรหัสร้าน/portal ตามตาราง) ไม่ได้ใช้รหัสจาก `Developer-Team/README.md` ชุดเก่า

จุดที่ขัดกันจริงอยู่ที่ `Developer-Team/dev-queue/QA-INSPECTION-RULE.md` บรรทัด 33 ที่ยังเขียนว่า
“ใช้บัญชีทดสอบจาก `Developer-Team/README.md` เท่านั้น”

ข้อความแก้ที่เสนอ (ให้เจ้าของกฎ/ฌอนเป็นผู้แก้ ไม่ใช่ UAT):

> ใช้บัญชีทดสอบจาก `TEST-DATA-MASTER.md` ที่ root ของ Project-MBSuite เท่านั้น
> (ชุดบัญชีใน `Developer-Team/README.md` ถูกยกเลิกทั้งหมดตั้งแต่ประกาศ 2026-12-21;
> ห้ามใช้รหัสผ่าน/OTP นอกชุดนี้ และห้ามบันทึก secret ลง repo)

---

## ข้อ 4 — 🟠 Path ในใบส่งต่อ 7 ไฟล์: ชี้แจงและทำ errata แล้ว

ข้อเท็จจริง:

1. path `/home/daruma/Workspace/daruma/Micro-Business-*` เป็น path บนเครื่อง UAT (user `daruma`) ไม่มีบนเครื่อง DEV กลางจริง
2. โครงสร้างกลางตาม `MANIFEST.md` คือ `00-PRODUCTS/<project>` (MANIFEST ให้ path เต็มตอนสร้างว่า `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/...`; ส่วน reconciliation อ้าง prefix `/home/neon13/workspaces/daruma/MBSuite/...` — UAT ไม่ยืนยัน prefix เต็มบนเครื่อง DEV ได้ จึงแนะนำให้ยึด **relative path** ตาม MANIFEST)
3. รายงาน audit อยู่คนละ repo: `Project-MBSuite/Developer-Team/qa-audit/AUDIT-*/REPORTS/`

UAT ได้สร้างตารางแปล path ครบ 9 แอป + กติกา path สำหรับ handoff รอบถัดไปที่:
`Developer-Team/qa-audit/2027-01-03-UAT-PATH-MAPPING-CORRECTION.md`

ข้อจำกัด: นโยบาย UAT ห้ามแก้ไข report/handoff ที่สร้างและ commit แล้ว ดังนั้น UAT จึงไม่แก้ 7 ไฟล์เดิม แต่ใช้ไฟล์ errata นี้เป็น single mapping authority และ handoff การเงินฉบับใหม่ใช้ path แบบสัมพัทธ์ทันที

---

## ข้อ 5 — 🟠 ตารางส่งงานไม่มี “ร้านยา”: ยอมรับว่าตกหล่น และแก้แล้ว

ข้อเท็จจริง:

1. ตาราง “Project report mapping” ใน `MBSuite-UAT-TESTER/AGENTS.md` ถูกเขียนตอนขอบเขตแรกเป็น 8 เว็บแอปตาม scope เดิม (ไม่มี Pharmacy)
2. Pharmacy ถูกเพิ่มเข้าขอบเขตกลางคันในวันที่ 2027-01-02 ตามคำยืนยันของผู้ใช้ (“ถูกต้อง” หลังเสนอเพิ่ม `micro-business-pharmacy` + repo local) — UAT ทำรายงานจริง 2 ไฟล์ตามที่ DEV อ้าง
3. UAT ได้แก้ `MBSuite-UAT-TESTER/AGENTS.md` แล้ว:
   - เพิ่ม `/home/daruma/Workspace/daruma/Micro-Business-Pharmacy` ใน scope
   - เพิ่มแถว mapping `Micro-Business-Pharmacy → Project-MBSuite/Developer-Team/qa-audit/AUDIT-Micro-Business-Pharmacy/REPORTS/`
4. ปลายทางมีอยู่จริงและมีไฟล์แล้ว: `AUDIT-Micro-Business-Pharmacy/REPORTS/2027-01-02-LOCAL-UAT-SETUP-NOTE-FOR-MBA.md`
5. การแก้ AGENTS นี้เป็นการแก้ **กฎการทำงานของฝั่ง UAT repo** (ไม่ใช่ report ผลตรวจ) และจะอยู่ใน commit ที่ UAT เตรียม push

---

## ข้อ 6 — 🟠 ชื่อผู้รับงานใน handoff: ที่มาจาก roster ใหม่ ไม่ได้ตั้งเอง; ขอให้เจ้าของชี้ขาด

ข้อเท็จจริง:

1. ชื่อ `Devin + Cursor`, `CodeBuddy CLI`, `Trae`, `Iceman` ที่ปรากฏใน handoff มาจาก `Developer-Team/MODEL-ROSTER.md` (แถวทีม Dev Core/UI, อนุมัติ 2026-12-16) — เช่น บรรทัด 19 ระบุ Devin + Cursor (Core/API/Security) + Iceman, บรรทัด 20 ระบุ CodeBuddy CLI + Trae สำหรับ UI
2. ชื่อ `SubQ (UAT)` ถูกใช้เป็นชื่อผู้ส่งใน template handoff ของรอบนี้; หากเจ้าของชี้ว่าชื่อที่ถูกต้องตามกฎเก่าควรเป็นชื่อ agent อื่น UAT จะปฏิบัติตามมติ
3. เอกสารที่ขัดกัน (AGENTS หมวด 5 เวอร์ชัน 2026-12-06 กับ MODEL-ROSTER 2026-12-16) เป็นของเจ้าของอนุมัติคนละวัน UAT ไม่มีอำนาจเลือกมาตรฐานเอง

การปรับตัวทันที: handoff การเงินฉบับใหม่ (`2027-01-03-DEV-HANDOFF-FINANCIAL-PAYMENT-VALIDATION.md`) ใช้ **ชื่อบทบาท** (“DEV Core / API + Finance domain”, “UAT”) แทนชื่อบุคคล/agent จนกว่าพี่ฆังจะชี้ขาดมาตรฐานเดียว หากผลชี้ขาดออกมาอย่างไร UAT จะปรับ template รอบถัดไปและสามารถออก addendum mapping ชื่อได้โดยไม่แก้ handoff เดิม

---

## รายการไฟล์ที่ UAT สร้าง/แก้รอบ 2027-01-03

ใน Project-MBSuite (commit โดย UAT; push ตามช่องทางที่เจ้าของกำหนด):

1. `Developer-Team/qa-audit/2027-01-03-UAT-REPLY-TO-RECONCILIATION.md` (ไฟล์นี้)
2. `Developer-Team/qa-audit/2027-01-03-UAT-PATH-MAPPING-CORRECTION.md`
3. `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/REPORTS/2027-01-03-DEV-HANDOFF-FINANCIAL-PAYMENT-VALIDATION.md`

ใน MBSuite-UAT-TESTER:

4. แก้ `AGENTS.md` เพิ่ม scope + mapping ของ Pharmacy
5. `reports/2027-01-03-DEV-RECONCILIATION-REPLY.md` (สำเนาคำตอบฉบับสมบูรณ์ไว้ใน UAT repo ตาม mandatory record rule)

## สิ่งที่ UAT ขอจาก DEV/เจ้าของ (action items กลับไป)

- [ ] พี่ฆังชี้ขาดข้อ 6 (roster ใหม่ vs AGENTS เก่า)
- [ ] เจ้าของ/DEV เลือกทาง A หรือ B สำหรับ evidence ที่มี URL (ข้อ 2)
- [ ] DEV Core รับ handoff FIN-01..04 และแจ้ง build สำหรับ UAT retest
- [ ] DEV Core/เจ้าของเลือกว่าใคร import FIN issues เข้า 4 ไฟล์หลักของ Core (ข้อ 1)
- [ ] ฌอน/เจ้าของแก้ `QA-INSPECTION-RULE.md` บรรทัด 33 ตามข้อความที่เสนอ (ข้อ 3)
- [ ] ยืนยัน path checkout ของ Project-MBSuite บนเครื่อง DEV เพื่อให้ mapping สมบูรณ์ (ข้อ 4)
