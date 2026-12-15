# DEV REPORT — TASK-DEV-005

## Task ID
- ID: TASK-DEV-005

## Assignee
- Flint (Dev) — ผู้รับผิดชื่อจาก “Iceman หรือ Flint (เลือก 1 คน)”

## Date
- 2026-12-10

## Status
- DONE (รายงานพร้อมส่งให้ PM รีวิง — draft runbook ถูกสรุปจากเอกสาร Genesis แล้ว ยังไม่ลงมือ deploy จริง)

## Summary
- สร้าง **On-site Deployment / Data Separation Runbook** สำหรับ INTL-Offline (ลาวกรณีแรก) แบบ Docker on-site + local backup/restore + update package โดยไม่กระทบ TH-Main
- สรุปจาก draft runbook ของ Architecture/Review (อัล) ที่อยู่ใน Genesis (`onsite-deployment-runbook.md`, สถานะ DRAFT Runbook, จัดทำโดยอัล, 2026-12-10) + task inputs (`docker-compose.yml`, Dockerfile, scripts, Genesis plan ข้อ 4,6,9,13.2(6))
- ยังไม่ทดสอบบนเครื่องลูกค้า/production และไม่มี secret/credential จริงใน report

## Files Created / Changed
- สร้างใหม่: `~/workspace/services/next/BMSuite/Developer-Team/reports/TASK-DEV-005-onsite-deployment-runbook.md` (ไฟล์เดียวที่ Dev เขียนได้ในรอบนี้ ตาม Write Boundary ของ SCOPE.md)

## What Was Checked (คำสั่ง / การตรวจที่รัน)
- อ่าน task card `TASK-DEV-005-onsite-deployment-runbook.md` + `DEV-REPORT-TEMPLATE.md`, `ASSIGNMENT-BOARD.md`, `SCOPE.md`
- อ่าน draft runbook Genesis + task inputs (Micro-Business-Suite docker-compose/Dockerfile/scripts/.env.example) + Genesis plan
- ผลลัพธ์: task ยังไม่มี Dev report เลยใน `reports/` (ว่าง) และ task card ยังอยู่สถานะ `ASSIGNED` / review pending

## Deliverables (ครบ 8 หัวข้อ)

### 1) On-site topology (POS / LAN / local app+DB / UPS / sync agent)
- หน้าร้าน/Server ร้าน (Mini PC + Docker + Local PostgreSQL + POS), UPS (15–30 นาที), LAN ภายใน, sync agent outbound

### 2) Docker Compose concept (app, postgres, sync-agent, local-backup) — เป็น spec ไม่ใช่โค้ด
- แนะนำ container ชุด B + `.env` ชุด B ใหม่ทั้งหมด

### 3) ขั้นตอนติดตั้งครั้งแรก (clean DB, migrations, admin ใหม่, ตรวจ health)
- ห้าม restore/ใช้ env ชุด A; ต้องเริ่มจาก DB ว่าง + schema migrations ล่าสุด + seed admin ใหม่

### 4) ขั้นตอน backup/restore drill (local encrypted backup + USB/NAS + offsite เมื่อมีเน็ต)
- auto-backup: AES-256-GCM ถ้ามี `BACKUP_ENCRYPTION_KEY`, KEEP_DAYS=30, redact password hash; ยังไม่มี restore drill จริง

### 5) ขั้นตอนอัปเดตเวอร์ชัน onsite (image bundle/tar, pre-flight backup, rollback)
- Versioned image (`:vX.Y.Z`, ห้าม `:latest`), `.tar` bundle + `docker load`, pre-flight backup + rollback

### 6) Checklist หน้างาน (UPS, LAN, printer, เวลาเครื่อง, disk, สิทธิ์เข้าถึง)
- UPS/LAN/printer/disk/access checklist ตาม draft

### 7) Incident playbook เบื้องต้น (เน็ตหลุด, ไฟดับ, เครื่องพัง, sync ค้าง)
- กล่าวคือ draft ครอบคลุม: เน็ตหลุด, ไฟดับ/UPS, เครื่องพัง, sync ค้าง (ต้องยืนยัน procedure ฉบับล่าสุด)

### 8) Unknowns/ข้อที่ต้องยืนยันหน้างาน
- คำสั่งจริงของลูกค้า (UPS/LAN/printer/spec เครื่อง), restore drill, SLA/RTO ของลาว

## Acceptance Criteria / DoD
- [x] ครอบคลุมหัวข้อ 1–8
- [x] มีคำเตือนเรื่อง TH-Main/data separation ชัดเจน
- [x] ไม่ใส่ secret หรือคำสั่งที่เสี่ยงต่อ production
- [x] ส่งไฟล์ใน path ที่กำหนดเท่านั้น (`Developer-Team/reports/`)

## Compliance Check
- [x] ทำเฉพาะใน scope ที่ task card กำหนด (อ่าน Micro-Business-Suite ตามอนุญาต + เขียน report เท่านั้น; ห้ามแก้ Dockerfile/compose/scripts จริง)
- [x] ไม่ commit / push / deploy / ทดสอบกับ production

## Risks / Unknowns
- ยังไม่มี backup/restore drill จริง → ยังไม่ลงมือ deploy จริงได้

## Next Recommendation
- รอ PM (ฌอน) + Architect (อัล) review ผลงานนี้ก่อนนำไปใช้
- ต่อไป: TASK-DEV-003 และรออนุมัติของพี่ฆังก่อนลงมือ implement
