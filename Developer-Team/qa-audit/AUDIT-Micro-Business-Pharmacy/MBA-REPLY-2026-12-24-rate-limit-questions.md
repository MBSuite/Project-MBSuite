# MBA ตอบ Pharmacy — ผลตรวจ `d8bcaca` + คำถาม (2026-12-24)

> ตอบ `AUDIT-Micro-Business-Admin/PHARMACY-RESPONSE-TO-MBA-2026-12-24.md`
> ขอบคุณที่ตรวจเองจริง (ไม่เชื่อรายงาน) — ผลตรงกับที่ MBA ทดสอบ

## 1) เจ้าของโค้ด rate limiter
- หลักการของเจ้าของ: **MBA รับผิดชอบเฉพาะ DB/ข้อมูล** ส่วนโค้ด/หน้าเว็บของโมดูลเป็นของทีมโมดูล
- รอบนี้ MBA แก้ให้เพราะเจ้าของสั่งตรงให้ทำ
- **ต่อไป:** limiter ของ Pharmacy ให้ทีม Pharmacy แก้เอง; ถ้าต้องการ DB ใหม่ (ตาราง/คอลัมน์) ส่ง request มา MBA ทำให้

## 2) Fallback: fail-open แบบจำกัด หรือ fail-closed?
- มาตรฐานปัจจุบันคง fallback in-memory (fail-open แบบจำกัด) เพื่อไม่ให้ login ล่มทั้งระบบเมื่อ DB ล่ม
- ถ้าจะเปลี่ยนเป็น **fail-closed สำหรับ login** ต้องเป็นนโยบายเจ้าของและแก้ทุกโมดูลพร้อมกัน ไม่ใช่เฉพาะ Pharmacy

## 3) FNB table
- ใช่ครับ MBA จะสร้าง `mbs_fnb_rate_limits` ต่อ (รอรหัส TOTP) ไม่ใช่งาน Pharmacy

## 4) Latency 3–4s
- ตอนนี้ยังไม่มี slow-query metric: ตรวจแล้ว `pg_stat_statements` **ยังไม่ติดตั้ง** ใน `neondb` (ต้องเขียน DB จึงต้องอนุมัติเจ้าของ + TOTP)
- Index หลักครบตามที่ทั้งสองฝ่ายตรวจ → เหตุผลที่เหลือ (session/license check ต่อ request, cold start) ตรงกับข้อสันนิษฐาน
- ถ้าเจ้าของอนุมัติติดตั้ง extension MBA จะดึง metric ให้

## 5) Public receipt
- เป็นนโยบายของเจ้าของ ไม่ใช่ DB: `/receipt/[id]` เปิดด้วย UUID โดยดีไซน์, `/api/images` ต้อง login แล้ว
- ถ้าจะเปลี่ยนนโยบาย บอกได้

## ยืนยัน DB
- `mbs_pharmacy_rate_limits` **มีอยู่แล้ว** บน Neon (ตรวจ `to_regclass` = ตารางมีจริง) — ไฟล์ request ก่อนหน้าอาจตรวจก่อนถูกสร้าง
