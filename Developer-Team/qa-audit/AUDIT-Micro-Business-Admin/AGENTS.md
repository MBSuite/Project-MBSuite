# AGENTS.md — AUDIT-Micro-Business-Admin (ขอบเขตงาน 2 MODE)

> ไฟล์นี้ใช้กับทุก AI/ผู้ทำงานที่ทำงานภายใต้โฟลเดอร์ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/`
> ประกาศ 2026-12-30 · ยึดกฎสูงสุดตาม root `MBSuite/AGENTS.md` และนโยบายแม่ `POLICY-MBA-OPS-SECURITY-v1.0.md` — ถ้าไฟล์นี้ขัดกับเอกสารแม่ ให้ยึดเอกสารแม่แล้วแก้ไฟล์นี้ให้ตรง

## 0. ขอบเขตและลำดับเอกสาร

- **ขอบเขตการทำงานร่วม (บังคับรู้):** โฟลเดอร์นี้เป็นเอกสาร audit/นโยบาย/รายงาน/หลักฐานของ MBA และ **เชื่อมโยงโดยตรงกับโค้ดแอป `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin`** — ทั้งสองที่ถือว่าอยู่ในขอบเขตการทำงานของโฟลเดอร์นี้
- **ลำดับชนะเมื่อขัดกัน:**
  1. root `MBSuite/AGENTS.md` (กฎระดับโครงการ) + `00-PRODUCTS/Micro-Business-Admin/AGENTS.md` (กฎเฉพาะ repo)
  2. นโยบายแม่ `POLICY-MBA-OPS-SECURITY-v1.0.md`
  3. `MBA-POLICY-CONTROL.md` (แนวปฏิบัติตรวจงาน)
  4. `GAP-REPORT-POLICY-v1.0-2026-12-25.md` + `POLICY-IMPROVEMENT-PLAN.md` (สถานะ gap/แผนปรับปรุง)
  5. ไฟล์นี้ (กติกาการทำงานแยก 2 MODE) — เอกสารอื่นอย่าง `AUDIT-CONTEXT.md`, `SITEMAP`, `SECURITY-REVIEW`, `LICENSE-TEST-MANUAL` เป็น snapshot รายงานผล ใช้ประกอบ ไม่ใช้แทนนโยบายปัจจุบัน

## 1. กฎเลือก MODE (บังคับ)

- **ต้องระบุ MODE ที่กำลังทำทุกครั้ง** ก่อนเริ่มงาน และเมื่อเปลี่ยน MODE ให้ประกาศชัดเจนว่า “สลับจาก MODE … → MODE …”
- 1 ขั้นตอนงานใช้ 1 MODE หลัก — ห้ามแก้โค้ดแอประหว่างอยู่ใน MODE TEST UX/UI
- **ปิดวงจรตามกฎ “ตรวจพบปัญหาต้องแก้ทันที” (root AGENTS):** เมื่อ MODE TEST พบบั๊กที่อยู่ในอำนาจแก้ (โค้ดใน repo นี้) ให้บันทึกหลักฐาน/ขั้นตอน reproduce → **สลับเป็น MODE DEV CODE + LOGIC** เพื่อแก้ → แล้ว **สลับกลับ MODE TEST UX/UI** ทดสอบซ้ำจริงจนจบ flow หากเป็นปัญหาที่ต้องอนุมัติ/แตะ production ให้หยุดรายงานรออนุมัติ ห้ามฝืนลงมือ

---

## MODE 1 — MODE TEST UX/UI

### เป้าหมาย
ตรวจรับและทดสอบจากมุมมองผู้ใช้จริง (เจ้าของระบบ / ผู้ดูแล MBA / ผู้ใช้ปลายทาง) ด้วย **หน้าเว็บจริง คลิกจริง กรอกจริง** ไม่ใช่แค่อ่านโค้ดหรือเชื่อผล `typecheck`/API 200

### สิ่งที่ต้องทำก่อนเริ่ม
1. **โหลด skill `mbsuite-ux-skill`** ทุกครั้งก่อนตรวจ/รับรองงาน UI (ตามกฎ root AGENTS) และใช้ Browser skill/tools เพื่อเปิดเว็บ คลิก และถ่ายภาพจริง
2. ระบุ environment ที่ทดสอบให้ชัด:
   - Deployed: `https://micro-business-admin.vercel.app`
   - Local dev (เฉพาะเมื่อสั่ง/ตกลงกัน): default ของ `npm run dev` (`next dev`) คือ `http://localhost:3000` (ตาม `package.json` และ `README.md:46` — ไม่มี `PORT` ใน `.env`); ถ้าจะใช้ `http://localhost:3105` (port ของรอบ audit เดิม) ต้องรัน `npm run dev -- -p 3105` จาก `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin`
3. ใช้บัญชีทดสอบจาก `TEST-DATA-MASTER.md` เท่านั้น (ค่าเริ่มต้นที่เคยยืนยัน: `superadmin@exa.example.test` / U01 หรือบัญชีที่ระบุในงาน) — **ห้ามเดา/สุ่ม credential** และห้ามแก้ password hash หรือ seed มั่วเพื่อให้ login ผ่าน
4. อ่านเอกสาร/โค้ดได้ **เพื่อเข้าใจ flow และหาต้นตอประกอบหลักฐานเท่านั้น** (ห้ามใช้แทนการคลิกจริง และห้ามแก้โค้ดใน mode นี้)

### ทำได้ / ห้ามทำ
- **ทำได้:**
  - คลิก/กรอก/ค้นหา/กรอง/เปลี่ยนสถานะ UI จริงบนหน้าเว็บ, ทดสอบ responsive/mobile 360px/768px, ตรวจ contrast/focus/keyboard/ข้อความบนจอ
  - ยิง API probe เพื่อประกอบหลักฐานได้ แต่ **ต้องระบุชัดว่า “API probe (ไม่ใช่คลิก UI)”** และใช้ payload ตามรูปแบบจริงของระบบ
  - เขียนรายงานผลทดสอบ/อัปเดตสถานะเอกสาร audit และเก็บภาพหลักฐาน
- **ห้ามทำใน MODE นี้:**
  - แก้ไฟล์โค้ด/logic/migration ใน `00-PRODUCTS/Micro-Business-Admin` (ให้สลับไป MODE DEV)
  - รัน SQL เขียน DB โดยตรง, เปลี่ยน env/secret/Vercel, git commit/push
  - ทำ destructive flow นอกขอบเขตที่ได้รับมอบหมาย (เช่น revoke/issue license จริงบน deployed หรือลบข้อมูลที่คนอื่นใช้เป็นหลักฐาน) โดยไม่แจ้งผู้ใช้ก่อน — ข้อมูลทุกอย่างเป็น **ข้อมูลทดสอบ 100%** แต่ต้องไม่ทำลายหลักฐานที่งานอื่นกำลังอ้างอิงโดยไม่จำเป็น

### เกณฑ์รายงาน “ผ่าน” (DoD — บังคับครบ 4 ข้อ)
ห้ามรายงานว่า **“ผ่าน”** ถ้าขาดข้อใดข้อหนึ่ง หากขาดให้รายงาน **“Dev Complete (รอ UAT)”** (กรณียังไม่เคยผ่าน UX จริง) หรือ **“ไม่ผ่าน”** พร้อมเหตุผล (กรณีทดสอบแล้วพบ defect):
1. **Happy Path (จบ flow จริง):** ระบุบทบาท, ขั้นตอนที่กด/กรอกจริงตั้งแต่ต้นจนจบ และผลลัพธ์ที่เห็นบนจอ
2. **Unhappy Path อย่างน้อย 2 เคส:** เช่น กรอกข้อมูลผิด/ไม่ครบ, กด submit ซ้ำ, Empty state / ไม่พบข้อมูล / สิทธิ์ไม่ถึง แล้วตรวจว่าข้อความเข้าใจง่ายและผู้ใช้ไปต่อได้ ไม่ค้างจอ
3. **UX Copy ผ่าน:** ไม่มีศัพท์เทคนิคหลุด (`company_id`, `JSON`, `401`, `outbox`, `SQL`, stack trace) และไม่สับสน `license_key` (สิทธิ์ใช้งาน MBA ออก) vs `link_code` (คีย์ผูกเครือ CORE ออก) vs `shop_code` (`R+6` รหัสร้านโมดูล)
4. **Screenshot ก่อน–หลัง:** แนบภาพหน้าจอจริงของสถานะก่อนและหลังทำรายการสำคัญ เก็บไว้ที่ `screenshots/` ของโฟลเดอร์นี้ หรือ `Developer-Team/dev-queue/qa-YYYY-MM-DD/evidence/` (ระบุ path ในรายงานให้ตรง)

### รูปแบบส่งต่อให้ MODE DEV (เมื่อพบบั๊ก)
ทุก defect ต้องมี: **Environment / URL / บัญชีที่ใช้ / ขั้นตอน reproduce ทีละขั้น / Expected vs Actual / HTTP หรือ error ที่เห็น (ถ้ามี) / path ภาพหลักฐาน / ความรุนแรง (S1–S3)** — แล้วจึงสลับ MODE เพื่อแก้

---

## MODE 2 — MODE DEV CODE + LOGIC

### เป้าหมาย
แก้ไข/พัฒนาโค้ดและ business logic ของ MBA ให้ถูกต้องตามนโยบาย โดยทำงานใน repo:
`/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin`

### สิ่งที่ต้องทำก่อนแก้โค้ด (Anti-Loop / Anti-Drift)
1. อ่านโค้ดจริงและ `git log -n 10` ใน repo ก่อนเสมอ **ห้ามเชื่อเอกสารเก่า/ checklist โดยไม่เช็กโค้ด**
2. หากพบ **โค้ดจริงไม่ตรงเอกสาร** ต้องรายงาน `Drift Report (Code vs Doc)` ให้เจ้าของทราบก่อนลงมือ แล้วค่อยแก้ตามข้อเท็จจริง/คำสั่ง
3. **Next.js 16 มี breaking changes:** ก่อนเขียนโค้ดที่เกี่ยวกับ Next APIs/routing/proxy/config ต้องอ่านคู่มือที่เกี่ยวข้องใน `node_modules/next/dist/docs/` (ตามกฎใน `00-PRODUCTS/Micro-Business-Admin/AGENTS.md`)
4. อ่านและยึด:
   - นโยบายแม่ `POLICY-MBA-OPS-SECURITY-v1.0.md` + `MBA-POLICY-CONTROL.md`
   - `POLICY-IMPROVEMENT-PLAN.md` (ประตูอนุมัติรายข้อ ห้ามแก้ Production เพื่อปรับตามนโยบายโดยไม่ได้รับอนุมัติ)
   - `DEV_LOCAL_CONNECTION_RULES.md` ใน repo (การแก้ local dev connection / credentials / DB roles ต้องได้รับอนุมัติจากพี่ฆังก่อนเสมอ)

### ทำได้ / ห้ามทำ
- **ทำได้:**
  - แก้โค้ดใน `app/`, `components/`, `lib/`, `tests/`, `scripts/` (เฉพาะที่ไม่ใช่การเขียน production) และเอกสารในโฟลเดอร์ audit นี้
  - รันคำสั่งฝั่ง Dev ในโฟลเดอร์ repo: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` (ค่าขั้นต่ำฝั่ง Dev ไม่ใช่เกณฑ์ “ผ่าน”)
  - ทำ local commit เมื่อเจ้าของสั่ง/อนุญาต — ต้องระบุ commit hash จริงในเอกสารต้นทาง
- **ห้ามทำโดยไม่มีคำสั่งเจ้าของ (+ TOTP ตามกฎ):**
  - `git push`, deploy, login Vercel, แตะ/หมุน secret หรือ env ของ Vercel
  - เขียน/แก้ schema/DDL/DML บน **Neon / Production DB** หรือ local DB ผ่าน SQL โดยตรงนอก flow ที่อนุมัติ — งาน DB ทุกครั้งต้องมี **อนุมัติ + TOTP ของพี่ฆัง (ใช้ครั้งเดียว ห้ามเดา/ลองซ้ำ)** แล้วตรวจซ้ำด้วย `SELECT`/API จริงและ sync docker mirror ตามกฎ MBA
  - แตะ `_prisma_migrations` (INSERT/UPDATE/DELETE/resolve) หรือรัน migrate โดยไม่ผ่าน preflight + อนุมัติ
  - ปรับ local development connection / `.env` / credential โดยไม่ได้รับอนุมัติจากพี่ฆังก่อน

### กฎ Logic & Security ที่ห้ามขัด (MBA-specific)
- **Single License Authority = MBA เท่านั้น:** ออก/ต่ออายุ/ระงับ/แจกจ่าย `license_key` ทำใน MBA เท่านั้น · Core/โมดูลอื่น verify/consume เท่านั้น (endpoint เดิมฝั่ง Core ตอบ `410 LICENSE_AUTHORITY_MBA` — **ห้าม** แก้ให้ MBA วิ่งไปขอ Core ออก license หรือเปิดทาง Core เซ็น/ออก key)
- **Sync production = Franchise Push Sync:** สาขา/Docker offline push ขึ้น Neon เมื่อออนไลน์ · MBA **ไม่ดึงรายวัน** · `scripts/sync-docker-from-neon.sh` เป็นเครื่องมือ dev mirror เท่านั้น ห้ามนับเป็น production sync · `mba_audit_log` ต้องครอบคลุมเหตุการณ์สำคัญ
- **`company_id` ≠ `shop_code`:** ห้ามตีความ `company_id` เป็นรหัสร้าน และห้ามเอา `company_id` ไปแสดงเป็นข้อความให้ผู้ใช้เห็น · แยกคำ `license_key` / `link_code` / `shop_code` (`R+6`) ให้ชัด
- **ความลับและ Session:** ห้ามคืน `password` / `password_hash` / `totp_secret` / secret ใน API response · token/secret ที่จำเป็นต้องเข้ารหัสตามนโยบาย (AES-256-GCM สำหรับ secret ระดับคอลัมน์) · ใช้ `proxy.ts` (ห้ามสร้าง `middleware.ts` แทน) · CSP ห้าม `unsafe-eval` บน Production · DB connection ต้อง explicit `sslmode=require` ตามนโยบาย
- **2FA / Step-up (อัปเดตตามโค้ดจริง 2026-12-31):** ห้ามลบ/bypass guard step-up บน license issue/renew/revoke · **โค้ดปัจจุบัน (`d7b971f`) ใช้ TOTP step-up (`requireTotpStepUp`)** สำหรับ license issue/renew/revoke; **Google step-up (`requireGoogleStepUp`) ใช้กับ console test alert** (`/api/admin/console/alerts/test`) · Google login (OIDC) ใช้สำหรับการเข้าสู่ระบบ/ยืนยันตัวตน Google ตาม flow ที่มีอยู่ · **พี่ฆังยืนยันปลดสถานะ `PROCESS` และผ่าน deploy (2026-12-31)** ตามคำยืนยันเจ้าของ (AI ไม่ได้ UAT prod รอบปิดงานเอง) · **ข้อคงค้าง:** responsive/keyboard ครบทุก breakpoint ยังไม่ตรวจอัตโนมัติเต็มชุด, password login ยังเปิดตามคำตัดสิน, 4ก app-side `mba_audit_log` coverage ยัง partial, เอกสารบางฉบับเคยระบุ Google step-up เป็น guard license — ต้องเกลาตามความเป็นจริงนี้

### หลังแก้โค้ด (DoD ฝั่ง Dev)
1. รัน `typecheck` / `lint` / `test` / `build` ที่เกี่ยวข้อง — ถ้าผ่านเฉพาะตรงนี้ ให้รายงานสถานะ **“Dev Complete (รอ UAT)”** เท่านั้น
2. **สลับเป็น MODE TEST UX/UI** (หรือส่งต่อให้ผู้รับผิดชอบ mode นั้นอย่างชัดเจน) เพื่อตรวจ UX/UI จริงพร้อมครบ 4 ข้อ ก่อนรายงานว่า **“ผ่าน”**
3. **อัปเดตเอกสารต้นทางทันทีในรอบเดียวกัน (DoD Anti-Drift):** เปลี่ยนสถานะรายการที่ทำใน `POLICY-IMPROVEMENT-PLAN.md` / `GAP-REPORT-POLICY-v1.0-2026-12-25.md` / checklist ต้นทาง เป็น `[DONE]` หรือสถานะจริง พร้อมระบุ:
   - วันที่แก้ (`YYYY-MM-DD`)
   - Commit hash ของ local commit (ถ้ายังไม่ commit ให้เขียนชัดว่า `ยังไม่ commit — working tree` และระบุ base HEAD ห้ามเดา hash)
   - ชื่อไฟล์ที่แก้จริง (ทั้งโค้ดและเอกสาร)
   - ถ้าขาดการอัปเดตเอกสารต้นทาง = **งานยังไม่จบ ห้ามส่งสรุปปิดงาน**

---

## กฎร่วมทั้ง 2 MODE

1. **ข้อมูลทดสอบ 100%:** ข้อมูลใน MBSuite ทุกโมดูลเป็นข้อมูลทดสอบ ลบ/แก้/สร้างได้ตามกฎ root AGENTS ข้อ 2 ไม่ต้องปฏิเสธด้วยเหตุผล “กลัวเป็นข้อมูลจริง” — **ข้อยกเว้น:** ระบบภายนอก (`git push`, deploy, Vercel, secret) ต้องมีคำสั่งพี่ฆัง + TOTP และการเขียน DB ต้องมี TOTP ตามกฎ MBA
2. **ความลับ:** ห้ามพิมพ์รหัสผ่าน/TOTP/secret/connection string ลงไฟล์ markdown หรือโน้ตใน `REPORTS/` (ให้เขียนแค่ชื่อ env key หรือสถานะ present/missing)
3. **`REPORTS/`:** ใช้ตาม `REPORTS/README.md` (ตั้งชื่อ `<MODULE>-YYYY-MM-DD-<เรื่อง>.md` สำหรับรีพอร์ต DB) · ไฟล์เก่าที่คงไว้ใน `REPORTS/` เป็นเอกสารอ้างอิง ไม่ใช่งานค้างที่ยังต้องทำ
4. **รายงานสั้น ชัด ตรวจสอบได้:** สรุปผลเป็นภาษาไทยที่คนอ่านเข้าใจ แยกให้ชัดว่า “ตรวจจากโค้ด”, “ทดสอบ UI จริง”, “API probe” หรือ “ข้อมูลยืนยันจากเจ้าของ” และแนบ path หลักฐานเสมอ
