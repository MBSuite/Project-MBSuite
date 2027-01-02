# DEV Handoff (อนุมัติแล้ว) — Micro-Business-Retail

## Task ID
- ID: `HANDOFF-2027-01-02-Micro-Business-Retail`
- Date: 2027-01-02
- Assigned by: เจ้าของ (พี่ฆัง) อนุมัติในแชท 2027-01-02 ตามข้อเสนอจากรอบ LOCAL UAT
- ส่งต่อโดย: SubQ (UAT) · Assignee: CodeBuddy CLI (UI 6 โมดูล) · Backup: Trae
- Priority: P2 (SEO / Core Web Vitals)
- Status: **APPROVED → READY FOR DEV**

## Objective
แก้ไขข้อค้นพบที่เจ้าของอนุมัติแล้วจากรอบ LOCAL UAT 2027-01-02 (อ้างอิง `2027-01-02-LOCAL-UAT-ISSUES.md` ในโฟลเดอร์นี้ และ `MBSuite-UAT-TESTER/reports/2027-01-02-LOCAL-UAT.md`):
- `RETAIL-03`
- `RETAIL-04`

## Scope (อนุญาต)
- โฟลเดอร์ที่อนุญาตให้อ่าน: `/home/daruma/Workspace/daruma/Micro-Business-Retail`
- ไฟล์ที่อนุญาตให้แก้/สร้าง:
- สร้าง: `public/robots.txt`
- แก้: `app/page.tsx` (บรรทัด `<Image src="/background-retail.jpg" ... />`)

## รายละเอียดการแก้ที่อนุมัติ

### 1) `public/robots.txt` (ทุกโปรเจกต์ในใบส่งต่อนี้)
- ปัญหา: `GET /robots.txt` ตอบ 404 (ไม่มีไฟล์ `public/robots.txt`)
- แนวทาง: สร้าง `public/robots.txt` ที่อนุญาตหน้าสาธารณะ และ **กันหน้าสำหรับพนักงาน/ผู้ดูแลไม่ให้ถูก index** (`Disallow: /staff/`)
- ตัวอย่างเนื้อหาที่ใช้ได้ทันที:
```text
User-agent: *
Disallow: /staff/
```

### 2) LCP image `loading="eager"` / `priority` (เฉพาะ Hotel และ Retail)
- ปัญหา: `app/page.tsx` ใช้ `<Image src="/background-retail.jpg" fill className="object-cover..." />` โดยยังไม่มี `priority`
- แนวทาง: เพิ่ม `priority` บน `<Image>` (ใน Next/Image `priority` จะตั้ง `loading="eager"` และ `fetchPriority="high"` ให้โดยอัตโนมัติ)
- ตัวอย่าง: `<Image src="/background-retail.jpg" alt="" fill priority className="object-cover..." sizes="..." />`
- หลักฐาน: ข้อความ dev server log `Image with src "/background-*.jpg" was detected as the Largest Contentful Paint (LCP). Please add the loading="eager" property if this image is above the fold.` (Screenshot unavailable)

## Out of Scope (ห้ามทำ)
- ห้ามแก้โค้ด/DB/config/รายงานที่ไม่ได้ระบุใน Scope นี้
- ห้ามแตะ production DB / env จริง / secret / deploy / migration / `git push`
- ห้ามเปลี่ยนโครงสร้างหน้าจอ คำอ่าน หรือฟีเจอร์อื่นนอกเหนือจาก 2 รายการที่อนุมัติ
- ห้ามแก้รายงาน UAT เดิมหรือไฟล์ AUDIT อื่น

## Inputs / References
- `Project-MBSuite/Developer-Team/qa-audit/AUDIT-Micro-Business-Retail/REPORTS/2027-01-02-LOCAL-UAT-ISSUES.md`
- `MBSuite-UAT-TESTER/reports/2027-01-02-LOCAL-UAT.md` (Issue Log ลำดับ 24–32)
- `Project-MBSuite/Developer-Team/ASSIGNMENT-BOARD.md`, `MODEL-ROSTER.md`, `templates/TASK-CARD-TEMPLATE.md`

## Deliverables
- ไฟล์ตาม Scope ที่แก้แล้ว พร้อม diff/Commit hash ของเครื่อง local
- ผลตรวจซ้ำจริงใน browser หลังแก้ (ไม่ใช้ typecheck/build อย่างเดียว)

## Acceptance Criteria / DoD
- [ ] `GET /robots.txt` ตอบ 200 พร้อม `Content-Type: text/plain` และมีบรรทัด `Disallow` ตามที่ระบุ
- [ ] (เฉพาะ Hotel/Retail) ไม่มีคำเตือน LCP `loading="eager"` ใน dev log หลังโหลด `/` และภาพยังแสดงถูกตำแหน่งทั้ง 1440px / 375x812
- [ ] ตรวจคลิก/ลิงก์หลักของหน้า `/` ไม่เปลี่ยนไปจากก่อนแก้
- [ ] อัปเดตเอกสารที่เกี่ยวข้อง (ถ้ามี) ตาม Anti-Drift
- [ ] รายงานผลกลับตาม `DEV-REPORT-TEMPLATE.md` (ระบุ `path:line` + ผลรันจริง)

## Risks / Notes
- รอบนี้ตรวจบน **LOCAL development** เท่านั้น ยังไม่มี Staging URL ที่ยืนยัน → ต้องตรวจซ้ำบน staging ก่อนปิด status "ผ่าน UAT"
- งานนี้เป็นการแก้ตามอนุมัติของเจ้าของ ไม่ใช่การแก้ไขระหว่างตรวจสอบโดย UAT (UAT ยังคง read-only ต่อโค้ดแอป)

## Review
- Reviewer: ฌอน (PM) + ธาร / อัล ตามระดับความเสี่ยงของการเปลี่ยนแปลง
- Review result: รอ DEV ส่งงาน
