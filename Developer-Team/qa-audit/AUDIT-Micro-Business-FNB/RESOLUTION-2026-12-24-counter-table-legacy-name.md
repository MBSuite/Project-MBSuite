# RESOLUTION (MBA→FNB) — เปลี่ยนชื่อโต๊ะ "เค้าเตอร์" → "เคาน์เตอร์" (2026-12-24)

อ้างอิง handoff: `AUDIT-Micro-Business-Admin/FNB-HANDOFF-2026-12-24-counter-table-legacy-name.md` (commit 293f9f9)

## สิ่งที่แก้ (DB, ทำแล้วบน Neon)
- `UPDATE mbs_fnb_tables SET table_number = 'เคาน์เตอร์' WHERE table_number = 'เค้าเตอร์'`
- ตรวจก่อนแก้: 10 แถว / 10 ร้าน และ **ไม่มีร้านไหนมี "เคาน์เตอร์" อยู่ก่อน** → ไม่ชน unique `(company_id, table_number)`
- **ไม่เปลี่ยน `id`** ของโต๊ะ (ออเดอร์เก่าที่อ้าง `tableId` ยังใช้ได้)

## ผลตรวจหลังแก้ (SELECT บน Neon)
- `เคาน์เตอร์ = 10 แถว` · `เค้าเตอร์ = 0`
- ร้าน `RFAABCX`: `A1, A2, B1, เคาน์เตอร์` (id ของเคาน์เตอร์เดิม `bf5f1ae6-0084-44f1-a2bc-cb3d7008d6b2`)

## Docker local
- Sync จาก Neon ด้วย `scripts/sync-docker-from-neon.sh fnb` → container `mbs-fnb-compose-pg` แสดง `เคาน์เตอร์ = 10` เช่นกัน

## หมายเหตุ
- FNB โค้ดมี normalize การแสดงผลอยู่แล้ว (`454cf16`, `c45b708`) ตอนนี้ค่าจริงใน DB ถูกต้อง จึงไม่มีอะไรต้อง normalize เพิ่ม
