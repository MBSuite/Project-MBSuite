# แก้ตามรายงาน Site Map MBSuite.Dev (2026-12-21)

| ID | ปัญหา | การแก้ | หลักฐานคลิกจริง (localhost:5188) |
|---|---|---|---|
| DEV-21-01 | ไม่มี Terms/Privacy/Help และไม่มีลิงก์ | เพิ่ม 3 หน้า (`src/components/InfoPages.tsx`) + route ใน `App.tsx` + ลิงก์ใน Footer | `/terms` `/privacy` `/help` แสดงเนื้อหาจริง |
| DEV-21-02 | `/brochure` โชว์ key ดิบ | ใช้คีย์ที่มีจริง `documents.brochure.kicker` แทน `eyebrow` ที่ไม่มีใน i18n | ตรวจแล้ว `rawKey:false`, ไม่มี markdown ดิบ |
| DEV-21-03 | path ไม่มีจริงแสดงหน้าหลัก | เพิ่ม `NotFoundPage` และ route เฉพาะ path ที่รู้จัก | `/nope` และ `/documents/products/nope` → `notFound:true` |
| DEV-21-04 | เนื้อหายาวไม่มี hierarchy | **ยังไม่แก้** (งานออกแบบ) | — |

- Sidebar ไม่มีในเว็บนี้ (top nav) จึงใส่ลิงก์ legal ที่ Footer แทน
- Commit MBSuite.Dev: `46d233e` · build ผ่าน
