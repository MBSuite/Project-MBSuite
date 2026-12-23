# Handoff ถึง MBA — Pharmacy login ไม่ได้ (สาเหตุฝั่ง DB/Seed)

> วันที่: 2026-12-23  
> จาก: DEV/QA ตรวจ Micro-Business-Pharmacy (deployed + Neon DB ที่ Pharmacy ต่ออยู่)  
> สถานะ: **หยุดแก้ฝั่ง Pharmacy แล้ว** — แจ้ง MBA ตามคำสั่งพี่ฆัง (ปัญหาเป็นฝั่ง DB/ข้อมูล)

## สรุปปัญหา
ล็อกอินบัญชี master ของ Pharmacy (ตาม `TEST-DATA-MASTER.md`) ไม่ได้บน deployed เพราะ **ข้อมูล master ไม่ถูกใส่ใน Neon DB** (ไม่ใช่บั๊กโค้ด login).

## หลักฐาน (ข้อเท็จจริง)
- ก่อนแก้: DB มีเพียง 3 ร้าน / 3 user (`R8PE3LS/SG05`, `RLC626H`, `RY6YD33`) ไม่มี `RPCDAAX/RPCDBBX/RPUAAAX` และไม่มี `U15-U17`
- API login ตอบ `401 อีเมลหรือรหัสผ่านไม่ถูกต้อง` (generic) เมื่อไม่พบ user — ทำให้ดูเหมือนรหัสผิด แต่จริงคือไม่มี record
- มีการรัน seed ที่เตรียมไว้: `00-PRODUCTS/Micro-Business-Pharmacy/db/seed.ts` (Neon) → หลังรัน U15–U17 (RPCDAAX) ล็อกอินผ่านบน deployed ทันที (พิสูจน์ว่า deployed ต่อ DB เดียวกัน และสาเหตุคือ data ไม่ครบ)

## ผลทดสอบหลังรัน seed (deployed)
- ✅ U15 `owner.pharm@exc.example.test` / `Test@EX2615` / `RPCDAAX` portal=owner → 200
- ✅ U16 `pharmacist@exc.example.test` / `Test@EX2616` / `RPCDAAX` portal=staff → 200
- ✅ U17 `cashier.pharm@exc.example.test` / `Test@EX2617` / `RPCDAAX` portal=staff → 200
- ✅ SG05 control login → 200
- ❌ `owner.pharm@exc.example.test` / `RPCDBBX` portal=owner → 401 (ร้านถูกสร้าง แต่ **ไม่มี user login** ใน seed)
- ❌ `owner.pharm@exc.example.test` / `RPUAAAX` portal=owner → 401 (ร้านถูกสร้าง แต่ **ไม่มี user login** ใน seed)

## สิ่งที่ MBA ต้องตัดสินใจ/แก้
1. ยืนยันว่า Neon DB ตัวนี้คือแหล่งข้อมูลที่ต้องใช้ร่วม และกำหนด owner กระบวนการ seed/master data ให้ชัด (ไม่ให้เกิดหลุดอีก)
2. ตัดสินใจเรื่อง `RPCDBBX` / `RPUAAAX`: master ระบุร้าน+owner email แต่ seed ปัจจุบันสร้าง user login เฉพาะ `RPCDAAX` (U15–U17) — ถ้าต้องการให้ล็อกอินได้ครบทุก shop ตาม master ต้องเพิ่ม user login ให้ 2 ร้านนี้ (หรือปรับ master/seed ให้ตรงกัน)
3. ตรวจโมดูลอื่นว่ามีอาการเดียวกัน (master มีแต่ DB ยังไม่ seed) หรือไม่

## ขอบเขตที่ทำ/ไม่ทำ
- ทำ: ตรวจ DB (SELECT), รัน seed ที่มีอยู่แล้ว, ทดสอบ login ซ้ำ, ทำรายงานนี้
- ไม่ทำ: แก้โค้ดแอป, deploy Vercel, แก้ DB เพิ่มเติมนอก seed ที่รันแล้ว, แตะโมดูลอื่น
