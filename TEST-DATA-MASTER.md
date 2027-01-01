# EXAMPLE TEST DATA MASTER — MBSuite (ชุดข้อมูลตัวอย่างทั้งระบบ)

> **จัดทำ:** 2026-12-21 · เจ้าของ: พี่ฆัง · ผู้ดูแล: ฌอน
> **อัปเดตล่าสุด:** 2026-12-30 (เพิ่ม Core `users` +5 accounts → รวม 60 accounts, แมปครบ 57 บริบททดสอบ)
> **ที่อยู่:** `/home/neon13/workspaces/employee1/MBSuite/TEST-DATA-MASTER.md`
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
| 1 | **Company ID ≠ รหัสร้าน** | `EX-CO-01` คือ reference ID ในเอกสารนี้ (ระบบจะกำหนด `companies.id` จริงตอนสร้าง) · รหัสร้านคือ `mbs_*_shops.code` เช่น `RFAABCX` · **ห้ามใช้ `users.company_id` หรือ `#id` เป็นรหัสร้าน** |
| 2 | **ไม่มี SSO** | ทุกแอปล็อกอินเอง/out session เอง; อีเมลเดียวกันสามารถมี user คนละ role คนละร้านในคนละโมดูลได้ · `core_user_id` เป็นข้อมูลอ้างอิงเท่านั้น |
| 3 | **รูปแบบรหัสร้านจริง** | `R` + 6 ตัว จาก `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (ไม่มี `I O 0 1`) — โค้ดในตารางคือตัวอย่างตามรูปแบบจริง; ระบบสุ่มให้ตอนสมัคร ใช้เป็น reference ตอน seed/test ได้ |
| 4 | ** Login contract (6 module)** | `POST /api/auth/login` แบบ **JSON** `{"email":"...","password":"...","shopCode":"..."}` · shared email (`admin@menu.local` ฯลฯ) **บังคับใส่ `shopCode`** ไม่งั้น `400 SHOP_CODE_REQUIRED` · ส่ง form-encoded แล้วได้ `{"error":"ข้อมูลไม่ถูกต้อง"}` ให้เช็กรูปแบบ request ก่อนสรุปว่า password ผิด |
| 5 | **Pharmacy ต้องส่ง `portal`** | `"portal":"owner"` สำหรับ role `admin`, `"portal":"staff"` สำหรับ `pharmacist`/`cashier` — ไม่ใส่ได้ 400 (ดู `lib/auth/login-portal.ts`) |
| 6 | **FNB ต้องมีสูตรก่อนขาย** | เมนูทุกตัวในข้อ 6.1/6.2 **ต้องมี recipe** ก่อนปรากฏใน QR/cashier และก่อนสร้าง order; ไม่มีสูตร = ต้นทุน 0 + ไม่ตัดสต็อก = กำไรผิด (คำสั่งพี่ฆัง 2026-12-17 ห้าม bypass) |
| 7 | **Waiter role พร้อมใช้งานแล้ว** | migration `mbs_fnb_add_waiter_role` ถูก apply ใน DB ที่ตรวจ 2026-12-13/16 (`mbs_fnb_role` = `admin,kitchen,cashier,waiter`) — ใช้ U07 ได้ปกติ; ถ้าเป็น DB ใหม่ที่ยังไม่ apply ให้ apply migration ก่อน (โค้ด `lib/staff-accounts.ts` มี guard ข้าม role ถ้า enum ขาด) |
| 8 | **ห้ามเขียนลง DB จริง/retained** | งาน seed แบบเขียนให้ใช้ isolated disposable test DB · ห้ามคัดลอกชุดนี้เข้า production database โดยไม่มีคำสั่งเจ้าของ |
| 9 | **25 user ถาวร (Core/บริบท) vs 5 signup** | ข้อ 4 = credential ถาวร U01–U20 (พรีเซนต์/QA เดิม) + N01–N05 (เพิ่ม 2026-12-30 เพื่อแมปบริบท 57) **ห้ามลบ** · ข้อ 5 = account สำหรับทดสอบสมัครสมาชิก **ลบทิ้งได้เลยหลังเทสต์** ห้ามนำมาปนกับบัญชีถาวร |
| 10 | **เลขผู้เสียภาษี (TIN)** | ดูข้อ 8 — เลขจำลอง 13 หลักผ่าน checksum สำหรับ 3 บริษัท + 15 เฟรนชาย + 10 standalone · ใช้ทดสอบใบกำกับภาษี/VAT 7%/ภ.ง.ด. 53; **ไม่ใช่เลขจริง** |
| 11 | **อีเมลเดียวกันหลายร้าน (multi-shop)** | อนุญาตเฉพาะเมื่อโค้ดรองรับ (unique ตาม `company_id + email`) · **login ต้องส่ง `shopCode` เสมอ** · ห้าม seed อีเมลซ้ำก่อนโค้ดที่รองรับถูก deploy (ไม่งั้น login พังทุกสาขา) · หมายเหตุ: กติกานี้ใช้ทุกโมดูล ไม่ใช่แค่ Pharmacy |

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
| F01 | `RFAABCX` | EXA ข้าวดี สาขาลาดพร้าว | `EX-CO-01` | FNB | ร้านอาหารข้าว | `rice` | `owner.fnb@exa.example.test` | pro / active | ร้านหลัก ทดสอบ KOT + สูตร + ปิดวัน |
| F02 | `RFABDEX` | EXA ข้าวดี สาขาอ019 | `EX-CO-01` | FNB | ร้านอาหารข้าว | `rice` | `owner.fnb@exa.example.test` | pro / active | ทดสอบคิว/QR หลายสาขา |
| F03 | `RFACFGX` | EXA อร่อยสาย สาขาสุขุมวิท | `EX-CO-01` | FNB | ร้านอาหารข้าว | `rice` | `owner.fnb@exa.example.test` | pro / active | ทดสอบ bill merge หลายโต๊ะ |
| F04 | `RFADHJX` | EXA กาแฟดี สาขาทรงสี่ | `EX-CO-01` | FNB | คาเฟ่ | `coffee` | `owner.fnb@exa.example.test` | pro / active | ทดสอบ shop_type=coffee + เครื่องดื่ม |
| F05 | `RFAEKMX` | EXA กาแฟดี สาขาราชเทวี | `EX-CO-01` | FNB | คาเฟ่ | `coffee` | `owner.fnb@exa.example.test` | trial / active | ทดสอบหมดอายุ trial |
| H01 | `RHABAAX` | EXB Stay โรงแรมสี่แยก | `EX-CO-02` | Hotel | โรงแรม | — | `owner.hotel@exb.example.test` | pro / active | ทดสอบห้อง + check-in/out |
| H02 | `RHABBBX` | EXB Stay โรงแรมแม่น้ำ | `EX-CO-02` | Hotel | โรงแรม | — | `owner.hotel@exb.example.test` | pro / active | ทดสอบ booking ทับกัน |
| H03 | `RHABCCX` | EXB Stay โรงแรมสนามบิน | `EX-CO-02` | Hotel | โรงแรม | — | `owner.hotel@exb.example.test` | pro / active | ทดสอบ housekeeping |
| R01 | `RRBCAAX` | EXB Rent เช่าอุปกรณ์สำนักงาน | `EX-CO-02` | Rental | ให้เช่า | — | `owner.rental@exb.example.test` | pro / active | ทดสอบสัญญา/ค่าเช่า/ซ่อม |
| R02 | `RRBCBBX` | EXB Rent เช่าพื้นที่ ชลบุรี | `EX-CO-02` | Rental | ให้เช่า | — | `owner.rental@exb.example.test` | pro / active | ทดสอบใบแจ้งค่าเช่า |
| T01 | `RTCCAAX` | EXC มินิมาร์ท สาขาตลาดนัด | `EX-CO-03` | Retail | ค้าปลีก | — | `owner.retail@exc.example.test` | pro / active | ทดสอบ POS + ตัดสต็อก |
| T02 | `RTCCBBX` | EXC มินิมาร์ท สาขาหมู่บ้าน | `EX-CO-03` | Retail | ค้าปลีก | — | `owner.retail@exc.example.test` | pro / active | ทดสอบโปรโมชัน |
| T03 | `RTCCDDX` | EXC มินิมาร์ท สาขามหาวิทยาลัย | `EX-CO-03` | Retail | ค้าปลีก | — | `owner.retail@exc.example.test` | pro / active | ทดสอบคืนสินค้า |
| P01 | `RPCDAAX` | EXC ยาดี สาขาโรงพยาบาล | `EX-CO-03` | Pharmacy | ร้านยา | — | `owner.pharm@exc.example.test` | pro / active | ทดสอบ GPP/ล็อตยา/ใบสั่ง |
| P02 | `RPCDBBX` | EXC ยาดี สาขาชุมชน | `EX-CO-03` | Pharmacy | ร้านยา | — | `owner.pharm@exc.example.test` | pro / active | ทดสอบยาใกล้หมดอายุ |

> หมายเหตุ: ชื่อร้านทุกตัวใช้ภาษาไทย/อักษรโรมันธรรมดา (บางชื่อมีตัวเลขเพื่อทดสอบ input) — ไม่มีอักขระภาษาอื่นหรืออักขระแปลกปลอม

---

## 3. ร้านแบบ Standalone — 10 ร้าน (ไม่สังกัดบริษัท · `core_company_id = null`)

> ทำธุรกิจ **ซ้ำบ้าง ไม่ซ้ำบ้าง** เพื่อทดสอบทั้งกรณี duplicate business type และ business type ที่ไม่มีในแฟรนชาย (Service)

| # | shop_code | ชื่อร้าน | โมดูล | ประเภทธุรกิจ | ซ้ำ/ไม่ซ้ำกับแฟรนชาย | owner_email | status | หมายเหตุ |
|---|---|---|---|---|---|---|---|---|
| S01 | `RFUAAAX` | ร้านข้าวป้าสมัย standalone | FNB | ร้านอาหารข้าว (`rice`) | ซ้ำ (EXA) | `owner.fnb.standalone@exu.example.test` | active | ทดสอบ registration ใหม่ + license แยก |
| S02 | `RFUBBBX` | กาแฟวันใหม่ standalone | FNB | คาเฟ่ (`coffee`) | ซ้ำ (EXA) | `owner.fnb.standalone@exu.example.test` | active | ทดสอบ coffee type แบบไม่ผูกบริษัท |
| S03 | `RFUCCCX` | ร้านอาหารสามัญ standalone | FNB | ร้านอาหารข้าว (`rice`) | ซ้ำ (EXA) | `owner.fnb.standalone@exu.example.test` | trial | ทดสอบ trial expiry |
| S04 | `RTUAAAX` | มินิมาร์ทเจ้าสัว standalone | Retail | ค้าปลีก | ซ้ำ (EXC) | `owner.retail.standalone@exu.example.test` | active | ทดสอบ shared email + shopCode |
| S05 | `RTUBBBX` | ร้านค้าสะดวกซื้อ สายเหนือ | Retail | ค้าปลีก | ซ้ำ (EXC) | `owner.retail.standalone@exu.example.test` | active | ทดสอบ sku/barcode |
| S06 | `RPUAAAX` | ยาไทยดี standalone | Pharmacy | ร้านยา | ซ้ำ (EXC) | `owner.pharm@exc.example.test` | active | ทดสอบ portal=owner แบบ standalone |
| S07 | `RHUAAAX` | ที่พักครู standalone | Hotel | โรงแรม/ที่พัก | ซ้ำ (EXB) | `owner.hotel@exb.example.test` | active | ทดสอบ host 1 ห้อง |
| S08 | `RRUAAAX` | เช่าอุปกรณ์ จำเป็น standalone | Rental | ให้เช่า | ซ้ำ (EXB) | `owner.rental@exb.example.test` | active | ทดสอบสัญญารายวัน |
| S09 | `RSUAAAX` | บริการบ้านสะอาด standalone | Service | บริการทำความสะอาด | **ไม่ซ้ำ** (มีแค่ standalone) | `owner.service@exu.example.test` | active | ทดสอบ service order + Bridge key |
| S10 | `RSUBBBX` | บริการซ่อมแอร์ standalone | Service | บริการซ่อมบำรุง | **ไม่ซ้ำ** (มีแค่ standalone) | `owner.service@exu.example.test` | active | ทดสอบ ticket/status/ช่าง |

---

## 4. User account + password ถาวร — 25 user (U01–U20 + N01–N05) (**ห้ามลบ**)

> **รหัสผ่านแต่ละตัวไม่ซ้ำกัน** · รูปแบบ `Test@EX26<NN>` (11 ตัว มีพิมพ์ใหญ่/เล็ก/ตัวเลข/สัญลักษณ์)
> **วิธีล็อกอิน:** Core ใช้ email+password · 6 module ใช้ JSON + `shopCode` · Pharmacy เพิ่ม `portal`
> **นโยบายสิทธิ์ (บังคับ):** สิทธิ์ตาม role + tenant scope เท่านั้น · ห้ามข้ามบริษัท/ข้ามร้าน · ไม่มี SSO (login แยกแอป) · Guest ไม่ใช่ user ถาวร

### 4.A ตาราง 25 user ถาวร (บริบท + สิทธิ์ชัดเจน)

| # | Email | Password | ชื่อ (ตัวตน) | ระบบ/แอป | Role | สังกัด (company/shop) | shopCode / portal | บริบทการใช้งาน | ทำได้ (อนุญาต) | ทำไม่ได้ (ห้าม) |
|---|---|---|---|---|---|---|---|---|---|---|
| U01 | `superadmin@exa.example.test` | `Test@EX2601` | ฌอน ผู้ดูแลระบบ | Core / MBA | `superadmin` | `EX-CO-01` (company 1) | — | 1.1 ผู้อนุมัติสูงสุด (2FA/TOTP, CR/Ticket, release gate) | เข้า /admin, จัดการ group/permission, ดู license/audit, ตั้งค่าระบบ, สร้าง/ลบ company, อนุมัติงานเสี่ยง | ห้ามแก้ `_prisma_migrations`; ห้ามออก license เองนอก flow ที่อนุมัติ; ห้ามใช้สิทธิ์ข้ามนโยบายโดยไม่มี TOTP/อนุมัติ |
| U02 | `admin.core@exa.example.test` | `Test@EX2602` | ผู้จัดการบริษัท EXA | Core | `admin` | `EX-CO-01` | — | 2.1 เจ้าของกิจการ CORE | จัดการสมาชิก/contact/company settings ภายในบริษัทตัวเอง, ดูรายงานบริษัทตัวเอง, อนุมัติผูกสาขาในขอบเขตบริษัท | ห้ามออก/ต่ออายุ/ระงับ license_key เอง (MBA เท่านั้น); ห้ามเห็น/แก้ข้อมูลบริษัทอื่น |
| U03 | `user.core@exa.example.test` | `Test@EX2603` | พนักงานทั่วไป EXA | Core | `user` | `EX-CO-01` | — | พนักงานทั่วไป Core | ดูข้อมูล/หน้าที่ได้รับสิทธิ์ในบริษัทตัวเอง, แก้ข้อมูลส่วนตัวที่ระบบอนุญาต | ห้ามเข้า /admin, ห้ามจัดการ user/group/permission, ห้ามเห็นข้อมูลบริษัทอื่น |
| U04 | `owner.fnb@exa.example.test` | `Test@EX2604` | เจ้าของร้าน EXA | FNB | `admin` | `EX-CO-01` | `RFAABCX` | เจ้าของร้าน FNB (ร้านอาหาร) | ตั้งค่าเมนู/สูตร/โต๊ะ/VAT, ปิดวัน, ดูรายงาน/กำไร, จัดการพนักงานร้านตัวเอง | ห้ามเข้าข้อมูลร้านอื่น, ห้ามแก้ license โดยตรง, ห้ามแก้ DB/backoffice นอกหน้าที่ระบบ |
| U05 | `kitchen.fnb@exa.example.test` | `Test@EX2605` | พนักงานครัว EXA | FNB | `kitchen` | `EX-CO-01` | `RFAABCX` | ครัว FNB | ดูคิวครัว/KOT, เปลี่ยนสถานะ preparing/ready/served ตามงานครัว | ห้ามแก้เมนู/ราคา/ตั้งค่า/ผู้ใช้, ห้ามดูรายงานการเงินระดับเจ้าของ, ห้ามเข้าร้านอื่น |
| U06 | `cashier.fnb@exa.example.test` | `Test@EX2606` | แคชเชียร์ EXA | FNB | `cashier` | `EX-CO-01` | `RFAABCX` | แคชเชียร์ FNB | เปิดออเดอร์, รับเงิน cash/card/qr, ออกใบเสร็จ, ปิดบิลตาม flow | ห้ามแก้สูตร/ต้นทุน/ตั้งค่าระบบ/สิทธิ์ผู้ใช้, ห้ามเข้าร้านอื่น |
| U07 | `waiter.fnb@exa.example.test` | `Test@EX2607` | พนักงานเสิร์ฟ EXA | FNB | `waiter` | `EX-CO-01` | `RFAABCX` | เสิร์ฟ FNB | สร้าง/แก้ออเดอร์หน้าร้าน/โต๊ะ, ย้ายโต๊ะ, ส่งออเดอร์เข้าครัว | ห้ามแก้ราคา/เมนู/ตั้งค่า/ผู้ใช้, ห้ามปิดวัน/ดูรายงานลึกระดับเจ้าของ, ห้ามเข้าร้านอื่น |
| U08 | `owner.hotel@exb.example.test` | `Test@EX2608` | เจ้าของโรงแรม EXB | Hotel | `admin` | `EX-CO-02` | `RHABAAX` | เจ้าของโรงแรม | จัดการห้อง/ราคา/การจอง/check-in-out/รายงาน, จัดการพนักงานโรงแรม | ห้ามเข้าข้อมูลโรงแรมอื่น, ห้ามแก้ license โดยตรง |
| U09 | `kitchen.hotel@exb.example.test` | `Test@EX2609` | ครัว/เตรียมบริการ EXB | Hotel | `kitchen` | `EX-CO-02` | `RHABAAX` | ครัว/บริการโรงแรม | รับงานที่มอบหมายตาม role kitchen, อัปเดตสถานะงานครัว | ห้ามจัดการราคา/ห้อง/ผู้ใช้/รายงานการเงิน, ห้ามเข้าร้านอื่น |
| U10 | `cashier.hotel@exb.example.test` | `Test@EX2610` | พนักงานต้อนรับ/แคชเชียร์ EXB | Hotel | `cashier` | `EX-CO-02` | `RHABAAX` | ฟรอนต์/แคชเชียร์โรงแรม | check-in/out, รับชำระ, อัปเดตสถานะ housekeeping ตามที่ระบบอนุญาต | ห้ามแก้ตั้งค่าระบบ/สิทธิ์ผู้ใช้/ราคาหลัก, ห้ามเข้าร้านอื่น |
| U11 | `owner.rental@exb.example.test` | `Test@EX2611` | เจ้าของธุรกิจเช่า EXB | Rental | `admin` | `EX-CO-02` | `RRBCAAX` | เจ้าของธุรกิจเช่า | จัดการทรัพย์สิน/สัญญาเช่า/รับเงิน/รายงาน/พนักงาน | ห้ามเข้าข้อมูลบริษัท/ร้านอื่น, ห้ามแก้ license โดยตรง |
| U12 | `staff.rental@exb.example.test` | `Test@EX2612` | พนักงานเช่า EXB | Rental | `cashier` | `EX-CO-02` | `RRBCAAX` | พนักงานเช่า (ปฏิบัติการ) | บันทึกค่าเช่า/รับเงิน/งานซ่อมบำรุงตามสิทธิ์ cashier | ห้ามแก้ตั้งค่าธุรกิจ/ผู้ใช้/รายงานเชิงบริหาร, ห้ามเข้าร้านอื่น |
| U13 | `owner.retail@exc.example.test` | `Test@EX2613` | เจ้าของมินิมาร์ท EXC | Retail | `admin` | `EX-CO-03` | `RTCCAAX` | เจ้าของร้านค้าปลีก | จัดการสินค้า/หมวด/สต็อก/โปรโมชัน/รายงาน/พนักงาน | ห้ามเข้าข้อมูลร้านอื่น, ห้ามแก้ license โดยตรง |
| U14 | `staff.retail@exc.example.test` | `Test@EX2614` | พนักงานขาย EXC | Retail | `staff` | `EX-CO-03` | `RTCCAAX` | พนักงานขาย POS | ขายสินค้า/checkout/รับเงิน/ตัดสต็อก/คืนสินค้าตาม flow | ห้ามแก้ตั้งค่าร้าน/ผู้ใช้/รายงานบริหาร, ห้ามเข้าร้านอื่น |
| U15 | `owner.pharm@exc.example.test` | `Test@EX2615` | เภสัชกรเจ้าของร้านยา | Pharmacy | `admin` | `EX-CO-03` | `RPCDAAX` / `portal=owner` | เจ้าของร้านยา (GPP) | จัดการข้อมูลยา/ล็อต/วันหมดอายุ/ใบสั่ง/อุณหภูมิ/รายงาน/ผู้ใช้ร้าน | ห้ามเข้าข้อมูลร้านอื่น, ห้ามแก้ license โดยตรง |
| U16 | `pharmacist@exc.example.test` | `Test@EX2616` | เภสัชกรจ่ายยา | Pharmacy | `pharmacist` | `EX-CO-03` | `RPCDAAX` / `portal=staff` | เภสัชกรปฏิบัติการ | จ่ายยาตามใบสั่ง, ตรวจยาอันตราย/จิตเวช, บันทึกข้อมูลการจ่ายตามระบบ | ห้ามแก้ตั้งค่าร้าน/ผู้ใช้/รายงานบริหาร, ห้ามเข้าร้านอื่น |
| U17 | `cashier.pharm@exc.example.test` | `Test@EX2617` | แคชเชียร์ร้านยา | Pharmacy | `cashier` | `EX-CO-03` | `RPCDAAX` / `portal=staff` | แคชเชียร์ร้านยา | รับเงิน, ออกบิล, ค้นหาสินค้า/ล็อตตามสิทธิ์ | ห้ามจ่ายยาที่ต้องมีเภสัชกรตามนโยบายร้าน, ห้ามแก้ตั้งค่า/ผู้ใช้, ห้ามเข้าร้านอื่น |
| U18 | `owner.service@exu.example.test` | `Test@EX2618` | เจ้าของธุรกิจบริการ | Service | `admin` | standalone | `RSUAAAX` | เจ้าของธุรกิจบริการ (standalone) | จัดการบริการ/ราคา/ticket/Bridge key/รายงานร้านตัวเอง | ห้ามเข้าข้อมูลร้านอื่น, ห้ามแก้ license โดยตรง |
| U19 | `owner.fnb.standalone@exu.example.test` | `Test@EX2619` | เจ้าของร้านอาหาร standalone | FNB | `admin` | standalone | `RFUAAAX` | เจ้าของ FNB standalone | จัดการร้านอาหารของตัวเอง, ทดสอบ standalone/license แยก | ห้ามเข้าข้อมูลร้านอื่น, ห้ามแก้ license โดยตรง |
| U20 | `owner.retail.standalone@exu.example.test` | `Test@EX2620` | เจ้าของร้านค้า standalone | Retail | `admin` | standalone | `RTUAAAX` | เจ้าของ Retail standalone | จัดการร้านค้าตัวเอง, ทดสอบ standalone/shared email+shopCode, ตัดสต็อก | ห้ามเข้าข้อมูลร้านอื่น, ห้ามแก้ license โดยตรง |
| N01 | `mba.operator@exa.example.test` | `Test@EX2621` | ผู้ปฏิบัติการ MBA | Core / MBA | `admin` | company 1 | — | 1.2 ผู้ปฏิบัติการ MBA (DB/License ops) | ดูแล DB กลาง, ออก/ต่ออายุ/ระงับ license_key ตามคำสั่งที่อนุมัติ, SELECT/grants/migration แบบ read-only ตาม flow | ห้ามแตะ `_prisma_migrations`; ห้าม push/deploy; ห้ามแก้ prod DB โดยไม่มี TOTP+อนุมัติ; ห้ามแก้โค้ดโมดูลอื่นเป็นงานหลัก |
| N02 | `finance.core@exa.example.test` | `Test@EX2622` | ฝ่ายการเงิน บัญชี/สต็อก เครือ EXA | Core | `admin` | company 76 | — | 2.2 การเงิน/บัญชีเครือ | ดูงบ/ภาษี/กำไรขาดทุน/ต้นทุนรวม, ตรวจ shop_code vs company_id แบบ read-only | ห้ามแก้ตารางต้นทางโมดูล, ห้ามออก license, ห้ามแก้ข้อมูลนอกขอบเขตบริษัท |
| N03 | `sales.core@exa.example.test` | `Test@EX2623` | ฝ่ายขาย เครือ EXA | Core | `admin` | company 76 | — | 2.3 ฝ่ายขาย | รับสมัครลูกข่าย/แฟรนไชส์, ส่งต่อคำขอ license ให้ MBA, บันทึกข้อมูลการขายตามที่ระบบอนุญาต | ห้ามออก license เอง, ห้ามแก้ DB ตรง, ห้ามปน `link_code` กับ `license_key` |
| N04 | `dev.core@exa.example.test` | `Test@EX2624` | Dev ประสานงาน MBA (CORE) | Core | `admin` | company 76 | — | 2.4 Dev ประสานงาน | ดูแล link_code/affiliation, ตรวจสิทธิ์ read-only/view/RLS, ประสานงานตาม ticket | ห้ามก๊อป license logic ไปโมดูลอื่น, ห้ามแตะ `_prisma_migrations`, ห้าม push/deploy โดยไม่มี flow |
| N05 | `member.customer@exa.example.test` | `Test@EX2625` | ลูกค้าสมาชิก (ทดสอบ) | Core / Customer portal | `user` | company 76 | — | 4.1 ลูกค้าสมาชิก | ล็อกอินพอร์ทัลลูกค้า, ดูประวัติ/สิทธิ์/สถานะคำสั่งของตนเอง | ห้ามเข้าหลังบ้าน/หน้า admin, ห้ามเห็นข้อมูลลูกค้าคนอื่น, ห้ามแก้ข้อมูลระบบ |

**หมายเหตุเพิ่มเติมสำหรับ AI/QA**

- 25 บัญชีนี้เป็น **user ถาวร** (ห้ามลบ) — ใช้ทดสอบ/พรีเซนต์/QA
- U01–U20 = ชุดเดิม, N01–N05 = ชุดเพิ่ม 2026-12-30 (ครบ 57 บริบท)
- credentials ชุดเดิมใน `Developer-Team/READMEX.md` **ถูกยกเลิกทั้งหมด ห้ามใช้**
- การเข้าถึง Vercel/Deploy เป็นสิทธิ์ปฏิบัติการนอกแอป: **พี่ฆังคนเดียว**; AI เข้าได้เฉพาะเมื่อพี่ฆังสั่ง + TOTP (ตาม AGENTS)

### 4.2 Profile mapping 57 บริบททดสอบ (ครบทุกบริบท · แยกหน้าที่ชัดเจน)

> **หลักสถาปัตยกรรม (บังคับ):** No SSO by Design · Core `users` = ตัวตน Core/MBA · พนักงาน/เจ้าของโมดูล = `mbs_*_users` (แยกตารางต่อโมดูล) · Guest = session/token ไม่ใช่แถว user ถาวร · `link_code` ≠ `license_key` · `shop_code` ≠ `company_id` · ห้าม AI push/deploy · ห้าม DELETE/UPDATE บน `_prisma_migrations` · license_key ออก/ต่อ/ระงับโดย MBA เท่านั้น

#### 1) MBA — Admin (2)
| บริบท | Account | ชื่อ/ตัวตน | Role | สถานะ |
|---|---|---|---|---|
| 1.1 ผู้อนุมัติ (2FA/TOTP ขั้นสุดท้าย DB/License/Release; อนุมัติ CR/Ticket; ไม่ออก License/แก้ DB สดข้าม Dual Control) | `superadmin@exa.example.test` (U01) | ฌอน ผู้ดูแลระบบ | superadmin | มีอยู่แล้ว |
| 1.2 ผู้ปฏิบัติการ (ดูแล DB กลาง Neon/Docker, ออก/ต่ออายุ/ระงับ license_key ตามที่อนุมัติ, SELECT/grants/migration read-only; ไม่แก้ _prisma_migrations) | `mba.operator@exa.example.test` (N01) | ผู้ปฏิบัติการ MBA | admin | เพิ่ม 2026-12-30 |

#### 2) CORE — สำนักงานใหญ่/เครือ (4)
| บริบท | Account | ชื่อ/ตัวตน | Role | สถานะ |
|---|---|---|---|---|
| 2.1 เจ้าของกิจการ CORE (กำกับเครือ, อนุมัติผูกสาขา; ไม่ออก/ต่ออายุ/ระงับ license_key เอง) | `admin.core@exa.example.test` (U02) | ผู้จัดการบริษัท EXA | admin | มีอยู่แล้ว |
| 2.2 แผนกการเงิน บัญชี+สต็อก (รวมงบ/ภาษี/ต้นทุนเครือ; ตรวจ shop_code vs company_id; ไม่แก้ตารางต้นทางโมดูล) | `finance.core@exa.example.test` (N02) | ฝ่ายการเงิน บัญชี/สต็อก เครือ EXA | admin | เพิ่ม 2026-12-30 |
| 2.3 แผนกฝ่ายขาย (รับสมัครลูกข่าย, ส่งต่อคำขอ license ให้ MBA; แจ้งว่า link_code ≠ license_key) | `sales.core@exa.example.test` (N03) | ฝ่ายขาย เครือ EXA | admin | เพิ่ม 2026-12-30 |
| 2.4 Dev ประสานงาน MBA (link_code/affiliation, Read-Only/View/RLS, proxy.ts/CSRF/IDOR; ไม่ก๊อป license logic/ไม่แตะ _prisma_migrations) | `dev.core@exa.example.test` (N04) | Dev ประสานงาน MBA (CORE) | admin | เพิ่ม 2026-12-30 |

#### 3.1 เจ้าของร้าน Standalone 6 ร้าน (local-only, ไม่มี outbox ไป CORE)
| บริบท | Account (โมดูล) | ชื่อ/ตัวตน | Role | shop_code | สถานะ |
|---|---|---|---|---|---|
| 3.1.1 FNB Standalone (Rxxxxxx, ราคา/VAT/ต้นทุน/คุม staff; ขอ license ตรง MBA) | `owner.fnb.standalone@exu.example.test` (U19) | เจ้าของร้านอาหาร standalone | FNB admin | `RFUAAAX` | มีอยู่แล้ว |
| 3.1.2 Hotel Standalone (ราคาห้อง/นโยบายเข้าพัก; ตรวจ license กับ MBA; ไม่ส่งออก CORE) | `owner.hotel@exb.example.test` (U08) | เจ้าของโรงแรม EXB | Hotel admin | `RHUAAAX` | มีอยู่แล้ว (shared identity) |
| 3.1.3 Pharmacy Standalone (FEFO/ล็อต/หมดอายุ/สิทธิ์ผู้รับอนุญาต; ไม่สร้าง bridge outbox) | `owner.pharm@exc.example.test` (U15) | เภสัชกรเจ้าของร้านยา | Pharmacy admin (portal=owner) | `RPUAAAX` | มีอยู่แล้ว (shared identity) |
| 3.1.4 Rental Standalone (สัญญา/ค่าเช่า/งวดค้าง; local-only) | `owner.rental@exb.example.test` (U11) | เจ้าของธุรกิจเช่า EXB | Rental admin | `RRUAAAX` | มีอยู่แล้ว (shared identity) |
| 3.1.5 Retail Standalone (SKU/โปรโมชัน/ปิดยอด; ยืนยันไม่มี outbox ค้าง) | `owner.retail.standalone@exu.example.test` (U20) | เจ้าของร้านค้า standalone | Retail admin | `RTUAAAX` | มีอยู่แล้ว |
| 3.1.6 Service Standalone (แพ็กเกจ/นัดหมาย/สัญญา; ขอ license กับ MBA) | `owner.service@exu.example.test` (U18) | เจ้าของธุรกิจบริการ | Service admin | `RSUAAAX` | มีอยู่แล้ว |

#### 3.2 เจ้าของร้าน Franchise 6 สาขา (ผูก link_code กับ CORE, License ยังอิง MBA)
| บริบท | Account (โมดูล) | ชื่อ/ตัวตน | Role | shop_code | สถานะ |
|---|---|---|---|---|---|
| 3.2.1 FNB Franchise (ผูก link_code, ตรวจ Push Sync order.paid, manual retry เมื่อจำเป็น; ไม่แก้ license_key เอง) | `owner.fnb@exa.example.test` (U04) | เจ้าของร้าน EXA | FNB admin | `RFAABCX` | มีอยู่แล้ว |
| 3.2.2 Hotel Franchise (ตรวจส่ง hotel.booking.checked_out ไม่บล็อกเช็กเอาต์) | `owner.hotel@exb.example.test` (U08) | เจ้าของโรงแรม EXB | Hotel admin | `RHABAAX` | มีอยู่แล้ว |
| 3.2.3 Pharmacy Franchise (ตรวจส่ง pharmacy.sale.paid; แยก portal owner/staff) | `owner.pharm@exc.example.test` (U15) | เภสัชกรเจ้าของร้านยา | Pharmacy admin | `RPCDAAX` | มีอยู่แล้ว |
| 3.2.4 Rental Franchise (ตรวจสัญญา/งวดกับขอบเขตสาขา; แจ้ง MBA เมื่อ drift) | `owner.rental@exb.example.test` (U11) | เจ้าของธุรกิจเช่า EXB | Rental admin | `RRBCAAX` | มีอยู่แล้ว |
| 3.2.5 Retail Franchise (ตรวจ backoff/retry order.paid; ไม่ปะปน company_id กับ shop_code) | `owner.retail@exc.example.test` (U13) | เจ้าของมินิมาร์ท EXC | Retail admin | `RTCCAAX` | มีอยู่แล้ว |
| 3.2.6 Service Franchise (ติดตาม service.contract.paid ตามขอบเขต; license อิง MBA) | `owner.service@exu.example.test` (U18) | เจ้าของธุรกิจบริการ | Service admin | `RSUBBBX` | มีอยู่แล้ว (profile reference) |

#### 3.3 พนักงานร้าน Standalone 18 คน (6 ร้าน × 3) — ทำเฉพาะหน้างานในร้านตัวเอง
| บริบท | Account | ชื่อ/ตัวตน | โมดูล/Role | shop_code |
|---|---|---|---|---|
| 3.3.1 FNB-SA รับออเดอร์/โต๊ะ/QR | `staff01.fnb.sa@exu.example.test` | นที รับออเดอร์ (FNB SA) | FNB / waiter | `RFUAAAX` |
| 3.3.2 FNB-SA ครัว KOT/สต็อกวัตถุดิบ | `staff02.fnb.sa@exu.example.test` | กานต์ ครัว (FNB SA) | FNB / kitchen | `RFUAAAX` |
| 3.3.3 FNB-SA แคชเชียร์/รับชำระ/ใบเสร็จ | `staff03.fnb.sa@exu.example.test` | มิน แคชเชียร์ (FNB SA) | FNB / cashier | `RFUAAAX` |
| 3.3.4 Hotel-SA ต้อนรับ/เช็กอิน-เอาต์ | `staff01.hotel.sa@exu.example.test` | พิม ฟรอนต์ (Hotel SA) | Hotel / cashier | `RHUAAAX` |
| 3.3.5 Hotel-SA แม่บ้าน/ตรวจความสะอาดห้อง | `staff02.hotel.sa@exu.example.test` | แม่บ้าน ศรี (Hotel SA) | Hotel / kitchen* | `RHUAAAX` |
| 3.3.6 Hotel-SA การเงินหน้าฟรอนต์/สรุปรายวัน | `staff03.hotel.sa@exu.example.test` | บีม การเงินฟรอนต์ (Hotel SA) | Hotel / cashier | `RHUAAAX` |
| 3.3.7 Pharmacy-SA จัดยา/ตรวจใบสั่ง FEFO | `staff01.pharm.sa@exu.example.test` | ภก. อาร์ม จัดยา (Pharm SA) | Pharmacy / pharmacist (portal=staff) | `RPUAAAX` |
| 3.3.8 Pharmacy-SA คลังล็อต/วันหมดอายุ | `staff02.pharm.sa@exu.example.test` | ฝน คลังยา (Pharm SA) | Pharmacy / cashier (portal=staff) | `RPUAAAX` |
| 3.3.9 Pharmacy-SA แคชเชียร์/คำแนะนำเบื้องต้น | `staff03.pharm.sa@exu.example.test` | โบว์ แคชเชียร์ยา (Pharm SA) | Pharmacy / cashier (portal=staff) | `RPUAAAX` |
| 3.3.10 Rental-SA ดูแลทรัพย์สิน/ทะเบียนห้องเช่า | `staff01.rental.sa@exu.example.test` | ปอนด์ ดูแลทรัพย์สิน (Rental SA) | Rental / cashier | `RRUAAAX` |
| 3.3.11 Rental-SA ออกบิล/รับชำระค่าเช่า | `staff02.rental.sa@exu.example.test` | แพรว บัญชีเช่า (Rental SA) | Rental / cashier | `RRUAAAX` |
| 3.3.12 Rental-SA ซ่อมบำรุง/ติดตามงานช่าง | `staff03.rental.sa@exu.example.test` | ช่างต้น ซ่อมบำรุง (Rental SA) | Rental / cashier | `RRUAAAX` |
| 3.3.13 Retail-SA POS คิดเงิน/บาร์โค้ด | `staff01.retail.sa@exu.example.test` | จูน POS (Retail SA) | Retail / staff | `RTUAAAX` |
| 3.3.14 Retail-SA เติมสินค้า/ตรวจสต็อกขั้นต่ำ | `staff02.retail.sa@exu.example.test` | เต้ เติมสต็อก (Retail SA) | Retail / staff | `RTUAAAX` |
| 3.3.15 Retail-SA ดูแลโปรโมชัน/ปิดกะ | `staff03.retail.sa@exu.example.test` | แก้ม โปรโมชัน/ปิดกะ (Retail SA) | Retail / staff | `RTUAAAX` |
| 3.3.16 Service-SA นัดหมาย/รับคิวลูกค้า | `staff01.service.sa@exu.example.test` | มุก รับคิว (Service SA) | Service / admin* | `RSUAAAX` |
| 3.3.17 Service-SA ปฏิบัติงานบริการ/ซ่อมตามใบงาน | `staff02.service.sa@exu.example.test` | ช่างบาส บริการ (Service SA) | Service / admin* | `RSUAAAX` |
| 3.3.18 Service-SA รับชำระ/ออกเอกสารบริการ | `staff03.service.sa@exu.example.test` | ใบตอง รับชำระ (Service SA) | Service / admin* | `RSUAAAX` |

#### 3.4 พนักงานร้าน Franchise 18 คน (6 สาขา × 3) — ทำหน้างาน ไม่แตะ config link/license
| บริบท | Account | ชื่อ/ตัวตน | โมดูล/Role | shop_code |
|---|---|---|---|---|
| 3.4.1 FNB-FR เสิร์ฟ/โต๊ะ/QR | `staff01.fnb.fr@exa.example.test` | ปาล์ม เสิร์ฟ (FNB FR) | FNB / waiter | `RFAABCX` |
| 3.4.2 FNB-FR ครัว KOT/ตัดวัตถุดิบ | `staff02.fnb.fr@exa.example.test` | อ๊อด ครัว (FNB FR) | FNB / kitchen | `RFAABCX` |
| 3.4.3 FNB-FR แคชเชียร์/ปิดบิล (ไม่ยุ่ง bridge_key_enc) | `staff03.fnb.fr@exa.example.test` | จิ๋ว แคชเชียร์ (FNB FR) | FNB / cashier | `RFAABCX` |
| 3.4.4 Hotel-FR ฟรอนต์เช็กอิน-เอาต์ | `staff01.hotel.fr@exb.example.test` | แพท ฟรอนต์ (Hotel FR) | Hotel / cashier | `RHABAAX` |
| 3.4.5 Hotel-FR แม่บ้าน/อัปเดตสถานะห้อง | `staff02.hotel.fr@exb.example.test` | แม่บ้าน นิด (Hotel FR) | Hotel / kitchen* | `RHABAAX` |
| 3.4.6 Hotel-FR รับชำระ/ปิดยอดกะ | `staff03.hotel.fr@exb.example.test` | โอ๊ต รับชำระ (Hotel FR) | Hotel / cashier | `RHABAAX` |
| 3.4.7 Pharmacy-FR จ่ายยา/ตรวจสิทธิ์ portal | `staff01.pharm.fr@exc.example.test` | ภญ. มิ้นท์ จ่ายยา (Pharm FR) | Pharmacy / pharmacist (portal=staff) | `RPCDAAX` |
| 3.4.8 Pharmacy-FR คุมล็อต/วันหมดอายุ | `staff02.pharm.fr@exc.example.test` | น้ำ คลังยา (Pharm FR) | Pharmacy / cashier (portal=staff) | `RPCDAAX` |
| 3.4.9 Pharmacy-FR แคชเชียร์/บันทึกการขาย | `staff03.pharm.fr@exc.example.test` | ฝ้าย แคชเชียร์ยา (Pharm FR) | Pharmacy / cashier (portal=staff) | `RPCDAAX` |
| 3.4.10 Rental-FR ตรวจสภาพทรัพย์สิน/ส่งมอบ | `staff01.rental.fr@exb.example.test` | เติร์ก ส่งมอบทรัพย์สิน (Rental FR) | Rental / cashier | `RRBCAAX` |
| 3.4.11 Rental-FR บันทึกรับชำระงวด | `staff02.rental.fr@exb.example.test` | แนน รับชำระงวด (Rental FR) | Rental / cashier | `RRBCAAX` |
| 3.4.12 Rental-FR รับแจ้งซ่อม/อัปเดตสถานะงาน | `staff03.rental.fr@exb.example.test` | ช่างโจ ซ่อมบำรุง (Rental FR) | Rental / cashier | `RRBCAAX` |
| 3.4.13 Retail-FR POS/สแกนขาย | `staff01.retail.fr@exc.example.test` | กิ๊ฟ POS (Retail FR) | Retail / staff | `RTCCAAX` |
| 3.4.14 Retail-FR จัดชั้น/เช็กสต็อก | `staff02.retail.fr@exc.example.test` | โดม เช็กสต็อก (Retail FR) | Retail / staff | `RTCCAAX` |
| 3.4.15 Retail-FR รับชำระ/ปิดกะ (ไม่แก้ตั้งค่า sync) | `staff03.retail.fr@exc.example.test` | มิ้ม ปิดกะ (Retail FR) | Retail / staff | `RTCCAAX` |
| 3.4.16 Service-FR รับนัดหมาย/คิวสาขา | `staff01.service.fr@exu.example.test` | แยม รับคิว (Service FR) | Service / admin* | `RSUBBBX` |
| 3.4.17 Service-FR ช่าง/ผู้ให้บริการตามใบงาน | `staff02.service.fr@exu.example.test` | ช่างโอ๊ค บริการ (Service FR) | Service / admin* | `RSUBBBX` |
| 3.4.18 Service-FR รับชำระ/ยืนยันปิดงาน | `staff03.service.fr@exu.example.test` | พาย รับชำระ (Service FR) | Service / admin* | `RSUBBBX` |

\* หมายเหตุ role ตามข้อจำกัด enum จริง: Hotel ไม่มี housekeeping แยก → ใช้ `kitchen` (ตามข้อ 4) แต่บริบทหน้าที่คือแม่บ้าน/สถานะห้อง; Service enum มีเฉพาะ `admin` → ใช้ `admin` แต่จำกัดหน้าที่ตามบริบทนี้ (ห้ามขยายสิทธิ์เกินหน้าที่). ห้ามเพิ่ม role ใหม่เองโดยพลการ.

#### 4) ลูกค้า (3) — แยก session จากพนักงาน/แอดมิน
| บริบท | Account / ตัวตน | ประเภท | ขอบเขต | สถานะ |
|---|---|---|---|---|
| 4.1 ลูกค้าสมาชิก | `member.customer@exa.example.test` (N05) | Core `users` (user) | ดูประวัติ/สิทธิ์/สถานะคำสั่งของตนเองเท่านั้น | เพิ่ม 2026-12-30 |
| 4.2 ลูกค้า Guest คนที่ 1 | `GUEST-SESSION-01` | session/token (ไม่ผูกบัญชีถาวร) | สั่งอาหาร QR/ดูบัตรคิว/ดูใบเสร็จเฉพาะบิลตนเอง (scope ตาม token) | ไม่สร้างใน `users` (by design) |
| 4.3 ลูกค้า Guest คนที่ 2 | `GUEST-SESSION-02` | session/token (ไม่ผูกบัญชีถาวร) | สอบถาม/จอง/ดูใบเสร็จเฉพาะรายการตนเอง แยกจากสมาชิก/Guest อื่น | ไม่สร้างใน `users` (by design) |

**สรุปการนับ (ตรวจจริง 2026-12-30):** Core `users` = **60 accounts** (55 เดิม + N01–N05 ใหม่) · ครอบ 57 บริบททดสอบตามตารางนี้ (รวม 2 บริบท guest แบบ session ซึ่งไม่ใช่แถวในตาราง user โดยออกแบบ)

---

## 5. Account สำหรับทดสอบสมัครสมาชิก — 5 account (**สร้างแล้วลบทิ้งได้**)

> แยกขาดจาก 25 user ถาวร (ข้อ 4 + ข้อ 4.1) โดยสิ้นเชิง · ใช้ทดสอบ `/api/register` + validation + edge case
> รหัสผ่านรูปแบบ `Signup@EX26<NN>` · **ลบได้ทันทีหลังเทสต์** (เป็นข้อมูลทดสอบ 100%)

| # | Email | Password | โมดูลเป้าหมาย | สถานการณ์ทดสอบ | ผลที่คาดหวัง | หมายเหตุ |
|---|---|---|---|---|---|---|
| SG01 | `signup.happy@signup.example.test` | `Signup@EX2601` | FNB | สมัครสำเร็จตั้งแต่ต้นจนจบ กรอกครบ + ยอมรับ terms | สำเร็จ ได้ `shopCode` ใหม่ (R+6) และ login ได้ | ใช้เป็น happy path หลัก |
| SG02 | `signup.duplicate@signup.example.test` | `Signup@EX2602` | FNB | ใช้ email ซ้ำกับ SG01 | ถูกปฏิเสธ (email ซ้ำ) — ห้ามสร้าง shop ใหม่ | ทดสอบ unique constraint |
| SG03 | `signup.weakpass@signup.example.test` | `Sh0rt!` | Retail | รหัสผ่านสั้น (<8 ตัวอักษร) | ถูกปฏิเสธด้วย validation error | อาจไม่ต้องสร้าง account จริง |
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
- [ ] บัญชีถาวร = U01–U20 + N01–N05 (ห้ามลบ) · 5 signup (ข้อ 5) = ลบทิ้งได้ อย่าปนกัน
- [ ] ใช้ mapping ข้อ 4.2 เมื่อต้องทดสอบตาม 57 บริบท (แยก Core `users` / `mbs_*_users` / guest session ให้ถูกระบบ)
- [ ] หลังสร้าง/ลบข้อมูลจริงใน isolated test DB → บันทึกผลลง `Developer-Team/dev-queue/qa-<วันที่>/` ตามกฎ MBSuite
- [ ] ทุก record/payload ตัวอย่าง (สูตร ออเดอร์ ห้อง ใบสั่ง ค่าเช่า ใบแจ้งหนี้ Bridge JSON) **มีอยู่แล้วในข้อ 9–17** — ห้ามแต่งชื่อ/เลขที่/ยอดเงินเอง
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
| F01 | `RFAABCX` | EXA ข้าวดี สาขาลาดพร้าว | `EX-CO-01` | `9-9100-00000-01-2` | `9910000000012` |
| F02 | `RFABDEX` | EXA ข้าวดี สาขาอ019 | `EX-CO-01` | `9-9100-00000-02-1` | `9910000000021` |
| F03 | `RFACFGX` | EXA อร่อยสาย สาขาสุขุมวิท | `EX-CO-01` | `9-9100-00000-03-1` | `9910000000031` |
| F04 | `RFADHJX` | EXA กาแฟดี สาขาทรงสี่ | `EX-CO-01` | `9-9100-00000-04-0` | `9910000000040` |
| F05 | `RFAEKMX` | EXA กาแฟดี สาขาราชเทวี | `EX-CO-01` | `9-9100-00000-05-9` | `9910000000059` |
| H01 | `RHABAAX` | EXB Stay โรงแรมสี่แยก | `EX-CO-02` | `9-9100-00000-06-8` | `9910000000068` |
| H02 | `RHABBBX` | EXB Stay โรงแรมแม่น้ำ | `EX-CO-02` | `9-9100-00000-07-7` | `9910000000077` |
| H03 | `RHABCCX` | EXB Stay โรงแรมสนามบิน | `EX-CO-02` | `9-9100-00000-08-6` | `9910000000086` |
| R01 | `RRBCAAX` | EXB Rent เช่าอุปกรณ์สำนักงาน | `EX-CO-02` | `9-9100-00000-09-5` | `9910000000095` |
| R02 | `RRBCBBX` | EXB Rent เช่าพื้นที่ ชลบุรี | `EX-CO-02` | `9-9100-00000-10-3` | `9910000000103` |
| T01 | `RTCCAAX` | EXC มินิมาร์ท สาขาตลาดนัด | `EX-CO-03` | `9-9100-00000-11-2` | `9910000000112` |
| T02 | `RTCCBBX` | EXC มินิมาร์ท สาขาหมู่บ้าน | `EX-CO-03` | `9-9100-00000-12-1` | `9910000000121` |
| T03 | `RTCCDDX` | EXC มินิมาร์ท สาขามหาวิทยาลัย | `EX-CO-03` | `9-9100-00000-13-1` | `9910000000131` |
| P01 | `RPCDAAX` | EXC ยาดี สาขาโรงพยาบาล | `EX-CO-03` | `9-9100-00000-14-0` | `9910000000140` |
| P02 | `RPCDBBX` | EXC ยาดี สาขาชุมชน | `EX-CO-03` | `9-9100-00000-15-9` | `9910000000159` |

### 8.3 ร้าน standalone — 10 เลข (เพิ่มเพื่อความสม่ำเสมอของชุดข้อมูล)

| # | shop_code | ชื่อร้าน | TIN (แสดงผล) | TIN (เก็บใน DB) |
|---|---|---|---|---|
| S01 | `RFUAAAX` | ร้านข้าวป้าสมัย standalone | `9-9200-00000-01-0` | `9920000000010` |
| S02 | `RFUBBBX` | กาแฟวันใหม่ standalone | `9-9200-00000-02-9` | `9920000000029` |
| S03 | `RFUCCCX` | ร้านอาหารสามัญ standalone | `9-9200-00000-03-8` | `9920000000038` |
| S04 | `RTUAAAX` | มินิมาร์ทเจ้าสัว standalone | `9-9200-00000-04-7` | `9920000000047` |
| S05 | `RTUBBBX` | ร้านค้าสะดวกซื้อ สายเหนือ | `9-9200-00000-05-6` | `9920000000056` |
| S06 | `RPUAAAX` | ยาไทยดี standalone | `9-9200-00000-06-5` | `9920000000065` |
| S07 | `RHUAAAX` | ที่พักครู standalone | `9-9200-00000-07-4` | `9920000000074` |
| S08 | `RRUAAAX` | เช่าอุปกรณ์ จำเป็น standalone | `9-9200-00000-08-3` | `9920000000083` |
| S09 | `RSUAAAX` | บริการบ้านสะอาด standalone | `9-9200-00000-09-2` | `9920000000092` |
| S10 | `RSUBBBX` | บริการซ่อมแอร์ standalone | `9-9200-00000-10-1` | `9920000000101` |

### 8.4 หมายเหตุสำหรับ QA / AI

- **สาขา vs นิติบุคคล:** ในทางปฏิบัติสาขาอาจใช้ TIN ตัวเดียวกับบริษัทแม่ + รหัสสาขา 5 หลักท้าย; ที่นี่ **กำหนดเลขแยกให้แต่ละร้าน** เพื่อให้ทดสอบการแยก entity/branch, invoice, และรายงานภาษีได้ชัดเจน — ปรับได้ตามที่ระบบต้องการ
- **VAT:** อัตรา 7% (`TH_TAX_PROFILE.vat.ratePercent`) · rounding half-up 2 ตำบ · ใช้ทดสอบ inclusive/exclusive price ได้กับทุกเลขข้างบน
- **หัก ณ ที่จ่าย:** บริษัท/คู่ค้าใช้ TIN ตัวอย่าง ทดสอบ ภ.ง.ด. 53 (นิติบุคคล 3%) / ภ.ง.ด. 3 (บุคคลธรรมดา) · threshold 1,000 บาท ตาม `TH_TAX_PROFILE`
- **คู่ค้าทดสอบ:** ถ้าต้องสร้าง contact/vendor ให้ใช้ TIN ของบริษัทอื่นในข้อ 8.1 เป็น `customer_tax_id`/`recipient_tax_id` (ห้ามปล่อยว่าง — ระบบมีค่า fallback `0000000000000`)
- **ห้าม**นำเลขเหล่านี้ไปใช้นอก MBSuite หรือยื่นต่อกรมสรรพากรจริง แม้จะเป็นข้อมูลทดสอบ 100% ก็ตาม

---

## 9. ข้อมูลปฏิบัติการ (Operational Records) — อ่านก่อนสร้าง record ใด ๆ

> **ห้าม Dev สร้างตัวอย่างเอง:** ข้อ 9–17 คือชุด record ที่ใช้ทดสอบ workflow จริง (สั่งอาหาร จองห้อง จ่ายยา เช่า ชำระเงิน ออกใบแจ้งหนี้ ส่ง Bridge) — ถ้าต้องการ record ประเภทใหม่ ให้แจ้ง ฌอนเพิ่มในไฟล์นี้ก่อนเสมอ
> ทุก ID ในข้อ 9–17 เป็น **reference ID ในเอกสาร** (ระบบจะสร้าง id จริงตอน seed) · วันที่อ้างอิงทั้งหมดคือ **2026-12-21** · ราคาเป็น THB · ข้อมูลทั้งหมดเป็นการทดสอบ 100%
> ตัวอย่างเหล่านี้คือ **specification** — ต้อง seed ลง isolated disposable test DB แล้ว verify ว่าการใช้งานจริงผ่านก่อนใช้พรีเซนต์ (ห้ามเขียนลง prod ตามข้อ 0.8)

### 9.1 FNB — วัตถุดิบ (Ingredient) สำหรับทำสูตร

| ID | วัตถุดิบ | หน่วย | stockQty | costPerUnit | minStock |
|---|---|---|---|---|---|
| `ING-EX-001` | น้ำมันพืช | ml | 5,000 | 0.03 | 500 |
| `ING-EX-002` | ข้าวสวย | g | 20,000 | 0.05 | 2,000 |
| `ING-EX-003` | กุ้งสด | g | 3,000 | 0.90 | 500 |
| `ING-EX-004` | ไข่ไก่ | ฟอง | 120 | 5.00 | 24 |
| `ING-EX-005` | ไก่สับ | g | 8,000 | 0.18 | 1,000 |
| `ING-EX-006` | ผงแกงเขียวหวาน | g | 1,000 | 0.25 | 100 |
| `ING-EX-007` | กะทิ | ml | 4,000 | 0.08 | 400 |
| `ING-EX-008` | หมูสับ | g | 6,000 | 0.22 | 800 |
| `ING-EX-009` | เป็ดย่าง | g | 3,000 | 0.45 | 300 |
| `ING-EX-010` | ปลาดุก | g | 4,000 | 0.30 | 400 |
| `ING-EX-011` | ผักจิก | g | 2,000 | 0.12 | 200 |
| `ING-EX-012` | ถั่วงอก | g | 3,000 | 0.05 | 300 |
| `ING-EX-013` | เส้นผัดไทย | g | 4,000 | 0.06 | 400 |
| `ING-EX-014` | ถั่วลิสง | g | 2,000 | 0.15 | 200 |
| `ING-EX-015` | เมล็ดกาแฟ | g | 5,000 | 0.60 | 500 |
| `ING-EX-016` | นมสด | ml | 6,000 | 0.05 | 600 |
| `ING-EX-017` | ผงมัจฉะ | g | 500 | 1.20 | 50 |
| `ING-EX-018` | ใบชา | g | 800 | 0.30 | 80 |
| `ING-EX-019` | นมข้นหวาน | ml | 3,000 | 0.06 | 300 |
| `ING-EX-020` | ส้มสด | g | 5,000 | 0.08 | 500 |
| `ING-EX-021` | แป้งเค้ก | g | 3,000 | 0.07 | 300 |
| `ING-EX-022` | ช็อกโกแลต | g | 1,500 | 0.35 | 150 |
| `ING-EX-023` | น้ำตาล | g | 5,000 | 0.02 | 500 |
| `ING-EX-024` | น้ำเปล่า | ml | 10,000 | 0.01 | 1,000 |
| `ING-EX-025` | ผงต้มยำ | g | 1,000 | 0.40 | 100 |

### 9.2 FNB — สูตร (Recipe + RecipeItem) ครบ 18 เมนู

> `yieldQty = 1` ทุกสูตร · ปริมาณด้านล่างคือ `RecipeItem.qty` หน่วยตามตาราง 9.1 · **เมนูในข้อ 6.1/6.2 ทุกตัวต้องมีสูตรก่อนขาย** (ข้อ 0.6) · ต้นทุนคำนวณจาก `costPerUnit` ห้ามปล่อย 0

| Recipe ID | SKU | เมนู | ส่วนผสม ( ingredient ID × qty ) |
|---|---|---|---|
| `REC-EX-R001` | `EX-FNB-R-001` | ข้าวผัดไข่ | 002×250g · 004×2ฟอง · 001×20ml · 012×50g |
| `REC-EX-R002` | `EX-FNB-R-002` | ข้าวหมกไก่ | 002×250g · 005×150g · 006×30g · 001×15ml |
| `REC-EX-R003` | `EX-FNB-R-003` | ผัดไทยไข่ | 013×200g · 004×1ฟอง · 012×50g · 014×20g · 001×15ml |
| `REC-EX-R004` | `EX-FNB-R-004` | ข้าวแกงเขียวหวานไก่ | 005×150g · 007×150ml · 006×25g · 002×250g |
| `REC-EX-R005` | `EX-FNB-R-005` | ข้าวต้มหมู | 002×200g · 008×100g · 024×300ml |
| `REC-EX-R006` | `EX-FNB-R-006` | ผัดพริกแกงหมู | 008×150g · 006×25g · 001×20ml · 002×250g |
| `REC-EX-R007` | `EX-FNB-R-007` | ข้าวหน้าเป็ด | 009×150g · 002×250g · 001×10ml |
| `REC-EX-R008` | `EX-FNB-R-008` | ต้มยำกุ้งข้าวสวย | 003×80g · 024×300ml · 025×15g · 002×200g |
| `REC-EX-R009` | `EX-FNB-R-009` | ข้าวผัดอเมริกัน | 002×250g · 004×1ฟอง · 008×80g · 001×15ml |
| `REC-EX-R010` | `EX-FNB-R-010` | แกงจิกปลาดุก | 010×150g · 011×150g · 007×100ml · 024×200ml |
| `REC-EX-C001` | `EX-FNB-C-001` | เอสเพรสโซ่ | 015×18g |
| `REC-EX-C002` | `EX-FNB-C-002` | อเมริกาโน | 015×18g · 024×150ml |
| `REC-EX-C003` | `EX-FNB-C-003` | ลาเต้ | 015×18g · 016×180ml |
| `REC-EX-C004` | `EX-FNB-C-004` | คาปูชิโน | 015×22g · 016×120ml |
| `REC-EX-C005` | `EX-FNB-C-005` | มัจฉะลาเต้ | 017×10g · 016×180ml |
| `REC-EX-C006` | `EX-FNB-C-006` | ชาไทย | 018×15g · 019×30ml · 016×100ml |
| `REC-EX-C007` | `EX-FNB-C-007` | น้ำส้มคั้นสด | 020×200g |
| `REC-EX-C008` | `EX-FNB-C-008` | เค้กช็อกโกแลต | 021×100g · 022×50g · 004×1ฟอง · 016×50ml · 023×20g |

### 9.3 FNB — โต๊ะ/QR + ออเดอร์ + ชำระเงิน (ร้าน `RFAABCX`)

| ประเภท | ID / ค่า | รายละเอียด |
|---|---|---|
| โต๊ะ | `A1` / `A2` / `B1` | `qrToken` ตัวอย่าง `EXQR-RFAABCX-A1`, `EXQR-RFAABCX-A2`, `EXQR-RFAABCX-B1` (ต้องไม่ซ้ำกัน) |
| Order (paid, dine_in) | `EX-ORD-FNB-0001` | โต๊ะ A1 · source `staff` · items `EX-FNB-R-001`×1 @55 + `EX-FNB-C-006`×1 @45 · subtotal 100 · VAT 7 · serviceCharge 0 · total 107 · receipt `RFAABCX-20261221-0001` · queue 1 · paidAt `2026-12-21T10:30:00+07:00` · stockDeducted true |
| Payment | `EX-PAY-FNB-0001` | order `EX-ORD-FNB-0001` · method `cash` · amount 107 · paidAt เดียวกับ order |
| Order (paid, online_pickup) | `EX-ORD-FNB-0002` | customer `CUS-EX-001` · pickupTime `16:30` · pickupCode `3681D0` · items `EX-FNB-R-001`×1 @55 + `EX-FNB-C-006`×1 @45 · total 107 |
| Order (pending, dine_in) | `EX-ORD-FNB-0003` | โต๊ะ A2 · source `self` (QR) · items `EX-FNB-R-004`×2 @79 · status `pending` → ใช้ทดสอบ KOT `preparing → ready → served` |
| Order (cancelled) | `EX-ORD-FNB-0004` | items `EX-FNB-R-001`×1 · status `cancelled` · stockDeducted true → ใช้ทดสอบคืนสต็อก (restore) |

> enum จริง: `OrderStatus = pending|preparing|ready|served|paid|cancelled` · `OrderChannel = dine_in|takeaway|online_pickup` · `PaymentMethod = cash|card|qr` · `ItemStatus = pending|preparing|done`

### 9.4 FNB — สต็อก/ค่าใช้จ่าย/ปิดวัน (ร้าน `RFAABCX`)

| ประเภท | ตัวอย่าง | รายละเอียด |
|---|---|---|
| IngredientUsage (deduct) | `EX-USE-FNB-0001` | order `EX-ORD-FNB-0001`: 002 −250g @0.05 · 004 −2ฟอง @5.00 · 001 −20ml @0.03 · 012 −50g @0.05 · 018 −15g @0.30 · 019 −30ml @0.06 · 016 −100ml @0.05 · รวมต้นทุน 36.90 |
| IngredientUsage (restore) | `EX-USE-FNB-0002` | order `EX-ORD-FNB-0004` type `restore` · คืนตามสูตร R-001 ครบ 4 รายการ: 002 +250g · 004 +2ฟอง · 001 +20ml · 012 +50g |
| Expense | `EX-EXP-FNB-001` | วันที่ 2026-12-21 · category `วัตถุดิบ` · amount 850 · note `ซื้อกุ้ง/ไข่ ตลาดสด` |
| DailyClose | `EX-CLOSE-FNB-20261221-v1` | businessDate 2026-12-21 · version 1 · totalRevenue 107 · totalCost 36.90 · grossProfit 70.10 · orderCount 1 |

### 9.5 FNB — ลูกค้า (Customer)

| ID | ชื่อ | โทรศัพท์ | points | ใช้ทดสอบ |
|---|---|---|---|---|
| `CUS-EX-001` | ลูกค้าทดสอบ FNB | `0900000001` | 10 | สั่ง online_pickup ผ่าน `EX-ORD-FNB-0002` · ถ้าต้องทดสอบ customer login ให้ตั้ง hash ตอน seed จาก password `Cust@EX2601` (ห้ามเก็บ hash ใน master) |

---

## 10. Hotel — ห้อง / การจอง / Housekeeping (ร้าน `RHABAAX`)

> `room.status` และ `booking.status` เป็น **String** (ไม่ใช่ enum) — ค่าที่ UI ใช้จริง: `available`, `occupied`, `cleaning` / `reserved`, `checked_in`, `checked_out`, `cancelled`
> ราคาห้องในข้อ 6.5 เป็น **net** · `booking.total` ในตารางด้านล่างเป็น **ยอดรวม VAT 7%** (ตรงกับ Bridge ข้อ 16.4)

| ประเภท | ID / ห้อง | รายละเอียด |
|---|---|---|
| Room | `101` | `EX-HT-001` Standard · 1,200/คืน · status `occupied` |
| Room | `102` | Standard · 1,200 · status `available` |
| Room | `201` | `EX-HT-002` Deluxe · 1,800 · status `occupied` |
| Room | `202` | Deluxe · 1,800 · status `available` |
| Room | `301` | `EX-HT-003` Suite · 3,200 · status `available` |
| Room | `401` | `EX-HT-004` Family · 2,400 · status `cleaning` |
| Booking | `BK-EX-0001` | ห้อง 101 · guest `นายทดสอบ เข้าพัก` · checkIn `2026-12-21T14:00:00+07:00` · checkOut `2026-12-22T12:00:00+07:00` · status `reserved` · total 1,284 (net 1,200 + VAT 84) |
| Booking | `BK-EX-0002` | ห้อง 201 · guest `นางทดสอบ พักอยู่` · status `checked_in` · total 1,926 (net 1,800 + VAT 126) |
| Booking | `BK-EX-0003` | ห้อง 102 · guest `คุณทดสอบ เช็กเอาต์แล้ว` · status `checked_out` · total 1,284 (net 1,200 + VAT 84) · ใช้ทดสอบ Bridge `hotel.booking.checked_out` (ข้อ 16.4) |
| Booking (edge) | `BK-EX-0004` | ห้อง 101 ช่วงเดียวกับ `BK-EX-0001` → ต้องถูกปฏิเสธ (จองทับกัน) |
| Housekeeping | `HK-EX-0001` | ห้อง 101 · status `pending` · note `เปลี่ยนผ้าเช็ดตัว` |
| Housekeeping | `HK-EX-0002` | ห้อง 401 · status `cleaning` · note `ทำความสะอาดหลังเช็กเอาต์` |

> บริการเพิ่มในข้อ 6.5 (`EX-HT-005` อาหารเช้า 250/คน · `EX-HT-006` ทำความสะอาดเพิ่ม 300/ครั้ง) ให้ใช้เป็น order/item เพิ่มใน booking ตัวอย่างข้างบน

---

## 11. Pharmacy — ล็อตยา / คนไข้ / ใบสั่ง / อุณหภูมิ (ร้าน `RPCDAAX`)

> `DrugClass` enum จริง: `general_preparation|packaged|dangerous|controlled|psychotropic|non_medicine` · `StockMovementType`: `receive|dispense|adjustment|expiry_writeoff|return` · `OrderStatus`: `pending|paid|cancelled`

### 11.1 StockBatch (ล็อต/วันหมดอายุ)

| ID | SKU | batchNo | qty | expiryDate | ใช้ทดสอบ |
|---|---|---|---|---|---|
| `EX-BAT-PH-001` | `EX-PH-001` พาราเซตามอล | `PARA-EX-LOT01` | 120 | 2027-03-06 (+75 วัน) | ใกล้หมดอายุ → แจ้งเตือนระดับ six_to_eight_months |
| `EX-BAT-PH-002` | `EX-PH-006` Metformin (dangerous) | `MET-EX-LOT01` | 60 | 2027-07-19 (+210 วัน) | ยาอันตราย → ต้องเภสัชกรจ่าย |
| `EX-BAT-PH-003` | `EX-PH-007` ชุดตรวจ ATK | `ATK-EX-LOT00` | 10 | 2026-12-11 (−10 วัน) | หมดอายุแล้ว → expiry_writeoff |
| `EX-BAT-PH-004` | `EX-PH-008` ยาหยอดตา | `EYE-EX-LOT01` | 24 | 2027-05-20 (+150 วัน) | ต้องบันทึกอุณหภูมิ/label |

### 11.2 StockMovement

| ID | batch | type | qty | reason / order |
|---|---|---|---|---|
| `EX-MOV-PH-001` | `EX-BAT-PH-001` | `receive` | +120 | รับเข้าคลังวันที่ 2026-12-01 |
| `EX-MOV-PH-002` | `EX-BAT-PH-001` | `dispense` | −10 | order `EX-ORD-PH-0001` (จ่ายตามใบสั่ง `RX-EX-0001`) |
| `EX-MOV-PH-003` | `EX-BAT-PH-001` | `adjustment` | −2 | นับสต็อกจริงขาด 2 เม็ด |
| `EX-MOV-PH-004` | `EX-BAT-PH-003` | `expiry_writeoff` | −10 | หมดอายุ 2026-12-11 |
| `EX-MOV-PH-005` | `EX-BAT-PH-004` | `return` | +1 | ลูกค้าคืนสินค้า |

### 11.3 คนไข้ / ใบสั่ง / อุณหภูมิ / ป้ายยา

| ประเภท | ID | รายละเอียด |
|---|---|---|
| Patient | `P-EX-0001` | patientCode `P0001` · `นายทดสอบ ระบบ` · โทร `0900000002` · เกิด 1990-01-15 · active true |
| PatientAllergy | `EX-ALL-PH-001` | patient `P-EX-0001` · substance `Penicillin` · reaction `ผื่นแดง` · severity `high` |
| Prescription | `RX-EX-0001` | customerName `นายทดสอบ ระบบ` · doctorName `นพ.ทดสอบ ตัวอย่าง` · patient `P-EX-0001` · status `dispensed` |
| PrescriptionItem | `EX-RXI-PH-001` | prescription `RX-EX-0001` · SKU `EX-PH-001` ×10 @20 |
| Order | `EX-ORD-PH-0001` | status `paid` · source `staff` · items `EX-PH-001` ×10 @20 · subtotal 200 · VAT 14 · total 214 · payment `cash` 214 · ใช้ทดสอบ Bridge `pharmacy.sale.paid` (ข้อ 16.4) |
| TemperatureLog | `EX-TEMP-PH-001` | 2026-12-21T08:00:00+07:00 · อุณหภูมิ 5.0°C · ความชื้น 55 · note `ตู้เย็นยาปกติ` |
| LabelTemplate | `EX-LABEL-PH-001` | name `EX มาตรฐาน` · pharmacyName `EXC ยาดี สาขาโรงพยาบาล` · address `123 ถนนตัวอย่าง แขวงทดสอบ เขตตัวอย่าง กรุงเทพฯ` · phone `02-000-0000` · licenseNo `EX-LICENSE-TEST` (เลขจำลอง) · warningText `อ่านฉลากก่อนใช้ยา` · active true |

---

## 12. Rental — ทรัพย์สิน / สัญญา / ค่าเช่า / ซ่อม (ร้าน `RRBCAAX`)

> `asset.status`, `contract.status`, `rent.status`, `maintenance.status` เป็น **String** — ค่าที่ UI ใช้: `available|rented` / `active|expired|cancelled` / `pending|paid|overdue` / `pending|in_progress|done` (priority `normal|high`)
> `contract.rentAmount` เป็น **net** · `rent.amount` ในตารางด้านล่างเป็น **ยอดรวม VAT 7%** (ตรงกับ Bridge ข้อ 16.4)

| ประเภท | ID | รายละเอียด |
|---|---|---|
| Asset | `AST-EX-001` | `EX-RN-003` เครื่องโปรเจคเตอร์ · assetType `equipment` · price 500/วัน · status `rented` |
| Asset | `AST-EX-002` | `EX-RN-004` จักรยานให้เช่า · assetType `equipment` · price 200/วัน · status `available` |
| Contract | `CTR-EX-001` | asset `AST-EX-001` · tenant `บริษัท ผู้เช่าทดสอบ จำกัด` · 2026-12-01 → 2027-01-01 · rentAmount 15,000 (30 วัน × 500) · status `active` |
| Rent | `RENT-EX-001` | contract `CTR-EX-001` · amount 16,050 (net 15,000 + VAT 1,050) · dueDate 2026-12-31 · status `pending` |
| Rent | `RENT-EX-002` | contract `CTR-EX-001` · amount 16,050 (net 15,000 + VAT 1,050) · paidAt 2026-11-30 · status `paid` (ใช้ทดสอบ Bridge `rent.receipt`) |
| Maintenance | `MNT-EX-001` | asset `AST-EX-002` · description `เปลี่ยนยางในล้อหน้า` · cost 300 · status `pending` · priority `normal` |

> `EX-RN-001` โต๊ะทำงาน 150/วัน · `EX-RN-002` ห้องประชุม 300/ชม. · `EX-RN-005` พื้นที่จัดงาน 2,500/วัน — ใช้สร้าง asset/contract เพิ่มได้จากตารางนี้ **โดยไม่ต้องตั้งชื่อเอง**

---

## 13. Retail — โปรโมชัน / สต็อก / ออเดอร์ (ร้าน `RTCCAAX`)

> `StockMovementType` enum จริง: `receive|sale|adjust|damage|return` · `OrderStatus`: `pending|paid|cancelled` · `PaymentMethod`: `cash|card|qr`

| ประเภท | ID | รายละเอียด |
|---|---|---|
| Promotion | `PROMO-EX-001` | name `ลด 10 บาท น้ำดื่ม 500 มล.` · promoType `fixed` · value 10 · 2026-12-01 → 2026-12-31 · active true |
| Order | `EX-ORD-RT-0001` | status `paid` · items `EX-RT-001`×2 @10 + `EX-RT-006`×1 @35 · total 55 · payment `cash` 55 |
| StockMovement | `EX-MOV-RT-001` | `EX-RT-001` type `receive` +120 · unitCost 6 · note `สต็อกเปิด` |
| StockMovement | `EX-MOV-RT-002` | `EX-RT-001` type `sale` −2 · order `EX-ORD-RT-0001` |
| StockMovement | `EX-MOV-RT-003` | `EX-RT-004` type `adjust` −1 · note `นับสต็อกจริงขาด 1` |
| StockMovement | `EX-MOV-RT-004` | `EX-RT-003` type `damage` −1 · note `กระป๋องบุบ` |
| StockMovement | `EX-MOV-RT-005` | `EX-RT-007` type `return` +1 · note `ลูกค้าคืนสินค้า` |

---

## 14. Service — งานบริการ / สัญญา (ร้าน `RSUAAAX`)

> `Booking.status` / `ServiceContract.status` เป็น **String** — ค่าที่ UI ใช้: `pending|confirmed|in_progress|done|cancelled` / `active|completed|cancelled`

| ประเภท | ID | รายละเอียด |
|---|---|---|
| Booking | `SVBK-EX-0001` | customer `คุณลูกค้า ทดสอบ` · service `EX-SV-001` ทำความสะอาดบ้าน · start `2026-12-22T10:00:00+07:00` · end `12:00` · status `pending` · note `ทำความสะอาด 3 ห้อง` |
| Booking | `SVBK-EX-0002` | customer `คุณลูกค้า ทดสอบ` · service `EX-SV-002` ซ่อมแอร์ · start 2026-12-20 · status `done` |
| Booking | `SVBK-EX-0003` | service `EX-SV-005` รับส่งเอกสาร · status `cancelled` · statusBeforeCancel `pending` |
| ServiceContract | `SVCT-EX-0001` | customer `บริษัท สำนักงานทดสอบ จำกัด` · service `EX-SV-001` · start 2026-12-01 · end 2026-12-31 · amount 3,424 (4 ครั้ง × 800 = net 3,200 + VAT 224) · status `active` · ใช้ทดสอบ Bridge `service.contract.paid` (ข้อ 16.4) |

> บริการ `EX-SV-003` สอนพิเศษ 400/ชม. และ `EX-SV-004` ตัดเย็บ 350/ชิ้น ให้ใช้เป็น serviceId ใน booking เพิ่มได้ ไม่ต้องตั้งชื่อใหม่

---

## 15. Core (Accounting Hub) — group / เอกสารการเงิน / บัญชี

### 15.1 Group & membership (RBAC)

> ระบบมี group พื้นฐานอยู่แล้ว: id `1 = Superadmin` (is_system true) · `2 = Admin` (true) · `3 = User` (false) — `users.role` คือสิ่งให้สิทธิ์หลัก (C9) group ใช้สำหรับ permission matrix เพิ่มเติม

| user | email | group | ใช้ทดสอบ |
|---|---|---|---|
| U01 | `superadmin@exa.example.test` | `1 Superadmin` | เห็น `/admin` จัดการ group/permission/license |
| U02 | `admin.core@exa.example.test` | `2 Admin` | เห็นหน้าบริษัทตัวเอง ถูกปฏิเสธหน้า superadmin |
| U03 | `user.core@exa.example.test` | `3 User` | เข้า `/admin` ได้ 403 |

| ตาราง | ตัวอย่าง seed | หมายเหตุ |
|---|---|---|
| `user_groups` | U01→group `1` · U02→group `2` · U03→group `3` | membership ตามตาราง user ด้านบน (1 user ต่อ 1 group ในชุดนี้) |
| `group_permissions` | group `1` = `settings:write`, `support:read`, `support:reply` · group `2` = `support:read`, `support:reply` · group `3` = ไม่มี (`read-only`) | ใช้ทดสอบ permission matrix; `users.role` ยังเป็นสิทธิ์หลักตาม C9 |

> ตัวอย่าง permission: `settings:write` เฉพาะ Superadmin · `support:read` / `support:reply` สำหรับ Admin · User อ่านอย่างเดียว — **ห้ามเพิ่ม role ใหม่เอง** ให้ใช้ lowercase `superadmin|admin|user` ตาม C9

### 15.2 company_settings (บริษัท `EX-CO-01`)

| ฟิลด์ | ค่าตัวอย่าง |
|---|---|
| `company_name` | `Example Food & Beverage Group Co., Ltd.` |
| `tax_id` | `9900000000015` (ข้อ 8.1) |
| `address` | `123 ถนนตัวอย่าง แขวงทดสอบ เขตตัวอย่าง กรุงเทพฯ 10110` |
| `phone` / `email` / `website` | `02-000-0000` / `contact@exa.example.test` / `https://exa.example.test` |
| `vat_rate` / `withholding_tax_rate` | `7.00` / `3.00` |
| `is_vat_registered` / `currency` | `true` / `THB` |
| prefix | invoice `INV` · quotation `QT` · receipt `REC` · journal `GJ` |
| `bank_*` | `ธนาคารตัวอย่าง` / `บัญชีทดสอบ MBSuite` / `000-0-00000-0` / `สาขาตัวอย่าง` (เลขจำลองทั้งหมด) |

### 15.3 เอกสารการเงิน (บริษัท `EX-CO-01`)

| ตาราง | ID / เลขที่ | รายละเอียด |
|---|---|---|
| `contacts` | `CT-EX-001` | `บริษัท ลูกค้าทดสอบ จำกัด` · `buyer@exc.example.test` · `0900000003` · tax_id `9900000000024` (ใช้ TIN บริษัทอื่นเป็นคู่ค้า ตามข้อ 8.4) |
| `invoices` | `INV-EX-202612-0001` | issue 2026-12-21 · due 2026-12-28 · contact `CT-EX-001` · net 1,000 · VAT 70 · total 1,070 · discount 0 · status `sent` |
| `invoice_items` | `EX-INVI-001` | invoice ข้างบน · description `ค่าบริการอาหารทดสอบ` · qty 1 · unit_price 1,000 · total 1,000 |
| `payments` (AR) | `PM-EX-202612-0001` | invoice ข้างบน · amount 1,070 · date 2026-12-21 · method `bank_transfer` · status `completed` · wht 0 |
| `quotations` | `QT-EX-202612-0001` | status `draft` |
| `expenses` | `EXP-EX-202612-0001` | title `ค่าแก๊สร้าน` · amount 500 · date 2026-12-20 · status `paid` · contact `CT-EX-001` |
| `payment_vouchers` | `PV-EX-202612-0001` | issue 2026-12-20 · amount 500 · status `issued` |
| `services` (catalog) | `SVC-EX-001` | service_code `SVC-EX-001` · name `ค่าบริการอาหารทดสอบ` · service_type `service` · unit_price 1,000 · is_wht_applicable `true` |
| `chart_of_accounts` | `1121` ลูกหนี้การค้า · `4110` รายได้จากการขาย · `2121` ภาษีขาย · `1111` เงินสด | ใช้รหัสจริงจาก `lib/journaling.ts` (COA_ACCOUNTS) ห้ามตั้งเลขบัญชีเอง |
| `journal_entries` | `GJ-EX-202612-0001` | 2026-12-21 · อ้าง invoice `INV-EX-202612-0001` · debit `1121` 1,070 · credit `4110` 1,000 + `2121` 70 · VAT 70 |

### 15.4 หมายเหตุภาษีที่ต้องใช้กับเอกสารข้างบน

- VAT 7% ของ net 1,000 = 70 · total 1,070 (ไม่หัก ณ ที่จ่าย) — ตรงกับ `TH_TAX_PROFILE`
- ถ้าทดสอบ WHT 3% ให้ตั้ง `wht_amount = 30` ใน `payments` และเพิ่ม journal debit `1142` / credit `1121` 30 ตาม COA_ACCOUNTS
- `company_id` ในทุกตารางต้องเป็น **numeric id ที่ seed ให้** ไม่ใช่ `EX-CO-01` (ข้อ 0.1)

---

## 16. ตัวอย่าง JSON สำหรับเรียก API (ต้องส่งแบบนี้ อย่าเดาเอง)

### 16.1 Login (6 module + Core)

```json
{"email":"owner.fnb@exa.example.test","password":"Test@EX2604","shopCode":"RFAABCX"}
```

Core ใช้ `{"email":"superadmin@exa.example.test","password":"Test@EX2601"}` (ไม่ส่ง `shopCode`) · Pharmacy เพิ่ม `"portal":"owner"` หรือ `"portal":"staff"` (ข้อ 0.4–0.5)

### 16.2 Register

```json
{"name":"ฌอน ทดสอบ","email":"signup.happy@signup.example.test","password":"Signup@EX2601","confirmPassword":"Signup@EX2601","companyName":"Example Signup Shop","acceptTerms":true,"businessType":"restaurant"}
```

```json
{"shopName":"ร้านสมัครใหม่ ทดสอบ","ownerName":"ฌอน ทดสอบ","email":"signup.happy@signup.example.test","password":"Signup@EX2601","shopType":"rice","acceptTerms":true}
```

> ตัวอย่างแรก = Core `/api/register` · ตัวอย่างที่สอง = FNB `/api/register` (`shopType` ได้ `rice|coffee`) · `acceptTerms` ต้องเป็น `true` · ใช้ SG01–SG05 ในข้อ 5 เป็นชุดทดสอบ

### 16.3 Bridge envelope — `order.paid` (FNB → Core)

```json
{
  "event": "order.paid",
  "event_version": 1,
  "idempotency_key": "fnb:order.paid:EX-ORD-FNB-0001",
  "company_id": 1,
  "shop_code": null,
  "source_app": "fnb",
  "source_id": "EX-ORD-FNB-0001",
  "occurred_at": "2026-12-21T10:30:00+07:00",
  "correlation_id": "fnb:order.paid:EX-ORD-FNB-0001",
  "data": {
    "order_id": "EX-ORD-FNB-0001",
    "table_number": "A1",
    "items": [
      {"product_id": null, "product_name": "ข้าวผัดไข่", "qty": 1, "price": 55},
      {"product_id": null, "product_name": "ชาไทย", "qty": 1, "price": 45}
    ],
    "total": 107,
    "payment_method": "cash",
    "paid_at": "2026-12-21T10:30:00+07:00",
    "currency": "THB"
  }
}
```

> `company_id: 1` หมายถึง **numeric `companies.id` ที่ seed ให้** (แทน `EX-CO-01`) · ต้องตรงกับ bridge key ของ tenant มิเช่นนั้น 403 `company_id does not match bridge key` (SEC-02) · ร้าน standalone ที่ยังไม่ linked ให้ส่ง `company_id: null` + `shop_code` → ถูกเก็บใน outbox สถานะ `awaiting_link` และ **ไม่ส่งเข้า Core** (ห้ามแก้เป็น company id เอง)

### 16.4 data สำหรับ event อื่น (ใส่ใน envelope เดียวกันเปลี่ยน `event`/`idempotency_key`)

| event | `data` ตัวอย่าง (ฟิลด์ที่ validation ต้องการ) |
|---|---|
| `rent.receipt` | `{"receipt_id":"RENT-EX-002","amount":16050,"vat_amount":1050,"wht_amount":0,"paid_at":"2026-11-30T09:00:00+07:00","payment_method":"bank_transfer","contract_id":"CTR-EX-001","tenant_name":"บริษัท ผู้เช่าทดสอบ จำกัด","period":"2026-12"}` |
| `hotel.booking.checked_out` | `{"booking_id":"BK-EX-0003","amount":1284,"vat_amount":84,"paid_at":"2026-12-21T12:00:00+07:00","payment_method":"card","guest_name":"คุณทดสอบ เช็กเอาต์แล้ว","room_number":"102","check_out":"2026-12-21T12:00:00+07:00"}` |
| `pharmacy.sale.paid` | `{"order_id":"EX-ORD-PH-0001","amount":214,"vat_amount":14,"paid_at":"2026-12-21T11:00:00+07:00","payment_method":"cash"}` |
| `service.contract.paid` | `{"contract_id":"SVCT-EX-0001","amount":3424,"vat_amount":224,"paid_at":"2026-12-21T15:00:00+07:00","payment_method":"bank_transfer","customer_name":"บริษัท สำนักงานทดสอบ จำกัด"}` |
| `payment.received` | ใช้ `data` รูปแบบเดียวกับ `order.paid` ได้ (ต้องมี `order_id` หรือ `id`) |

> field ที่ใช้ได้: `receipt_id` หรือ `rent_id`/`id` · `booking_id` หรือ `id` · `order_id` หรือ `id` · `contract_id` หรือ `id` · `amount` หรือ `total` (`amount > 0` ทุก event) · `vat_amount` ต้อง ≤ `amount` · `paid_at` ต้องเป็นวันที่ valid · `company_id` ถ้าส่งต้องตรงกับ tenant ของ bridge key

---

## 17. การเชื่อมโยงข้ามโมดูล (ไม่มี SSO · อย่าสับสน)

| ร้าน | `core_company_id` | Bridge | หมายเหตุ |
|---|---|---|---|
| Core `shops` (ตารางกลาง) | ใช้ `shop_code` ตามข้อ 2/3 · `company_id` = numeric id หรือ `null` | — | เก็บ mapping กับร้านของแต่ละโมดูล; **ห้าม**ใช้ `#id` เป็น shop code |
| `RFAABCX` และเฟรนชายอื่น ๆ (ข้อ 2) | numeric id ของ `EX-CO-01`/`02`/`03` ตามบริษัท | configured (key ตั้งตอน seed) | ส่ง event เข้า Core ได้ |
| `RFUAAAX`, `RFUBBBX`, `RFUCCCX`, `RTUAAAX`, `RTUBBBX`, `RPUAAAX`, `RHUAAAX`, `RRUAAAX`, `RSUAAAX`, `RSUBBBX` (standalone ข้อ 3) | `null` | ยังไม่ configured / `awaiting_link` | หลัง seed อย่าเดา company id ให้ร้านเหล่านี้ — ต้อง link โดยเจ้าของก่อน |
| ทุก user | `core_user_id` เป็น reference อย่างเดียว | — | ล็อกอินแยกทุกแอป (C2) · อีเมลซ้ำกันได้คนละ role/คนละร้าน |
| Bridge key / secret | **ห้าม**เก็บในไฟล์นี้ | เก็บใน isolated test env เท่านั้น | ไฟล์นี้เก็บแค่ state `configured|not configured` |

---

## 18. ประวัติการเปลี่ยนแปลง

| วันที่ | ผู้ทำ | การเปลี่ยนแปลง |
|---|---|---|
| 2026-12-21 | ฌอน | สร้างไฟล์ชุดข้อมูลตัวอย่างกลางครั้งแรก: บริษัท 3 · แฟรนชาย 15 · standalone 10 · user ถาวร 20 · signup 5 · สินค้า 50 (รวม 1 ไฟล์) |
| 2026-12-21 | ฌอน | เพิ่มเลขผู้เสียภาษี (TIN) จำลอง 13 หลักผ่าน checksum: บริษัท 3 · เฟรนชาย 15 · standalone 10 (ข้อ 8) |
| 2026-12-21 | ฌอน | `Developer-Team/READMEX.md` เปลี่ยนเป็นประกาศแจ้ง Dev ทุกคน: ยกเลิกชุดเดิม + ใช้ไฟล์นี้เป็นแหล่งความจริงเดียว (ชุดเก่าลบจาก DB ได้เลยตามคำสั่งเจ้าของ) |
| 2026-12-21 | ฌอน | เพิ่มข้อ 9–17: วัตถุดิบ/สูตร/โต๊ะ/ออเดอร์/สต็อก/ปิดวัน FNB · ห้อง/การจอง/housekeeping · ล็อตยา/คนไข้/ใบสั่ง/อุณหภูมิ · ทรัพย์สิน/สัญญา/ค่าเช่า · โปรโมชัน/สต็อก retail · booking/sัญญาบริการ · group/เอกสารการเงิน/Core · JSON login/register/Bridge · cross-module map — ห้าม Dev แต่ง record/payload เอง |
| 2026-12-21 | ฌอน | แก้ Anti-Drift รอบตรวจความครบ: ชื่อร้าน H01 เป็นภาษาไทยล้วน · credential เก่าถูกยกเลิก (เหลือ email เพื่อ cleanup) · waiter role พร้อมใช้งาน (migration apply 13/16 ธ.ค.) · ปรับยอด VAT ใน hotel/pharmacy/rental/service ให้ตรงกับ payload Bridge · แก้ต้นทุน DailyClose เป็น 36.90 |
| 2026-12-30 | MBA (AI) | Sync ข้อเท็จจริง: แก้ชื่อ `RRBCAAX` จาก `เช่าอุปกรณ์ ออกการ` → `เช่าอุปกรณ์สำนักงาน` (master+local DB) · คืนแถว `RRBCBBX` ใน local rental DB และปรับ index `core_company_id` เป็น non-unique ให้ตรง migration `mbs_rental_unlimited_branches` (ไม่ใช่ unique) |
| 2026-12-30 | ฌอน | เพิ่ม N01–N05 (ข้อ 4.1) + mapping 57 บริบท (ข้อ 4.2) ตาม commit `09af3fd` → รวม **25 user ถาวร**, Core `users` 60 accounts; ปรับหัวข้อข้อ 4 และข้อ 5 ให้ตรงข้อ 0.9/4.1/4.2 และ `AGENTS.md` (คงบันทึก historical 2026-12-21 ไว้) |

## การแก้ไข 2026-12-21 (โดย SubQ Savant)
- แก้ `shop_code` ทุกตัวจาก 6 เป็น 7 ตัวอักษร (`R` + 6) ตามรูปแบบจริงที่แอปบังคับ (เติม `X`) — ตรวจแล้วว่าการล็อกอินด้วยรหัส 6 ตัวเดิมจะได้ 401
- แก้ scenario SG03 ให้ใช้รหัสผ่านที่สั้นกว่า 8 ตัวจริง (`Sh0rt!`) เพราะ `Signup@EX2603` ยาวพอและระบบยอมรับ (สมัครได้ 201)
- หมายเหตุ: ชุดนี้เป็น spec สำหรับ seed ลง disposable DB เท่านั้น ยังไม่ถูก seed ลง production deployment

---

## 19. LICENSE TEST DATA — ชุดทดสอบออก License ผ่าน MBA UI (2026-12-23)

> **ห้ามลบ** — ทุกแถวคือหลักฐานการทดสอบจริงบนหน้า UI ของ MBA ใช้ยืนยันผลและทดสอบย้อนหลังได้
> สร้างโดย: สมัคร company ผ่าน `/register` (Core UI) → ออก license ผ่าน `/admin/licenses/issue` (MBA UI)
> รหัสผ่านของบัญชีทดสอบทุกตัว: รูปแบบ `License@EX26<NN>` (NN = เลข 2 หลักของแถว) · ข้อมูลทดสอบ 100%

**กติกาการใช้**
- แก้ไข license ผ่าน UI = ปุ่ม **Renew** (หน้ารายการหรือหน้ารายละเอียด) · ลบ/ยกเลิก = ปุ่ม **Revoke** (ไม่มีปุ่ม Delete)
- Company ID ด้านล่างคือ `companies.id` จริงใน DB ที่ deployed ใช้
- Login account คือบัญชีที่สร้างจากหน้า register (คนละชุดกับ U01–U20 ในข้อ 4) และ map กับ master account ที่ใช้จำลองอยู่ในคอลัมน์ท้าย

| License | Company (ID) | Login account | Tier | Mode | หมดอายุ | Max users | Max tx/เดือน | Business type | จำลองแทน |
|---|---|---|---:|---|---|---:|---:|---|---|
| L01 | LIC-TEST-01 EXA ข้าวดี (22) | `lic.test.01@license.example.test` | STANDARD | subscription | 2027-06-30 | 10 | 2,000 | fnb | U01 |
| L02 | LIC-TEST-02 EXC มินิมาร์ท (23) | `lic.test.02@license.example.test` | PROFESSIONAL | subscription | 2027-01-06 | 2 | 500 | retail | U02 |
| L03 | LIC-TEST-03 บริการบ้านสะอาด (24) | `lic.test.03@license.example.test` | AUDIT | subscription | 2027-02-21 | 5 | 2,000 | service | U03 |
| L04 | LIC-TEST-04 ธุรกิจทั่วไป (30) | `lic.test.04@license.example.test` | STANDARD | subscription | 2027-03-23 | 10 | 5,000 | general | U04 |
| L05 | LIC-TEST-05 EXA ข้าวดี (31) | `lic.test.05@license.example.test` | PROFESSIONAL | subscription | 2027-06-21 | 20 | 10,000 | fnb | U05 |
| L06 | LIC-TEST-06 ธุรกิจทั่วไป (27) | `lic.test.06@license.example.test` | ENTERPRISE | subscription | 2027-12-23 | 50 | 50,000 | general | U06 |
| L07 | LIC-TEST-07 EXA ข้าวดี (28) | `lic.test.07@license.example.test` | AUDIT | perpetual | ไม่มี | 100 | 100,000 | fnb | U07 |
| L08 | LIC-TEST-08 บริการบ้านสะอาด (32) | `lic.test.08@license.example.test` | STANDARD | subscription | 2029-12-22 | 1 | 100 | service | U08 |
| L09 | LIC-TEST-09 ธุรกิจทั่วไป (33) | `lic.test.09@license.example.test` | PROFESSIONAL | subscription | 2026-12-30 | 2 | 500 | general | U09 |
| L10 | LIC-TEST-10 EXA ข้าวดี (34) | `lic.test.10@license.example.test` | ENTERPRISE | subscription | 2027-01-06 | 3 | 1,000 | fnb | U10 |
| L11 | LIC-TEST-11 EXC มินิมาร์ท (35) | `lic.test.11@license.example.test` | AUDIT | subscription | 2027-01-22 | 5 | 2,000 | retail | U11 |
| L12 | LIC-TEST-12 EXC ยาดี (36) | `lic.test.12@license.example.test` | STANDARD | subscription | 2027-12-23 (Renew แล้ว) | 3 | 500 | pharmacy | U12 |
| L13 | LIC-TEST-13 EXB Stay (37) | `lic.test.13@license.example.test` | PROFESSIONAL | subscription | 2027-03-23 | 20 | 10,000 | hotel | U13 |
| L14 | LIC-TEST-14 EXA ข้าวดี (38) | `lic.test.14@license.example.test` | ENTERPRISE | perpetual | ไม่มี | 50 | 50,000 | fnb | U14 |
| L15 | LIC-TEST-15 EXC มินิมาร์ท (39) | `lic.test.15@license.example.test` | AUDIT | subscription | 2027-12-23 | 100 | 100,000 | retail | U15 |
| L16 | LIC-TEST-16 EXC ยาดี (40) | `lic.test.16@license.example.test` | STANDARD | subscription | 2028-12-22 | 1 | 100 | pharmacy | U16 |
| L17 | LIC-TEST-17 บริการบ้านสะอาด (41) | `lic.test.17@license.example.test` | PROFESSIONAL | subscription | 2029-12-22 | 2 | 500 | service | U17 |
| L18 | LIC-TEST-18 EXB Stay (42) | `lic.test.18@license.example.test` | ENTERPRISE | subscription | 2026-12-30 | 3 | 1,000 | hotel | U18 |
| L19 | LIC-TEST-19 EXB Rent (43) | `lic.test.19@license.example.test` | AUDIT | subscription | 2027-01-06 | 5 | 2,000 | rental | U19 |
| L20 | LIC-TEST-20 ธุรกิจทั่วไป (44) | `lic.test.20@license.example.test` | STANDARD | subscription | 2027-01-22 | 10 | 5,000 | general | U20 |
| L21 | LIC-TEST-21 EXA ข้าวดี (45) | `lic.test.21@license.example.test` | PROFESSIONAL | perpetual | ไม่มี | 20 | 10,000 | fnb | SG01 |
| L22 | LIC-TEST-22 EXC มินิมาร์ท (46) | `lic.test.22@license.example.test` | ENTERPRISE | subscription | 2027-03-23 | 50 | 50,000 | retail | SG05 |
| L23 | LIC-TEST-23 EXC ยาดี (47) | `lic.test.23@license.example.test` | AUDIT | subscription | 2027-06-21 | 100 | 100,000 | pharmacy | U01 |
| L24 | LIC-TEST-24 บริการบ้านสะอาด (48) | `lic.test.24@license.example.test` | STANDARD | subscription | 2027-12-23 | 1 | 100 | service | U02 |
| L25 | LIC-TEST-25 EXB Stay (49) | `lic.test.25@license.example.test` | PROFESSIONAL | subscription | 2028-12-22 | 2 | 500 | hotel | U03 |
| L26 | LIC-TEST-26 EXB Rent (50) | `lic.test.26@license.example.test` | ENTERPRISE | subscription | 2029-12-22 | 3 | 1,000 | rental | U04 |
| L27 | LIC-TEST-27 ธุรกิจทั่วไป (51) | `lic.test.27@license.example.test` | AUDIT | subscription | 2026-12-30 | 5 | 2,000 | general | U05 |
| L28 | LIC-TEST-28 EXA ข้าวดี (52) | `lic.test.28@license.example.test` | STANDARD | perpetual | ไม่มี | 10 | 5,000 | fnb | U06 |
| L29 | LIC-TEST-29 EXC มินิมาร์ท (53) | `lic.test.29@license.example.test` | PROFESSIONAL | subscription | 2027-01-22 | 20 | 10,000 | retail | U07 |
| L30 | LIC-TEST-30 EXC ยาดี (54) | `lic.test.30@license.example.test` | ENTERPRISE | subscription | 2027-02-21 | 50 | 50,000 | pharmacy | U08 |
| L31 | LIC-TEST-31 บริการบ้านสะอาด (55) | `lic.test.31@license.example.test` | AUDIT | subscription | 2027-03-23 | 100 | 100,000 | service | U09 |
| L32 | LIC-TEST-32 EXB Stay (56) | `lic.test.32@license.example.test` | STANDARD | subscription | 2027-06-21 | 1 | 100 | hotel | U10 |
| L33 | LIC-TEST-33 EXB Rent (57) | `lic.test.33@license.example.test` | PROFESSIONAL | subscription | 2027-12-23 | 2 | 500 | rental | U11 |
| L34 | LIC-TEST-34 ธุรกิจทั่วไป (58) | `lic.test.34@license.example.test` | ENTERPRISE | subscription | 2028-12-22 | 3 | 1,000 | general | U12 |
| L35 | LIC-TEST-35 EXA ข้าวดี (59) | `lic.test.35@license.example.test` | AUDIT | perpetual | ไม่มี | 5 | 2,000 | fnb | U13 |
| L36 | LIC-TEST-36 EXC มินิมาร์ท (60) | `lic.test.36@license.example.test` | STANDARD | subscription | 2026-12-30 | 10 | 5,000 | retail | U14 |
| L37 | LIC-TEST-37 EXC ยาดี (61) | `lic.test.37@license.example.test` | PROFESSIONAL | subscription | 2027-01-06 | 20 | 10,000 | pharmacy | U15 |
| L38 | LIC-TEST-38 บริการบ้านสะอาด (62) | `lic.test.38@license.example.test` | ENTERPRISE | subscription | 2027-01-22 | 50 | 50,000 | service | U16 |
| L39 | LIC-TEST-39 EXB Stay (63) | `lic.test.39@license.example.test` | AUDIT | subscription | 2027-02-21 | 100 | 100,000 | hotel | U17 |
| L40 | LIC-TEST-40 EXB Rent (64) | `lic.test.40@license.example.test` | STANDARD | subscription | 2027-03-23 | 1 | 100 | rental | U18 |
| L41 | LIC-TEST-41 ธุรกิจทั่วไป (65) | `lic.test.41@license.example.test` | PROFESSIONAL | subscription | 2027-06-21 | 2 | 500 | general | U19 |
| L42 | LIC-TEST-42 EXA ข้าวดี (66) | `lic.test.42@license.example.test` | ENTERPRISE | perpetual | ไม่มี | 3 | 1,000 | fnb | U20 |
| L43 | LIC-TEST-43 EXC มินิมาร์ท (67) | `lic.test.43@license.example.test` | AUDIT | subscription | 2028-12-22 | 5 | 2,000 | retail | SG01 |
| L44 | LIC-TEST-44 EXC ยาดี (68) | `lic.test.44@license.example.test` | STANDARD | subscription | 2029-12-22 | 10 | 5,000 | pharmacy | SG05 |
| L45 | LIC-TEST-45 บริการบ้านสะอาด (69) | `lic.test.45@license.example.test` | PROFESSIONAL | subscription | 2026-12-30 | 20 | 10,000 | service | U01 |
| L46 | LIC-TEST-46 EXB Stay (70) | `lic.test.46@license.example.test` | ENTERPRISE | subscription | 2027-01-06 | 50 | 50,000 | hotel | U02 |
| L47 | LIC-TEST-47 EXB Rent (71) | `lic.test.47@license.example.test` | AUDIT | subscription | 2027-01-22 | 100 | 100,000 | rental | U03 |
| L48 | LIC-TEST-48 ธุรกิจทั่วไป (72) | `lic.test.48@license.example.test` | STANDARD | subscription | 2027-02-21 | 1 | 100 | general | U04 |
| L49 | LIC-TEST-49 EXA ข้าวดี (73) | `lic.test.49@license.example.test` | PROFESSIONAL | perpetual | ไม่มี | 2 | 500 | fnb | U05 |
| L50 | LIC-TEST-50 EXC มินิมาร์ท (74) | `lic.test.50@license.example.test` | ENTERPRISE | subscription | 2027-06-21 (Revoke→ออกคืนแล้ว) | 3 | 1,000 | retail | U06 |

**ปัญหาที่พบจากการทดสอบจริง (2026-12-23)**
1. หน้า `/register` มีตัวเลือก Hotel/Rental แต่ DB เดิมปฏิเสธ: `violates check constraint "companies_business_type_check"` → สมัครไม่สำเร็จ และ UI โชว์ error ดิบจาก DB
   - แก้แล้วในโค้ด: migration `2026-12-23_align_companies_business_type_check.sql` + ข้อความ error ภาษาไทย (commit Core `e9d3ca6`) · **apply migration บน Neon แล้ว 2026-12-23** · ทดสอบซ้ำ L13 (Hotel) สมัคร+ออก license สำเร็จ · ข้อความ error ภาษาไทยจะมีผลหลัง redeploy ครั้งถัดไป
2. ช่องวันหมดอายุเป็น native date input: พิมพ์ผ่าน browser fill ไม่ได้ ต้องคลิกแล้วพิมพ์ทีละหลักตามลำดับ **MMDDYYYY** (อเมริกัน) แม้ UI เป็นภาษาไทย
3. หน้า Issue License แสดงเฉพาะ company ที่มีอยู่แล้ว และ MBA ไม่มีหน้าสร้าง company → ต้องสมัคร company จาก Core `/register` ก่อนเสมอ
4. ไม่มีปุ่ม Delete license มีแค่ Renew/Revoke
5. ทดสอบแล้ว: Renew (L12) สำเร็จ · Revoke (L50) สำเร็จเป็นสถานะ Revoked แล้วออก license คืนให้กลับ Active (มีประวัติทั้ง ISSUE/REVOKE/ISSUE)

**หมายเหตุ multi-shop login (2026-12-24)**
- อีเมลเดียวกันอยู่ได้หลายร้านในโมดูลเดียว (unique ตาม `company_id + email`) แต่ **ต้องส่ง `shopCode` ทุกครั้ง**
- ถ้าโค้ดยังไม่รองรับ (ก่อน deploy `c8c25b9`) การมีอีเมลซ้ำจะทำให้ login พังทุกสาขา — ห้าม seed ซ้ำก่อนโค้ดพร้อม
- สถานะปัจจุบัน (2026-12-24): มี owner login ครบ 3 สาขา `RPCDAAX`/`RPCDBBX`/`RPUAAAX` · ทดสอบ login ด้วย shopCode แล้วได้ 200 ทุกสาขา
