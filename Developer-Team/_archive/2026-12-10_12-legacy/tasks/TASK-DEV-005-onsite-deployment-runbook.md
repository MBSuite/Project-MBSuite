# TASK CARD

## Task ID
- ID: TASK-DEV-005
- Date: 2026-12-10
- Assigned by: ฌอน (PM)
- Assignee: Iceman หรือ Flint (เลือก 1 คน)
- Priority: P1
- Status: ASSIGNED (เอกสาร/runbook เท่านั้น — ยังไม่ implement)

## Objective (ชัดเจน 1 เรื่อง)
จัดทำ runbook การติดตั้งหน้างานสำหรับ INTL-Offline (ต่างประเทศ, กรณีแรก: ลาว) แบบ Docker on-site + local backup/restore + update package โดยไม่กระทบ TH-Main.

## Scope (อนุญาต)
- โฟลเดอร์ที่อนุญาตให้อ่าน:
  - `~/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/`
  - `~/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/` (อ่านอย่างเดียว เฉพาะ Dockerfile/docker-compose/scripts/.env.example)
- โฟลเดอร์ที่อนุญาตให้เขียน:
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/`
- ไฟล์ที่อนุญาตให้แก้/สร้าง (ระบุรายไฟล์):
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/TASK-DEV-005-onsite-deployment-runbook.md` (สร้างใหม่เท่านั้น)

## Out of Scope (ห้ามทำ)
- ห้ามแก้ Dockerfile/docker-compose/scripts จริง
- ห้ามทดสอบบนเครื่องลูกค้า/production
- ห้ามใส่ secret/credential จริง
- ห้าม commit / push / deploy

## Inputs / References
- `00-PRODUCTS/Micro-Business-Suite/docker-compose.yml`
- `00-PRODUCTS/Micro-Business-Suite/Dockerfile`
- `00-PRODUCTS/Micro-Business-Suite/scripts/backup-prod.mjs`
- `00-PRODUCTS/Micro-Business-Suite/.env.example`
- Genesis plan ข้อ 4,6,9,13.2(6)

## Deliverables (ต้องมีในรายงาน)
1. On-site topology (POS/LAN/local app+DB/UPS/sync agent)
2. Docker Compose concept (app, postgres, sync-agent, local-backup) — ระบุเป็น spec ไม่ใช่โค้ด
3. ขั้นตอนติดตั้งครั้งแรก (clean DB, migrations, admin ใหม่, ตรวจ health)
4. ขั้นตอน backup/restore drill (local encrypted backup + USB/NAS + offsite เมื่อมีเน็ต)
5. ขั้นตอนอัปเดตเวอร์ชัน onsite (image bundle/tar, pre-flight backup, rollback)
6. Checklist หน้างาน (UPS, LAN, printer, เวลาเครื่อง, disk, สิทธิ์เข้าถึง)
7. Incident playbook เบื้องต้น (เน็ตหลุด, ไฟดับ, เครื่องพัง, sync ค้าง)
8. Unknowns/ข้อที่ต้องยืนยันหน้างาน

## Acceptance Criteria / DoD
- [ ] ครอบคลุมหัวข้อ 1-8
- [ ] มีคำเตือนเรื่อง TH-Main/data separation ชัดเจน
- [ ] ไม่ใส่ secret หรือคำสั่งที่เสี่ยงต่อ production
- [ ] ส่งไฟล์ใน path ที่กำหนดเท่านั้น

## Review
- Reviewer: ฌอน + อัล
- Review result: pending