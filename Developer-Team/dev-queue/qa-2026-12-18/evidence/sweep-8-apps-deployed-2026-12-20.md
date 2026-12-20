# Sweep 8 แอป บน deployed — 2026-12-20

ผู้ทำ: SubQ Savant (opencode, headless Playwright) · เจ้าของ: พี่ฆัง
วิธี: login จริง → เดินเมนูที่แอปลิงก์จริง (หรือ path หลักที่กำหนด) → ดูว่าโหลดได้/ไม่มี error overlay → วัดที่ 900px (navbar ทับ?) และ 390px (horizontal overflow?)
ขอบเขต: ไม่ใช่ทุกปุ่ม/ทุก modal/ทุก role

## ผลรวม

| แอป | login | หน้าที่เดิน | tablet 900px | mobile 390px |
|---|---|---|---|---|
| FNB | ✅ | 14/14 ok | ไม่ทับ (56 / 80) | ไม่ล้น |
| Retail | ✅ | 7/7 ok | ไม่ทับ (56 / 80) | ไม่ล้น |
| Hotel | ✅ | 5/5 ok | ไม่ทับ (56 / 80) | ไม่ล้น |
| Service | ✅ | 6/6 ok | ไม่ทับ (56 / 80) | ไม่ล้น |
| Rental | ✅ | 6/6 ok | ไม่ทับ (56 / 80) | ไม่ล้น |
| Pharmacy (owner) | ✅ | 4/4 ok | ไม่มี fixed header | ไม่ล้น |
| Admin/MBA | ✅ | 5/5 ok | ไม่มี fixed header | ไม่ล้น |
| Suite/Core | ✅ | 9/9 ok | ไม่ทับ (64 / 104) | ไม่ล้น |

(ค่าในวงเล็บ = header bottom / content top px)

## หน้าที่ตรวจ
- FNB: server, kitchen, cashier, tables, products, ingredients, recipes, reports, manager/daily, manager/monthly, expenses, users, customers, settings
- Retail: pos, products, promotions, stock, reports, users, settings
- Hotel: rooms, bookings, housekeeping, users, settings
- Service: bookings, contracts, reminders, users, settings, products
- Rental: assets, contracts, rents, maintenance, users, settings
- Pharmacy: products, users, settings, dashboard (เมนูของ owner)
- Admin: shops, users, licenses, merchant-lines, permissions
- Suite: quotations, invoices, contacts, inventory, admin/customers, admin/company, custom-forms, reports/profit-loss, admin/backup

## ข้อสังเกตของเครื่องมือ (ไม่ใช่บั๊กแอป)
- ปุ่ม submit ของ Playwright MCP ใน environment นี้บางครั้งคลิกไม่ติด → ใช้ `form.requestSubmit()` ผ่าน browser evaluate แทน (หลังกรอกค่าจริง) และยืนยันผลด้วย URL/network 200
- รอบแรกของ Retail/Hotel/Service/Rental เคยได้ `loggedIn=false` เพราะ click ไม่ติด ไม่ใช่แอปพัง

## ยังไม่ครอบคลุม
- ไม่ได้ทดสอบ role อื่น (staff/cashier/kitchen/pharmacist) ของทุกแอป
- ไม่ได้กดทุก modal/ฟอร์มย่อย
- mobile overflow วัดเฉพาะหน้า dashboard; tablet วัดเฉพาะ dashboard
