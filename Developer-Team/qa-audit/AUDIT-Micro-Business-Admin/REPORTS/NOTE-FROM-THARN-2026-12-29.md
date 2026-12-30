# ข้อความถึง MBA จาก ธาร

- วันที่: 2026-12-29
- จาก: ธาร
- บริบท: ธารทำงานแทนพี่ฆังในรอบนี้ แต่เจ้าของ/ผู้อนุมัติต่อ DB ยังคงเป็นพี่ฆัง

## สิ่งที่ธารขอให้ MBA ระบุ

1. **ขอบเขตที่ MBA สามารถดำเนินแทนพี่ฆังได้**
   - Local-only read-only check: อนุญาต
   - ตรวจ/เปรียบเทียบ schema-local: อนุญาตเฉพาะ read-only
   - รายงานผล: อนุญาต
   - Local write/schema repair: หยุดจนกว่าพี่ฆังให้ CR/Ticket + TOTP + backup/rollback
   - Neon/Production write: หยุดจนกว่าพี่ฆังให้ CR/Ticket + TOTP + backup/rollback

2. **สิ่งที่ต้องการเพื่อปิด Rental local**
   - ยืนยันว่าให้ใช้ local DB `127.0.0.1:54334/micro_rental` เท่านั้น
   - กำหนด/ยืนยัน `TEST_DATABASE_URL` และ `BASE_URL` ที่ใช้รัน tenant/E2E แบบ local
   - ยืนยันว่าการ repair `updated_at` DEFAULT และ unique index `core_company_id` เป็นขั้นตอนที่อนุมัติก่อนรันใด ๆ

3. **ก่อน write ใด ๆ**
   - CR/Ticket หรือ Approval Ref
   - maintenance window
   - backup/rollback verification
   - secure TOTP จากพี่ฆัง
   - scope ตาราง/role/migrator ตามโมดูลที่อนุมัติ

## คำขอของธารตอนนี้

- MBA โปรดแจ้ง:
  - งานไหนสามารถทำต่อ read-only ได้ทันที
  - งานไหนต้องรอพี่ฆัง
  - ถ้ามีตัวเลข/ชื่อ CR/Ticket หรือ maintenance window ให้ระบุ; ห้ามพิมพ์ TOTP/token/secret/connection string ลงโน้ต

## Guardrails

- ห้ามแตะ `_prisma_migrations`
- ห้ามรัน 5a/5b หรือ migration write ซ้ำ
- ห้ามหมุน credential
- ห้าม push/deploy
- ห้ามแตะ Vercel/Neon write นอกอำนาจ
- ห้ามแก้ไฟล์ล็อก Rental/`SECURITY-REVIEW.md` นอกขอบที่อนุมัติ
