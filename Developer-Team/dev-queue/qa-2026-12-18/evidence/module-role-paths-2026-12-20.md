# Role paths ของโมดูลที่เหลือ (local) 2026-12-20

ผู้ทำ: SubQ Savant (opencode, headless) · เจ้าของ: พี่ฆัง
ทำต่อจาก FNB cashier/kitchen (`fnb-role-paths-2026-12-19.md`) · บัญชีทดสอบ local (รีเซ็ต/สร้างรหัสทดสอบใน local DB)

## ผลที่ทดสอบจริง

| โมดูล | บัญชี/role | ทดสอบ | ผล |
|---|---|---|---|
| Retail (3106 → 54332) | `staff@retail.local` (staff) | เปิดหน้า POS/users/settings/stock/promotions | หน้าเปิดได้ (promotions ถูกกัน) ; กดสร้างพนักงาน → **forbidden** ⛔ และ DB ไม่มีผู้ใช้ใหม่ (0 rows) |
| Hotel (3105 → 54331) | `cashier@menu.local` (cashier) | เปิด bookings/users/rooms/settings | หน้าเปิดได้ทุกหน้า (การเขียน users/settings ถูกกันที่ API `requireRole("admin")`) |
| Rental (3108 → 54334) | `cashier@menu.local` (cashier) | ตรวจโค้ด API | `POST/PATCH /api/users` = admin ; `PUT /api/settings` = admin |
| Pharmacy (3109 → 54335) | `qa.cashier@pharmacy.local` (cashier) | เปิด products แล้วกดเพิ่มรายการยา | ฟอร์มเปิดได้ แต่บันทึก → **forbidden** ⛔ และ DB ไม่มีสินค้าใหม่ (0 rows) ; หน้า `/staff/prescriptions` เปิดได้ (heading ใบสั่งยา) |
| Service (54333) | — | ตรวจ enum role | role มีแค่ `admin` → ไม่มี role อื่นให้ทดสอบ |
| Core / Admin | — | — | ไม่มีบัญชี role อื่นบน deployed ที่ยืนยันได้ → ต้องให้เจ้าของเตรียมบัญชี |

## ข้อสรุป

- การบังคับสิทธิ์บังคับที่ **API/DB จริง** (ทดสอบ runtime 2 โมดูล: Retail, Pharmacy ได้ `forbidden` และไม่มีข้อมูลถูกเขียน) และหน้าผู้จัดการถูกกันตาม role (FNB `/staff/manager/daily`)
- 🟡 ข้อสังเกต UX เหมือนกันทุกโมดูล: ปุ่ม/ฟอร์มของ action ที่ role ไม่มีสิทธิ์ยังแสดงให้เห็น (เช่น cashier เห็นฟอร์มเพิ่มสินค้า) แล้วค่อยได้ `forbidden` — ควรซ่อน/ปิดปุ่มตาม role ในอนาคต
- ไม่มีการแก้โค้ดในรอบนี้ (พฤติกรรมถูกต้องตาม guard)
