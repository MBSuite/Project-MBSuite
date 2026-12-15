# PM Work Assignment — ทีม Genesis / Dev Team

- **วันที่:** 2026-12-10
- **โดย:** ฌอน (OpenCode) — Project Manager หลัก
- **สถานะ:** DRAFT มอบหมายงาน (เอกสารวางแผนเท่านั้น) — **ยังไม่สั่งลงมือแก้โค้ด/DB/deploy**
- **อ้างอิงแผนกลาง:** `2026-12-10-แผนปรับโครงสร้าง-MBSuite-INTL-Offline-Data-Separation.md`

## 1) บทบาทการทำงาน (Operating Model)

| บทบาท | คน/ทีม | หน้าที่ | ข้อจำกัด |
|---|---|---|---|
| Owner / Decision | พี่ฆัง | ตัดสินใจธุรกิจ, ราคา, SLA/สัญญา, ความเสี่ยงที่ยอมรับ, อนุมัติก่อนงานเสี่ยง | — |
| PM / Planning / Review | ฌอน (OpenCode) | วางแผน, แตกงาน, ระบุจุดแก้ไข/ไฟล์/Acceptance Criteria, ตรวจงาน, ประชุมกับพี่ฆัง | **ไม่เขียนโค้ดโดยตรง** (สงวนสำหรับประชุม/วางแผน/รีวิว) |
| Architecture / Presentation support | อัล (Antigravity) | ช่วยวางโครงสร้าง, รีวิวแผน, ประสาน NotebookLM/presentation | รีวิว/วางแผน ไม่ใช่คนแก้ระบบหลักโดยพลการ |
| Dev (code) | Iceman, Flint | แก้โค้ดตามงานที่ PM มอบหมายและพี่ฆังอนุมัติ | ทำตาม spec/DoD; ห้าม push/deploy/แตะ prod DB/แก้ env จริงโดยพลการ |
| Read-only analyst | Nemotron | อ่านโค้ด/เอกสาร, สรุปความเสี่ยง, ตอบคำถาม | **ห้ามแก้โค้ด/Config/DB** (กฎระบบ) |
| Security/Audit (read-only) | ธาร | audit/review ความเสี่ยงและรายงาน | **read-only + report เท่านั้น; ไม่เกี่ยวข้อง OpenCode** (กฎระบบ) |
| ภายนอกบริบท OpenCode | Trae, kiro | (พี่ฆังระบุชื่อไว้) | กฎ OpenCode ปัจจุบันระบุ “ห้ามอ้างอิงในบริบท OpenCode” — ถ้าจะใช้ให้พี่ฆังสั่ง/มอบหมายคนนอกบริบทนี้ |

> หมายเหตุ PM: รายชื่อ Dev team ตามที่พี่ฆังระบุ = ธาร, Iceman, Flint, Trae, kiro, Nemotron. แต่การมอบหมายจริงต้องไม่ชนกฎความปลอดภัย/บทบาทข้างต้น.

## 2) สถานะความพร้อมของแผน (Plan Readiness)

**สรุป: ยัง “ไม่พร้อมลงมือแก้โค้ด Production/TH-Main”** แต่ **พร้อมเริ่มงานเอกสาร/spec/POC plan** ได้ทันที

เหตุผลที่ยังไม่พร้อมลงโค้ด:
- ยังไม่ล็อก Discovery: จำนวนสาขา/POS, UPS/LAN/เน็ต, data residency, กฎภาษีประเทศปลายทาง, SLA/RTO/RPO, ช่องทางเชื่อมต่อ
- ยังไม่อนุมัติสถาปัตยกรรม sync รายละเอียด (outbound agent + queue + outbox + conflict rules)
- โค้ดปัจจุบันมีบริบทไทยฝังลึก (tax/journaling) และระบบหลัก TH-Main ใช้งานอยู่ — เสี่ยงกระทบถ้าแก้ผิด track

**พร้อมทำตอนนี้:** WP0-WP2 (เอกสาร/สเปก/ตรวจสอบ) และเตรียม WP3 POC แบบแยก track โดยไม่แตะ TH-Main.

## 3) Work Packages (มอบหมายงาน)

### WP0 — Discovery Lock (ไม่มีโค้ด)
- **Owner:** พี่ฆัง + ฌอน (อัลช่วยเรียบเรียง)
- **งาน:** เก็บคำตอบ Discovery จากลูกค้า (สาขา/POS/UPS/เน็ต/ภาษี/data residency/SLA/sync window)
- **Output:** `2026-12-xx-discovery-lock-ลูกค้าต่างประเทศ.md` ในโฟลเดอร์ Genesis
- **DoD:** มีคำตอบที่ยืนยันแล้ว/ยังไม่รู้ แยกชัด; ไม่มีการเดา
- **Blocked by:** นัดลูกค้า/ข้อมูลลูกค้า

### WP1 — Architecture Spec Pack (ไม่มีโค้ด)
- **Owner:** ฌอน (PM) + อัล; Nemotron ช่วยอ่านอ้างอิงได้
- **งาน:**
  1. `sync-spec-intl.md` — outbound agent, outbox schema concept, seq/idempotency, watermark, retry, upstream/downstream payload, conflict rules
  2. `tax-profile-spec.md` — Country/Tax profile interface, TH default, country target (ตัวอย่างลาว) fields ที่ต้องยืนยัน
  3. `onsite-deployment-runbook.md` — Docker compose (app+postgres+sync-agent+backup), UPS requirement, local backup/restore drill, offline update package
  4. `data-separation-checklist.md` — checklist ส่งมอบลูกค้าใหม่ (DB/env/Drive/backup/admin/พิสูจน์)
- **Output:** ไฟล์ .md ในโฟลเดอร์ Genesis
- **DoD:** อ้างอิงข้อเท็จจริงจากโค้ด/ข้อจำกัดจริง; ระบุ assumption/unknown ชัด; แยก Phase 1/2
- **Blocked by:** WP0 บางส่วน (ภาษี/residency/connectivity)

### WP2 — TH-Main Safety Review (read-only)
- **Owner:** Nemotron (อ่าน/สรุป) + ธาร (security audit read-only) + ฌอนตรวจสรุป
- **งาน:** ตรวจจุดเสี่ยงที่ห้ามกระทบ TH-Main และจุด data leakage (DB/env/backup/Drive/restore path)
- **Output:** `2026-12-xx-risk-review-th-main-data-separation.md`
- **DoD:** มีรายการไฟล์/flow เสี่ยง + control ที่ต้องทำก่อนแตะโค้ด; ไม่แก้โค้ด
- **Blocked by:** ไม่มี

### WP3 — INTL Track Scaffolding Plan (ยังไม่ลงมือ implement จนอนุมัติ)
- **Owner:** ฌอน ออกแบบงาน; เมื่อพี่ฆังอนุมัติให้ implement → **Iceman/Flint** เป็นผู้ลงมือโค้ด
- **งาน (spec ที่ต้องเขียนก่อน):** แผนสร้าง track แยก (ไม่แตะ TH-Main) สำหรับ POC
  - แตก branch/repo strategy (`track/intl-offline` หรือแยก deploy config) *ต้องไม่กระทบ TH-Main*
  - รายการไฟล์ที่จะเปลี่ยน/เพิ่ม (compose, env example, backup target, sync agent, tax profile abstraction)
  - test plan: offline sale, reconnect sync, idempotent re-sync, restore drill, license offline
- **Output:** `2026-12-xx-wp3-implementation-task-breakdown.md` พร้อม file-level task list
- **DoD:** แต่ละ task ระบุไฟล์เป้าหมาย, พฤติกรรมที่ต้องได้, test, risk, rollback
- **Blocked by:** WP0/WP1 + คำอนุมัติจากพี่ฆัง

### WP4 — Code Implementation (เฉพาะเมื่อพี่ฆังอนุมัติ)
- **Owner:** Iceman / Flint (Dev)
- **Reviewer:** ฌอน + อัล
- **กติกา:**
  - ทำเฉพาะ task ที่มี spec + acceptance criteria
  - ทำบน track แยก (INTL) ห้ามแตะ TH-Main
  - ห้าม commit/push/deploy/แตะ prod DB/ใส่ secret จริง
  - อัปเดต docs/spec/.env.example ที่เกี่ยวข้องทุก task (DoD)
  - ส่งรายงาน: ไฟล์ที่เปลี่ยน, เหตุผล, test ที่รัน, ความเสี่ยง, สิ่งที่ยังไม่ยืนยัน

## 4) ลำดับแนะนำ (ลุยทีละเฟส)

1. **WP0** ล็อก discovery กับลูกค้า
2. **WP1** เขียน spec pack ให้ครบ (โดยเฉพาะ sync + tax + data separation + onsite runbook)
3. **WP2** รีวิวความเสี่ยง TH-Main/data leakage
4. พี่ฆังอนุมัติ → แตก **WP3** เป็น task ระดับไฟล์
5. ค่อยมอบหมาย **WP4** ให้ Iceman/Flint ทำทีละ task บน track แยก พร้อมรีวิว

## 5) Definition of Ready ก่อนมอบงานโค้ด

งานโค้ดจะ “มอบหมายได้” ก็ต่อเมื่อครบ:
- [ ] มี scope ชัด (Phase 1/2)
- [ ] ระบุไฟล์/โมดูลเป้าหมาย
- [ ] ระบุพฤติกรรมที่ต้องได้ + กรณีขอบ
- [ ] ระบุสิ่งที่ห้ามกระทบ (TH-Main/data ลูกค้าเดิม)
- [ ] ระบุ test/check ที่ต้องรัน
- [ ] ระบุ rollback/ความเสี่ยง
- [ ] พี่ฆังอนุมัติให้เริ่ม task นั้น

## 6) ห้ามทำ (Guardrails)

- ห้ามแตะ TH-Main / prod DB / env จริงของลูกค้าเดิม
- ห้าม copy/restore ข้อมูลชุด A ไปชุด B
- ห้าม push/deploy/login Vercel/แก้ระบบภายนอกโดยพลการ
- ห้ามเดาตัวเลข SLA/RTO/RPO/กฎภาษีประเทศปลายทาง
- ห้ามเคลม ISO/SOC2/Google certification
- ห้าม Nemotron/ธาร แก้โค้ด (read-only ตามกฎ)

## 7) สถานะมอบหมายรอบนี้

- **มอบหมายทันที (ทำได้):** WP1 + WP2 (งานเอกสาร/รีวิวอ่านอย่างเดียว)
- **รอมอบหมายโค้ด:** WP3/WP4 หลัง WP0-WP1 lock และพี่ฆังอนุมัติ

*PM note: เมื่อพี่ฆังอนุมัติ task ใด ให้ฌอนออก task card แบบไฟล์ต่อไฟล์ในโฟลเดอร์ Genesis ก่อนส่งให้ Dev.*