# STATUS — Genesis (ปัจจุบัน)

อัปเดต: 2026-12-25 (ประกาศนโยบายใหม่ + sync เอกสาร) · ก่อนหน้า 2026-12-16

## งาน active ตอนนี้
- **ไม่มีงาน Genesis/MCP ค้างฝั่ง implementation/review ใน repo นี้** — MCP Phase 0 POC + Phase 1 + Phase 1.3 ปิดแล้ว (รีวิวอิสระ อัล/ธาร + live E2E + gates ผ่าน, commit push แล้ว). ดูหลักฐานรวม: `Developer-Team/dev-queue/STATUS-2026-12-14.md`
- **ค้างฝั่งปฏิบัติการ (ต้องพี่ฆังทำ/ตัดสินใจ):** MCP Admin deploy แล้ว (`/api/mcp` = 401 auth) และ redeploy production ชุด dep-fix ทำแล้ว 2026-12-16 18:22 — คงเหลือ push commit ค้าง 2 ตัว (Suite `1eba6af`, MBSuite.Dev `bd377fb`); งานเทคนิคที่ยังเปิดจริงอยู่ที่ dev-queue (ไม่ใช่ Genesis MCP)
- **นโยบายใหม่ (2026-12-25, ต้องรับทราบ):** ประกาศ POLICY-MBA-OPS-SECURITY-v1.0 → ดู `REPORTS/2026-12-25-ประกาศนโยบาย-MBA-v1.0-ถึง-อัล-ธาร.md` และนโยบายแม่ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` (Franchise Push Sync, MBA license authority, Core DB isolation, ห้ามแก้ production ก่อนอนุมัติรายข้อ)

## สิ่งที่ปิด/มีมติแล้ว (อย่าเปิดทำซ้ำ)
- MCP Phase 0.1 discovery + ประชุม/มติปิด: `discuss.md`, `Developer-Team/reports/DISCOVERY-MCP-P0-Admin.md`
- MCP POC `roll_dice` + Phase 1 read-only + Phase 1.3 mutation (create/update เท่านั้น): ปิดรีวิว/ตรวจรับแล้ว 2026-12-16 (ธารพบ role-escalation → แก้ `cc94e2a` → รีเทสผ่าน) — **ไม่เปิด delete/revoke/license mutation โดยไม่มี confirm+audit log+security review แยก**
- แผนโควต้า/INTL offline รอบ 2026-12-13: ดูสรุปใน `_archive/2026-12-10_13-legacy/2026-12-13-สรุปปิดรอบ-ส่งต่ออัล.md` + `_archive/2026-12-10_13-legacy/2026-12-13-ผลตรวจสอบ-PLAN-2026-12-13-และ-test-credentials.md`
- งานค้างเชิงเทคนิคจริง (G0-3 forced-state/E2E, G0-4 E2E, INTL PoC ต่อ): ติดตามที่ `Developer-Team/dev-queue/PLAN-2026-12-13.md` และ `Developer-Team/dev-queue/STATUS-2026-12-14.md` (source of truth)

## เอกสารอ้างอิงที่ยังใช้
- `2026-12-14-แผน-MBS-MCP-Server-รวมฉบับ.md` (แผน MCP — Phase 0/1/1.3 ปิดแล้ว, ใช้อ้างอิงขอบเขต/ข้อห้าม)
- `discuss.md` (มติประชุม MCP Phase 0.1)
- `sync-spec-intl.md`, `tax-profile-spec.md`, `onsite-deployment-runbook.md` (spec อ้างอิง)
- `จากพี่ฆังถึงฌอน.md` (โน้ตจากพี่ฆัง)

## Archive
- เอกสารเก่า/superseded ย้ายไป `_archive/2026-12-10_13-legacy/` แล้ว (ไม่ต้องอ่านซ้ำเป็นงานค้าง)

## หมายเหตุการจัดเก็บ (2026-12-14)
- แผน MCP ต้นทาง 2 ไฟล์ (`2026-12-14-แผน-MBS-MCP-Server.md`, `MCP-system-transformation-plan.md`) ถูกเก็บเป็นประวัติใน `_archive/2026-12-10_13-legacy/` แล้ว เพราะถูกรวมเป็นฉบับเดียวข้างบน (กันอ่านซ้ำ/สับสน)
