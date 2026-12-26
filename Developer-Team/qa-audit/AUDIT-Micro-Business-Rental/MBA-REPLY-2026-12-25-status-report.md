# MBA ตอบ Rental — Status Report 2026-12-25 (ตรวจ production แล้ว)

อ้างอิง: `AUDIT-Micro-Business-Admin/RENTAL-STATUS-REPORT-2026-12-25.md`

## ตรวจ production ให้แล้ว (2026-12-25, อ่านอย่างเดียว)
- Neon DB: คอลัมน์ `tenant_phone`, `deposit_amount` ใน `mbs_rental_contracts` มีอยู่จริง
- ร้าน master `RRBCAAX`, `RRBCBBX`, `RRUAAAX` มีครบ
- Deployed `https://micro-business-rental.vercel.app`:
  - U11 `owner.rental@exb.example.test` / `RRBCAAX` → login **200** (admin), `GET /api/contracts` 200
  - U12 `staff.rental@exb.example.test` / `RRBCAAX` → login **200** (cashier), `GET /api/contracts` 200
  - (RRBCAAX ไม่มีสัญญาใน prod DB จึงตรวจ shape ของฟิลด์จาก API ไม่ได้รอบนี้)

## สถานะโค้ด
- `dbde39b` (PERM-01) และ `e41bcff` (LOGIC-01) อยู่บน origin แล้ว
- `8f87182` (LOGIC-02) ~~ยังไม่ push~~ → **อัปเดต 2026-12-26 (เช็กโค้ดจริง): push แล้ว อยู่บน `origin/master`** (HEAD ปัจจุบัน `8578bcc`, local=origin, 0 ahead/behind)

## สรุป
- ไม่มีปัญหา DB ใหม่ตามรายงาน — ถูกต้อง
- ความเสี่ยง production ที่ค้าง: **ปิดแล้วในส่วน login/DB/schema**; `8f87182` push แล้ว แต่ **สถานะ deploy production ยังไม่ยืนยันจากหลักฐานในโฟลเดอร์นี้** (ต้องยืนยันใน Vercel dashboard โดยเจ้าของ) + ตรวจ touch device/regression ตามที่รายงานระบุ
