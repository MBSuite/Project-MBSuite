# Archive 2026-12-16 — งานที่ปิดแล้ว

โฟลเดอร์นี้เก็บงานที่ **ปิด/มีหลักฐานแล้ว** ซึ่งถูกย้ายออกจากเอกสารที่ใช้งาน (PLAN/STATUS/ASSIGNMENT-BOARD)
เพื่อไม่ให้ AI รอบถัดไปอ่านเจอแล้วลงมือทำซ้ำ

## ห้ามเปิดงานจากโฟลเดอร์นี้โดยตรง
ถ้าต้องกลับมาทำ ให้สร้าง task card ใหม่ที่อ้างอิงไฟล์ในนี้ชัดเจนก่อนเสมอ

## เนื้อหา
- `PLAN-2026-12-13.snapshot-before-archive.md` — ฉบับเต็มของ PLAN ก่อนลดเหลือเฉพาะงานเปิด
- `STATUS-2026-12-14.snapshot-before-archive.md` — ฉบับเต็มของ STATUS (ประวัติทั้งหมด)
- `VERIFIED-FACTS-2026-12-16.md` — ข้อเท็จจริงที่ตรวจจากโค้ด/รันจริง/คลิกเว็บจริง (หลักฐานว่าแต่ละงานปิดด้วยอะไร)
- `CLOSED-NOTES.md` — สรุปงานที่ปิด/ไม่ปิด พร้อมหลักฐาน (จากรอบ redeploy + INTL local E2E)
- `tasks/` — task card ที่ปิดแล้ว (MCP P0, INTL local mTLS E2E)
- `qa-evidence/` — ภาพหน้าจอจาก deployed QA 2026-12-16 (9 แอป)

## งานที่ปิดในรอบนี้ (สรุป)
- Deploy prod 9 แอป + post-login QA deployed (8 แอปผ่าน + MBSuite.Dev static OK)
- Dep fixes (eslint 10.17.0 / ลบ @vercel/postgres / pnpm overrides) commit ครบทุก repo
- `pnpm audit --prod` = No known vulnerabilities ทั้ง 10 product repos
- MCP Admin Phase 0/1/1.3 (โค้ด+รีวิว+เทสต์ 58/58) — เหลือแค่ deploy โดยเจ้าของ
- G0-3 Case 1/3 local automation (6 โมดูล + Core) + F-01 Rental (normal path deployed, load-failure local)
- G0-4 regression harness 62/62 ที่มีอยู่
- INTL Phase 1 F&B PoC implementation (local code + managed sync) — **pilot จริง (T-03) ยัง NO EVIDENCE จึงไม่ถูกปิด**

## เอกสารที่เกี่ยวข้องแต่อยู่นอกโฟลเดอร์นี้
- `Developer-Team/reports/MCP-*.md` (รายงาน MCP)
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/_archive/SECURITY-AUDIT-2026-12-16.md` (audit ของธาร — เก็บเข้าที่ของ Genesis เอง)
- `Developer-Team/dev-queue/g0-4/` (harness + evidence ของ G0-3/G0-4)
