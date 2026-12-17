# GENESIS Readiness Checklist (ขาย/ส่งมอบ MBSuite)

> อัปเดต: 2026-12-16 (ตรวจโค้ดจริงเทียบเอกสาร)  
> เจ้าของ: พี่ฆัง (ตัวแทนจัดทำ: ฌอน)  
> เป้าหมาย: ปิดช่องว่างให้พร้อมคุย Genesis วันที่ 17/12/2569 (รีวิวภายใน 16/12/2569)  
> กติกา: ทำเฉพาะงานปลอดภัยในเครื่อง / ไม่แตะ prod DB / ไม่ deploy / ไม่ push / ไม่ใส่ secret ในเอกสาร

## สถานะรวม (ณ 2026-12-16)

| กลุ่ม | สถานะ | หมายเหตุ |
|---|---|---|
| P0 ขอบเขตดีล/ราคา/สิทธิ์โอน | 🟡 ทิศทางอนุมัติแล้ว 15/12 — แพ็กเกจ/ราคาไม่ล็อก | ไม่ขาย IP ซื้อขาด (ขายธุรกิจ/subscription หรือเฉพาะโมดูล); พื้น 2M ยังไม่ระบุแพ็กเกจ — เคาะหลัง 17/12 ตามคำสั่งพี่ฆัง; ตารางราคา IP เก่าใน OWNER-DECISION-SHEET D3 ห้ามยกไปเสนอโดยไม่ยืนยันใหม่ |
| P1 Evidence Pack สด | 🟢 ส่วนใหญ่ปิดแล้วในระดับ LOCAL/MOCK | 21/21 safe commands, 9/9 build จริง, Core test 137 pass; 16/12 รันซ้ำ Admin test 58/58 + Contracts validate 22/0 ที่ HEAD ใหม่ (หลัง commit ค่ำ 15/12) ยังผ่าน; **ยังขาด E2E ข้ามระบบ/prod** |
| P2 ความเสี่ยงฆ่าดีล (offline/billing/license/IP/security) | 🔴 ยังไม่ปิด | มี defect register + price audit + เกณฑ์ offline แล้ว แต่ยังไม่มี pilot/IP review |
| Data Room สำหรับส่ง Genesis | 🟢 โครงครบ | handoff + checklist/index/plan + audit + register + agenda/talk track + offline checker |

## P0 — ต้องตัดสินโดยพี่ฆัง (ก่อนคุยปิดดีล)

- [ ] **เป้าหมายดีลเดียว**: [ ] ขาย IP ซื้อขาด  [ ] หาพาร์ตเนอร์ต่อยอด  [ ] ประเมินร่วมลงทุน
- [ ] **ทรัพย์สินที่โอน (ติ๊กชัด):**
  - [ ] Source code (ระบุ repo): Core/FNB/Hotel/Pharmacy/Rental/Retail/Service/Admin/Contracts/MBSuite.Dev
  - [ ] เอกสาร/diagrams/specs
  - [ ] Git history (ทั้งหมด/เฉพาะ main/ไม่มี)
  - [ ] Brand/ชื่อผลิตภัณฑ์/โลโก้
  - [ ] Domain/เว็บไซต์
  - [ ] Vercel projects/deploy config
  - [ ] Neon DB/project/data
  - [ ] ข้อมูลลูกค้าจริง (แนะนำ: ไม่รวมในดีล IP เว้นแต่ตกลงแยก)
  - [ ] Test accounts / demo data
  - [ ] ช่วง support/onboarding/training/bug-fix warranty
- [ ] **ราคา 3 ชั้น (walk-away ชัด):** เสนอ ___ / ปิดได้ไม่ต่ำกว่า ___ / ส่วนลดได้เมื่อ ___
- [ ] **เงื่อนไขส่วนลดที่ยอมได้:** ไม่รับประกัน / ไม่โอน infra / โอนบางโมดูล / ไม่ช่วย onboard / ไม่โอน brand-domain
- [ ] **เงื่อนไขที่ไม่รับ:** โอนข้อมูลลูกค้าโดยไม่ทำสัญญาแยก / โอน secret จริงโดยไม่ rotate / รับผิด defect ไม่จำกัด
- [ ] **ผู้มีอำนาจตัดสินใจ/ผู้เซ็น:** __________________

## P1 — Evidence Pack (ต้องมีหลักฐานตรวจย้อนกลับได้)

### P1.1 เอกสารหลัก
- [x] `GENESIS-HANDOFF-DETAIL.md` (ฉบับละเอียด 4 หัวข้อ)
- [x] `discuss.md` (รวมความเห็น ฌอน/อัล/ChatGPT/ธาร)
- [x] `DATA-ROOM-INDEX.md`
- [x] `EVIDENCE-PLAN-AND-LOG.md`
- [x] `DEPENDENCY-LICENSE-INVENTORY.md`
- [x] `OFFLINE-PILOT-ACCEPTANCE-TEST.md`
- [x] `DEAL-SCOPE-TERM-SHEET-TEMPLATE.md`
- [x] `OFFLINE-CHECK-README.md` + `offline_readiness_check.py` (ตรวจตอนเน็ตตัด; อ่าน log ตอนออนไลน์)
- [x] `PRICE-CONSISTENCY-AUDIT.md` (5 ประเด็นราคา/บิลลิง + 1 จุดแข็ง)
- [x] `DEFECT-REGISTER.md` (19 รายการ, แยกยืนยันวันนี้/รายงานเดิม)
- [x] `GENESIS-MEETING-AGENDA-AND-TALK-TRACK.md` (agenda + คำพูดที่ใช้ได้จริง)

### P1.2 หลักฐานเทคนิคที่ต้องมี (แยกระดับความเชื่อถือ)
- [x] Contracts validate สด (local) — 2026-12-15, `@mbs/contracts` ผ่าน 22/0
- [x] Admin tests สด (local) — 2026-12-15, `pnpm test` ผ่าน 58/58 (node --test/tsx)
- [x] Admin typecheck/lint/build สด (local) — 2026-12-15 PASS
- [x] MBSuite.Dev lint/build สด (local) — 2026-12-15 PASS
- [x] 6 โมดูล typecheck+lint สด (local) — 2026-12-15 PASS (0 errors; warnings บาง repo)
- [x] Core typecheck+lint สด (local) — 2026-12-15 PASS (typecheck ผ่าน, lint 0 errors / 331 warnings)
- [x] Core tests สด (local/safe) — `npm test` (DATABASE_URL พอร์ต 1) 84+53 pass, 0 fail; ไม่รวม `test:integration`
- [x] Build สดของ 6 โมดูล + Core (local) — 6/6 + Core PASS; Contracts ไม่มีสคริปต์ build (ปกติ)
- [x] Python offline checker — 21/21 คำสั่ง PASS (2026-12-15 19:48)
- [ ] Prisma schema/migration inventory ครบทุกโมดูล (มีแล้วระดับรายการ model; ยังไม่ใช่ field-level diff)
- [x] Read-only DB schema verification — PARTIAL DONE 15/12 (พี่ฆังอนุมัติให้ตรวจ, SELECT `information_schema`/`pg_enum` เท่านั้น; **ไม่ใช่ staging แยก/full migration parity**) · 16/12 ตรวจซ้ำ: enum `mbs_fnb_role` = admin/kitchen/cashier/waiter (waiter มีใน DB ที่ตรวจแล้ว)
- [ ] Golden E2E ข้ามระบบ บน disposable/staging: สมัคร → MBA ออก license → โมดูล verify/consume → ทำธุรกรรม → bridge sync → Core รับ/แสดงผล
- [ ] Deployed read-only preflight พร้อมบัญชีทดสอบที่ยืนยันแล้ว (ทุกระบบที่ขาย) — 16/12: โค้ด login form ทุกแอปมี `type=email` ใน HEAD ปัจจุบันแล้ว; รอ test account ชุดใหม่ที่ owner ยืนยัน + ผ่าน TOTP ก่อน rerun (รอบ 15/12 login FAIL 7/7 ด้วย creds local เก่า — ดู DEFECT S-04)
- [~] MCP status evidence (Admin): ตรวจโค้ด 16/12 — 10 tools (`roll_dice` + 5 read-only + 4 mutation create/update, **ไม่มี delete/revoke/license mutation**) ผ่าน `withMcpAuth` + per-tool permission, ไม่ whitelist ใน `proxy.ts`; รีวิวอิสระครบ 16/12 (อัลผ่าน POC/Phase 1 · ธารพบ 🟠 HIGH ใน Phase 1.3 เรื่องตั้ง role `admin` → แก้ `cc94e2a` แล้ว **ธารรีเทสยืนยันปิดครบ MCP+REST และ live E2E HTTP 9/9 ผ่าน — CLOSED ตามมติอัล+ธารและพี่ฆังยืนยัน**); เหลือยืนยันสถานะบน deployed จริง (พี่ฆังตรวจเอง)

### P1.3 หลักฐานที่ต้อง “ไม่สรุปเกินจริง”
- [ ] ทุกข้อสรุปติดป้าย: `LOCAL/MOCK` / `DEPLOYED READ-ONLY` / `PRODUCTION VERIFIED` / `NO EVIDENCE`
- [ ] ทุกผลทดสอบมี: วันที่, เวลาโดยประมาณ, คำสั่ง, commit hash, สภาพแวดล้อม, ผล, ข้อจำกัด

## P2 — ปิดความเสี่ยงที่ฆ่าดีล

### P2.1 Offline (ห้ามขายคำว่า “สมบูรณ์” ก่อนพิสูจน์)
- [ ] นิยาม Offline ต่อโมดูล (flow หลักที่ต้องทำได้ตอนเน็ตขาด)
- [ ] Pilot 1 โมดูล (แนะนำ Retail หรือ FNB) ผ่าน acceptance test
- [ ] ทดสอบเน็ตขาด/ปิดแอป/ไฟดับ/กลับมาออนไลน์/sync ไม่ซ้ำไม่ชน
- [ ] ระบุ topology: เครื่องเดียว / LAN หลายเครื่อง / เซิร์ฟเวอร์ในร้าน
- [ ] ระบุข้อยกเว้นที่ยังต้องออนไลน์: LINE/Discord/email, Google OAuth, Gemini, cloud backup, payment gateway, license verify ภายนอก, update
- [ ] ขยายผลทดสอบครบ 7 โมดูล หรือปรับคำขายเป็น “On-Premise/Offline บางส่วน”

### P2.2 Billing / Pricing
- [ ] ตัดสินแนวทางเดียว: (A) ทำ billing ตรงราคาหน้าเว็บทุกแอป โดยเฉพาะ Core หรือ (B) ปิด self-serve และใช้ใบเสนอราคา/ยืนยันราคากับทีมก่อนชำระทุกจุด
- [ ] ตรวจทุกจุดที่มีปุ่มชำระ/ข้อความราคาให้สอดคล้องกัน
- [ ] ระบุชัด “ราคาแนะนำเปิดตลาด” vs “ราคาที่เรียกเก็บจริง”

### P2.3 License Authority / Product Truth
- [~] ยืนยันสถานะ License Authority ไป MBA: ตรวจโค้ด 16/12 ทั้ง 6 โมดูลใช้ `MBA_LICENSE_VERIFY_URL` แล้ว (ไม่มี local fallback) — เหลือยืนยัน env/runtime บน deployed ต่อโมดูล
- [ ] ยืนยัน Core ไม่มีเส้นทางออก/ต่ออายุ license เอง (มี guard ใน Core; ต้องแนบผลตรวจรอบใหม่)
- [ ] ระบุสถานะ MCP ของ Admin ว่าเป็น internal/admin capability ระดับไหน

### P2.4 Security / IP / Handover
- [ ] Dependency license inventory ตรวจสอบ license จริงของแพ็กเกจสำคัญ (ไม่ใช่แค่ metadata field)
- [ ] ตรวจสิทธิ์ assets ภายนอก (ฟอนต์/รูป/ไอคอน/SDK/บริการ)
- [ ] ยืนยันความเป็นเจ้าของโค้ด/เอกสาร
- [ ] แผน rotate secrets/keys/tokens ทุกระบบหลังโอน
- [ ] แผนโอนบัญชี Vercel/Neon/GitHub/domain/email/support channels
- [ ] Data room ไม่มี secret/ข้อมูลลูกค้า/connection string จริง

### P2.5 Audit/Defect Disclosure
- [ ] เปิดเผย audit ค้างที่กระทบดีล พร้อมสถานะล่าสุด 16/12: FNB `shop_type`/`queue_number` และ waiter enum **มีใน DB ที่ตรวจแล้ว** (ไม่ขาดตามรายงานเดิม); dashboard/invoices/expenses หน้าuserหลักมี company scope ในโค้ด แต่ยังต้อง runtime cross-tenant test; พบจุดเสี่ยงเหลือใน `createPayment` (Core `app/actions/vouchers.ts`) อ่าน/แก้ invoices ตาม id อย่างเดียว — ดู `DEFECT-REGISTER.md` S-01/S-02/T-06
- [ ] แยก “defect ที่รู้ก่อนส่งมอบ” vs “รับประกันหลังส่งมอบ” vs “นอกขอบเขต”

## Definition of Done (ส่งมอบดีลนี้)

ถือว่า “พร้อมส่งมอบเพื่อคุยปิดดีล” เมื่อ:
1. มี Term Sheet 1 หน้า (ขอบเขต+ราคา+ข้อยกเว้น+walk-away) ที่พี่ฆังอนุมัติ
2. มี Data Room index ที่เปิดแล้วเห็นหลักฐานครบ 4 หัวข้อ
3. มี Evidence Pack สดขั้นต่ำ: contracts + build/lint/typecheck/test ที่รันได้ + Golden E2E 1 เส้นทาง + deployed read-only preflight
4. มีรายการ known gaps/defects ที่เปิดเผยตรงไปตรงมา
5. มีแผน security handover/rotate secrets และขอบเขต support/defect liability

## เจ้าของงานถัดไป (เสนอ)

| งาน | เจ้าของ | เป้าหมาย |
|---|---|---|
| ตัดสินเป้าหมายดีล/ขอบเขตโอน/walk-away | พี่ฆัง | วันนี้-พรุ่งนี้เช้า |
| รัน verification สดชุดปลอดภัย + เก็บ log | ฌอน/Flint | วันนี้ |
| จัด data room/evidence index | ฌอน | วันนี้ |
| Offline pilot acceptance test (1 โมดูล) | พี่ฆัง + QA/Dev | วันนี้-พรุ่งนี้ |
| ตรวจ billing/ราคา ทุกจุดชำระ | ธาร/ทีม dev | วันนี้-พรุ่งนี้ |
| ทบทวน IP/license/assets/support terms | พี่ฆัง + ที่ปรึกษากฎหมาย (ถ้ามี) | ก่อน 17/12 |
