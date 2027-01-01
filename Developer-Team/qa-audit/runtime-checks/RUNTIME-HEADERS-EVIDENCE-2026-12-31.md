# Runtime Headers Evidence (Public, no secrets) — 2026-12-31

ตรวจด้วย `curl -sI <production>/login` (ไม่ login, ไม่ใช้ secret)

| เว็บ | URL | HSTS | CSP | XFO | XCTO | Referrer | Permissions | CORS `*` |
|---|---|---|---|---|---|---|---|---|
| Suite | https://micro-business-suite.vercel.app/login | ✅ preload | ⚠️ มี `unsafe-inline` script/style | ⚠️ `SAMEORIGIN` | ✅ | ✅ | ✅ | ไม่พบใน response |
| Admin (MBA) | https://micro-business-admin.vercel.app/login | ✅ | ⚠️ มี `unsafe-inline` script/style; มี frame-ancestors/base-uri/form-action | ✅ `DENY` | ✅ | ✅ | ✅ | ⚠️ มี `*` |
| FNB | https://micro-business-fnb.vercel.app/login | ✅ preload | ⚠️ บางส่วน (frame-ancestors/base-uri/object-src/form-action) แต่ไม่เห็น default-src/script-src ครบ | ✅ `DENY` | ✅ | ✅ | ✅ | ⚠️ มี `*` |
| Retail | https://micro-business-retail.vercel.app/login | ✅ preload | ✅ มี default-src/base-uri/object-src/frame-ancestors ฯลฯ (แต่ยังมี `unsafe-inline` ใน script/style) | ✅ `DENY` | ✅ | ✅ | ✅ | ไม่พบ |
| Service | https://micro-business-service.vercel.app/login | ✅ preload | ⚠️ มี `unsafe-inline` script/style | ✅ `DENY` | ✅ | ✅ | ✅ | ⚠️ มี `*` |
| Rental | https://micro-business-rental.vercel.app/login | ✅ preload | ✅ ใช้ nonce + `strict-dynamic` (ดีกว่า) แต่ style ยัง `unsafe-inline` | ✅ `DENY` | ✅ | ✅ | ✅ | ไม่พบ |
| Hotel | https://micro-business-hotel.vercel.app/login | ✅ preload | ⚠️ บางส่วน (frame-ancestors/base-uri/object-src/form-action) ไม่เห็น default-src/script-src ครบ | ✅ `DENY` | ✅ | ✅ | ✅ | ⚠️ มี `*` |
| Pharmacy | https://micro-business-pharmacy.vercel.app/login | ✅ preload | ⚠️ บางส่วน (frame-ancestors/base-uri/object-src/form-action) ไม่เห็น default-src/script-src ครบ | ✅ `DENY` | ✅ | ✅ | ✅ | ⚠️ มี `*` |

## ข้อสังเกตเร็ว
- CORS `*` พบ: Admin, FNB, Service, Hotel, Pharmacy (ต้องยืนยันเจตนา/route ที่ได้รับผล)
- CSP มี `unsafe-inline`: Suite/Admin/Retail/Service/Rental(style) — ลดการป้องกัน XSS
- CSP ดูไม่ครบ/บางส่วน: FNB/Hotel/Pharmacy (เห็นแค่ frame-ancestors/base-uri/object-src/form-action ใน response ที่เก็บ)
- XFO: Suite ใช้ `SAMEORIGIN` (คนละนโยบายกับที่เหลือที่เป็น DENY)

## ยังไม่ตรวจ
- Cookie flags จาก login จริง
- OAuth redirect/callback จริง
- Alert delivery จริง
- Vercel deployment protection/preview access
- Response behavior หลัง login (role/tenant/error leak)
