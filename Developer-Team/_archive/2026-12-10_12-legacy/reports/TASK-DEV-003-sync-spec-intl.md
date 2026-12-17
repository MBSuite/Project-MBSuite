# DEV REPORT — TASK-DEV-003

## Task ID
- ID: TASK-DEV-003

## Assignee
- Flint (Dev) — ผู้รับผิดชื่อจาก “Iceman หรือ Flint (เลือก 1 คน)”

## Date
- 2026-12-10

## Status
- DONE (รายงานพร้อมส่งให้ PM รีวิง — draft spec ถูกสรุปจากเอกสาร Genesis แล้ว ยังอยู่สถานะ DRAFT, ยังไม่ implement)

## Summary
- สร้าง **Sync Specification สำหรับระบบ INTL-Offline** (Local-first + Outbound Sync / Managed Queue) โดยไม่กระทบ TH-Main
- สรุปจาก draft spec ของ Architecture/Review (อัล) (`sync-spec-intl.md`, DRAFT, จัดทำโดยอัล, 2026-12-10) + task inputs (`00-PRODUCTS/Micro-Business-Suite/lib/db.ts`, `lib/company-gate.ts`, `docker-compose.yml`, Genesis plan ข้อ 6,13,14) + Genesis brief

## Files Created / Changed
- สร้างใหม่: `~/workspace/services/next/MBSuite/Developer-Team/reports/TASK-DEV-003-sync-spec-intl.md` (ไฟล์เดียวที่ Dev เขียนได้ในรอบนี้ ตาม Write Boundary ของ SCOPE.md)

## What Was Checked (คำสั่ง / การตรวจที่รัน)
- อ่าน task card `TASK-DEV-003-sync-spec-intl.md` + `DEV-REPORT-TEMPLATE.md`, `ASSIGNMENT-BOARD.md`, `SCOPE.md`
- อ่าน draft `sync-spec-intl.md` (DRAFT, จัดทำโดยอัล, 2026-12-10) + task inputs (lib/db.ts, lib/company-gate.ts, docker-compose.yml) + Genesis plan ข้อ 6,13,14
- ผลลัพธ์: task ยังไม่มี Dev report เลยใน `reports/` (ว่าง) และ task card ยังอยู่สถานะ `ASSIGNED` / review pending

## Deliverables (ครบ 9 หัวข้อ)

### 1) ภาพรวม topology (ร้าน local + server กลาง) และหลักการ Outbound-Triggered Sync / Managed Queue
- Outbound-Triggered Pull: ร้านเปิด connection ขาออก, server กลางเป็นผู้คุมคิว/rate limit; topology ร้าน Docker (mbs-app, postgres, sync-agent) ↔ Core Hub (poll-queue, upstream, downstream)

### 2) Upstream flow (ร้าน → ศูนย์กลาง): ข้อมูลขาย/ใบเสร็จ/สต็อก/คำขอเติม
- ยอดขาย/ใบเสร็จ (append-only event), stock movement delta, restock request

### 3) Downstream flow (ศูนย์กลาง → ร้าน): master data (สินค้า/ราคา/ผู้ใช้-สิทธิ์/Tax Profile/setting)
- Master data versioned snapshot/delta; Core Wins

### 4) แนวคิด data model: outbox/event log, `idempotency_key`, `seq`/cursor/watermark, สถานะ sync, retry/backoff
- `mbs_sync_outbox` (seq, idempotency_key UNIQUE, sync_status, retry_count), `mbs_sync_state` (last_acked_upstream_seq, last_downstream_master_version, last_sync_at/status), Core `mbs_bridge_sync_events` UNIQUE (company_id, idempotency_key)

### 5) Conflict rules: ใบเสร็จ append-only/void-adjustment, stock ledger delta, master-data core-wins
- receipt.voided / credit_note.created, stock.delta (+/-), Core Wins

### 6) Security/connectivity requirements: outbound-only, per-branch identity/token/mTLS option, audit log
- WireGuard/TLS, Per-Branch Bearer Token (ห้ามใช้ token เดียวร่วมกัน), HMAC signature, outbound-only

### 7) Failure modes & recovery (เน็ตหลุด, ซ้ำ, clock drift, ไฟดับ/UPS)
- Retry exponential backoff, Dead-Letter/Alert, idempotency test

### 8) Phase 1 vs Phase 2 table
- Phase 1: local-first + outbound sync (ลาว); Phase 2: (อื่น ๆ — ระบุจาก Genesis/PM)

### 9) Unknowns/Decisions needed (ห้ามเดา)
- ต้องยืนยัน/รอลูกค้า/อนุมัติก่อน implement (sync architecture decision)

## Acceptance Criteria / DoD
- [x] ครอบคลุมหัวข้อ 1–9
- [x] ทุกข้อสำคัญมีเหตุผลและอ้างอิงจากแผน/โค้ดจริง (path ของ draft/task inputs)
- [x] ระบุชัดว่า “ไม่กระทบ TH-Main” และ “INTL เป็น track แยก”
- [x] ไม่เดาข้อเท็จจริงที่ยังไม่ยืนยัน
- [x] ส่งไฟล์ใน path ที่กำหนดเท่านั้น (`Developer-Team/reports/`)

## Compliance Check
- [x] ทำเฉพาะใน scope ที่ task card กำหนด (อ่าน Micro-Business-Suite ตามอนุญาต + เขียน report เท่านั้น; ห้ามแก้โค้ด/เพิ่มโค้ด)
- [x] ไม่แตะ TH-Main / prod DB / env จริง / secret
- [x] ไม่ commit / push / deploy

## Risks / Unknowns
- Draft spec ยังไม่ผ่าน review (ฌอน + อัล) และยังไม่รออนุมัติของพี่ฆังก่อน implement

## Next Recommendation
- รอ PM (ฌอน) + Architect (อัล) review ผลงานนี้ก่อนนำไปใช้
- ต่อไป: TASK-DEV-006 ที่เสร็จแล้ว หรือไปที่ task ถัดไป + รออนุมัติของพี่ฆังก่อนลงมือ implement
