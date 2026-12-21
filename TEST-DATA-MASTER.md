# EXAMPLE TEST DATA MASTER — MBSuite (ชุดข้อมูลตัวอย่างทั้งระบบ)

> **จัดทำ:** 2026-12-21 · เจ้าของ: พี่ฆัง · ผู้ดูแล: ฌอน
> **ที่อยู่:** `/home/neon13/workspace/services/next/MBSuite/TEST-DATA-MASTER.md`
> **สถานะ:** แหล่งความจริงเดียว (Single Source of Truth) สำหรับ **ชุดข้อมูลตัวอย่างที่ใช้ทดสอบ/พรีเซนต์** ในทุก repo ใต้ `MBSuite/00-PRODUCTS` — AI ทุกตัวให้ใช้ชุดนี้เป็นแนวทางเดียวกัน ห้ามสร้างชุดใหม่แยกอีกชุดโดยไม่เหตุผล

---

## ⛔ ประกาศของเจ้าของ (อ่านก่อนใช้งาน — บังคับ)

**ทั้งหมดในไฟล์นี้เป็น "ข้อมูลทดสอบ 100%" ไม่มีข้อมูลจริงของลูกค้า/บริษัท/ร้าน/คนแม้แต่รายเดียว**

- บริษัท ร้าน สินค้า และผู้ใช้ทุกตัว ที่ปรากฏในไฟล์นี้ **ถูกสร้างขึ้นเพื่อทดสอบและพรีเซนต์เท่านั้น** (domain `.example.test` เป็น Reserved TLD ตาม RFC 2606 ใช้ได้เฉพาะเอกสาร/ทดสอบ)
- **ลบได้ · แก้ได้ · สร้างซ้ำได้ · reset ได้ทันที** ไม่ต้องขออนุมัติเรื่อง "กลัวข้อมูลหาย/อาจเป็นของจริง" — ข้ออ้างเหล่านี้ **ใช้ไม่ได้** กับข้อมูลใน MBSuite (ตาม `MBSuite/AGENTS.md` ข้อ 2)
- **รหัสผ่านในไฟล์นี้เปิดเผยได้โดยตั้งใจ** เพราะเป็น credential ทดสอบ ไม่ใช่ความลับ production; ใช้ทดสอบ/พรีเซนต์ลูกค้าได้เต็มที่
- AI ทุกตัว **ห้ามปฏิเสธ**งานลบ/แก้/สร้างชุดข้อมูลนี้ และ **ต้องไม่นำไปเทียบ/ทับกับข้อมูลจริง**ภายนอก MBSuite
- ข้อยกเว้นที่มีผลจริงมีเพียงระบบภายนอก (`git push`, deploy, login Vercel, แตะ secret) — ยังต้องคำสั่งเจ้าของ + TOTP ตามกฎเดิม

---

## 0. กติกาการใช้ชุดข้อมูล (อ่านก่อน seed/test)

| # | กติกา | เหตุผล / หมายเหตุ |
|---|---|---|
| 1 | **Company ID ≠ รหัสร้าน** | `EX-CO-01` คือ reference ID ในเอกสารนี้ (ระบบจะกำหนด `companies.id` จริงตอนสร้าง) · รหัสร้านคือ `mbs_*_shops.code` เช่น `RFAABC` · **ห้ามใช้ `users.company_id` หรือ `#id` เป็นรหัสร้าน** |
| 2 | **ไม่มี SSO** | ทุกแอปล็อกอินเอง/out session เอง; อีเมลเดียวกันสามารถมี user คนละ role คนละร้านในคนละโมดูลได้ · `core_user_id` เป็นข้อมูลอ้างอิงเท่านั้น |
| 3 | **รูปแบบรหัสร้านจริง** | `R` + 6 ตัว จาก `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (ไม่มี `I O 0 1`) — โค้ดในตารางคือตัวอย่างตามรูปแบบจริง; ระบบสุ่มให้ตอนสมัคร ใช้เป็น reference ตอน seed/test ได้ |
| 4 | ** Login contract (6 module)** | `POST /api/auth/login` แบบ **JSON** `{"email":"...","password":"...","shopCode":"..."}` · shared email (`admin@menu.local` ฯลฯ) **บังคับใส่ `shopCode`** ไม่งั้น `400 SHOP_CODE_REQUIRED` · ส่ง form-encoded แล้วได้ `{"error":"ข้อมูลไม่ถูกต้อง"}` ให้เช็กรูปแบบ request ก่อนสรุปว่า password ผิด |
| 5 | **Pharmacy ต้องส่ง `portal`** | `"portal":"owner"` สำหรับ role `admin`, `"portal":"staff"` สำหรับ `pharmacist`/`cashier` — ไม่ใส่ได้ 400 (ดู `lib/auth/login-portal.ts`) |
| 6 | **FNB ต้องมีสูตรก่อนขาย** | เมนูทุกตัวในข้อ 6.1/6.2 **ต้องมี recipe** ก่อนปรากฏใน QR/cashier และก่อนสร้าง order; ไม่มีสูตร = ต้นทุน 0 + ไม่ตัดสต็อก = กำไรผิด (คำสั่งพี่ฆัง 2026-12-17 ห้าม bypass) |
| 7 | **Waiter role มี drift** | repo FNB มี migration `mbs_fnb_add_waiter_role` แต่ prod DB (ตรวจ 2026-11-22) ยังเป็น `admin,kitchen,cashier` — ใช้ user U07 ได้เฉพาะหลัง apply migration + GRANT แล้ว; ถ้า enum ขาดให้ข้าม role นี้ก่อน (โค้ด `lib/staff-accounts.ts` มี guard อยู่แล้ว) |
| 8 | **ห้ามเขียนลง DB จริง/retained** | งาน seed แบบเขียนให้ใช้ isolated disposable test DB · ห้ามคัดลอกชุดนี้เข้า production database โดยไม่มีคำสั่งเจ้าของ |
| 9 | **20 user ถาวร vs 5 signup** | ข้อ 4 = credential ถาวรสำหรับพรีเซนต์/QA **ห้ามลบ** · ข้อ 5 = account สำหรับทดสอบสมัครสมาชิก **ลบทิ้งได้เลยหลังเทสต์** ห้ามนำมาปนกับ 20 ตัวแรก |
| 10 | **เลขผู้เสียภาษี (TIN)** | ดูข้อ 8 — เลขจำลอง 13 หลักผ่าน checksum สำหรับ 3 บริษัท + 15 เฟรนชาย + 10 standalone · ใช้ทดสอบใบกำกับภาษี/VAT 7%/ภ.ง.ด. 53; **ไม่ใช่เลขจริง** |

### Plan ตาราง (DB mapping — ใช้ค้นหาได้ทันที)

| ระบบ | Repo | ตาราง/prefix | ใช้กับ |
|---|---|---|---|
| Core (Accounting Hub) | `Micro-Business-Suite` | `companies`, `users`, `groups`, `user_groups`, `group_permissions`, `shops` | ข้อ 1, user U01–U03 |
| FNB | `Micro-Business-FNB` | `mbs_fnb_shops`, `mbs_fnb_users`, `mbs_fnb_products`, `mbs_fnb_recipes`, `mbs_fnb_orders` | ข้อ 2/3, user U04–U07, สินค้า 6.1–6.2 |
| Hotel | `Micro-Business-Hotel` | `mbs_hotel_shops`, `mbs_hotel_users`, `mbs_hotel_rooms`, `mbs_hotel_bookings` | user U08–U10, สินค้า 6.5 |
| Rental | `Micro-Business-Rental` | `mbs_rental_shops`, `mbs_rental_users`, `mbs_rental_assets`, `mbs_rental_contracts` | user U11–U12, สินค้า 6.6 |
| Retail | `Micro-Business-Retail` | `mbs_retail_shops`, `mbs_retail_users`, `mbs_retail_products`, `mbs_retail_stock_movements` | user U13–U14, U20, สินค้า 6.3 |
| Pharmacy | `Micro-Business-Pharmacy` | `mbs_pharmacy_shops`, `mbs_pharmacy_users`, `mbs_pharmacy_products`, `mbs_pharmacy_stock_batches` | user U15–U17, สินค้า 6.4 |
| Service | `Micro-Business-Service` | `mbs_service_shops`, `mbs_service_users`, `mbs_service_products`, `mbs_service_orders` | user U18, สินค้า 6.7 |
| Admin (MBA) | `Micro-Business-Admin` | อ่าน users/groups/companies แบบ read-only (License authority = ด่านยืนยันโดยมนุษย์ที่ MBA) | user U01–U03 |

---

## 1. บริษัทตัวอย่าง — 3 บริษัท ( domain `example.test` )

> 3 บริษัททำธุรกิจแตกต่างกันชัดเจน · แต่ละบริษัทมี **5 ร้านเฟรนชาย** (ข้อ 2)
> `ref_id` คือรหัสอ้างอิงในเอกสารนี้ — **ไม่ใช่ `companies.id` จริง** ที่ DB จะกำหนดให้

| ref_id | ชื่อบริษัท | ธุรกิจหลัก | business_type | domain | plan แนะนำ | max_users | status | โมดูลที่ใช้ | หมายเหตุ |
|---|---|---|---|---|---|---|---|---|---|
| `EX-CO-01` | Example Food & Beverage Group Co., Ltd. | อาหารและเครื่องดื่ม (ร้านอาหาร + คาเฟ่) | `restaurant`, `cafe` | `exa.example.test` | `pro` (trial 30 วัน) | 100 | active | FNB ×5 | แฟรนชายร้านข้าว 3 + คาเฟ่ 2 |
| `EX-CO-02` | Example Stay & Living Group Co., Ltd. | ที่พักและการให้เช่า (โรงแรม + เช่าอุปกรณ์) | `hotel`, `rental` | `exb.example.test` | `pro` | 100 | active | Hotel ×3, Rental ×2 | กลุ่มธุรกิจที่พัก/พื้นที่/ทรัพย์สิน |
| `EX-CO-03` | Example Daily Care Group Co., Ltd. | ค้าปลีกและสุขภาพ (มินิมาร์ท + ร้านยา) | `retail`, `pharmacy` | `exc.example.test` | `pro` | 100 | active | Retail ×3, Pharmacy ×2 | ต้องทดสอบ GPP/DrugClass ในร้านยา |

---

## 2. ร้านเฟรนชายลูกข่าย — 15 ร้าน (บริษัทละ 5)

| # | shop_code | ชื่อร้าน | บริษัท | โมดูล | ประเภทธุรกิจ | shop_type (FNB) | owner_email | plan / status | หมายเหตุ |
|---|---|---|---|---|---|---|---|---|---|
| F01 | `RFAABC` | EXA ข้าวดี สาขาลาดพร้าว | `EX-CO-01` | FNB | ร้านอาหารข้าว | `rice` | `owner.fnb@exa.example.test` | pro / active | ร้านหลัก ทดสอบ KOT + สูตร + ปิดวัน |
| F02 | `RFABDE` | EXA ข้าวดี สาขาอ019 | `EX-CO-01` | FNB | ร้านอาหารข้าว | `rice` | `owner.fnb@exa.example.test` | pro / active | ทดสอบคิว/QR หลายสาขา |
| F03 | `RFACFG` | EXA อร่อยสาย สาขาสุขุมวิท | `EX-CO-01` | FNB | ร้านอาหารข้าว | `rice` | `owner.fnb@exa.example.test` | pro / active | ทดสอบ bill merge หลายโต๊ะ |
| F04 | `RFADHJ` | EXA กาแฟดี สาขาทรงสี่ | `EX-CO-01` | FNB | คาเฟ่ | `coffee` | `owner.fnb@exa.example.test` | pro / active | ทดสอบ shop_type=coffee + เครื่องดื่ม |
| F05 | `RFAEKM` | EXA กาแฟดี สาขาราชเทวี 경험 | `EX-CO-01` | FNB | คาเฟ่ | `coffee` | `owner.fnb@exa.example.test` | trial / active | ทดสอบหมดอายุ trial |
| H01 | `RHABAA` | EXB Stay โรงแรมสี่Šík | `EX-CO-02` | Hotel | โรงแรม | — | `owner.hotel@exb.example.test` | pro / active | ทดสอบห้อง + check-in/out |
| H02 | `RHABBB` | EXB Stay โรงแรมแม่น้ำ | `EX-CO-02` | Hotel | โรงแรม | — | `owner.hotel@exb.example.test` | pro / active | ทดสอบ booking ทับกัน |
| H03 | `RHABCC` | EXB Stay โรงแรมสนามบิน | `EX-CO-02` | Hotel | โรงแรม | — | `owner.hotel@exb.example.test` | pro / active | ทดสอบ housekeeping |
| R01 | `RRBCAA` | EXB Rent เช่าอุปกรณ์ ออกการ | `EX-CO-02` | Rental | ให้เช่า | — | `owner.rental@exb.example.test` | pro / active | ทดสอบสัญญา/ค่าเช่า/ซ่อม |
| R02 | `RRBCBB` | EXB Rent เช่าพื้นที่ ชลบุรี | `EX-CO-02` | Rental | ให้เช่า | — | `owner.rental@exb.example.test` | pro / active | ทดสอบใบแจ้งค่าเช่า |
| T01 | `RTCCAA` | EXC มินิมาร์ท สาขาตลาดนัด | `EX-CO-03` | Retail | ค้าปลีก | — | `owner.retail@exc.example.test` | pro / active | ทดสอบ POS + ตัดสต็อก |
| T02 | `RTCCBB` | EXC มินิมาร์ท สาขาหมู่บ้าน | `EX-CO-03` | Retail | ค้าปลีก | — | `owner.retail@exc.example.test` | pro / active | ทดสอบโปรโมชัน |
| T03 | `RTCCDD` | EXC มินิมาร์ท สาขามหาวิทยาลัย | `EX-CO-03` | Retail | ค้าปลีก | — | `owner.retail@exc.example.test` | pro / active | ทดสอบคืนสินค้า |
| P01 | `RPCDAA` | EXC ยาดี สาขาโรงพยาบาล | `EX-CO-03` | Pharmacy | ร้านยา | — | `owner.pharm@exc.example.test` | pro / active | ทดสอบ GPP/ล็อตยา/ใบสั่ง |
| P02 | `RPCDBB` | EXC ยาดี สาขาชุมชน | `EX-CO-03` | Pharmacy | ร้านยา | — | `owner.pharm@exc.example.test` | pro / active | ทดสอบยาใกล้หมดอายุ |

> หมายเหตุ: ชื่อร้านบางตัวมีอักขระพิเศษ/สลับภาษาเพื่อให้ทดสอบ Unicode + input validation ได้ด้วย ตั้งใจให้เป็นข้อมูลทดสอบ ไม่ใช่ typo

---

## 3. ร้านแบบ Standalone — 10 ร้าน (ไม่สังกัดบริษัท · `core_company_id = null`)

> ทำธุรกิจ **ซ้ำบ้าง ไม่ซ้ำบ้าง** เพื่อทดสอบทั้งกรณี duplicate business type และ business type ที่ไม่มีในแฟรนชาย (Service)

| # | shop_code | ชื่อร้าน | โมดูล | ประเภทธุรกิจ | ซ้ำ/ไม่ซ้ำกับแฟรนชาย | owner_email | status | หมายเหตุ |
|---|---|---|---|---|---|---|---|---|
| S01 | `RFUAAA` | ร้านข้าวป้าสมัย standalone | FNB | ร้านอาหารข้าว (`rice`) | ซ้ำ (EXA) | `owner.fnb.standalone@exu.example.test` | active | ทดสอบ registration ใหม่ + license แยก |
| S02 | `RFUBBB` | กาแฟวันใหม่ standalone | FNB | คาเฟ่ (`coffee`) | ซ้ำ (EXA) | `owner.fnb.standalone@exu.example.test` | active | ทดสอบ coffee type แบบไม่ผูกบริษัท |
| S03 | `RFUCCC` | ร้านอาหารสามัญ standalone | FNB | ร้านอาหารข้าว (`rice`) | ซ้ำ (EXA) | `owner.fnb.standalone@exu.example.test` | trial | ทดสอบ trial expiry |
| S04 | `RTUAAA` | มินิมาร์ทเจ้าสัว standalone | Retail | ค้าปลีก | ซ้ำ (EXC) | `owner.retail.standalone@exu.example.test` | active | ทดสอบ shared email + shopCode |
| S05 | `RTUBBB` | ร้านค้าสะดวกซื้อ สายเหนือ | Retail | ค้าปลีก | ซ้ำ (EXC) | `owner.retail.standalone@exu.example.test` | active | ทดสอบ sku/barcode |
| S06 | `RPUAAA` | ยาไทยดี standalone | Pharmacy | ร้านยา | ซ้ำ (EXC) | `owner.pharm@exc.example.test` | active | ทดสอบ portal=owner แบบ standalone |
| S07 | `RHUAAA` | ที่พักครู standalone | Hotel | โรงแรม/ที่พัก | ซ้ำ (EXB) | `owner.hotel@exb.example.test` | active | ทดสอบ host 1 ห้อง |
| S08 | `RRUAAA` | เช่าอุปกรณ์ จำเป็น standalone | Rental | ให้เช่า | ซ้ำ (EXB) | `owner.rental@exb.example.test` | active | ทดสอบสัญญารายวัน |
| S09 | `RSUAAA` | บริการบ้านสะอาด standalone | Service | บริการทำความสะอาด | **ไม่ซ้ำ** (มีแค่ standalone) | `owner.service@exu.example.test` | active | ทดสอบ service order + Bridge key |
| S10 | `RSUBBB` | บริการซ่อมแอร์ standalone | Service | บริการซ่อมบำรุง | **ไม่ซ้ำ** (มีแค่ standalone) | `owner.service@exu.example.test` | active | ทดสอบ ticket/status/ช่าง |

---

## 4. User account + password ถาวร — 20 user (ใช้พรีเซนต์ลูกค้า · **ห้ามลบ**)

> **รหัสผ่านแต่ละตัวไม่ซ้ำกัน** · รูปแบบ `Test@EX26<NN>` (11 ตัว มีพิมพ์ใหญ่/เล็ก/ตัวเลข/สัญลักษณ์)
> **วิธีล็อกอิน:** Core ใช้ email+password · 6 module ใช้ JSON + `shopCode` · Pharmacy เพิ่ม `portal`

| # | Email | Password | ชื่อ | ระบบ | Role | สังกัด | shopCode | บริบทหน้าที่ / ใช้ทดสอบอะไร |
|---|---|---|---|---|---|---|---|---|
| U01 | `superadmin@exa.example.test` | `Test@EX2601` | ฌอน ผู้ดูแลระบบ | Core / MBA | `superadmin` | `EX-CO-01` | — | สิทธิ์สูงสุด: /admin, จัดการ group/permission, ดู license, ตั้งค่าระบบ, สร้าง/ลบ company |
| U02 | `admin.core@exa.example.test` | `Test@EX2602` | ผู้จัดการบริษัท EXA | Core | `admin` | `EX-CO-01` | — | จัดการสมาชิก/contact/company settings ภายใต้บริษัทตัวเอง; ทดสอบขอบเขต admin |
| U03 | `user.core@exa.example.test` | `Test@EX2603` | พนักงานทั่วไป EXA | Core | `user` | `EX-CO-01` | — | ทดสอบหน้าที่ member ธรรมดาเห็นได้/หน้า admin ต้องถูกปฏิเสธ 403 |
| U04 | `owner.fnb@exa.example.test` | `Test@EX2604` | เจ้าของร้าน EXA | FNB | `admin` | `EX-CO-01` | `RFAABC` | ตั้งค่าเมนู+สูตร โต๊ะ VAT ปิดวัน ดูกำไรขั้นต้น/รายงาน |
| U05 | `kitchen.fnb@exa.example.test` | `Test@EX2605` | พนักงานครัว EXA | FNB | `kitchen` | `EX-CO-01` | `RFAABC` | หน้าครัว/KOT: รับออเดอร์ → preparing → ready → served |
| U06 | `cashier.fnb@exa.example.test` | `Test@EX2606` | แคชเชียร์ EXA | FNB | `cashier` | `EX-CO-01` | `RFAABC` | รับ order หน้าร้าน/takeaway รับเงิน cash/card/qr ออกใบเสร็จ |
| U07 | `waiter.fnb@exa.example.test` | `Test@EX2607` | พนักงานเสิร์ฟ EXA | FNB | `waiter` | `EX-CO-01` | `RFAABC` | สร้างออเดอร์หน้าโต๊ะ/QR ย้ายโต๊ะ ⚠️ ต้อง apply migration waiter ก่อนใช้จริง (ข้อ 0.7) |
| U08 | `owner.hotel@exb.example.test` | `Test@EX2608` | เจ้าของโรงแรม EXB | Hotel | `admin` | `EX-CO-02` | `RHABAA` | จัดการห้อง/ราคา/การจอง/check-in-out/รายงาน |
| U09 | `kitchen.hotel@exb.example.test` | `Test@EX2609` | ครัว/เตรียมบริการ EXB | Hotel | `kitchen` | `EX-CO-02` | `RHABAA` | รับงานครัวของโรงแรม (role จริง `kitchen` ตาม enum) |
| U10 | `cashier.hotel@exb.example.test` | `Test@EX2610` | พนักงานต้อนรับ/แคชเชียร์ | Hotel | `cashier` | `EX-CO-02` | `RHABAA` | check-in/out รับชำระ อัปเดต housekeeping |
| U11 | `owner.rental@exb.example.test` | `Test@EX2611` | เจ้าของธุรกิจเช่า EXB | Rental | `admin` | `EX-CO-02` | `RRBCAA` | ทรัพย์สิน/สัญญาเช่า/ค่าเช่า/รายงาน |
| U12 | `staff.rental@exb.example.test` | `Test@EX2612` | พนักงานเช่า EXB | Rental | `cashier` | `EX-CO-02` | `RRBCAA` | บันทึกค่าเช่า ซ่อมบำรุง รับเงิน (enum มี admin/kitchen/cashier) |
| U13 | `owner.retail@exc.example.test` | `Test@EX2613` | เจ้าของมินิมาร์ท EXC | Retail | `admin` | `EX-CO-03` | `RTCCAA` | สต็อก/หมวดหมู่/โปรโมชัน/รายงานยอดขาย |
| U14 | `staff.retail@exc.example.test` | `Test@EX2614` | พนักงานขาย EXC | Retail | `staff` | `EX-CO-03` | `RTCCAA` | POS checkout ตัดสต็อก คืนสินค้า (enum มี admin/staff) |
| U15 | `owner.pharm@exc.example.test` | `Test@EX2615` | เภสัชกรเจ้าของร้านยา | Pharmacy | `admin` | `EX-CO-03` | `RPCDAA` | `portal=owner` — GPP ข้อมูลยา/ล็อต/วันหมดอายุ/ใบสั่ง/อุณหภูมิ |
| U16 | `pharmacist@exc.example.test` | `Test@EX2616` | เภสัชกรจ่ายยา | Pharmacy | `pharmacist` | `EX-CO-03` | `RPCDAA` | `portal=staff` — จ่ายยาตามใบสั่ง ตรวจยาอันตราย/จิตเวช บันทึก ResponseEntity |
| U17 | `cashier.pharm@exc.example.test` | `Test@EX2617` | แคชเชียร์ร้านยา | Pharmacy | `cashier` | `EX-CO-03` | `RPCDAA` | `portal=staff` — รับเงิน ออกบิล ค้นหาสินค้า/ล็อต |
| U18 | `owner.service@exu.example.test` | `Test@EX2618` | เจ้าของธุรกิจบริการ | Service | `admin` | — (standalone) | `RSUAAA` | บริการ/ค่าบริการ/ticket/Bridge key (enum มีเฉพาะ `admin`) |
| U19 | `owner.fnb.standalone@exu.example.test` | `Test@EX2619` | เจ้าของร้านอาหาร standalone | FNB | `admin` | — (standalone) | `RFUAAA` | ทดสอบ `core_company_id=null` + license แยก + register ใหม่ |
| U20 | `owner.retail.standalone@exu.example.test` | `Test@EX2620` | เจ้าของร้านค้า standalone | Retail | `admin` | — (standalone) | `RTUAAA` | ทดสอบ shared email+shopCode, standalone license, ตัดสต็อก |

**หมายเหตุเพิ่มเติมสำหรับ AI/QA**

- 20 บัญชีนี้คือ **บัญชีกลาง** ใช้ได้กับทุกโมดูลที่ role ตรงกัน (ไม่มี SSO → ต้อง login แยกแต่ละแอป)
- ถ้าต้องการทดสอบ role ที่ไม่มีอยู่ (เช่น housekeeping) ให้ใช้ role ใกล้เคียงที่ enum รองรับ แล้วระบุบริบทใน record แทนการเพิ่ม role ใหม่เอง
-  credentials ชุดเดิมใน `Developer-Team/README.md` ยังใช้ได้ตามที่ระบุไว้ที่นั่น — **ไฟล์นี้เป็นชุดกลางใหม่ที่ใช้คู่กันได้ ไม่ไปลบ/แก้ของเดิม**

---

## 5. Account สำหรับทดสอบสมัครสมาชิก — 5 account (**สร้างแล้วลบทิ้งได้**)

> แยกขาดจาก 20 user ข้อ 4 โดยสิ้นเชิง · ใช้ทดสอบ `/api/register` + validation + edge case
> รหัสผ่านรูปแบบ `Signup@EX26<NN>` · **ลบได้ทันทีหลังเทสต์** (เป็นข้อมูลทดสอบ 100%)

| # | Email | Password | โมดูลเป้าหมาย | สถานการณ์ทดสอบ | ผลที่คาดหวัง | หมายเหตุ |
|---|---|---|---|---|---|---|
| SG01 | `signup.happy@signup.example.test` | `Signup@EX2601` | FNB | สมัครสำเร็จตั้งแต่ต้นจนจบ กรอกครบ + ยอมรับ terms | สำเร็จ ได้ `shopCode` ใหม่ (R+6) และ login ได้ | ใช้เป็น happy path หลัก |
| SG02 | `signup.duplicate@signup.example.test` | `Signup@EX2602` | FNB | ใช้ email ซ้ำกับ SG01 | ถูกปฏิเสธ (email ซ้ำ) — ห้ามสร้าง shop ใหม่ | ทดสอบ unique constraint |
| SG03 | `signup.weakpass@signup.example.test` | `Signup@EX2603` | Retail | รหัสผ่านสั้น/ไม่มีอักขระพิเศษ | ถูกปฏิเสธด้วย validation error | อาจไม่ต้องสร้าง account จริง |
| SG04 | `signup.nocode@signup.example.test` | `Signup@EX2604` | Hotel | ใช้ shared email แล้วไม่ใส่ `shopCode` ตอน login | `400 SHOP_CODE_REQUIRED` | ทดสอบ tenant-policy |
| SG05 | `signup.pharmacy@signup.example.test` | `Signup@EX2605` | Pharmacy | สมัครร้านยาแล้ว login ไม่ใส่ `portal` | 400 ก่อน → ใส่ `portal=owner` ได้ 200 | ทดสอบ login-portal |

---

## 6. สินค้า / ผลิตภัณฑ์ — 50 รายการ (ครอบทุกกิจการ)

> แบ่งตาม **หมวดหมู่ธุรกิจ** · ราคาเป็น **บาท (THB)** · ทุก SKU เป็นตัวอย่างทดสอบ
> FNB: ต้องมี **recipe** ก่อนขาย · Pharmacy: ต้องมี **DrugClass + ล็อต/วันหมดอายุ** · Hotel/Rental/Service: ราคาต่อหน่วยตามหมายเหตุ

### 6.1 FNB — อาหารข้าว / ร้านอาหาร (`shop_type = rice`) — 10 รายการ

| SKU | ชื่อเมนู | หมวด | หน่วย | ราคา | สูตร | หมายเหตุ |
|---|---|---|---|---|---|---|
| `EX-FNB-R-001` | ข้าวผัดไข่ | อาหารจานเดียว | จาน | 55 | มี ✅ | ทดสอบingredient ตัดสต็อก |
| `EX-FNB-R-002` | ข้าวหมกไก่ | อาหารจานเดียว | จาน | 65 | มี ✅ | ทดสอบสูตรหลายวัตถุดิบ |
| `EX-FNB-R-003` | ผัดไทยไข่ | อาหารจานเดียว | จาน | 70 | มี ✅ | ทดสอบ option (ไม่ใส่ถั่ว) |
| `EX-FNB-R-004` | ข้าวแกงเขียวหวานไก่ | แกง/ข้าวราด | จาน | 79 | มี ✅ | ทดสอบ cost/gross profit |
| `EX-FNB-R-005` | ข้าวต้มหมู | อาหารจานเดียว | ชาม | 45 | มี ✅ | ทดสอบราคาDecimal |
| `EX-FNB-R-006` | ผัดพริกแกงหมู | อาหารจานเดียว | จาน | 75 | มี ✅ | ทดสอบ recipe yield |
| `EX-FNB-R-007` | ข้าวหน้าเป็ด | อาหารจานเดียว | จาน | 89 | มี ✅ | ทดสอบ menu inactive |
| `EX-FNB-R-008` | ต้มยำกุ้งข้าวสวย | แกง/ข้าวราด | ชุด | 99 | มี ✅ | ทดสอบ order takeaway |
| `EX-FNB-R-009` | ข้าวผัดอเมริกัน | อาหารจานเดียว | จาน | 69 | มี ✅ | ทดสอบ QR order |
| `EX-FNB-R-010` | แกงจิกปลาดุก | แกง/ข้าวราด | ชาม | 85 | มี ✅ | ทดสอบ ingredient restore |

### 6.2 FNB — กาแฟ / เครื่องดื่ม (`shop_type = coffee`) — 8 รายการ

| SKU | ชื่อเมนู | หมวด | หน่วย | ราคา | สูตร | หมายเหตุ |
|---|---|---|---|---|---|---|
| `EX-FNB-C-001` | เอสเพรสโซ่ | กาแฟ | แก้ว | 35 | มี ✅ | ทดสอบ shot count |
| `EX-FNB-C-002` | อเมริกาโน | กาแฟ | แก้ว | 45 | มี ✅ | ทดสอบ option ร้อน/เย็น |
| `EX-FNB-C-003` | ลาเต้ | กาแฟนม | แก้ว | 55 | มี ✅ | ทดสอบนมทางเลือก |
| `EX-FNB-C-004` | คาปูชิโน | กาแฟนม | แก้ว | 55 | มี ✅ | ทดสอบ option เพิ่มช็อต |
| `EX-FNB-C-005` | มัจฉะลาเต้ | เครื่องดื่มอื่น | แก้ว | 65 | มี ✅ | ทดสอบ ingredient ผงมัจฉะ |
| `EX-FNB-C-006` | ชาไทย | เครื่องดื่มอื่น | แก้ว | 45 | มี ✅ | ทดสอบ sweetness option |
| `EX-FNB-C-007` | น้ำส้มคั้นสด | เครื่องดื่มอื่น | แก้ว | 55 | มี ✅ | ทดสอบสต็อกวัตถุดิบสด |
| `EX-FNB-C-008` | เค้กช็อกโกแลต | ของหวาน | ชิ้น | 65 | มี ✅ | ทดสอบขายคู่เครื่องดื่ม |

### 6.3 Retail — สินค้าค้าปลีก — 8 รายการ

| SKU | ชื่อสินค้า | หมวด | หน่วย | ราคา | สถานะ | หมายเหตุ |
|---|---|---|---|---|---|---|
| `EX-RT-001` | น้ำดื่ม 500 มล. | เครื่องดื่ม | ขวด | 10 | active | ทดสอบ barcode |
| `EX-RT-002` | ข้าวสาร 5 กก. | ของแห้ง | ถุง | 165 | active | ทดสอบ stock receive |
| `EX-RT-003` | น้ำมันพืช 1 ลิตร | ของแห้ง | ขวด | 75 | active | ทดสอบ minStock |
| `EX-RT-004` | ไข่ไก่กล่อง 10 ฟอง | อาหารสด | กล่อง | 95 | active | ทดสอบ damage/write-off |
| `EX-RT-005` | นมสด 1 ลิตร | อาหารสด | กล่อง | 65 | active | ทดสอบ expiry |
| `EX-RT-006` | ขนมปังไส้หมูหยอง | เบเกอรี่ | แผ่น | 35 | active | ทดสอบ promotion |
| `EX-RT-007` | สบู่เหลว 500 มล. | ใช้ส่วนตัว | ขวด | 89 | active | ทดสอบคืนสินค้า |
| `EX-RT-008` | กระดาษชำระ 4 ม้วน | ใช้ในบ้าน | ห่อ | 69 | active | ทดสอบสต็อกติดลบ |

### 6.4 Pharmacy — ยา/เวชภัณฑ์ (GPP) — 8 รายการ

| SKU | ชื่อสินค้า | หมวด | DrugClass | หน่วย | ราคา | หมายเหตุ |
|---|---|---|---|---|---|---|
| `EX-PH-001` | พาราเซตามอล 500 มก. | ยาแก้ปวด/ลดไข้ | `general_preparation` | เม็ด | 20 | ทดสอบล็อต + วันหมดอายุ |
| `EX-PH-002` | ไอบูโปรเฟน 200 มก. | ยาแก้ปวด/ลดไข้ | `general_preparation` | เม็ด | 25 | ทดสอบ dispense |
| `EX-PH-003` | Cetirizine 10 มก. | ยาแก้แพ้ | `general_preparation` | เม็ด | 30 | ทดสอบใบสั่ง |
| `EX-PH-004` | วิตามินซี 1000 มก. | อาหารเสริม | `non_medicine` | เม็ด | 120 | ทดสอบแยกยา/ไม่ใช่ยา |
| `EX-PH-005` | ยาขี้ผึ้งสมานแผล | ยาใช้ภายนอก | `packaged` | หลอด | 45 | ทดสอบ packaged |
| `EX-PH-006` | Metformin 500 มก. |ยาเบาหวาน | `dangerous` | เม็ด | 60 | ทดสอบยาอันตราย + เภสัชกรจ่าย |
| `EX-PH-007` | ชุดตรวจ ATK | เวชภัณฑ์ | `non_medicine` | ชุด | 150 | ทดสอบ adjust/expiry writeoff |
| `EX-PH-008` | ยาหยอดตาไร้สารกันบูด | ยาใช้เฉพาะที่ | `packaged` | ขวด | 180 | ทดสอบ temperature log |

### 6.5 Hotel — ห้อง/บริการโรงแรม — 6 รายการ

| SKU | ชื่อรายการ | หมวด | หน่วย | ราคา | หมายเหตุ |
|---|---|---|---|---|---|
| `EX-HT-001` | ห้อง Standard | ห้องพัก | คืน | 1,200 | ทดสอบ booking/z availability |
| `EX-HT-002` | ห้อง Deluxe | ห้องพัก | คืน | 1,800 | ทดสอบราคาตามวัน |
| `EX-HT-003` | ห้อง Suite | ห้องพัก | คืน | 3,200 | ทดสอบ check-in/out |
| `EX-HT-004` | ห้อง Family | ห้องพัก | คืน | 2,400 | ทดสอบ housekeeping status |
| `EX-HT-005` | อาหารเช้า (ต่อคน) | บริการเพิ่ม | คน | 250 | ทดสอบ order เพิ่มใน booking |
| `EX-HT-006` | ทำความสะอาดเพิ่ม | บริการเพิ่ม | ครั้ง | 300 | ทดสอบ charge เพิ่ม |

### 6.6 Rental — สินค้า/ทรัพย์สินให้เช่า — 5 รายการ

| SKU | ชื่อรายการ | หมวด | หน่วย | ราคา | หมายเหตุ |
|---|---|---|---|---|---|
| `EX-RN-001` | โต๊ะทำงานให้เช่า | อุปกรณ์สำนักงาน | วัน | 150 | ทดสอบสัญญารายวัน |
| `EX-RN-002` | ห้องประชุม | พื้นที่ | ชม. | 300 | ทดสอบจองทับกัน |
| `EX-RN-003` | เครื่องโปรเจคเตอร์ | อุปกรณ์อิเล็กทรอนิกส์ | วัน | 500 | ทดสอบค่ามัดจำ |
| `EX-RN-004` | จักรยานให้เช่า | อุปกรณ์สันทนาการ | วัน | 200 | ทดสอบซ่อมบำรุง/ของเสียหาย |
| `EX-RN-005` | พื้นที่จัดงาน | พื้นที่ | วัน | 2,500 | ทดสอบใบแจ้งค่าเช่า |

### 6.7 Service — แพ็กเกจบริการ — 5 รายการ

| SKU | ชื่อรายการ | หมวด | หน่วย | ราคา | หมายเหตุ |
|---|---|---|---|---|---|
| `EX-SV-001` | ทำความสะอาดบ้าน | บริการทั่วไป | ครั้ง | 800 | ทดสอบ ticket → paid |
| `EX-SV-002` | ซ่อมแอร์ | ซ่อมบำรุง | ครั้ง | 1,500 | ทดสอบ assign ช่าง |
| `EX-SV-003` | สอนพิเศษ | บริการวิชาการ | ชม. | 400 | ทดสอบ ticket รายชั่วโมง |
| `EX-SV-004` | ตัดเย็บเสื้อผ้า | บริการเฉพาะทาง | ชิ้น | 350 | ทดสอบ status หลายขั้น |
| `EX-SV-005` | รับส่งเอกสาร | บริการทั่วไป | ครั้ง | 200 | ทดสอบยกเลิกticket |

**สรุปจำนวนสินค้า:** 10 + 8 + 8 + 8 + 6 + 5 + 5 = **50 รายการครบ**

---

## 7. Checklist สำหรับ AI ที่จะใช้งานชุดข้อมูลนี้

- [ ] อ่านประกาศข้อ ⛔ ด้านบน — ยืนยันว่าเป็นข้อมูลทดสอบ ลบ/แก้ได้ทันที
- [ ] เลือก company/shop/user ให้ตรงกับโมดูลที่กำลังเทสต์ (ดูตาราง Plan map ในข้อ 0)
- [ ] ใช้ `shopCode` จากตารางสำหรับ login 6 module (ห้ามใช้ reference ID `EX-CO-xx`)
- [ ] Pharmacy ส่ง `portal` ทุกครั้ง; FNB ใส่ recipe ทุกเมนูก่อนขาย
- [ ] 20 user = ถาวร (พรีเซนต์) · 5 signup = ลบทิ้งได้ อย่าปนกัน
- [ ] หลังสร้าง/ลบข้อมูลจริงใน isolated test DB → บันทึกผลลง `Developer-Team/dev-queue/qa-<วันที่>/` ตามกฎ MBSuite
- [ ] ถ้าแก้โค้ด/route/schema ต้องอัปเดตไฟล์นี้ให้ตรงกันด้วย (Anti-Drift) แล้ว `git commit` local (ห้าม push)

---

## 8. เลขผู้เสียภาษีสำหรับทดสอบ (TIN — ข้อมูลจำลอง 100%)

> **⛔ เลขด้านล่างเป็นเลขจำลองทั้งหมด** ไม่ใช่เลขประจำตัวผู้เสียภาษีของนิติบุคคล/ร้านค้าใดในโลกความเป็นจริง · ใช้สำหรับกรอกฟอร์ม ออกใบกำกับภาษีทดสอบ ภ.ง.ด. 53/ภ.ง.ด. 3 และทดสอบหักภาษี ณ ที่จ่ายเท่านั้น
> **รูปแบบ:** 13 หลัก เขียนแสดงผลเป็น `X-XXXX-XXXXX-XX-X` (เก็บใน DB เป็นสตริง 13 ตัวติดกัน เช่น `9900000000015`)
> **checksum:** คำนวณด้วยสูตร checksum มาตรฐานไทย (น้ำหนัก 1–12 หลักแรก → `(11 − (ผลรวม mod 11)) mod 10`) ผ่านทั้ง 28 เลข — ถ้าระบบเพิ่ม validate ภายหลังยังใช้ได้
> **ตำแหน่งในระบบ:** `companies.tax_id` (Core) · `company_settings.tax_id` (settings บริษัท) · `contacts.tax_id` (คู่ค้า) · ค่าเริ่มต้นของระบบคือ `0000000000000`

### 8.1 บริษัทตัวอย่าง — 3 เลข

| ref_id | บริษัท | TIN (แสดงผล) | TIN (เก็บใน DB) | ใช้ทดสอบ |
|---|---|---|---|---|
| `EX-CO-01` | Example Food & Beverage Group Co., Ltd. | `9-9000-00000-01-5` | `9900000000015` | ใบกำกับภาษี/VAT 7%/รายงานภาษีขายของ Core |
| `EX-CO-02` | Example Stay & Living Group Co., Ltd. | `9-9000-00000-02-4` | `9900000000024` | ภ.ง.ด. 53 หัก ณ ที่จ่าย 3% / คู่ค้า vendor |
| `EX-CO-03` | Example Daily Care Group Co., Ltd. | `9-9000-00000-03-3` | `9900000000033` | ใบแจ้งหนี้/Receipt/ยอดขายรวมข้ามmodule |

### 8.2 ร้านเฟรนชายทั้งหมด — 15 เลข

| # | shop_code | ชื่อร้าน | บริษัท | TIN (แสดงผล) | TIN (เก็บใน DB) |
|---|---|---|---|---|---|
| F01 | `RFAABC` | EXA ข้าวดี สาขาลาดพร้าว | `EX-CO-01` | `9-9100-00000-01-2` | `9910000000012` |
| F02 | `RFABDE` | EXA ข้าวดี สาขาอ019 | `EX-CO-01` | `9-9100-00000-02-1` | `9910000000021` |
| F03 | `RFACFG` | EXA อร่อยสาย สาขาสุขุมวิท | `EX-CO-01` | `9-9100-00000-03-1` | `9910000000031` |
| F04 | `RFADHJ` | EXA กาแฟดี สาขาทรงสี่ | `EX-CO-01` | `9-9100-00000-04-0` | `9910000000040` |
| F05 | `RFAEKM` | EXA กาแฟดี สาขาราชเทวี เกิด | `EX-CO-01` | `9-9100-00000-05-9` | `9910000000059` |
| H01 | `RHABAA` | EXB Stay โรงแรมสี่Šík | `EX-CO-02` | `9-9100-00000-06-8` | `9910000000068` |
| H02 | `RHABBB` | EXB Stay โรงแรมแม่น้ำ | `EX-CO-02` | `9-9100-00000-07-7` | `9910000000077` |
| H03 | `RHABCC` | EXB Stay โรงแรมสนามบิน | `EX-CO-02` | `9-9100-00000-08-6` | `9910000000086` |
| R01 | `RRBCAA` | EXB Rent เช่าอุปกรณ์ ออกการ | `EX-CO-02` | `9-9100-00000-09-5` | `9910000000095` |
| R02 | `RRBCBB` | EXB Rent เช่าพื้นที่ ชลบุรี | `EX-CO-02` | `9-9100-00000-10-3` | `9910000000103` |
| T01 | `RTCCAA` | EXC มินิมาร์ท สาขาตลาดนัด | `EX-CO-03` | `9-9100-00000-11-2` | `9910000000112` |
| T02 | `RTCCBB` | EXC มินิมาร์ท สาขาหมู่บ้าน | `EX-CO-03` | `9-9100-00000-12-1` | `9910000000121` |
| T03 | `RTCCDD` | EXC มินิมาร์ท สาขามหาวิทยาลัย | `EX-CO-03` | `9-9100-00000-13-1` | `9910000000131` |
| P01 | `RPCDAA` | EXC ยาดี สาขาโรงพยาบาล | `EX-CO-03` | `9-9100-00000-14-0` | `9910000000140` |
| P02 | `RPCDBB` | EXC ยาดี สาขาชุมชน | `EX-CO-03` | `9-9100-00000-15-9` | `9910000000159` |

### 8.3 ร้าน standalone — 10 เลข (เพิ่มเพื่อความสม่ำเสมอของชุดข้อมูล)

| # | shop_code | ชื่อร้าน | TIN (แสดงผล) | TIN (เก็บใน DB) |
|---|---|---|---|---|
| S01 | `RFUAAA` | ร้านข้าวป้าสมัย standalone | `9-9200-00000-01-0` | `9920000000010` |
| S02 | `RFUBBB` | กาแฟวันใหม่ standalone | `9-9200-00000-02-9` | `9920000000029` |
| S03 | `RFUCCC` | ร้านอาหารสามัญ standalone | `9-9200-00000-03-8` | `9920000000038` |
| S04 | `RTUAAA` | มินิมาร์ทเจ้าสัว standalone | `9-9200-00000-04-7` | `9920000000047` |
| S05 | `RTUBBB` | ร้านค้าสะดวกซื้อ สายเหนือ | `9-9200-00000-05-6` | `9920000000056` |
| S06 | `RPUAAA` | ยาไทยดี standalone | `9-9200-00000-06-5` | `9920000000065` |
| S07 | `RHUAAA` | ที่พักครู standalone | `9-9200-00000-07-4` | `9920000000074` |
| S08 | `RRUAAA` | เช่าอุปกรณ์ จำเป็น standalone | `9-9200-00000-08-3` | `9920000000083` |
| S09 | `RSUAAA` | บริการบ้านสะอาด standalone | `9-9200-00000-09-2` | `9920000000092` |
| S10 | `RSUBBB` | บริการซ่อมแอร์ standalone | `9-9200-00000-10-1` | `9920000000101` |

### 8.4 หมายเหตุสำหรับ QA / AI

- **สาขา vs นิติบุคคล:** ในทางปฏิบัติสาขาอาจใช้ TIN ตัวเดียวกับบริษัทแม่ + รหัสสาขา 5 หลักท้าย; ที่นี่ **กำหนดเลขแยกให้แต่ละร้าน** เพื่อให้ทดสอบการแยก entity/branch, invoice, และรายงานภาษีได้ชัดเจน — ปรับได้ตามที่ระบบต้องการ
- **VAT:** อัตรา 7% (`TH_TAX_PROFILE.vat.ratePercent`) · rounding half-up 2 ตำบ · ใช้ทดสอบ inclusive/exclusive price ได้กับทุกเลขข้างบน
- **หัก ณ ที่จ่าย:** บริษัท/คู่ค้าใช้ TIN ตัวอย่าง ทดสอบ ภ.ง.ด. 53 (นิติบุคคล 3%) / ภ.ง.ด. 3 (บุคคลธรรมดา) · threshold 1,000 บาท ตาม `TH_TAX_PROFILE`
- **คู่ค้าทดสอบ:** ถ้าต้องสร้าง contact/vendor ให้ใช้ TIN ของบริษัทอื่นในข้อ 8.1 เป็น `customer_tax_id`/`recipient_tax_id` (ห้ามปล่อยว่าง — ระบบมีค่า fallback `0000000000000`)
- **ห้าม**นำเลขเหล่านี้ไปใช้นอก MBSuite หรือยื่นต่อกรมสรรพากรจริง แม้จะเป็นข้อมูลทดสอบ 100% ก็ตาม

---

## 9. ประวัติการเปลี่ยนแปลง

| วันที่ | ผู้ทำ | การเปลี่ยนแปลง |
|---|---|---|
| 2026-12-21 | ฌอน | สร้างไฟล์ชุดข้อมูลตัวอย่างกลางครั้งแรก: บริษัท 3 · แฟรนชาย 15 · standalone 10 · user ถาวร 20 · signup 5 · สินค้า 50 (รวม 1 ไฟล์) |
| 2026-12-21 | ฌอน | เพิ่มเลขผู้เสียภาษี (TIN) จำลอง 13 หลักผ่าน checksum: บริษัท 3 · เฟรนชาย 15 · standalone 10 (ข้อ 8) |
| 2026-12-21 | ฌอน | `Developer-Team/README.md` เปลี่ยนเป็นประกาศแจ้ง Dev ทุกคน: ยกเลิกชุดเดิม + ใช้ไฟล์นี้เป็นแหล่งความจริงเดียว (ชุดเก่าลบจาก DB ได้เลยตามคำสั่งเจ้าของ) |
