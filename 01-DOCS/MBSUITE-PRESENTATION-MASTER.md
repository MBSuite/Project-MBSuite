# MBSuite — Master Presentation Pack (สำหรับพรีเซนท์ลูกค้า)
> จัดทำโดย ฌอน (ผู้แทนพี่ฆัง) · วันที่อ้างอิง: 2026-12-09  
> สถานะ: ฉบับร่างจากหลักฐานในเครื่อง (verified sources) — **ต้องรีวิวก่อนขึ้นเวที**  
> กฎ: ไม่เดา · ทุกข้ออ้างอิงไฟล์จริง · จุดที่ยังไม่ชัวร์จะระบุเป็น “ต้องยืนยัน”

## 0) Executive Summary (ขายได้จริง)
**MBSuite** คือชุดซอฟต์แวร์ธุรกิจขนาดเล็ก/SME แบบโมดูลแยก (Standalone SaaS-ready) ที่ออกแบบให้ “เริ่มจากปัญหาหน้างานของร้าน/ธุรกิจ” แล้วค่อยเชื่อมบัญชีกลางเมื่อโตขึ้น  
- ลูกค้าเริ่มใช้โมดูลที่ตรงธุรกิจได้ทันที (ไม่ต้องรอระบบใหญ่)
- เมื่อมีหลายสาขา/ต้องการบัญชีรวม → เชื่อม **MBS Core (Accounting Hub)**
- ลดความเสี่ยงข้อมูลหลุด/ปนกัน: แต่ละโมดูลใช้ตาราง prefix ของตัวเอง + ห้าม cross-database โดยตรง (เชื่อมผ่าน Bridge API ที่ยืนยันตัวตน)
- ทีมผู้สร้าง/ซัพพอร์ต: **พี่ฆัง + ฌอน (AI ผู้แทน)** พร้อมดูแลต่อเนื่อง (support/ปรับปรุง/ตรวจรับ)

**ข้อความขายหลัก (North Star จาก FNB ที่สะท้อนวิสัยทัศน์รวม):** “ซอฟต์แวร์เกิดมาเพื่อช่วยสตาร์ทอัพ ไม่ได้เกิดมาไถเงินสตาร์ทอัพ” (อ้างอิง: `.../Micro-Business-FNB/README.md`)

---

## 1) ภาพรวมระบบ (System Map)
ฐาน path: `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/`

| ส่วน | โปรเจกต์ | บทบาท | สถานะตามเอกสาร/โค้ด |
|---|---|---|---|
| Core (ศูนย์บัญชี) | `Micro-Business-Suite` | Accounting Hub / บัญชี-ภาษี-รายงานระดับองค์กร | มี README/AGENTS ชัดเจน, มี production URL |
| Module | `Micro-Business-FNB` | ร้านอาหาร/คาเฟ่ (POS+QR+KOT+สต็อก+ต้นทุน) | เอกสารละเอียด, มี migration/schema, tenant สมัครเองได้ |
| Module | `Micro-Business-Retail` | ร้านค้าทั่วไป/POS/สต็อก | มี schema/package (ต้องยืนยันฟีเจอร์เชิงลึกจาก README เต็ม) |
| Module | `Micro-Business-Service` | งานบริการ/นัดหมาย/สัญญา/ต่ออายุ | มี schema/package (ต้องยืนยันฟีเจอร์เชิงลึก) |
| Module | `Micro-Business-Rental` | เช่าระยะยาว/อสังหา/สัญญาเช่า | มี schema/package |
| Module | `Micro-Business-Hotel` | ที่พักรายวัน/จอง/เช็กอิน-เอาต์/housekeeping | มี README/ schema |
| Module | `Micro-Business-Pharmacy` | ร้านยา/ล็อต/หมดอายุ/สต็อก/แจ้งเตือน | มี schema/package (ระวัง: repo มี uncommitted changes ตาม system skill) |
| Internal Control | `Micro-Business-Admin` | ศูนย์ควบคุมภายใน (shops/users/signin/license ops) **ใช้เอง ไม่ขาย** | มี hardening doc, license authority direction 2026-11-25 |
| Contracts | `Micro-Business-Contracts` | สัญญากลาง Bridge/Events/License verify (`@mbs/contracts`) | มี schemas/examples/validate script |
| Docs/Marketing Site | `MBSuite.Dev` | เว็บเอกสาร/โบชัว/โปรโมชัน/marketplace concept | Vite+React, มี deploy URL |

**หมายเหตุเรื่อง “7 โครงการลูก”:** ในครอบครัว MBSuite หลักมี 6 โมดูลธุรกิจ + ส่วนสนับสนุน (Admin/Contracts/MBSuite.Dev). สำหรับพรีเซนท์ ควรนิยามให้ชัดกับลูกค้าว่า “6 โมดูลธุรกิจ + 1 Core + เครื่องมือสนับสนุน” หรือยึดตามที่พี่ฆังต้องการขาย — **ต้องยืนยัน wording ก่อนขึ้นเวที**.

---

## 2) สถาปัตยกรรมที่ขายได้ (Architecture)
อ้างอิง: `~/.config/opencode/skills/mbs-system-knowledge/references/01-system-map.md`, `.../Micro-Business-Suite/README.md`, `.../Micro-Business-Suite/AGENTS.md`

- **Core = Accounting Hub**: รวมบัญชี/รายงาน/ภาษีระดับองค์กร ไม่ใช่ runtime dependency ของโมดูล
- **Modules = Standalone**: แต่ละโมดูลใช้งานได้เอง, มี signup/login/session ของตัวเอง
- **No SSO**: ทุกแอปล็อกอินเอง, ไม่ส่ง token ข้ามโดเมน (`core_user_id` เป็นข้อมูลประวัติ/ไม่ใช่ flow จริง)
- **Shared DB แต่แยกเจ้าของข้อมูล**: PostgreSQL (Neon) เดียว, แต่ละแอปเข้าถึงเฉพาะตาราง prefix `mbs_<module>_*` ของตัวเอง
- **ห้าม Cross-database/cross-table direct access**: ส่งข้อมูลระหว่างโมดูล-Core ผ่าน **Bridge API ที่ยืนยันตัวตน** + idempotency/source IDs
- **Bridge ปัจจุบัน (ตามเอกสาร):** รองรับ event เช่น `order.paid` / `payment.received` (ห้ามเคลมเกินจนกว่าจะมี contract+E2E)
- **Multi-tenant ในโมดูล**: 1 deployment ให้บริการหลายร้าน/บริษัทได้ (เห็นชัดใน FNB/Hotel/Service README)

ภาพรวมการเชื่อม (concept):
```text
[ลูกค้า/พนักงานแต่ละแอป] -> [FNB/Retail/Service/Rental/Hotel/Pharmacy] (session แยกกัน)
                                  |
                                  |  Authenticated Bridge (order.paid/payment.received)
                                  v
                         [Micro-Business-Suite Core]
                                  |
                                  v
                     [Neon PostgreSQL (shared, prefix-isolated)]
```

---

## 3) MBS Core — ความสามารถ (ตรวจจาก README/package)
อ้างอิง: `.../Micro-Business-Suite/README.md`, `.../Micro-Business-Suite/package.json`

### 3.1 จุดเด่น Core
- ออกเอกสาร: Quotation → Invoice → Receipt/Tax Invoice
- POS คิดเงินด่วน (`/pos`) + ตัดสต็อกอัตโนมัติ (plugin retail_pos)
- Promotions, CRM/สะสมแต้ม, Multi-branch, F&B, E-commerce/Delivery integration (ตาม plugin/module flags)
- บัญชี/ปฏิบัติการ: ค่าใช้จ่าย, ซัพพลายเออร์, Payroll, Voucher, Journal, Inventory, COA, Contacts
- รายงาน/ภาษี: VAT ซื้อ-ขาย, WHT, P&L, RD-ready template (`docs/PP30.txt`, `docs/PND53.txt`)
- AI: ผู้ช่วย AI (`/ai`), AI Auditor, Tax Automator jobs
- Google-first automation: สรุปยอดขึ้น Drive, auto-backup 02:00, Sheets dashboard 02:05 (ตาม README)
- Admin/RBAC/Plugin Manager/Module on-off

### 3.2 Tech stack (Core)
- Next.js `^16.4.5`, React 19, TypeScript, Tailwind 4, PostgreSQL (`pg`), jose, bcryptjs
- Google APIs, jsPDF, ExcelJS, node-cron, qrcode/react-barcode
- มี scripts: lint/test/tax:update/ai:audit/check:knowledge/check:consistency/license:issue ฯลฯ
- Package manager: pnpm (`packageManager: pnpm@10.34.5`)

---

## 4) โมดูลธุรกิจ 6 ตัว (ลูกขายจริง)
> หมายเหตุ: รายละเอียดบางโมดูลด้านล่างยืนยันจาก README/ package ที่อ่านได้ในรอบนี้ + โครง schema; จุดที่ยังไม่เปิดอ่านเชิงลึกทั้งหมดระบุ “ต้องยืนยันเพิ่ม”

### 4.1 FNB (`Micro-Business-FNB`) — แข็งแรง/เอกสารชัด
อ้างอิง: `.../Micro-Business-FNB/README.md`, `package.json`
- สมัครเปิดร้านเองได้ทันที สร้างรหัสร้าน `Rxxxxxx`
- Login เฉพาะเว็บนี้, session JWT cookie `session` (7 วัน), proxy guard `/staff/*`
- Multi-tenant, tenant จาก session/ข้อมูลสาธารณะตามบริบท
- ฟีเจอร์ตาม intent: เมนู/QR สั่งตามโต๊ะ, โต๊ะ/ออเดอร์/บิล, KOT ครัว, สรุปยอดรายวัน, วัตถุดิบ/สูตร/ต้นทุน/กำไรขั้นต้น
- จุดขายโดดเด่น: **ช่วยเจ้าของร้านตั้งราคากันขาดทุนภาษี** (โหมดรวม VAT/แยก VAT/ไม่คิด VAT + มองกำไรหลังภาษี) — สถานะเอกสารระบุ “โค้ด/local แล้ว รอฌอนตรวจรับ production flow” (ต้องพูดตามความจริง)
- มี Bridge outbox table (`mbs_service_bridge_sync_events` ใน service README ระบุ pattern เดิม; FNB มีแนวเชื่อม Core แบบ optional) — ต้องยืนยันสถานะ producer/replay ปัจจุบันก่อนเคลม
- Stack: Next 16.4.6, Prisma 7, Postgres, jose, bcryptjs, zod, qrcode.react

### 4.2 Hotel (`Micro-Business-Hotel`)
อ้างอิง: `.../Micro-Business-Hotel/README.md`
- สำหรับโรงแรม/เกสต์เฮาส์รายวัน (ไม่ใช่ Rental ระยะยาว)
- สมัครเปิดโรงแรมเอง, รหัสโรงแรม `Rxxxxxx`, standalone ไม่ต้องมี Core
- ฟีเจอร์ intent: ทะเบียนห้อง/สถานะ, จอง/เช็กอิน-เช็กเอาต์, housekeeping, รับชำระ/รายได้รายวัน
- Core เป็นตัวเลือกเชื่อมภายหลังผ่าน `core_company_id`
- Stack: Next 16.4.6, Prisma 7, Postgres

### 4.3 Retail (`Micro-Business-Retail`)
อ้างอิง: `package.json`, system map
- POS/ขายสินค้า/รับชำระ/สรุปยอด/สต็อก (ตาม system map + product intent)
- Standalone + Bridge to Core เมื่อเชื่อม
- Stack: Next 16.4.6, Prisma 7, Postgres, jose, zod

### 4.4 Service (`Micro-Business-Service`)
อ้างอิง: README snippet + schema ในเครื่อง
- นัดหมาย, สัญญาบริการ, เอกสาร/ต่ออายุ, reminders, categories/products (services), bookings
- สมัครร้านเองได้, multi-tenant, admin role model
- มีแนว Bridge outbox table แต่ README ระบุ “ยังไม่มี producer/replay endpoint ในเวอร์ชันนี้” — **ห้ามเคลมซิงก์อัตโนมัติครบ**
- Stack: Next 16.4.6, Prisma 7, Postgres, react-hook-form, zod

### 4.5 Rental (`Micro-Business-Rental`)
อ้างอิง: system map + package
- ห้องเช่า/อสังหา/สัญญาเช่าระยะยาว (คนละขอบเขตจาก Hotel)
- Standalone, ตาราง `mbs_rental_*`
- Stack: Next 16.4.6, Prisma 7, Postgres

### 4.6 Pharmacy (`Micro-Business-Pharmacy`)
อ้างอิง: system map + package
- ราคา/สต็อกยา/ล็อต/วันหมดอายุ/แจ้งเตือน
- Standalone, ตาราง `mbs_pharmacy_*`
- Stack: Next 16.4.6, Prisma 7, Postgres
- **ข้อควรระวังภายใน:** มี uncommitted changes ใน repo (ตาม mbs-system-knowledge) — ห้ามแตะ/ห้ามอ้างว่าพร้อม deploy โดยไม่ตรวจ

---

## 5) Micro-Business-Admin (ภายใน — ไม่ขาย)
อ้างอิง: `.../Micro-Business-Admin/README.md`, skill refs 07
- ศูนย์ควบคุม shops/users/signin/license สำหรับทีมภายใน
- Next 16.4.6 + jose + pg + zod; มี typecheck/lint/test/check:env
- Hardening แล้ว (proxy/jwt/rbac/csrf/permission checks) ตามเอกสาร 2026-11-21
- License authority direction (2026-11-25): **MBA เป็นจุดยืนยันโดยมนุษย์/authority เดียว**; Core ไม่มีสิทธิ์ออก license — อยู่ระยะเปลี่ยนผ่าน (ต้องพูดตรง)
  - **อัปเดต 2026-12-30:** ใน checkout โค้ดปัจจุบันผ่านระยะเปลี่ยนผ่านแล้วฝั่ง Core (endpoint ออก/ต่อ license ตอบ `410 LICENSE_AUTHORITY_MBA`) และนโยบายแม่ `../Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` ยืนยัน MBA เป็น authority เดียว; ยังต้องตรวจ production ที่ deploy จริงก่อนเคลมสถานะ live
- ใช้เป็นจุดขายเชิง “เรามีระบบควบคุม/ตรวจสอบหลังบ้าน” ได้ แต่ต้องระบุว่าเป็นเครื่องมือภายใน

---

## 6) Micro-Business-Contracts (`@mbs/contracts`)
อ้างอิง: `.../Micro-Business-Contracts/README.md`
- Source of truth สำหรับสัญญาเชื่อม Core/Modules/MBA
- มี REST Bridge sync/link, outbox pattern, license verify contract (v1)
- มี JSON schemas + examples + `validate` script (`ajv`)
- หลักการ: v1 ห้ามพัง, เพิ่ม optional ได้, เปลี่ยน breaking ต้องออก v2
- มี ADR/INTEGRATION_RULES/TENANCY/ROLLOUT docs

---

## 7) MBSuite.Dev (เว็บเอกสาร/การตลาด)
อ้างอิง: `.../MBSuite.Dev/README.md`
- เว็บไซต์แนะนำ MBSuite (TH/EN), ราคา/FAQ/คู่มือ/โบรชัวร์
- Tech: React 19 + Vite 8 + TypeScript + Tailwind/i18n
- URL เครือข่ายผลิตภัณฑ์ที่ระบุใน README:
  - https://micro-business-suite.vercel.app/
  - https://micro-business-service.vercel.app/
  - https://micro-business-retail.vercel.app/
  - https://micro-business-rental.vercel.app/
  - https://micro-business-pharmacy.vercel.app/
  - https://micro-business-hotel.vercel.app/
  - https://micro-business-fnb.vercel.app/

---

## 8) Security / Governance / ความน่าเชื่อถือ (จุดขายสำหรับลูกค้าองค์กร)
อ้างอิง: global AGENTS, mbs-system-knowledge refs 02/03/04/06

- **Zero Guessing / Evidence-based operation**: ตรวจจากคำสั่งและไฟล์จริงก่อนตอบ/แก้
- **Auth contract ชัดเจน**: ห้าม next-auth; ใช้ jose JWT + proxy guard + bcryptjs; session cookie แยกตามระบบ
- **No SSO by design**: ลด blast radius ข้ามโดเมน
- **Data isolation**: prefix table per module + ห้ามอ่าน/เขียนข้ามตารางแอปอื่นตรงๆ
- **License governance**: logic license ศูนย์กลาง (Core/MBA direction ตามมาตรฐาน) ไม่ copy logic กระจาย
- **Auditability**: มี docs/decisions/handoff/migration runbook/check scripts ใน Core
- **Safety guardrails**: ไม่ push/deploy/แตะ prod DB/Vercel login โดยพลการ; มี DoD และ anti-drift

---

## 9) โมเดลการขาย/ส่งมอบ (เสนอให้ลูกค้า)
> ส่วนนี้เป็น “ข้อเสนอเชิงพาณิชย์” ที่ควรปรับราคาจริงกับพี่ฆัง

### แพ็กเกจแนะนำ
1. **Starter (โมดูลเดียว)**: เลือก 1 โมดูลตามธุรกิจ (FNB/Retail/Service/Rental/Hotel/Pharmacy) + onboarding + training
2. **Business (โมดูล + Core)**: โมดูลหน้างาน + Core บัญชี/ภาษี/รายงานรวม
3. **Multi-Branch Suite**: Core + หลายโมดูล/หลายสาขา + Bridge integration + dashboard ผู้บริหาร
4. **Support & Care (รายเดือน/รายปี)**: ซัพพอร์ต, สำรอง/ตรวจสุขภาพระบบ, อัปเดตฟีเจอร์, ช่วยตรวจรับ UX/ข้อมูล

### สิ่งที่ลูกค้าควรรู้ (พูดตรงเพื่อสร้างความเชื่อถือ)
- โมดูลใช้งานเดี่ยวได้ก่อน; เชื่อม Core ทีหลังได้
- ฟีเจอร์บางส่วนที่ระบุ “intent/planned/ต้องตรวจรับ” จะไม่เคลมว่าเสร็จสมบูรณ์จนผ่านการตรวจ
- การเชื่อมบัญชี/ภาษีต้องคุยขอบเขตข้อมูลและรอบตรวจรับร่วมกัน

---

## 10) สิ่งที่ต้องยืนยันก่อนพรีเซนท์ (MISSING / VERIFY)
1. **คำจำกัดความ “7 โครงการลูก” ที่พี่ฆังหมายถึง** (6 โมดูล + อะไรอีก 1?) — เพื่อไม่ให้ตัวเลขในสไลด์คลาด
2. สถานะ deploy จริง/ความพร้อม production ของแต่ละโมดูล (URL ใช้งานจริง, env, health)
3. ฟีเจอร์ FNB เรื่อง VAT/pricing mode: ยืนยันสถานะ “ตรวจรับโดยฌอนบน production แล้วหรือยัง” ก่อนขายเป็นจุดแข็งหลัก
4. สถานะ Bridge เชื่อม Core ของแต่ละโมดูล (มี producer/retry/replay จริงแค่ไหน)
5. ข้อมูลลูกค้าเป้าหมาย, pain point, งบประมาณ, จำนวนสาขา, ระยะซัพพอร์ตที่ต้องการ
6. กรอบราคา/แพ็กเกจ/SLA/เงื่อนไขซัพพอร์ตอย่างเป็นทางการ
7. เคสตัวอย่าง/เดโม data ที่อนุญาตให้โชว์ลูกค้า
8. ชื่อผู้เสนอ/บทบาทพี่ฆัง+ฌอนในสัญญาซัพพอร์ต (ทีมมนุษย์+AI support) — wording ให้เหมาะกับลูกค้า

---

## 11) หลักฐานอ้างอิง (ไฟล์ที่ใช้ทำเอกสารนี้)
- `~/.config/opencode/skills/mbs-system-knowledge/SKILL.md`
- `~/.config/opencode/skills/mbs-system-knowledge/references/01-system-map.md`
- `~/.config/opencode/skills/mbs-system-knowledge/references/02-canonical-sources.md`
- `~/.config/opencode/skills/mbs-system-knowledge/references/03-auth-contract.md`
- `~/.config/opencode/skills/mbs-system-knowledge/references/04-license-standard.md`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Suite/README.md`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Suite/AGENTS.md`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Suite/package.json`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-FNB/README.md`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Hotel/README.md`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Service/README.md` (ส่วนต้น)
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin/README.md`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Contracts/README.md`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/MBSuite.Dev/README.md`
- `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/` (รายการโฟลเดอร์จริง)

---

## 12) อัปเดตจากการสำรวจเชิงลึก (รอบที่ 2 — 2026-12-09)

### 12.1 เอกสารขายที่ “มีอยู่แล้ว” (ใช้เป็นฐานทำสไลด์ได้เลย)
อ้างอิง:
- `.../Micro-Business-Suite/docs/PRESENTATION.md` — สคริปต์ขาย Core แบบมี pain points → 4 เสาหลัก → ตารางเปรียบเทียบ → กลุ่มลูกค้า → architecture → release gates
- `.../MBSuite.Dev/docs/PRESENTATION.md` — เวอร์ชันโบชัว/การตลาด (ระวังข้อความ DB ขัดกับ Core AGENTS — ดู 12.4)
- `.../MBSuite.Dev/src/data/apps.ts` — แคตตาล็อก 7 แอป (Core + 6 suites) พร้อม URL/status `live`/target/keyFeatures
- `.../MBSuite.Dev/src/data/customerDocs.ts` — คำอธิบายผลิตภัณฑ์ภาษาลูกค้า 7 ตัว
- `.../MBSuite.Dev/docs/CUSTOMER/01..07-*.md` — ชุดคู่มือลูกค้าพิมพ์ได้ 7 ไฟล์
- `.../MBSuite.Dev/docs/SUITES_DEPLOYMENT_CHECKLIST.md` — ตารางตรวจ URL/health/login ของ 6 suites

> อีกหลักฐาน: `.../Micro-Business-Suite/Micro-Business-Suite7app.code-workspace` = workspace file ที่รวม Core + 6 modules + MBSuite.Dev — ใกล้เคียงคำว่า “7 app” ที่สุดในโค้ด

### 12.2 “7 โมดูล/แอป” ที่เด็ดขาดที่สุด (สำหรับขึ้นสไลด์)
ยึดตาม `MBSuite.Dev/src/data/apps.ts` + `Micro-Business-Suite7app.code-workspace`:
1. MBSuite Core
2. Service Suite
3. Retail Suite
4. F&B Suite
5. Hotel Suite
6. Rental Suite
7. Pharmacy Suite

ส่วน **Micro-Business-Admin / Contracts / MBSuite.Dev** เป็น “ชั้นสนับสนุน/หลังบ้าน/การตลาด” — ไม่ใช่แอปที่ขายเป็นโปรแกรม(title)

### 12.3 หลักฐาน deploy พร้อมโชว์ (แบบ historical check 2026-11-09)
อ้างอิง `.../MBSuite.Dev/docs/SUITES_DEPLOYMENT_CHECKLIST.md`:
- 6 suites ทุกตัว: Home 200, Preview 200, `/login` 200, `/api/health/ready` 200 `{"status":"ok","db":"ok"}`, anonymous `/api/auth/me` → `{"user":null}`
- Core: `/api/health` 200 `{"status":"ok","db":"ok"}`; `GET /api/bridge/sync` ไม่มี credential → 401 (พฤติกรรมที่คาด)
- **ข้อควรระวัง:** เป็นผลตรวจวันที่ 2026-11-09 — ก่อนพรีเซนท์ควรตรวจซ้ำโดยพี่ฆัง (ผ่าน browser/health endpoint) ไม่ใช่เอาผลเก่ามาพูดว่าวันนี้ยังเป็นอยู่

### 12.4 ความขัดแย้งที่ต้องระวัง (พูดตรงเพื่อไม่ให้โดนจับผิด)
- **DB wording drift:** `.../MBSuite.Dev/docs/PRESENTATION.md` มีข้อความ “Supabase for Production” ขัดกับ `Micro-Business-Suite/AGENTS.md` + `docs/PRESENTATION.md` ที่ระบุ Neon สำหรับ Production ที่ deploy จริง → **ให้ใช้คำว่า “PostgreSQL (Neon ตามหลักฐาน Gate 3)” และตรวจ live ซ้ำก่อนกล่าวในสไลด์**
- **License authority:** Core AGENTS (ปัจจุบัน) ระบุ MBA เป็น authority เดียว / Core ห้ามออก license; แต่ใน Core ยังมี `lib/license.ts`, `scripts/issue-license.mjs`, `docs/LICENSE_STANDARD.md` และ system knowledge snapshot 2026-11-21 บอก logic อยู่ Core → **อยู่ระหว่างเปลี่ยนผ่าน อย่าพูดว่า “ใครเป็นผู้ออก license ตอนนี้” โดยไม่ยืนยันกับพี่ฆัง**
  - **อัปเดต 2026-12-30 (supersede ข้อสังเกต 2026-12-09):** ข้อความข้างต้นสะท้อนสถานะ ณ วันที่อ้างอิงของไฟล์นี้ ตรวจโค้ด checkout ปัจจุบันแล้ว: `00-PRODUCTS/Micro-Business-Suite/app/api/admin/customers/[id]/license/route.ts` และ `app/api/bridge/admin-license/route.ts` (ISSUE/RENEW/REVOKE) ตอบ **410 `LICENSE_AUTHORITY_MBA`** เหลือเฉพาะ VERIFY, `docs/LICENSE_STANDARD.md` N1 อัปเดต 2026-12-10, และนโยบายแม่ v1.0 (2026-12-25) + `GAP-REPORT-POLICY-v1.0-2026-12-25.md` §1 Compliant ยืนยัน **MBA เป็น License authority เดียว** — การมี `lib/license.ts` อยู่ใน Core เป็นเรื่องตำแหน่งโค้ด/verify ไม่ใช่อำนาจออก license (และ `scripts/issue-license.mjs` ถูกย้ายไป `_archives/license-cli/issue-license.mjs` แล้วใน checkout ปัจจุบัน); คงคำเตือนให้ตรวจสถานะ production ที่ deploy จริงก่อนพูดเคลมกับลูกค้า
- **ทางเลือกสมัครสมาชิก:** README ของ modules บางตัวบอก “สมัครเปิดร้านเองที่ `/register`” แต่ deployment checklist 2026-11-09 พบหน้า login ลิงก์ไป Core `/register` แทน → **ต้องตรวจหน้า login จริงวันนี้ก่อนพูดว่า “สมัครในแอปได้เลย”**
- **Release gates (จาก Core docs/PRESENTATION.md):** Gate 1 (signup/delete จริงบน Dev) ยังไม่ผ่าน; ต้องผ่าน 2FA ก่อนพิจารณา Production → **ห้ามเคลมว่า “production-ready 100%”**

### 12.5 สถานะโค้ด/working tree (ข้อเท็จจริงภายใน ไม่ควรโชว์ลูกค้า)
- มี uncommitted changes ใน Core, MBA, FNB, Hotel, Pharmacy, Rental, Retail, Service (Pharmacy เปลี่ยนหลายไฟล์)
-Contracts tree สะอาด; remote ของ Core/6 modules/Contracts/MBA/MBSuite.Dev อยู่ใต้ `github.com/MBSuite/...`
- ผลลัพธ์: “โค้ดในเครื่อง” อาจต่างจาก “build ที่ deploy อยู่” → ก่อนอ้างฟีเจอร์ ต้องตรวจสไลด์เทียบกับ production จริง

### 12.6 สิ่งที่ควรเพิ่มในสไลด์ขาย (จาก presentation เดิม)
- **4 เสาหลัก**: ปิดงานไวแม่นยำ / เทคโนโลยีทันสมัย / สถาปัตยกรรมระดับสากล / เสถียรและใช้งานง่าย
- **ตารางเปรียบเทียบกับ Excel/Manual** (รายงานภาษี, real-time, tenant isolation, RBAC, AI Auditor, Google Drive, security headers)
- **กลุ่มเป้าหมาย**: SME ไทย / ร้านอาหาร / บริการ / ค้าปลีก / ฟรีแลนซ์ / หลายสาขา
- **สิ่งที่ “ไม่เหมาะ” ต้องพูดตรง**: ECS ใหญ่แบบ ERP เต็ม, multi-currency/multi-country — การพูดตรงเพิ่มความน่าเชื่อถือ

---

---

## 13) Security Evidence Pack (ตรวจจากโค้ดจริง — 2026-12-09)

> ใช้เป็นฐานของ “จุดขายด้านความปลอดภัย” — ทุกข้อมีไฟล์อ้างอิง และแยกชัดว่าอะไร **ทำแล้ว** / **มีข้อจำกัด** / **ห้ามอ้าง**

### 13.1 กลไกที่ทำจริงแล้ว (Implemented)

| ด้าน | หลักฐานในโค้ด/เอกสาร |
|---|---|
| Authentication | `jose` JWT (HS256, 1 วัน), cookie `session-token` แบบ `httpOnly` + `sameSite=lax` + `secure` ใน production (`SECURITY.md`) |
| Password | `bcryptjs` (`SECURITY.md`) |
| ข้อมูลอ่อนไหวใน DB | AES-256-GCM: `lib/two-factor.ts` (2FA secret), `lib/google-token-crypto.ts` (Google refresh token), `lib/support-crypto.ts` (LINE/Discord credential, prefix `enc:v1:`) |
| DB transport | `lib/db.ts` → `sslmode=require` + `rejectUnauthorized: true` |
| License integrity | HMAC-SHA256 (`lib/license.ts` — `MBS.<payload>.<sig>`) |
| Security headers | Core `next.config.ts`: HSTS (2 ปี), X-Frame-Options SAMEORIGIN, nosniff, Referrer-Policy, Permissions-Policy, CSP; `poweredByHeader: false`; MBA มี CSP+HSTS+XFO |
| Tenant isolation | ทุกคำสั่งผูก `company_id`; table prefix per module; Bridge ห้ามข้าม tenant |
| RBAC | Canonical roles + group-based permissions (`docs/RBAC_STANDARD.md`, `lib/core-standards.ts`) |
| Bridge security | service token / authenticated session + idempotency ผูก `(company_id, idempotency_key)` (SEC-02) |
| Backup | auto-backup cron 02:00 (`jobs/scheduleMaintenance.ts`); `/api/admin/backup`: redact secret ทุกคอลัมน์ + AES-256-GCM (optional) + limit 25 MB |
| Session/reset | reset token ใช้ครั้งเดียว (jti ledger), `password_changed_at` ตัด session เก่า, ไม่ log reset URL (SEC-03) |
| 2FA | TOTP + recovery code แบบ atomic `UPDATE ... RETURNING` (SEC-05) |
| Transaction | pinned `pg` client `BEGIN/COMMIT` + `FOR UPDATE`; ห้ามใช้ `pool.query` คุม transaction |
| Disclosure policy | `SECURITY.md`: ack 72 ชม., แผนแก้ 14 วัน, coordinated disclosure 90 วัน, `security@microtronic.biz` |

### 13.2 ช่องโหว่ที่ตรวจพบและปิดแล้ว (SEC-01..05, 2026-11-21)

| รหัส | ระดับก่อนแก้ | สาระ |
|---|---|---|
| SEC-01 | สูง | ลบ journal ด้วย `LIKE` ไม่ผูก tenant + ใช้ connection คนละตัว → แก้เป็น `reference_type/reference_id/company_id` ใน transaction เดียว + `FOR UPDATE` |
| SEC-02 | สูง | idempotency key unique ทั้งตาราง → ข้าม tenant ได้ → แก้เป็น unique per `(company_id, key)` |
| SEC-03 | สูง | reset URL ลง log, token ใช้ซ้ำ, session เก่าใช้ได้หลังเปลี่ยนรหัส → แก้ครบ |
| SEC-04 | สูง (ข้อมูล) | backup redact แค่ `users.password` → แก้เป็น redact ทุกคอลัมน์ที่ชื่อเป็นความลับ |
| SEC-05 | กลาง | recovery code SELECT แล้ว UPDATE คนละคำสั่ง (race) → atomic UPDATE...RETURNING |

ผลทดสอบหลังแก้ (2026-11-21): `tsc` ผ่าน · `eslint` ไฟล์ที่แก้ 0 error · `pnpm test` ผ่าน 41 / skip 20 / fail 0 + TS unit 29/0 · `pnpm build` ผ่าน (95 หน้า)

### 13.3 มาตรฐานที่อ้างได้ / อ้างไม่ได้

| มาตรฐาน | สถานะจริง | พูดได้แค่ไหน |
|---|---|---|
| OWASP ASVS Level 2 | ใช้เป็น benchmark ตรวจ (Pharmacy audit ระบุชัด) — ยังมี gap | “ออกแบบ/ตรวจเทียบ” |
| PDPA พ.ร.บ. 2562 (ม.26) | โครง tenant/RBAC มี; consent UI/access log ยังขาด | “ออกแบบสอดคล้องหลักการ” |
| ALCOA+ / 21 CFR Part 11 | โมเดล ledger/soft-delete มี; app-level audit log ยังไม่ครบ | “ออกแบบตามหลัก data integrity” |
| GS1 / DSCSA | มี batch/expiry/FEFO; ยังไม่มี GS1 DataMatrix parser | “มีโครง traceability” |
| WHO / FIP GPP | มี PatientAllergy; allergy alert ยังไม่ implement | “มีโครง patient safety” |
| HL7 FHIR R4/R5 | Bridge outbox รองรับต่อ Adapter ได้ | “ออกแบบรองรับ” |
| ISO 27001 / SOC 2 | **ไม่มีใบรับรอง** (พบคำนี้เฉพาะในเอกสารวิจารณ์คู่แข่ง) | **ห้ามกล่าวอ้าง** |

### 13.4 ข้อจำกัดที่ต้องยอมรับก่อนขาย (Known gaps)

- **CSP:** มีเฉพาะ Core + MBA; FNB/Hotel/Pharmacy/Rental/Retail/Service **ยังไม่มี CSP** (FNB ยังขาด HSTS/XFO)
- **Rate limit:** เป็น in-memory Map — ไม่แม่นบน serverless หลาย instance (`lib/rate-limit.ts`, `proxy.ts`)
- **Audit log ระดับแอป:** ยังไม่ครบทุก event สำคัญ (แก้ราคา/ยกเลิก/สิทธิ์)
- **Bridge token:** `MBS_BRIDGE_TOKEN` ตัวเดียวใช้หลายโมดูลและส่ง `company_id` เองได้ → ควรแยก token ต่อ tenant
- **Integration tests:** 5 regression ของ security hardening ยัง skip เพราะไม่มี disposable `MBS_TEST_*`
- **Dependency scan / pen test:** ยังไม่มีหลักฐาน `npm audit` เต็มรอบ หรือ third-party pen test
- **ISO/SOC 2:** ไม่มีใบรับรอง — ถ้าลูกค้าต้องการ ต้องวางแผน audit องค์กรแยก
- **Doc drift เล็กน้อย:** `docs/PRODUCTION_CHECKLIST.md` ยังบอก migration `add_bridge_sync_tenant_scope.sql` “ยังไม่ได้ apply” แต่ `docs/DECISIONS.md` (2026-11-22) ระบุ owner อนุมัติและ apply แล้ว → ต้องให้พี่ฆังยืนยันสถานะจริงก่อนอ้าง

### 13.5 ข้อความขายที่ปลอดภัย (ใช้ได้เลย)

- “เราแยกข้อมูลแต่ละบริษัทด้วย tenant และสิทธิ์ตามบทบาท ไม่ใช่แค่ซ่อนในหน้าจอ”
- “ข้อมูลอ่อนไหวเข้ารหัส AES-256-GCM; รหัสผ่านใช้ bcrypt; การเชื่อมต่อ DB บังคับ TLS และตรวจ certificate”
- “เรามี Security Policy เป็นลายลักษณ์อักษร พร้อมช่องทางรับแจ้งช่องโหว่และกรอบเวลาแก้ไข”
- “เราตรวจพบและปิดช่องโหว่ระดับสูง 5 รายการก่อนเปิดขาย — และเขียนเป็นหลักฐานไว้”
- “เราออกแบบตาม OWASP ASVS L2 / PDPA / ALCOA+ / GS1 / WHO-FIP GPP และบอกตรง ๆ ว่ายังไม่มีการรับรอง ISO 27001/SOC 2”

---

> เอกสารนี้เป็น “ชุดข้อมูลดิบสำหรับทำสไลด์/ใบเสนอราคา” — ถ้าพี่ฆังบอกประเภทลูกค้า + จำนวนสาขา + โมดูลที่สนใจ ผมจะจัดเป็น deck outline 10-15 สไลด์พร้อมคำพูดพรีเซนท์ให้ทันที โดยใช้เอกสารขายเดิมที่อ้างไว้ในข้อ 12.1 เป็นฐาน และตัดความขัดแย้งตามข้อ 12.4 + ข้อจำกัดตามข้อ 13.4 ออกให้หมด
