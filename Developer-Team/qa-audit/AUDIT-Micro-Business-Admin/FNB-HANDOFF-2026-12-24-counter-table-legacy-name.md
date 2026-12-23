# FNB → MBA: counter table row ยังใช้ชื่อ legacy "เค้าเตอร์" (DB)

> พบระหว่างรีเทส 2026-12-24 · ผู้ตรวจ: FNB QA (MODE: TESTER) · ขอบเขต: FNB deployed `https://micro-business-fnb.vercel.app`
> ตามคำสั่งเจ้าของ: ปัญหาที่เป็น DB ให้หยุดและส่งให้ MBA แก้ ไม่แก้ DB เอง

## อาการ
- `/api/tables` ของร้าน `RFAABCX` (ล็อกอิน U04 `owner.fnb@exa.example.test`) คืนแถว `tableNumber: "เค้าเตอร์"` (สะกดผิด มาตรฐานคือ "เคาน์เตอร์")
- หน้า **บัตรคิว** `/queue/<orderId>` และ **ใบเสร็จ** `/receipt/<id>` แสดง "เค้าเตอร์" เพราะอ่านค่าดิบจาก DB

## หลักฐาน
- รีเทส 2026-12-24: `GET /api/tables` → `[{"n":"A1"},{"n":"A2"},{"n":"B1"},{"n":"เค้าเตอร์","id":"bf5f1ae6-0084-44f1-a2bc-cb3d7008d6b2"}]`
- ใบเสร็จจริงหลังชำระเงิน: `INV-20261224-0001` แสดง `โต๊ะ / รหัสรับ: เค้าเตอร์`
- เอกสาร/ภาพ: `Developer-Team/qa-audit/AUDIT-Micro-Business-FNB/Micro-Business-FNB-SITEMAP.md` รอบ 9 · `screenshots/queue__real-order.png`, `screenshots/receipt__real-order.png`

## สิ่งที่ขอให้ MBA ทำ (DB)
- เปลี่ยนชื่อแถว `mbs_fnb_tables.table_number` จาก `"เค้าเตอร์"` → `"เคาน์เตอร์"` (ทุกบริษัทที่มีแถวนี้) หรือแจ้งว่าต้องให้ทีมใดทำ
- ระวัง: unique index (companyId, tableNumber) และออเดอร์เก่าที่อ้าง tableId เดิม (ไม่เปลี่ยน id)

## ฝั่งเว็บทำแล้ว (ไม่ใช่ DB)
- FNB code normalize การแสดงผล: commit `454cf16` (tables/menu), `c45b708` (queue + receipt) → แสดง "เคาน์เตอร์" แม้ DB ยังสะกดเดิม · `FIXED (รอรีเทส)` หลัง deploy
