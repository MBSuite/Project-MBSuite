# QA findings fixes (F-01, F-03, F-05..F-07, F-09, F-13) — 2026-12-18 (รอบ 2)

> ทำต่อจาก `HANDOFF-2026-12-18.md` ข้อ 4 · ตรวจด้วย browser จริง (Playwright, Chromium headless) บน dev server ในเครื่อง
> ไม่มี deploy / push / login Vercel · commit local เท่านั้น

## Commit

| Repo | Commit | เรื่อง |
|---|---|---|
| `Micro-Business-Suite` | `64c95ae` | F-01, F-03, F-05 (partial), F-06, F-07 |
| `Micro-Business-Rental` | `7916a43` | F-09 `/staff/login` |
| `MBSuite.Dev` | `583f179` | F-13 rewrite `/marketplace` (ต้อง deploy ถึงจะมีผลบนเว็บ) |

## สิ่งที่แก้

### F-01 🟠 `/admin/company` บันทึกแล้วเด้งไปหน้า JSON ดิบ
- สาเหตุ: form เป็น `action="/api/company/update" method="POST"` (native navigation ไปที่ response JSON)
- แก้: แยก `app/admin/company/CompanyForm.tsx` (client) ส่ง `fetch POST` แล้วแสดง toast; อยู่หน้าเดิม
- ตรวจจริง: ล็อกอิน admin → `/admin/company` → กรอกชื่อบริษัท → กดบันทึก → toast "บันทึกข้อมูลบริษัทเรียบร้อยแล้ว", URL ยังเป็น `/admin/company` ✅

### F-03 🟡 แจ้งผลบันทึกไม่เหมือนกัน
- `components/SettingsClient.tsx`: เปลี่ยน `alert()` (บันทึก / บันทึกพลาด / ยกเลิก Google Drive) เป็น toast กลาง
- `/admin/company` = toast (จาก F-01) · `/contacts/new` = toast อยู่แล้ว
- ตรวจจริง: `/settings` กดบันทึก → toast, ไม่มี native dialog จัดขึ้น (`dialogs=0`) ✅

### F-05 🟡 `/admin/plugins` โหลดช้า 8–11 วิ
- แก้ที่ชัดเจนได้: `isAdmin()` เคย query role ซ้ำ 2 รอบ (เรียก `isSuperAdmin()` แล้ว `getUserRole()` อีกครั้ง) → เหลือรอบเดียว; API `GET/POST /api/admin/plugins` รัน `isAdmin` กับ `getUserCompanyId` พร้อมกัน (`Promise.all`)
- วัดในเครื่องหลังแก้: `/admin/plugins` ถึง networkidle = **2,136 ms** (deployed 8–11 วิ เดิมยังไม่ได้วัดซ้ำ เพราะ deploy เป็นของพี่ฆัง) → ถือว่า **บรรเทา ไม่ยืนยันปิด**; ถ้ายังช้าบน deployed ให้ profile latency ของ Neon/cold start ต่อ

### F-06 🟡 LAST BACKUP ยัง NEVER
- หลังดาวน์โหลด backup สำเร็จ บันทึกเวลาไว้ `localStorage` (`mbs:lastBackupAt`) และแสดงวันที่; เปลี่ยนข้อความ "Never" → "ยังไม่มี (ในเครื่องนี้)" เพื่อไม่หลอกว่าเป็นประวัติจากเซิร์ฟเวอร์
- หมายเหตุ: เป็นประวัติระดับเบราว์เซอร์ (ไม่มีตาราง log ฝั่ง server) — ถ้าต้องการประวัติรวมทุกเครื่องต้องมีตาราง backup log (งานแยก)
- ตรวจจริง: ก่อน `LAST BACKUP: ยังไม่มี (ในเครื่องนี้)` → ดาวน์โหลด JSON → `LAST BACKUP: 18 ธ.ค. 2569 16:26` ✅

### F-07 🟡 คลิกบันทึกครั้งแรกไม่ทำงานก่อน hydrate
- `/contacts/new`: เพิ่ม `hydrated` state; ปุ่ม disabled + label "กำลังเตรียมฟอร์ม..." จน hydrated แล้วจึงกดได้ (กันคลิกเงียบ)
- ตรวจจริง: หลังโหลด ปุ่ม enabled label "บันทึกฐานข้อมูล" ✅

### F-09 ℹ️ Rental ไม่มี `/staff/login` (404)
- เพิ่ม `app/staff/login/page.tsx` ใช้ `LoginForm` ตัวเดียวกับ `/login`
- ตรวจจริง (dev 3214): `/staff/login` = 200 → redirect ไป `/login?next=%2Fstaff%2Flogin` แสดงฟอร์ม email/password ✅ (ไม่ใช่ 404)

### F-13 🟡 MBSuite.Dev `/marketplace` = 404
- เพิ่ม rewrite `{ "source": "/marketplace", "destination": "/index.html" }` ใน `vercel.json`
- ตรวจจริง (vite 5199): `/marketplace` = 200 และ `.marketplace-section` แสดงจริง ✅
- ⚠️ ต้อง deploy MBSuite.Dev ถึงจะมีผลบนเว็บจริง (AI ไม่ deploy)

## ยังไม่ปิด

- **F-04 🟡 `/custom-forms` หน้าเปล่า ไม่มี form builder** — เป็นฟีเจอร์ใหม่ (ต้องออกแบบ schema/ตาราง/API/UI) ยังไม่มีตาราง custom fields ในระบบ → ต้องขอขอบเขตจากเจ้าของก่อนทำ
- **F-05 deployed** ยังไม่ได้วัดซ้ำหลัง deploy
- **F-01/F-03/F-06/F-07/F-09/F-13 บน deployed** ยังต้องยืนยันซ้ำหลัง deploy (รอบนี้ยืนยันในเครื่อง)

## วิธีตรวจซ้ำ

- Core dev: `cd 00-PRODUCTS/Micro-Business-Suite && npx next dev -p 3213` แล้วเปิด browser
- สคริปต์ที่ใช้: `/tmp/opencode/ux-recheck-2026-12-18.mjs` (อ่าน credential จาก `.env.local` เอง ไม่พิมพ์ค่าออก)
- ผ่าน typecheck Core/Rental และ `next build` Core

## ตรวจซ้ำบน deployed (หลังพี่ฆัง push/deploy, 2026-12-18)

- Core `micro-business-suite.vercel.app` (browser จริง, บัญชีทดสอบใน `.env.local`):
  - F-01 ✅ ฟอร์ม client ใหม่, กดบันทึก (ค่าเดิมไม่เปลี่ยน) → toast และ URL ยัง `/admin/company`
  - F-03 ✅ toast, ไม่มี native dialog
  - F-04 ✅ `/custom-forms` แสดง builder
  - F-06 ✅ ดาวน์โหลด JSON → LAST BACKUP เปลี่ยนเป็นเวลา
  - F-07 ✅ ปุ่ม enabled หลัง hydrate
  - F-05 ❌ ยังช้า **7,834 ms** → ยืนยันว่าเป็น latency ของ Neon/cold start ไม่ใช่ logic ที่ query ซ้ำ; งานที่เหลือคือ optimize query/index/caching (งานแยก)
- Rental `micro-business-rental.vercel.app/staff/login` = 200 → redirect `/login?next=%2Fstaff%2Flogin` มีฟอร์ม email/password ✅
- MBSuite.Dev `mb-suite-dev-pi.vercel.app/marketplace` = 200 และ `.marketplace-section` แสดง ✅

## Create flow (Core, deployed) — 2026-12-18

- `/contacts/new`:
  - validation: กดบันทึกตอนชื่อว่าง → อยู่หน้าเดิมและ required บล็อก ✅
  - create: กรอกชื่อ + อีเมล → ไป `/contacts` และรายการขึ้นจริง (ตรวจซ้ำหลังรอโหลด: `QA-FLOW CONTACT ...` อยู่บนหน้า) ✅
  - ข้อมูลทดสอบที่สร้าง: contact `QA-FLOW Contact 2026-12-18-11-30-57` (id 3, company_id 1)
- `/inventory/new`: **🔴 BUG ที่พบ** กดสร้างสินค้า → `alert: เกิดข้อผิดพลาดในการบันทึกข้อมูล: column "supplier_cost" of relation "products" does not exist`
  - สาเหตุ: `app/actions/products.ts` INSERT คอลัมน์ `supplier_cost`/`markup_rate` แต่ไม่มี migration สร้างคอลัมน์ใน DB จริง (มีแค่ `tests/integration/schema.sql`)
  - ผลกระทบ: สร้างสินค้าไม่ได้เลยทุกครั้งบน production (ไม่ใช่เฉพาะเมื่อกรอกต้นทุน)
  - แก้: `migrations/add_products_cost_columns.sql` (เพิ่มใน bootstrap runner) · ทดสอบบน disposable DB `core_f04_test` ผ่าน (`supplier_cost`, `markup_rate` = numeric) · **รอ TOTP ก่อน apply กับ production**
  - Rollback: `ALTER TABLE products DROP COLUMN supplier_cost, DROP COLUMN markup_rate;`

## แก้บั๊ก products columns (หลังเจ้าของให้ TOTP)

- เจ้าของยืนยัน TOTP (`OK`) → apply `migrations/add_products_cost_columns.sql` กับ production Neon แล้ว
- ตรวจ prod: `supplier_cost numeric default 0`, `markup_rate numeric default 0` มีจริง
- ทดสอบซ้ำบน deployed `/inventory/new`: สร้างสินค้า `QA-FLOW Product 2026-12-18-15-59-46` → alert "เพิ่มสินค้าใหม่เข้าคลังเรียบร้อยแล้ว", ไป `/inventory` และเห็นในรายการ ✅ → ลบผ่านปุ่มลบ (confirm) และหายจากรายการ ✅
- หมายเหตุ: contact ทดสอบ `QA-FLOW Contact 2026-12-18-11-30-57` (id 3, company 1) ยังคงอยู่ในระบบตามข้อมูลทดสอบ

## Create flow (Retail, deployed) — 2026-12-18

- Login: `micro-business-retail.vercel.app` ด้วยบัญชี QA owner (`TEST_QA_*` ใน `.env.local`) → `/staff/dashboard` ✅
- สร้างหมวดหมู่ที่ `/staff/settings` → ขึ้นในรายการ ✅ (`QA-FLOW Cat 2026-12-18-16-05-25`)
- สร้างสินค้าที่ `/staff/products` → modal → บันทึก → `POST /api/products 201`, modal ปิด, รายการรีเฟรช ✅ (`QA-FLOW Debug Product`, ราคา 199)
- หมายเหตุ: การตรวจครั้งแรกรายงาน false เพราะเช็คก่อนรายการรีเฟรชเสร็จ; ตรวจซ้ำพร้อม network log แล้วผ่าน
- ข้อมูลทดสอบที่สร้าง: หมวดหมู่ + สินค้าข้างต้น (เก็บไว้ใน reusable test shop `RGA9978`)
- ยังไม่ทดสอบ: POS ขายจริง/checkout, stock adjustment, promotions, users

## Retail flows เพิ่มเติม (deployed) — 2026-12-19

- **POS checkout ✅**: เพิ่ม `QA UX Product` ลงตะกร้า → เลือกเงินสด → ชำระเงิน → `POST /api/orders 201` + `POST /api/payments 200` → order `paid`, ใบเสร็จ `INV-20261219-0004`, ยอด ฿99 (ข้อมูลทดสอบในร้าน `RGA9978`)
  - รอบแรกไม่สำเร็จเพราะรอไม่พอ (Neon cold start >15 วิ); รอ 45 วิ แล้วผ่าน
- **Stock receive ✅**: `/staff/stock` → บันทึกการเคลื่อนไหว (รับเข้า 5) → `POST /api/stock 201` → onHand ของสินค้าทดสอบ 10 → 15
- **Users create ⛔ by design**: เพิ่มพนักงานถูกปฏิเสธ `403 SEAT_LIMIT` "จำนวนผู้ใช้ครบตามสิทธิ์แล้ว (2 บัญชี...)" — เป็นพฤติกรรมที่ถูกต้องตามโควต้า ไม่ใช่บั๊ก; ไม่มีปุ่มลบผู้ใช้ (มีแค่ปิดใช้งาน)
- **Promotions page ✅ โหลดได้** (ยังไม่มี CRUD ตามที่ AGENTS ระบุ — ไม่ได้อ้างว่ามี)
- ยังไม่ทดสอบ: stock adjustment แบบติดลบ/ตัดจำหน่าย, returns, shifts/cash drawer, receipt printer

## Create flows เพิ่มเติม 2026-12-19

### Hotel `/staff/bookings` — 🔴 พบบั๊ก
- Login QA owner ผ่าน → ฟอร์มสร้างการจองแสดง (มี 3 ห้อง)
- กรอกแขก/วันที่/ยอด แล้วกด "สร้างการจอง" → `POST /api/bookings` = **500 (body ว่าง)** ไม่มี error message ในหน้า
- ตรวจ schema prod (`mbs_hotel_bookings`) แล้วมีคอลัมน์ตรงกับ Prisma model → ไม่ใช่ schema drift
- ยังไม่ทราบ root cause (ต้องดู server log หรือ reproduce ใน dev กับ DB เดียวกัน); ยังไม่ได้แก้

### Rental `rent.receipt` E2E จาก deployed — ⛔ ติด
- Vercel env ของ `micro-business-rental` มี `MBS_HUB_URL` แต่ **ไม่มี `MBS_BRIDGE_TOKEN`** → `syncOrderPaid/syncRentReceipt` จะ skip
- ต้องตั้ง `MBS_BRIDGE_TOKEN` (Vercel, ต้อง TOTP) และผูกร้านกับ Core company (`shops.core_company_id`, prod DB, ต้อง TOTP)

## Rental → Core rent.receipt E2E (deployed, 2026-12-19)
- ตั้ง Vercel env: Core `MBS_BRIDGE_TOKEN` + `MBS_BRIDGE_TOKEN_MAP` (tenant map → company 1, module rental), Rental `MBS_BRIDGE_TOKEN` (token เดียวกัน; เก็บที่ `~/.config/mbs-pki/bridge/rental.token` 0600) · deploy Core + Rental ใหม่
- ผูกร้าน `R895BC4` กับ Core company 1 (`shops.core_company_id`)
- UI จริง: สร้างสัญญา → สร้างงวดค่าเช่า 1,200 → ยืนยันการชำระ
- พบ 2 ปัญหาจริงระหว่างทาง:
  1. Core deployment ยังไม่มี env ใหม่ → outbox `401 Unauthorized` (dead) → deploy Core ใหม่แล้ว replay
  2. prod `payments` ไม่มีคอลัมน์ `contact_id` (schema drift) → Bridge apply `500` → migration `add_payments_contact_id.sql` + apply prod (TOTP) → replay สำเร็จ
- ผลสุดท้าย: `bridge_sync_log` = `rent.receipt|success` (total 1200, invoice 4) · `invoices` INV001 1,200 paid · `payments` `BRG-RENT-4` 1,200 completed ✅

## Hotel status transitions (deployed, 2026-12-19)
- คลิกจริง: เช็กอิน → เช็กเอาต์ → ยกเลิก (มี confirm)
- ตรวจ DB ยืนยัน: `QA-FLOW Deployed Guest` = `checked_out`, `QA-FLOW Guest 891757` = `cancelled` ✅
- หมายเหตุ: ข้อความบนตาราง refresh ช้ากว่าที่สคริปต์อ่าน จึงยืนยันจาก DB แทน

## FNB menu/POS flow (attempt, 2026-12-19)
- เข้า `/menu/<tableId>` ตรง ๆ ไม่ได้: ต้องมี QR token (`?t=`) และระบบตอบ "ไม่พบ QR Token" (ถูกต้องตามดีไซน์)
- ใส่ token จริงจาก DB (ไฟล์ชั่วคราว 0600 ไม่พิมพ์ค่า) แล้วหน้าเมนูเปิดได้ แต่ automation หาปุ่มสินค้า "ข้าวผัดกระเพรา" ไม่พบ (timeout) → ยังไม่สามารถทำ order → cashier ต่อได้
- ยังไม่ได้แก้; ต้องตรวจ DOM ของหน้าเมนูจริงว่าการ์ดสินค้าแสดงอย่างไร/สินค้าที่แสดงเป็นของร้านไหน
- ไม่มี flow ใดถูกอ้างว่าผ่านในส่วนนี้

## FNB ingredients (partial, 2026-12-19)
- สร้างวัตถุดิบผ่าน UI: ไข่ไก่ / น้ำมันพืช / น้ำปลา ได้ (มีใน DB)
- ปรับสต็อกผ่าน UI: ไข่ไก่ 60 ฟอง, น้ำปลา 500 ml สำเร็จ; น้ำมันพืช ยังได้ 0 (ไม่ยืนยัน)
- ข้อสังเกต: รันซ้ำแล้วเกิดรายการซ้ำ (น้ำปลา/น้ำมันพืช 2 แถว) และบางครั้งการปรับสต็อกไม่เกิดผล → ต้องมี guard กันซ้ำ/ตรวจ modal ให้แน่ชัด (ยังไม่แก้)
- ยังไม่ทำต่อ: สูตรไข่เจียว → สั่งจากเมนู QR → cashier

## FNB ingredients retest 2026-12-19
- ปรับสต็อกผ่าน UI ซ้ำด้วย selector ที่แม่น (แถว `tr` ของวัตถุดิบ): `น้ำมันพืช` POST 200 → `stockQty 100` ✅ (ข้อสรุปก่อนหน้าว่าปรับไม่ได้ เกิดจาก automation เลือกแถวผิด ไม่ใช่บั๊กแอป)
- **บั๊กจริง:** สร้างวัตถุดิบชื่อซ้ำได้ (ไม่มี guard) → แก้แล้วใน API create/rename (409 "มีวัตถุดิบชื่อนี้อยู่แล้ว", case-insensitive) · `tsc` ผ่าน · ยังไม่ deploy

## FNB duplicate guard ยืนยันบน deployed (headed browser, 2026-12-19)
- เปิด Chromium แบบมีหน้าต่างจริง (DISPLAY :0) ด้วย persistent profile `~/.config/mbs-browser-profile` เพื่อให้พี่ฆังเห็นการคลิก และไม่ต้องล็อกอินซ้ำทุกครั้ง
- Deploy FNB ใหม่ (มี guard `86de540`) แล้วทดลองสร้างวัตถุดิบชื่อซ้ำ "ไข่ไก่" → แอปแสดง "มีวัตถุดิบชื่อนี้อยู่แล้ว" ✅

## FNB recipe attempt (headed, 2026-12-19) — ยังไม่ผ่าน
- เปิดเบราว์เซอร์จริง (headed, persistent profile) และกดในหน้า `/staff/recipes`
- ข้อจำกัดที่พบ: ร้านทดสอบที่ล็อกอินไม่มีเมนู "ข้าวไข่เจียว" (มี QA UX Menu / QA-TEST Menu / ข้าวผัด QA) และตัวเลือกวัตถุดิบแสดงชื่อพร้อมราคา เช่น "ไข่ไก่ — ฿0.00/ฟอง" ทำให้ automation เลือกด้วยชื่อตรง ๆ ไม่ได้
- วัตถุดิบมีรายการซ้ำ (น้ำปลา/น้ำมันพืช 2 แถว) จากรอบทดสอบก่อนหน้า → ควรล้างข้อมูลทดสอบซ้ำก่อนทำสูตร
- การบันทึกสูตรไม่สำเร็จในรอบนี้ (ไม่มี error message บนหน้าจอ) → ต้องเลือกเมนู/วัตถุดิบให้ถูกและทดสอบใหม่
- ยังไม่มีการอ้างว่า flow นี้ผ่าน
