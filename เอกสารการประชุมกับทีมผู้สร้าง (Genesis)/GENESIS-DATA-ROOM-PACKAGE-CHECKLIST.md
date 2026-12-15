# Data Room Package Checklist (ส่ง Genesis)

> อัปเดต: 2026-12-15  
> เป้าหมาย: เตรียมชุดเอกสารที่ส่งได้ “วันนี้” แบบไม่เปิด secret

## A. ส่งได้ทันที (พร้อม)

- [x] `GENESIS-HANDOFF-DETAIL.md` (หลัก)
- [x] `discuss.md` (ความเห็นหลายฝ่าย)
- [x] `DATA-ROOM-INDEX.md`
- [x] `GENESIS-READINESS-CHECKLIST.md`
- [x] `EVIDENCE-PLAN-AND-LOG.md`
- [x] `DEPENDENCY-LICENSE-INVENTORY.md`
- [x] `OFFLINE-PILOT-ACCEPTANCE-TEST.md` (แผน/เกณฑ์)
- [x] `DEAL-SCOPE-TERM-SHEET-TEMPLATE.md`
- [x] `OWNER-DECISION-SHEET-2026-12-15.md`

## B. ต้องปิดก่อนส่งเวอร์ชัน “ขายจริง”

- [ ] พี่ฆังอนุมัติ D1-D8 ใน `OWNER-DECISION-SHEET-2026-12-15.md`
- [ ] ใส่ตัวเลข walk-away/final ask ที่พี่ฆังยืนยัน
- [ ] ระบุขอบเขตทรัพย์สินที่จะโอนแบบติ๊กจริง (ไม่ใช่ default draft)
- [ ] แนบผล build/lint/typecheck/test สดเพิ่ม (อย่างน้อย Core+Admin+Contracts+โมดูลที่ขาย)
- [ ] แนบผล offline pilot อย่างน้อย 1 โมดูล หรือระบุชัดว่า “ยังไม่พิสูจน์”
- [ ] แนบคำชี้แจง billing ว่าใช้แนว B (confirm ก่อนชำระ) จนกว่าจะตรงทุกระบบ
- [ ] ตรวจซ้ำว่าไม่มี secret/ข้อมูลลูกค้าในไฟล์ส่ง

## C. ห้ามใส่ใน data room

- [ ] `.env` / `.env.local` / ค่า token/key/password จริง
- [ ] connection string จริง
- [ ] ข้อมูลลูกค้าจริง/ธุรกรรมจริง
- [ ] session DB snapshot/raw transcript ที่มีข้อมูลอ่อนไหว
- [ ] Vercel/Neon dashboard screenshots ที่เผย secret

## D. คำแนะนำการส่งรอบแรก (17/12)

ส่งเป็น “Due Diligence / Scope Confirmation Pack” ก่อน (ไม่ใช่ final binding offer) พร้อมข้อความ:
- เป้าหมาย: ขาย IP ซื้อขาด (default proposal)
- สถานะความจริง: มี evidence local/mock บางส่วน, ยังไม่เคลม offline สมบูรณ์ 7 ระบบ, ยังไม่เคลม production-proven เต็มรูปแบบ
- สิ่งที่ขอจาก Genesis: เลือกขอบเขตโอน + ระบุทรัพย์สินที่ต้องการ + นัด demo/ตรวจสอบเทคนิค
