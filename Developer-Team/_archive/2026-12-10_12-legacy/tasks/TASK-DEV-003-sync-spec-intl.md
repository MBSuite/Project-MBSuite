# TASK CARD

## Task ID
- ID: TASK-DEV-003
- Date: 2026-12-10
- Assigned by: ฌอน (PM)
- Assignee: Iceman หรือ Flint (เลือก 1 คน)
- Priority: P0
- Status: ASSIGNED (เอกสาร/spec เท่านั้น — ยังไม่ implement)

## Objective (ชัดเจน 1 เรื่อง)
จัดทำสเปก `sync-spec-intl.md` สำหรับระบบ INTL-Offline (ต่างประเทศ, กรณีแรก: ลาว) แบบ Local-first + Outbound Sync / Managed Queue โดยไม่กระทบ TH-Main.

## Scope (อนุญาต)
- โฟลเดอร์ที่อนุญาตให้อ่าน:
  - `~/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/`
  - `~/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/lib/` (อ่านอย่างเดียว เฉพาะเพื่ออ้างอิงข้อเท็จจริง)
  - `~/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/db/` (ถ้ามี, อ่านอย่างเดียว)
  - `~/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/scripts/` (อ่านอย่างเดียว)
- โฟลเดอร์ที่อนุญาตให้เขียน:
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/`
- ไฟล์ที่อนุญาตให้แก้/สร้าง (ระบุรายไฟล์):
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/TASK-DEV-003-sync-spec-intl.md` (สร้างใหม่เท่านั้น)

## Out of Scope (ห้ามทำ)
- ห้ามแก้โค้ด/เพิ่มโค้ด/แก้ schema/แก้ migration/แก้ config ใน `00-PRODUCTS/`
- ห้ามสร้างไฟล์นอก `Developer-Team/reports/`
- ห้ามแตะ TH-Main, production DB, env จริง, secret
- ห้าม commit / push / deploy / login Vercel
- ห้ามเดากฎภาษี/SLA/RTO/RPO/data residency

## Inputs / References
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/2026-12-10-แผนปรับโครงสร้าง-MBSuite-INTL-Offline-Data-Separation.md` (โดยเฉพาะข้อ 6, 13, 14)
- หลักฐานอ้างอิงอ่านอย่างเดียว: `00-PRODUCTS/Micro-Business-Suite/lib/db.ts`, `lib/company-gate.ts`, `docker-compose.yml`

## Deliverables (ต้องมีในรายงาน)
1. ภาพรวม topology (ร้าน local + server กลาง) และหลักการ Outbound-Triggered Sync / Managed Queue
2. Upstream flow (ร้าน→ศูนย์กลาง): ข้อมูลขาย/ใบเสร็จ/สต็อก/คำขอเติม
3. Downstream flow (ศูนย์กลาง→ร้าน): master data (สินค้า/ราคา/ผู้ใช้-สิทธิ์/Tax Profile/setting)
4. แนวคิด data model: outbox/event log, `idempotency_key`, `seq`/cursor/watermark, สถานะ sync, retry/backoff
5. Conflict rules: ใบเสร็จ append-only/void-adjustment, stock ledger delta, master-data core-wins
6. Security/connectivity requirements: outbound-only, per-branch identity/token/mTLS option, audit log
7. Failure modes & recovery (เน็ตหลุด, ซ้ำ, clock drift, ไฟดับ/UPS)
8. Phase 1 vs Phase 2 table
9. Unknowns/Decisions needed (ห้ามเดา)

## Acceptance Criteria / DoD
- [ ] ครอบคลุมหัวข้อ 1-9
- [ ] ทุกข้อสำคัญมีเหตุผลและอ้างอิงจากแผน/โค้ดจริง (ระบุ path)
- [ ] ระบุชัดว่า “ไม่กระทบ TH-Main” และ “INTL เป็น track แยก”
- [ ] ไม่เดาข้อเท็จจริงที่ยังไม่ยืนยัน
- [ ] ส่งไฟล์ใน path ที่กำหนดเท่านั้น

## Risks / Notes
- Sync เป็นหัวใจของ Phase 1; spec นี้ต้องรีวิวโดย ฌอน+อัล ก่อนแตกงาน implement

## Review
- Reviewer: ฌอน + อัล
- Review result: pending