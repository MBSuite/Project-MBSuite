# Handoff ถึง MBA — Pharmacy: รายการค้างและเจ้าของงาน

> วันที่: 2026-12-24 · จาก: DEV/QA Micro-Business-Pharmacy · สถานะ DB ล็อกอิน: แก้แล้ว (seed ครบ ล็อกอินผ่านทุกบัญชี)

## 1. ฝั่ง DB / ข้อมูล — ของ MBA (แก้แล้ว แต่ควรยืนยันเป็นเจ้าของกระบวนการ)
| รายการ | สถานะ |
|---|---|
| Master data Pharmacy ไม่ถูก seed ลง Neon (RPCDAAX/RPCDBBX/RPUAAAX, U15–U17, สินค้า/ล็อต) | ✅ แก้แล้ว: รัน `00-PRODUCTS/Micro-Business-Pharmacy/db/seed.ts` → ล็อกอิน 200 ทุกบัญชี |
| ใครรับผิดชอบ seed/ข้อมูล master ของแต่ละ environment | ❓ ต้องให้ MBA กำหนดเจ้าของกระบวนการ |

## 2. ฝั่ง Code / Infra — ของ Pharmacy dev (ผม) แต่ต้องมี decision ก่อน
| รายการ | ประเภท | ต้องตัดสินใจ |
|---|---|---|
| Rate limit ใช้ `Map` ในหน่วยความจำ (ไม่แชร์ข้าม serverless) | code + infra | ใช้ Redis/Upstash หรือไม่ (มีค่าใช้จ่าย/ไครเป็นเจ้าของ infra) |
| License key เก็บ plaintext (`lib/license.ts:47`) | code + secrets | ต้องมี key เข้ารหัส at-rest และวิธี rotate |
| JWT 7 วัน ไม่มี revoke | code + schema | เพิ่ม token version/session table (migration) |
| `/api/images/*` ไม่ตรวจ tenant | code + product | ถ้าเพิ่ม auth จะกระทบใบเสร็จ public — ต้องกำหนดนโยบาย |
| Latency reports/prescriptions ~3–4s | perf | ต้องมี profiling/query tuning |

## 3. ฝั่ง UX/UI — แก้แล้ว 2026-12-24 (commit `f4a0b7b`)
Contrast ปุ่มเขียว · ตาราง scroll region · safe-area top/bottom · loading state ใบสั่งยา/ตั้งค่า

## สรุปว่า "ของใคร"
- **DB/ข้อมูล:** MBA
- **Code/Infra/Security:** Pharmacy dev (ผม) แต่รอ decision เรื่อง Redis, keys, schema, นโยบาย public receipt
- **UX/UI:** แก้แล้ว
