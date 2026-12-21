# แก้ตามรายงาน Site Map MBA (2026-12-21)

| ID | ปัญหา | การแก้ | หลักฐาน |
|---|---|---|---|
| MBA-21-01 | sidebar ไม่มี Terms/Privacy/Help | แก้แล้ว (ตามรายงาน TESTER) | คลิกจาก `/admin` ถึงครบ |
| MBA-21-02 | `/help` ไม่มีช่องทางติดต่อจริง | ใส่ `grids@microtronic.biz` เป็น fallback (mailto) และ COMPANY_INFO | deployed `/help` แสดงอีเมลจริง |
| MBA-21-03 | legal มี placeholder | เติมชื่อบริษัท `Microtronic Co., Ltd.`, อีเมล, เว็บไซต์ `microtronic.biz` · **ที่อยู่/เลขผู้เสียภาษียังรอเจ้าของ** | deployed `/privacy` ไม่เหลือ `[อีเมลติดต่อ]` (เหลือ `[ที่อยู่]`) |
| MBA-21-04 | ข้อความตาราง contrast ต่ำ | แก้แล้ว (ตามรายงาน TESTER) | สี `#171717` |
| เพิ่ม | ยังไม่ได้ตรวจ mobile | ตรวจ 360 และ 768 px ที่ deployed `/terms`: ไม่มี horizontal overflow | `scrollW 345 ≤ 360`, `753 ≤ 768` |

## ยังค้าง
- ที่อยู่บริษัท และเลขทะเบียน/ผู้เสียภาษี (ข้อมูลจริงจากเจ้าของ)
- DPO contact ชัดเจน (ใช้อีเมลกลางไปก่อน)
