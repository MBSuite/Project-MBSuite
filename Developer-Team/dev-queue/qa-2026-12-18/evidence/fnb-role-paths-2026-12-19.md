# FNB role paths (local) 2026-12-19/20

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง
พอร์ต 3104 · DB local `micro_fnb` (54336) · บัญชีทดสอบจาก local DB (รีเซ็ตรหัสทดสอบ local)

## ผลที่คลิกจริง

| path | cashier | kitchen | ตรวจด้วย |
|---|---|---|---|
| `/staff/manager/daily` | ⛔ forbidden | ⛔ forbidden | หน้าแสดง `forbidden` (ผู้จัดการเท่านั้น) |
| `/staff/users` | เข้าหน้าได้ แต่กดเพิ่มพนักงาน → `forbidden` ⛔ | เข้าหน้าได้ | API `POST /api/users` = `requireRole("admin")`; ไม่มี user ถูกสร้างใน DB |
| `/staff/cashier` | ✅ | เข้าหน้าได้ | หน้าปฏิบัติงานหน้าบ้านใช้ร่วมกัน |
| `/staff/kitchen` | เข้าหน้าได้ | ✅ | หน้าคิวครัว |
| `/staff/ingredients` | เข้าหน้าได้ | — | API อนุญาต admin/cashier (`requireRole("admin","cashier")`) |
| `/staff/settings` | เข้าหน้าได้ | — | GET เปิดให้ staff ทุก role; `PUT /api/settings` = admin เท่านั้น |

## ข้อสรุป

- การเขียนข้อมูลถูกกันที่ API ตาม role จริง (ไม่ใช่แค่ซ่อนปุ่ม) — cashier พยายามสร้างพนักงานได้ข้อความ `forbidden` และ DB ไม่มีแถวใหม่ (`role.test.qa@example.com` = 0 rows)
- หน้าที่ต้องใช้สิทธิ์ผู้จัดการถูกกันถึงระดับหน้า (`/staff/manager/daily` = forbidden ทั้ง cashier และ kitchen)
- 🟡 ข้อสังเกต (ไม่ใช่บั๊ก): หน้า `/staff/users` และ `/staff/cashier` แสดงให้ role ที่ไม่มีสิทธิ์เขียนเห็นได้ (ปุ่มยังอยู่แต่ action ถูกปฏิเสธ) — ถ้าอยากให้ซ่อน UI ตาม role ด้วย ถือเป็นงาน UX ปรับปรุงได้ในอนาคต
- ไม่มีการแก้โค้ดในรอบนี้
