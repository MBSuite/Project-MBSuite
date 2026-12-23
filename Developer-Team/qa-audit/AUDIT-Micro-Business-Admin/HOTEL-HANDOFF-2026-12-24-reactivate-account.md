# รีพอร์ตถึง MBA (Micro-Business-Admin) — เปิดใช้งานบัญชี Hotel คืน

**วันที่:** 2026-12-24
**จาก:** QA audit Micro-Business-Hotel (`Developer-Team/qa-audit/AUDIT-Micro-Business-Hotel`)
**สาเหตุที่ส่งมา:** เจ้าของกำหนดว่า “ถ้าเป็นปัญหาที่ DB ให้หยุด แล้วให้ MBA แก้” — ปัญหานี้อยู่ที่ข้อมูลใน Neon DB จึงส่งต่อให้ MBA

---

## 1. สิ่งที่ต้องแก้ (Action requested)

เปิดใช้งาน (`active = true`) บัญชี owner ของร้านทดสอบ Hotel ที่ถูกปิดระหว่างการทดสอบ

| รายการ | ค่า |
|---|---|
| ระบบ/โมดูล | Micro-Business-Hotel |
| Neon project | `ancient-hat-36029518` (mbsuite) |
| Database | `neondb` |
| ตาราง | `mbs_hotel_users` |
| user id | `2a2fc5e6-336c-448d-a5e5-5a94badbf115` |
| email | `owner.hotel@exb.example.test` |
| role | `admin` |
| shop (company_id) | `RHABAAX` (EXB Stay โรงแรมสี่แยก) |
| สถานะที่พบ | `active = false` (token_version = 0, password_hash มีอยู่ ปกติ) |

**SQL ที่ต้องการ (รันบน Neon ตัวที่ deployed ใช้):**
```sql
UPDATE mbs_hotel_users
SET active = true
WHERE id = '2a2fc5e6-336c-448d-a5e5-5a94badbf115'
  AND email = 'owner.hotel@exb.example.test';
```
คาดว่ามีผล 1 แถว (idempotent)

**ตรวจหลังแก้:**
```sql
SELECT email, active FROM mbs_hotel_users WHERE email = 'owner.hotel@exb.example.test';
-- ต้องได้ active = true
```
แล้วทดสอบล็อกอิน deployed `https://micro-business-hotel.vercel.app/login` ด้วย
email `owner.hotel@exb.example.test` · รหัสโรงแรม `RHABAAX` · รหัสผ่านตาม TEST-DATA-MASTER (`Test@EX2608`) → ต้องได้ API 200 และเข้า `/staff/*` ได้

---

## 2. บริบท: เกิดอะไรขึ้น

- ก่อนหน้านี้ U08–U10 ล็อกอินไม่ได้ (401) เพราะข้อมูลยังไม่ครบใน DB
- วันที่ 2026-12-24 ข้อมูลครบแล้ว → U08–U10 ล็อกอิน API 200 ทั้ง 3 บัญชี (ยืนยันด้วยการคลิกจริงบน deployed)
- ระหว่างทดสอบฟีเจอร์หน้า `/staff/users` ของ admin: หน้าเว็บแสดงปุ่ม “ปิดใช้งาน” ของทุกบัญชี รวมถึงของ owner เอง; กดแล้ว API `PATCH /api/users/[id]` ตอบ 200 และ Neon มี `active = false`
- ผลกระทบ: owner ล็อกอินไม่ได้อีก (login ปฏิเสธบัญชี inactive)

## 3. ข้อบกพร่องฝั่งแอปที่เกี่ยวข้อง (ควรแจ้งทีม dev Hotel ด้วย นอกเหนือจาก DB)

`app/api/users/[id]/route.ts`:
- `PATCH` ยอมให้ admin ตั้ง `active: false` ให้ตัวเองได้
- `DELETE` มี guard `if (id === guard.user.id) → 400 "ไม่สามารถปิดใช้งานบัญชีของตัวเองได้"` แต่ `PATCH` ไม่มี guard เดียวกัน
- แนะนำให้เพิ่ม guard ใน PATCH (หรือไม่แสดงปุ่มปิดใช้งานของบัญชีตัวเอง) เพื่อไม่ให้เกิดซ้ำ

## 4. ข้อจำกัด / หมายเหตุ

- ผมไม่แก้ Neon เองตามคำสั่งเจ้าของ (หยุดเมื่อเป็นปัญหา DB)
- หลักฐานประกอบ: `Developer-Team/qa-audit/AUDIT-Micro-Business-Hotel/FINDINGS-2026-12-24.md` (FIND LIVE-24-03)
- ภาพหน้าจอ: `Developer-Team/qa-audit/AUDIT-Micro-Business-Hotel/screenshots/u08-users-after-deactivate.png`
