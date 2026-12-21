# แก้ตามรายงาน Site Map Pharmacy (2026-12-21)

| ID | การแก้ | สถานะ |
|---|---|---|
| PHARM-21-01 Terms/Privacy ไม่มีใน staff sidebar | ตรวจโค้ดแล้วมีทั้ง `/terms` `/privacy` `/help` (เพิ่มไว้ก่อนหน้า) — รายงานอาจเป็นภาพเก่า | มีในโค้ดแล้ว |
| PHARM-21-02 owner dashboard ไม่มี navigation | เพิ่มแถบลิงก์ Terms / Privacy / Help ในหน้า owner dashboard (`8771175`) | แก้แล้ว |
| PHARM-21-03 prescriptions โหลด ~4 วิ | มีข้อความ "กำลังโหลด..." อยู่แล้ว; ความเร็วมาจาก serverless/DB latency | ยังช้า (platform) |
| PHARM-21-04 reports โหลด ~5 วิ + ไม่มีใน sidebar | เพิ่มลิงก์ `/staff/reports` ใน sidebar (`8771175`) | แก้แล้ว (ความเร็วยังเป็น platform) |
| Security: upload ไม่จำกัดขนาด/ไม่ตรวจ magic bytes | จำกัด 4MB + ตรวจ magic bytes ตามชนิดภาพ (`8771175`) | แก้แล้ว |
| Security: rate limit in-memory | ยังไม่แก้ (ต้อง shared store) | ค้าง |

Commit Pharmacy: `8771175` · deploy Production แล้ว
