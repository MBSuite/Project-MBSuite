# MBA ส่งมอบ Phase 3 ขั้น 1 — Role `mbs_core_app` พร้อมให้สลับ (2026-12-25)

> ตอบ checklist Phase B (`REPORTS/2026-12-25-core-phase-b-db-verification-checklist.md`)

## สิ่งที่สร้างบน Neon แล้ว
- Role `mbs_core_app` (login): สิทธิ์ SELECT/INSERT/UPDATE/DELETE เฉพาะตารางของ Core (เจ้าของเดิม `neondb_owner` ยกเว้น `mba_audit_log`) + USAGE sequences
- View `core_linked_shops`: เห็นเฉพาะร้านที่ link active กับ Core company (ปัจจุบันคือ `RHABAAX` → company 77)
- **ไม่มีสิทธิ์ตาราง `mbs_*_shops` ใด ๆ**

## หลักฐานทดสอบฝั่ง DB (ตรวจเอง)
| ทดสอบ | ผล |
|---|---|
| `has_table_privilege(mbs_core_app, companies, SELECT/INSERT/UPDATE)` | `true / true / true` |
| `has_table_privilege(mbs_core_app, mbs_hotel_shops/mbs_fnb_shops, SELECT)` | `false / false` |
| อ่าน `companies` ด้วย role ใหม่ | สำเร็จ (54 แถว) |
| อ่าน view `core_linked_shops` ด้วย role ใหม่ | เห็น `RHABAAX` เท่านั้น |
| อ่าน `mbs_hotel_shops` โดยตรง | **permission denied** ✅ |

## รหัสผ่าน role (ส่งมอบปลอดภัย)
- เขียนไว้ในเครื่องนี้ที่ `00-PRODUCTS/Micro-Business-Suite/.env.local.coreapp` (ไฟล์ gitignored, mode 600) — **ไม่อยู่ในแชท/เอกสาร/commit**
- ขั้นต่อไป (เจ้าของทำเอง): นำค่า `DATABASE_URL_COREAPP` ไปตั้งเป็น `DATABASE_URL` ใน Vercel โปรเจกต์ Core แล้ว redeploy (rollback = สลับค่ากลับเป็น `neondb_owner`)

## Franchise Push Sync
- การเปลี่ยนแปลงนี้ไม่กระทบช่องทาง Push จากสาขา: endpoint รับข้อมูล/bridge ของโมดูลยังทำงานกับ role เดิมของแต่ละโมดูล (`mbs_<module>_app`) — Core role ใหม่แตะเฉพาะมุมมองฝั่ง Core เท่านั้น

## หลังสลับ env แล้วให้ Core รีเทส
Checklist A–E ใน Phase B checklist (login/dashboard, VERIFY license, link code, ขอบเขตข้อมูล, legacy token)
