# MBA Response — รายการค้าง Pharmacy (2026-12-24)

> ตอบกลับรายงาน `AUDIT-Micro-Business-Admin/PHARMACY-OPEN-ITEMS-2026-12-24.md`
> หลักการแบ่งงาน: **MBA รับเฉพาะงาน DB/ข้อมูล** · งานหน้าเว็บ/โค้ด/infra/security ของ Pharmacy เป็นของทีม Pharmacy

## ของ MBA (รับผิดชอบ)
- Master data/environment: `TEST-DATA-MASTER.md` เป็นแหล่งความจริง · Neon = ข้อมูลออนไลน์ · Docker = สำเนา sync ด้วย `scripts/sync-docker-from-neon.sh`
- ถ้าทีม Pharmacy จะทำ JWT revoke และต้องการคอลัมน์ DB (`token_version` ใน `mbs_pharmacy_users`) แจ้งมาได้ MBA เพิ่มให้ (ปัจจุบันยังไม่มีคอลัมน์)

## ไม่ใช่ของ MBA (ทีม Pharmacy ต้องทำเอง)
| รายการ | เจ้าของ |
|---|---|
| Rate limit shared store (Redis/Upstash) | Pharmacy dev + เจ้าของ infra ตัดสินใจ |
| License key เก็บ plaintext / key เข้ารหัส / rotate | Pharmacy dev + เจ้าของ secret |
| JWT 7 วัน ไม่มี revoke (โค้ด/nโยบาย) | Pharmacy dev (DB column: MBA ช่วยได้เมื่อขอ) |
| `/api/images/*` tenant check / public receipt policy | Pharmacy dev + เจ้าของกำหนดนโยบาย |
| Latency reports/prescriptions 3–4s | Pharmacy dev (profiling/tuning) |
| UX/UI (แก้แล้ว `f4a0b7b`) | Pharmacy dev |

## ข้อสรุป
รายงานนี้ไม่ใช่ DB handoff ทั้งหมด — หลายข้อเป็นหน้าเว็บ/โค้ดของ Pharmacy ไม่ควรส่งต่อให้ MBA โดยตรง
