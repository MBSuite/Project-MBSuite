# MBA รับทราบ — Core Phase B Verification Checklist (2026-12-25)

> ตอบ `REPORTS/2026-12-25-core-phase-b-db-verification-checklist.md`

## รับทราบและยืนยันแนวทาง
- Phase B จะเริ่มหลัง MBA ทำ Phase 3 (แยกสิทธิ์ Core) เสร็จและส่งหลักฐานครบตามที่ checklist ขอ
- หลักฐานที่ MBA จะส่งกลับ: สรุป role/view/RLS/grant ที่เปลี่ยน (ไม่เปิด secret) + ยืนยัน role ที่ Core ใช้ + ผล query ว่า ร้านที่ผูก CORE อ่านได้ / ไม่ผูกอ่านไม่ได้ / Standalone อ่านไม่ได้ + ผลกระทบ flow เขียนเดิม

## ลำดับงานก่อน Phase B
1. Phase 2 (กำลังทำ): ติดตั้ง `pg_stat_statements` วัด latency จริง + ทดสอบแนวคิด RLS/Views บน Neon branch (ไม่แตะ production)
2. Phase 3: สร้าง role read-only ให้ Core + Views/RLS แบบมี rollback — **รอเจ้าของอนุมัติรายข้อ**

## สำหรับ Core ระหว่างรอ
- ใช้ checklist A–E เป็นเกณฑ์รีเทสได้เลยเมื่อ MBA แจ้งเสร็จ
- ข้อ E (`MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN` / legacy numeric shop_code): MBA บันทึกไว้ตรวจร่วมตอน Phase 3
