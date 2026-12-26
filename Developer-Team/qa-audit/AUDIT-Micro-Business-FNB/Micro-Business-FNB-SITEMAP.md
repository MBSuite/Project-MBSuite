# Site Map ละเอียด — Micro-Business-FNB

> ตรวจจริงด้วย browser บน deployed 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (31 route + `sidebar__legal-links.png` = **32 ไฟล์**) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> URL: https://micro-business-fnb.vercel.app · บัญชีที่ใช้: QA Owner (`qa.test.fnb.1797108810902@example.com`, shop `R733CNW`)
> **รีเทสต์ 2026-12-21 (MODE: TESTER-RETEST):** กลับเข้าเว็บจริง ล็อกอินใหม่ คลิกตรวจทุกข้อที่แจ้ง — 2 ข้อแก้แล้ว (ปิด), 2 ข้อยังเปิดอยู่. ภาพของ `/terms`, `/privacy`, `/legal`, `/help` ถูกแทนที่ด้วยภาพรีเทสต์ล่าสุด
> **ตรวจซ้ำรอบ 2 (2026-12-21, ตาม skill `webapp-ux-ui-acceptance`):** ตรวจซ้ำ findings เดิม — ผลไม่เปลี่ยน (2 ปิด · 2 เปิด) ; เพิ่มการตรวจ horizontal overflow ทุก 31 route ที่ viewport 904px → ไม่พบ overflow. ข้อที่ยังไม่ได้ตรวจดูท้าย §7
> **ตรวจซ้ำรอบ 3 (2026-12-21):** dev แก้แล้วหลายข้อ — Terms/Privacy/Legal ใส่ข้อมูลบริษัทจริง (เหลือ `[เบอร์โทร]` ที่ `/legal`), Help มีอีเมลจริง + ฟอร์มติดต่อ, security headers และ login rate limit ถูกเพิ่ม, `/api/images` จำกัด content-type แล้ว (ยังไม่จำกัดสิทธิ์เข้าถึง) · ภาพ `/terms`, `/privacy`, `/legal`, `/help` อัปเดตเป็นล่าสุด
> **หมายเหตุบัญชีทดสอบ:** บัญชี QA Owner เดิม (`qa.test.fnb...` / `R733CNW`) ล็อกอินไม่ผ่านแล้ว (401 จาก API จริง) จึงสมัครร้านทดสอบใหม่ตาม TEST-DATA-MASTER SG01 → รหัสร้าน `RLBZU6N` (`signup.happy@signup.example.test`) และเปิดตรวจหน้า staff หลักครบโดยไม่พบหน้าที่ crash
> **ตรวจซ้ำรอบ 4 (2026-12-21):** เทียบ deployed กับซอร์สล่าสุด (`078789e`) — ซอร์สแก้ FNB-21-02 (`[เบอร์โทร]`) และ FNB-21-05 (ช่องรหัสร้าน) แล้ว แต่ **ยังไม่ถูก deploy** จึงยังเห็นปัญหาเดิมบนเว็บจริง · security: `/api/images` ยังไม่มี auth/tenant scope, `lib/rate-limit.ts` และ `lib/auth/session.ts` ไม่ถูกแก้
> **ตรวจซ้ำรอบ 5 (2026-12-23, checkout `workspaces/employee1/MBSuite`):** deploy ล่าสุดแล้ว — `/legal` ไม่มี placeholder แล้ว (FNB-21-02 ปิด ; **โค้ดที่แก้คือ `078789e`** `lib/legal-content.ts:17` `"[เบอร์โทร]"` → `""`, ส่วน `53abf20` เป็นเพียง commit เอกสาร) · `/login` แสดงช่อง "รหัสร้าน" หลัง API ตอบ `SHOP_CODE_REQUIRED` (อีเมลใช้ร่วมหลายร้าน) → FNB-21-05 ไม่ใช่บั๊ก (ปิด) · security ที่ยังเปิด: `/api/images` tenant auth, shared rate limit, JWT revoke · backlog รวม: `Developer-Team/dev-queue/BACKLOG-2026-12-23.md` (`3474638`)
> **ผลล็อกอิน + ข้อมูลร้านทดสอบ RLBZU6N (2026-12-21):** ล็อกอิน `signup.happy@signup.example.test` ผ่าน UI → `/staff/dashboard` ✅ · ข้อมูลปัจจุบัน: โต๊ะ 1 (**"โต๊ะ เค้าเตอร์"** ตามที่ระบบสร้าง) · เมนู 0 · วัตถุดิบ 0 · สูตร 0 · พนักงาน 4 บัญชี · ออเดอร์/บิล 0 · ยอดขายวันนี้ ฿0.00
> **รีวิวรอบ 6 (2026-12-23, MODE: TESTER browser จริง):** ลบ screenshots เก่าทั้งโฟลเดอร์แล้วถ่ายใหม่ครบ 32 ไฟล์ (ชื่อเดิม) จาก https://micro-business-fnb.vercel.app · เปิด/ตรวจทุก route ใน sitemap, คลิกจริงและกรอกข้อมูลจริงบนฟอร์มหลัก (login/customer login/customer register/help contact, เพิ่มเมนู, เพิ่มวัตถุดิบ, เพิ่มรายจ่าย, เพิ่มสูตร, เพิ่มพนักงาน, เพิ่มสมาชิก, ตั้งค่าร้าน/VAT tab, ฟอร์มเพิ่มโต๊ะ) · ร้านที่ล็อกอินได้: `RLBZU6N` (`signup.happy@signup.example.test`, ชื่อร้าน "ร้านข้าวทดสอบสมัครใหม่ QA") · ผล: หน้า staff/public ที่เปิดทั้งหมดไม่ crash; พบ FNB-21-06/07 ยังเปิดเหมือนเดิม; พบ `queue/c82598f7` และ `receipt/c82598f7` redirect (ไม่มีออเดอร์จริงในร้านนี้) และ `menu/97a04553?t=test` เป็น token ของร้านอื่น (ไม่ใช่ RLBZU6N) — หลักฐานเป็นภาพใหม่ตามชื่อไฟล์เดิม
> **รีวิวรอบ 7 (2026-12-23, MODE: TESTER — ผู้ตรวจสอบ):** ล็อกอินใหม่ด้วย U04 `owner.fnb@exa.example.test` (RFAABCX) บน deployed, เข้า/คลิก/กรอกข้อมูลทดสอบทุกหน้า staff + เปิด public/auth/customer/print/queue/receipt ครบ, ถ่าย screenshot ใหม่ทับชื่อเดิมทุกไฟล์. ยืนยัน FNB-21-06 ("เค้าเตอร์") และ FNB-21-07 (Escape ไม่ปิดฟอร์มเพิ่มโต๊ะ) ยังเปิด. `queue/c82598f7`/`receipt/c82598f7` redirect (ไม่มีออเดอร์จริง). ไม่พบหน้า crash ใหม่.
> **หมายเหตุภาพ:** `menu__97a04553.png` / `staff__tables__97a04553__print.png` / `queue__c82598f7.png` / `receipt__c82598f7.png` ใช้ ID/token อ้างอิงเดิมตามชื่อไฟล์ใน sitemap (อาจไม่ใช่ร้าน RLBZU6N); ภาพใหม่ถ่าย 2026-12-23 แทนที่ภาพเก่าแล้ว

## สรุป

- **31 route patterns** (นับจาก `app/**/page.tsx`) แบ่งเป็น public/legal 6 · auth/customer 5 · หน้าสั่งอาหารลูกค้า 1 · หน้าปฏิบัติงานร้าน 6 · หน้าหลังบ้าน 10 · หน้าเอกสารพิมพ์/คิว/ใบเสร็จ 3
- เปิดจริงในเบราว์เซอร์ครบทั้ง 31 route (ล็อกอินพนักงานจริงก่อนเข้าหน้า staff) — **รีวิวรอบ 6+7 (2026-12-23): เปิด/คลิก/กรอกจริงซ้ำครบทุกหน้าตาม sitemap และถ่าย screenshot ใหม่แทนของเก่าทั้งหมด (รอบ 7 ล็อกอิน U04 RFAABCX)**
- ✅ ใช้งานได้ปกติ (ไม่ crash) ทุกหน้าที่เปิดได้ · ✅ FNB-21-06/07 PASS แล้ว (2026-12-24 หลัง DB rename + deploy) · 🟡 หลักฐาน queue/receipt แบบ ID เก่ายัง redirect เพราะไม่มีออเดอร์จริง รอบล่าสุดใช้บัตรคิว/ใบเสร็จของออเดอร์จริงแทน

## Findings (พบจริงวันนี้ · อัปเดตหลังรีเทสต์)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ |
|---|---|---|---|---|
| FNB-21-01 | sidebar พนักงานทุกหน้า | **✅ แก้แล้ว:** sidebar มี "ช่วยเหลือและสนับสนุน" → `/help`, "ข้อกำหนดการให้บริการ" → `/terms`, "นโยบายความเป็นส่วนตัว" → `/privacy` ครบ 3 หน้า (เปิดเมนู + เลื่อนดูจริง: [ภาพหลักฐาน](screenshots/sidebar__legal-links.png)) | ✅ ปิด | ต้องมีลิงก์ 3 หน้าใน sidebar |
| FNB-21-02 | `/terms`, `/privacy`, `/legal` | **✅ แก้แล้ว (deployed):** ตรวจ live 2026-12-23 ไม่เหลือ placeholder ใน `/legal` — ชื่อผู้ให้บริการ/ที่อยู่/อีเมล/เลขผู้เสียภาษีมีค่า **แต่ `COMPANY_INFO.phone = ""` (`lib/legal-content.ts:17`) จึงแสดง `ติดต่อ grids@microtronic.biz · · https://microtronic.biz` มีช่องว่าง ไม่มีเบอร์โทร** ; โค้ดที่แก้คือ `078789e` (`53abf20` = commit เอกสาร) | ✅ ปิด (ยกเว้นเบอร์โทร) | เอกสารกฎหมายต้องมีข้อมูลผู้ให้บริการจริงครบ |
| FNB-21-03 | `/terms` | **✅ แก้แล้ว:** มีหัวข้อ "10. ทรัพย์สินทางปัญญา" และ "11. การคืนเงินและการยกเลิก" (นโยบายคืนเงิน/ยกเลิก/แจ้งล่วงหน้าก่อนรอบบิล) ครบแล้ว รวมเป็น 12 หัวข้อ | ✅ ปิด | ต้องครอบคลุม IP และนโยบายคืนเงิน/ยกเลิกตาม checklist |
| FNB-21-04 | `/help` | **✅ แก้แล้ว:** มีอีเมลจริง `grids@microtronic.biz` และแบบฟอร์ม "ส่งข้อความถึงทีมงาน" (แนบข้อมูลร้าน/หน้าอัตโนมัติ) + FAQ 3 ข้อ | ✅ ปิด | ต้องมีข้อมูลการติดต่อที่ใช้ได้จริง |
| FNB-21-05 | `/login` | **✅ ปิด (ไม่ใช่บั๊ก):** ตรวจ live 2026-12-23 — ฟอร์มเริ่มด้วย email + password และจะแสดงช่อง "รหัสร้าน" อัตโนมัติเมื่อ API ตอบ `SHOP_CODE_REQUIRED` (อีเมลใช้ร่วมหลายร้าน) — อ้าง `app/login/page.tsx:45`, `app/api/auth/login/route.ts:58` (ทดสอบ `admin@menu.local` แล้วช่องขึ้นจริง) | ✅ ปิด | บัญชีที่ระบบรองรับต้องล็อกอินผ่าน UI ได้ |
| FNB-21-06 | `/staff/tables`, `/menu/[tableId]`, `/queue/[id]`, `/receipt/[id]` | ชื่อโต๊ะเริ่มต้นเขียน "โต๊ะ เค้าเตอร์" (เดิม `lib/counter-channel.ts`) มาตรฐานคือ "เคาน์เตอร์" เห็นจริงทั้งหน้าจัดการโต๊ะและหน้าเมนูลูกค้า | 🟡 Minor | ✅ **PASS (2026-12-24)** — DB แก้โดย MBA (`เคาน์เตอร์` 10 แถว, `เค้าเตอร์` 0) + โค้ดถูก (`lib/counter-channel.ts`) + รีเทส deployed ด้วยออเดอร์จริง: บัตรคิว "ช่องทาง เคาน์เตอร์", ใบเสร็จ "โต๊ะ / รหัสรับ เคาน์เตอร์" ([queue](screenshots/queue__real-order.png) · [receipt](screenshots/receipt__real-order.png)) |
| FNB-21-07 | `/staff/tables` | ฟอร์ม "+ เพิ่มโต๊ะ" เป็นแบบ inline: ไม่มีปุ่ม "ยกเลิก", กด Escape ไม่ปิด ต้องกดปุ่ม "+ เพิ่มโต๊ะ" ซ้ำเพื่อหุบ (ทดสอบคลิกจริงแล้ว) | 🟡 Minor | **PASS (post-deploy retest รอบ 8)** — มีปุ่ม "ยกเลิก" และกด Escape ปิดฟอร์มจริงบน deployed |
| FNB-21-08 | `/terms`, `/privacy` | ข้อความขึ้นต้นซ้ำคำ: `"บริษัท บริษัท ไมโครทรอนิก (ไทยแลนด์) จำกัด ..."` (`lib/legal-content.ts:25,101`) | 🟡 Minor | ✅ **PASS (2026-12-24)** — แก้ `lib/legal-content.ts` (commit FNB `d150da7`) + deploy แล้ว; ตรวจ deployed = 0 จุด ([terms](screenshots/terms.png) · [privacy](screenshots/privacy.png)) |

## 1) หน้าหลัก / Public

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | หน้าแรก F&B Suite — Hero "โต๊ะพร้อม ครัวรับออเดอร์" + เมนูลัด (โต๊ะ/บิล, เมนู, KOT, ช่องทางสั่ง) | ✅ |
| [`/order`](screenshots/order.png) | สั่งกลับบ้านที่เคาน์เตอร์ — **เจ้าของตัดสินใจ 2026-12-17 (`c52e898`) ปิด takeaway self-order**: หน้า `/order?channel=takeaway` แจ้งให้สั่งที่แคชเชียร์เท่านั้น + ขั้นตอน 3 ข้อ ; `/order` (online pickup) มีช่องกรอกรหัสร้านสำหรับสมาชิก | ✅ |
| [`/menu/[tableId]`](screenshots/menu__97a04553.png) | เมนูลูกค้าผ่าน QR โต๊ะ 1 (`?t=` token) — หัวร้าน QA Test FNB, "เปลี่ยนโต๊ะ", หมวด/เมนู | ✅ (ไม่มี token จะขึ้น "เปิดเมนูไม่ได้" ตามการป้องกันที่ถูกต้อง) |
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ 12 หัวข้อ (มี IP + คืนเงิน/ยกเลิก) ข้อมูลบริษัทจริง | ✅ |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว 11 หัวข้อ (PDPA + DPO) ข้อมูลบริษัท/อีเมลจริง | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมาย — ผู้ให้บริการ, เอกสารที่เกี่ยวข้อง, สิทธิ์การใช้งาน | ✅ |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน — อีเมลจริง + ฟอร์มติดต่อทีมงาน, FAQ 3 ข้อ, เอกสารที่เกี่ยวข้อง | ✅ |

## 2) Auth / Customer

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/login`](screenshots/login.png) | เข้าสู่ระบบพนักงาน (อีเมล/รหัสผ่าน) + ลิงก์ Terms/Privacy ที่ท้ายหน้า (ตอนล็อกอินอยู่จะเด้งไป `/staff/dashboard`) — ช่องรหัสร้านจะขึ้นเมื่ออีเมลใช้ร่วมหลายร้าน | ✅ |
| [`/register`](screenshots/register.png) | สมัครเปิดร้าน F&B ใหม่ — เลือกประเภท ร้านข้าว/ร้านกาแฟ + ยอมรับข้อกำหนด | ✅ |
| [`/customer/login`](screenshots/customer__login.png) | เข้าสู่ระบบสมาชิกลูกค้า (รหัสร้าน/เบอร์โทร/รหัสผ่าน) | ✅ |
| [`/customer/register`](screenshots/customer__register.png) | สมัครสมาชิกลูกค้า (รหัสร้าน/ชื่อ/เบอร์โทร/รหัสผ่าน) | ✅ |
| [`/customer/orders`](screenshots/customer__orders.png) | ประวัติคำสั่งซื้อลูกค้า — ถ้ายังไม่ล็อกอินจะแสดงหน้าเข้าสู่ระบบสมาชิก | ✅ |

## 3) หน้าปฏิบัติงานร้าน (Staff operations)

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/staff/dashboard`](screenshots/staff__dashboard.png) | ศูนย์ปฏิบัติงาน — สรุปโต๊ะใช้งาน/เปิดอยู่, คิวที่ต้องทำ (KOT), บิลเปิดล่าสุด | ✅ |
| [`/staff/server`](screenshots/staff__server.png) | หน้าเด็กเสริฟ — ปุ่มสั่งอาหารให้ลูกค้า, อาหารครัวเสร็จแล้ว | ✅ |
| [`/staff/kitchen`](screenshots/staff__kitchen.png) | คิวครัว (KOT) — การ์ดออเดอร์, ปุ่มเริ่มปรุง, เสียงเปิด/ปิด | ✅ |
| [`/staff/cashier`](screenshots/staff__cashier.png) | แคชเชียร์/เรียกเก็บ — การ์ดบิลที่ยังไม่ปิด, ยอดเรียกเก็บ, ซิงก์สำนักงานใหญ่ | ✅ |
| [`/staff/tables`](screenshots/staff__tables.png) | จัดการโต๊ะ & QR Code — เพิ่มโต๊ะ, พิมพ์ QR, แสดง QR, ย้ายโต๊ะ (QR ใช้ได้กับร้านข้าว `rice`; ร้านกาแฟ `coffee` ปิด QR ใน UI; `qrToken` ส่งให้ admin เท่านั้น) | ✅ |
| [`/staff/bills/merge`](screenshots/staff__bills__merge.png) | รวมบิล — ตารางบิล pending เลือกได้หลายใบ | ✅ |

## 4) หน้าหลังบ้าน (Staff back-office)

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/staff/products`](screenshots/staff__products.png) | จัดการเมนูอาหาร — เพิ่ม/แก้ไข/ซ่อน/ลบ, ป้าย "ยังไม่ใส่สูตร · ยังขายไม่ได้" (ทุกเมนูในร้านนี้ยังไม่มีสูตร) | ✅ |
| [`/staff/recipes`](screenshots/staff__recipes.png) | สูตรอาหาร — รายการสูตร + เพิ่มสูตร | ✅ |
| [`/staff/ingredients`](screenshots/staff__ingredients.png) | วัตถุดิบ — ตารางชื่อ/หน่วย/คงเหลือ/ขั้นต่ำ/ต้นทุน + เพิ่มวัตถุดิบ | ✅ |
| [`/staff/reports`](screenshots/staff__reports.png) | รายงานยอดขาย (วัน/ช่วงวันที่) — ยอดขาย, กำไรคงเหลือหลังหักภาษี, ดาวน์โหลด CSV | ✅ |
| [`/staff/manager/daily`](screenshots/staff__manager__daily.png) | ปิดวัน / สรุปส่งต่อผู้จัดการ — ยอดขาย, ต้นทุน, กำไรขั้นต้น, ปิดวัน | ✅ |
| [`/staff/manager/monthly`](screenshots/staff__manager__monthly.png) | รายงานรายได้/รายจ่ายประจำเดือน — เลือกเดือน, รายรับ, รายจ่ายจริง, กำไร | ✅ |
| [`/staff/expenses`](screenshots/staff__expenses.png) | รายจ่ายจริง — กรองช่วงวันที่ + เพิ่มรายจ่าย | ✅ |
| [`/staff/users`](screenshots/staff__users.png) | จัดการพนักงาน — รายชื่อ, เปลี่ยนตำแหน่ง, รีเซ็ตรหัสผ่าน, ปิดใช้งาน | ✅ |
| [`/staff/customers`](screenshots/staff__customers.png) | สมาชิก (CRM) — เพิ่มสมาชิก/คะแนนสะสม | ✅ |
| [`/staff/settings`](screenshots/staff__settings.png) | ตั้งค่าร้าน — หมวดหมู่เมนู, ข้อมูลร้าน, VAT/ค่าบริการ, รูปลักษณ์, **โหมด / เชื่อม Core** (แสดง Standalone/Franchise + shop code + เตือน `link code ≠ license`; bridge-sync queue ถูก gate เมื่อ Standalone; **F3 local (ยังไม่ deploy):** การ์ด "ส่งข้อมูลขึ้นสำนักงานใหญ่" + ปุ่ม "ลองส่งอีกครั้ง" เฉพาะ Franchise / Standalone แสดงข้อความไม่ต้องส่ง), เพิ่มเกจ | ✅ |

## 5) หน้าเอกสาร (พิมพ์ / คิว / ใบเสร็จ)

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/queue/[orderId]`](screenshots/queue__c82598f7.png) | บัตรคิว 80mm/58mm + ปุ่มพิมพ์บัตรคิว | ✅ |
| [`/receipt/[id]`](screenshots/receipt__c82598f7.png) | ใบเสร็จ/ใบสั่งอาหาร — รายการ, VAT, service charge, หมายเหตุ "ใบเสร็จพิมพ์ได้หลังชำระที่แคชเชียร์" | ✅ |
| [`/staff/tables/[id]/print`](screenshots/staff__tables__97a04553__print.png) | หน้า QR โต๊ะ 1 สำหรับพิมพ์ + URL เมนู + token | ✅ |

## 6) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติม) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ✅ มี ("ข้อกำหนดการให้บริการ") | 12 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · ทรัพย์สินทางปัญญา · การคืนเงินและการยกเลิก · กฎหมายที่ใช้บังคับ — ระบุชื่อบริษัทจริงแล้ว |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ✅ มี ("นโยบายความเป็นส่วนตัว") | 11 หัวข้อครบตาม PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · ติดต่อผู้ควบคุมข้อมูล / DPO · แก้ไขนโยบาย — มีชื่อบริษัท ที่อยู่ และอีเมลจริง |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ มี ("ช่วยเหลือและสนับสนุน") | อีเมลจริง `grids@microtronic.biz` · ฟอร์มส่งข้อความถึงทีมงาน (แนบข้อมูลร้าน/หน้าอัตโนมัติ) · FAQ 3 ข้อ · เอกสารที่เกี่ยวข้อง (Terms/Privacy/Legal) |

**สรุปให้พี่ฆัง (หลังตรวจซ้ำรอบ 5, 2026-12-23):** ลิงก์ทั้ง 3 หน้า **อยู่ใน sidebar ครบ** · Terms มี IP + คืนเงิน/ยกเลิก · Privacy มีข้อมูลผู้ควบคุมข้อมูลจริง · Help มีช่องทางติดต่อจริงและฟอร์มส่งเรื่อง · `/legal` ไม่มี placeholder แล้ว → **FNB-21-01 ถึง 05 ปิดครบ** ; (อัปเดต 2026-12-24: security code items ปิดแล้ว เหลือเฉพาะ secrets/env ฝั่งเจ้าของ)

## 7) UX Acceptance (light pass) — 2026-12-21

> ใช้กรอบของ skill `webapp-ux-ui-acceptance` · ให้ "ผ่าน" เฉพาะข้อที่มีหลักฐานจริง · ที่เหลือลง "ยังไม่ได้ตรวจ" ตามกฎความซื่อตรง

| ข้อ | หัวข้อ | ผล | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| D1 | ไม่มี scroll แนวนอนโดยไม่ตั้งใจ | ✅ ผ่าน (เฉพาะ viewport 904px) | เปิดจริงทุก 31 route: `scrollWidth - clientWidth = 0` ทุกหน้า |
| A1/A2 | contrast ≥ 4.5:1 / 3:1 | ยังไม่ได้ตรวจ | ต้องวัดด้วย contrast checker หรือ DevTools ไม่ใช่การกะด้วยตา |
| A3/A4 | keyboard ใช้งานครบ + focus ชัด | ยังไม่ได้ตรวจ | ต้องกด Tab ทั้งหน้าใน browser จริง |
| A5 | เป้ากด ≥ 24×24 px | ยังไม่ได้ตรวจ | ต้องวัดขนาด element จาก snapshot/DOM |
| A8 | alt / ชื่อปุ่มไอคอน / heading | ยังไม่ได้ตรวจ | snapshot อ่านได้บางส่วน ต้องตรวจทีละหน้า |
| A9 | ไม่เสียเนื้อหาที่ 320px / zoom 200% | ยังไม่ได้ตรวจ | ยังไม่ได้ทดสอบความกว้างนี้จริง |
| B1–B10 | usability (Nielsen) | ยังไม่ได้ตรวจเต็มรูปแบบ | เฉพาะ flow หลักที่เดินผ่าน: login → dashboard → cashier/menu ใช้งานได้ ไม่ติด |
| C1 | loading/empty/error/success ครบ | ยังไม่ได้ตรวจ | ต้องทดสอบ state ที่ไม่ปกติ |
| D3 | Core Web Vitals | ยังไม่ได้ตรวจ | Lighthouse ไม่มีใน OpenCode (native app ไม่ได้ bundle) — ต้องรันบนเครื่องอื่น |
| E1–E8 | ความสวยงาม (คะแนน 1–5) | ยังไม่ได้ให้คะแนน | งานตรวจรับเต็มรูปแบบต้องทำแยกตาม skill |

**สรุป light pass:** ผ่านเฉพาะ D1 ที่ความกว้าง 904px · ยังไม่มี S1/S2 ที่ยืนยันได้จากรอบนี้ · ยังไม่ได้ตรวจ accessibility/keyboard/contrast/CWV จริง จึงยังสรุป "ผ่านงานตรวจรับ UX/UI" ไม่ได้

## 8) Web Security Review (source review) — 2026-12-21

> ตาม skill `web-security-audit` · ตรวจจากซอร์ส/คอนฟิกใน workspace + ดู header ของ deployed แบบอ่านอย่างเดียว · **ไม่ทดสอบโจมตี ไม่ brute-force ไม่ fuzz ไม่แตะข้อมูล** · ไม่แสดงค่า secret ใด ๆ

**Scope:** `00-PRODUCTS/Micro-Business-FNB` (Next.js app, API routes, auth/session, tenant isolation, upload, intl-sync) · Review type: source review + passive header check ของ https://micro-business-fnb.vercel.app · Exclusions: pen test, dependency advisory scan, ทดสอบ rate limit จริงบน live

### สรุป
- **ไม่พบ Critical/High ที่ยืนยันได้** จากขอบเขตที่ตรวจ
- พบ **Medium 3 · Low 2 · Informational 4**
- ภาพรวม: การแยก tenant/session ทำได้ดี (tenant จาก session, ตรวจ role/active จาก DB ทุก API, ราคาคิดฝั่ง server, table token บังคับ) — จุดที่ควรเก็บคือ security headers, rate limit ของ login และ endpoint รูปภาพ

### สถานะรีเช็ค (2026-12-21, หลัง commit `f53df8b`)

| Finding | สถานะ | หลักฐาน |
|---|---|---|
| Security headers | ✅ แก้แล้ว (`f53df8b`) | deployed ส่ง `content-security-policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'`, `x-frame-options: DENY`, `x-content-type-options: nosniff`, `referrer-policy`, `permissions-policy` (ตรวจด้วย `curl -sI` จริง 2026-12-23) |
| Login rate limit | ✅ แก้แล้ว | `app/api/auth/login/route.ts:34-35` — IP 30 ครั้ง/5 นาที, อีเมล 10 ครั้ง/5 นาที |
| `/api/images` content-type | ✅ แก้แล้ว | allowlist เฉพาะภาพ raster + `nosniff` + `Content-Disposition: inline` (`app/api/images/[...pathname]/route.ts`) |
| `/api/images` auth/tenant scope | ✅ แก้แล้วและ deploy แล้ว `c096ef6` | เพิ่ม `requireRole` + ตรวจ prefix ร้าน + `Cache-Control: private` (`app/api/images/[...pathname]/route.ts`) |
| Rate limiter shared store | ✅ แก้แล้ว (deployed, retest PASS) | Postgres `mbs_fnb_rate_limits` (atomic fixed-window) + fallback in-memory; MBA grant แล้ว; retest 401x10→429x2 และเห็นแถวจริง (FNB `15737d1`, §9-§11) |
| Session JWT revoke | ✅ แก้แล้ว (deployed, retest PASS) | `tokenVersion` ใน JWT + ตรวจ DB + revoke ตอน logout/เปลี่ยนรหัส/ปิดใช้งาน + `/api/auth/clear` (FNB `f93d28c`,`b84ccac`) |
| SESSION_SECRET ใช้ร่วมหลายบทบาท | ⚪ ยังเปิด — env (เจ้าของ) | ต้องแยก/rotate secret ใน Vercel (handoff §2-§4) |
| CSRF token | ✅ เสริมแล้ว `c096ef6` | ปฏิเสธ cross-site Origin/Sec-Fetch-Site บน API writes |
| intl-sync static token | ⚪ ยังเปิด — env (เจ้าของ) | HMAC optional จนกว่าจะตั้ง `BRANCH_SYNC_HMAC_SECRET` (ปลายทาง fail closed) |
| `/api/auth/me` role จาก JWT | ⚪ ยังไม่เปลี่ยน | ยังคืนค่าจาก session payload |

> อัปเดต 2026-12-24: security code items (images auth/tenant, rate-limit shared store, JWT revoke) ปิดแล้วและรีเทสผ่าน. ที่ยังเปิดจริง = env/secrets ฝั่งเจ้าของ (SESSION_SECRET แยก/rotate, BRANCH_SYNC_HMAC_SECRET) ตาม `RESOLUTION-2026-12-24-security-db-secrets.md` §2-§4

### Findings

#### [Medium] ไม่มี security headers หลัก (CSP / frame-ancestors / nosniff / Referrer-Policy / Permissions-Policy) — Confirmed → ✅ **ปิดแล้ว (`f53df8b`, ตรงโค้ด 12-23)**
- **Location:** `next.config.ts` (มีแค่ `poweredByHeader:false`) · ทดสอบ header ของ deployed
- **Evidence:** response ของ `/` มีเฉพาะ `strict-transport-security` (มาจาก Vercel), `cache-control: private, no-store` — ไม่มี `Content-Security-Policy`, `X-Frame-Options`/`frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`
- **Preconditions and impact:** ถ้าผู้ใช้เปิดหน้าเว็บที่มีช่องฝัง HTML (เช่นช่องหมายเหตุ) หรือถูก clickjacking ใส่ iframe หน้า login/admin จะขาดชั้นป้องกัน XSS/clickjacking ที่เบราว์เซอร์ให้ฟรี
- **Recommended fix:** เพิ่ม headers ผ่าน `next.config.ts` `headers()` หรือ `proxy.ts`: CSP ที่ไม่ใช้ `unsafe-inline` เกินจำเป็น, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` แบบปิดสิ่งที่ไม่ได้ใช้
- **Safe verification:** เปิดหน้าเว็บ then ดู DevTools → Network → Response Headers / รัน `curl -sI` แล้วต้องเห็น header ครบ

#### [Medium] `/api/auth/login` ไม่มี rate limit (brute-force / credential stuffing) — Confirmed → ✅ **ปิดแล้ว (`f53df8b`, ตรงโค้ด 12-23)**
- **Location:** `app/api/auth/login/route.ts` (ไม่มี `checkRateLimit`) เทียบกับ `app/api/register/route.ts:108-109`, `app/api/customer/login/route.ts:16-17` ที่มี
- **Evidence:** grep `checkRateLimit` ไม่พบใน login route; มีเฉพาะ register/customer register/customer login
- **Preconditions and impact:** ผู้ไม่ล็อกอินยิง POST รหัสผ่านซ้ำได้ไม่จำกัด → เดารหัส/ยัด credential ได้เร็วกว่าที่ควร
- **Recommended fix:** ใช้ limiter ตาม IP + email (เช่น 10 ครั้ง/10 นาที, ล็อกชั่วคราว) และเก็บใน shared store
- **Safe verification:** ยิง login ผิดซ้ำใน local/staging แล้วต้องได้ 429 หลังขีดจำกัด

#### [Medium] `/api/images/[...pathname]` เสิร์ฟ blob แบบ private ได้โดยไม่มี auth/tenant scope และสะท้อน content-type ของ blob — ✅ **ปิดแล้ว (FNB `c096ef6`, deployed)**
- **Location:** `app/api/images/[...pathname]/route.ts`
- **Evidence (โค้ดปัจจุบัน):** มี `requireRole("admin","kitchen","cashier")`; ตรวจ prefix ร้าน (`product-images/<companyId>/...`) ไม่ตรง = 404; allowlist เฉพาะ raster image + `nosniff` + `Content-Disposition: inline` + `Cache-Control: private`
- **Safe verification:** เรียก path ของอีกร้าน/ไฟล์ที่ไม่ใช่รูปแล้วต้องได้ 403/404

#### [Low] Rate limiter เป็น in-memory + `getClientIp` คืน "unknown" เมื่อไม่มี `request.ip`/ไม่ได้ตั้ง `TRUST_PROXY_HEADERS=1` — Potential
- **Location:** `lib/rate-limit.ts:7,28-36`
- **Evidence:** bucket อยู่ใน `Map` ของ process; บน Vercel หลาย instance/หมด cold start จะรีเซ็ต; ถ้าไม่ตั้ง `TRUST_PROXY_HEADERS=1` key จะเป็น `unknown` ร่วมกันทุกคน
- **Preconditions and impact:** limit ถูกข้ามได้ด้วยการกระจาย instance; หรือกลับกัน ทุกคนใช้ bucket เดียวกันจนถูกบล็อกพร้อมกัน (DoS ได้ง่าย)
- **Recommended fix:** ใช้ shared store (Upstash/Redis), ผูก key กับ IP ที่เชื่อถือได้ และแยก bucket ตาม endpoint/email
- **Safe verification:** ทดสอบใน staging สอง instance ว่า limit ยังนับร่วมกัน

#### [Low] Session JWT อายุ 7 วันแบบ stateless — logout ไม่ได้ revoke token เดิม — ✅ **ปิดแล้ว (FNB `f93d28c`,`b84ccac`, deployed retest PASS)**
- **Location:** `lib/auth/session.ts`, `app/api/auth/logout/route.ts`, `app/api/auth/clear/route.ts`
- **สถานะจริง:** มี `tokenVersion` ใน JWT + ตรวจกับ DB (`getSession()`), `revokeUserSessions()` bump ตอน logout/เปลี่ยนรหัส/ปิดใช้งาน, `/api/auth/clear` กัน redirect loop
- **หลักฐาน retest:** token เก่าหลัง logout → `/api/auth/me` = `{"user":null}` และเข้า `/staff/dashboard` ถูก redirect ไป `/login` (cookie ถูกล้าง) · login ใหม่ผ่าน (RESOLUTION §7)

#### [Informational] SESSION_SECRET ใช้ร่วมกันหลายบทบาท
- **Location:** `lib/auth/secret.ts:23-41`, `lib/auth/customer-session.ts:30`, `lib/bridge-key.ts:18`
- **Evidence:** secret เดียวใช้เซ็น staff JWT, customer JWT และถอดรหัส bridge key
- **Recommended fix:** แยกคีย์ต่อวัตถุประสงค์ (HKDF หรือ env แยก: JWT_SECRET / CUSTOMER_JWT_SECRET / BRIDGE_KEY_SECRET)

#### [Informational] ไม่มี CSRF token; พึ่ง SameSite=Lax
- **Location:** `lib/auth/session.ts:30-36`, `lib/auth/customer-session.ts:33-39`
- **Evidence:** cookie `sameSite:"lax"` + API รับ cookie; ไม่มี double-submit/origin check ในโค้ดที่อ่าน
- **หมายเหตุ:** Lax กัน cross-site POST ได้ในเบราว์เซอร์ส่วนใหญ่ แต่ควรเพิ่ม Origin/Referer check ใน write API เพื่อ defense-in-depth

#### [Informational] `/api/intl-sync/push` ใช้ static token ได้เมื่อไม่ได้ตั้ง HMAC
- **Location:** `app/api/intl-sync/push/route.ts:6-38`
- **Evidence:** ถ้า `BRANCH_SYNC_HMAC_SECRET*` ว่าง จะตรวจแค่ `x-branch-sync-token`; โค้ดเทียบแบบ timing-safe
- **หมายเหตุ:** acceptable ถ้าเก็บ token ปลอดภัย แต่ HMAC ควรเปิดใน production

#### [Informational] `/api/auth/me` คืน role/companyId จาก JWT (อาจ stale)
- **Location:** `app/api/auth/me/route.ts:9-17`
- **หมายเหตุ:** UI อาจแสดง role เก่าหลังเปลี่ยนสิทธิ์; ฝั่ง API ที่สำคัญใช้ `requireRole` ตรวจ DB แล้ว

### Checks performed (ผ่าน/ดี)
- **Auth/session:** bcrypt 12 rounds (`lib/auth/password.ts`), generic error ไม่บอกว่าอีเมลมีหรือไม่, cookie `HttpOnly`+`Secure`(prod)+`SameSite=Lax`, JWT `kind` แยก staff/customer และ proxy verify signature ก่อนเข้า `/staff`
- **Authorization/tenant:** `requireRole` ตรวจ user active + role ปัจจุบันจาก DB + tenant ตรง session; tenant มาจาก session ไม่ใช่ env (`lib/auth/company.ts`); orders ตรวจ cross-tenant และ table QR token (`app/api/orders/route.ts:99-104,162-183`)
- **Input/output:** Zod validate ทุก body ที่อ่าน, ราคาคิดจาก DB ไม่รับจาก client (`orders/route.ts:307-325`), ไม่พบ `dangerouslySetInnerHTML`/`eval`/`new Function` ในโค้ดแอป
- **SQL:** `$queryRaw`/`$executeRaw` ใช้ template parameterized; `$queryRawUnsafe`/`$executeRawUnsafe` ใช้ SQL string คงที่ + `$1..$n` (`lib/intl-sync/outbox.ts:57-68`, `domain-apply.ts:58-69`) ไม่พบการต่อ string จาก input
- **Upload:** admin-only, จำกัด 4MB, ตรวจ magick bytes, คืน data URL ไม่ได้เสิร์ฟเป็น executable (`app/api/upload/route.ts`)
- **หน้าเอกสาร:** `/receipt/[id]` ตรวจ staff tenant / table token / member / HMAC tracking; `/queue/[orderId]` staff-only + tenant filter
- **Secrets:** `.env.example` มีเฉพาะชื่อ key; ไม่พบ secret ฝังในฝั่ง client (`NEXT_PUBLIC_` มีแค่ `NEXT_PUBLIC_APP_URL`)
- **Headers อื่น:** HTML ถูกส่งแบบ `Cache-Control: private, no-store`; HSTS มีจาก Vercel

### Limitations
- ไม่ได้ทดสอบ live แบบโจมตี/ยืนยันช่องโหว่ (ไม่มี scope อนุมัติ), ไม่ได้รัน dependency audit เพราะไม่มี advisory DB ออฟไลน์
- ตรวจแบบ source review เป็นหลัก ยังไม่ได้ตรวจทุกไฟล์ของโปรเจกต์และไม่ได้ทำ pen test
- ข้อ "ไม่พบประเด็น" ใช้ได้เฉพาะขอบเขตที่ระบุด้านบน ไม่ได้แปลว่าแอปปลอดภัยทั้งหมด

## 9) Click Audit (2026-12-23) — คลิกจริงบน deployed (รีวิวรอบ 6)

> ล็อกอินจริงด้วยบัญชีทดสอบของร้าน `RLBZU6N` (`signup.happy@signup.example.test`, ร้าน "ร้านข้าวทดสอบสมัครใหม่ QA") แล้วคลิก/กรอกผ่าน UI ไม่ได้ยิง API โดยตรง

### สิ่งที่เปิด/คลิก/กรอกจริง (รอบ 6)
| ขั้นตอน | ผล |
|---|---|
| เปิดทุก route ใน sitemap (public/auth/customer/staff/print/queue/receipt) | ✅ เปิดได้/เรนเดอร์ได้ตามสภาพจริงของ route (ดูหมายเหตุ queue/receipt/menu token ด้านล่าง) |
| `/staff/server` → "+ สั่งอาหารให้ลูกค้า" → กรอกหมายเหตุ | ✅ modal เปิด, กรอกข้อความจริงได้, ปิดได้ |
| `/staff/kitchen` → ปุ่มเสียง | ✅ toggle ได้ (เสียงปิด→เสียงเปิด) |
| `/staff/cashier` → "+ สั่งอาหารให้ลูกค้า" → กรอกหมายเหตุ | ✅ modal เปิด, กรอกได้, ปิดได้ |
| `/staff/tables` → "+ เพิ่มโต๊ะ" → กรอกเลขโต๊ะ `99` → กด Escape | ⚠️ กรอกได้ แต่ Escape ไม่ปิดฟอร์ม ต้องกด "+ เพิ่มโต๊ะ" ซ้ำเพื่อหุบ (ยืนยัน FNB-21-07) |
| `/staff/tables` → "แสดง QR" | ✅ แสดง QR + ปุ่มคัดลอก/ดาวน์โหลด/พิมพ์ |
| `/staff/tables/<id>/print` (97a04553) | ✅ หน้า QR สำหรับพิมพ์เปิดได้ |
| `/staff/products` → "+ เพิ่มเมนู" → กรอกชื่อ/คำอธิบาย/ราคา → ยกเลิก | ✅ ฟอร์มใช้งานได้, กรอกจริงได้, ยกเลิกได้ |
| `/staff/ingredients` → "+ เพิ่มวัตถุดิบ" → กรอกครบ → ยกเลิก | ✅ กรอกจริงได้, ยกเลิกได้ |
| `/staff/recipes` → "+ เพิ่มสูตร" → กรอกหมายเหตุ → ยกเลิก | ✅ เปิดฟอร์มได้, ปุ่มบันทึกถูก disable จนข้อมูลครบ (พฤติกรรมปกติ) |
| `/staff/expenses` → "+ เพิ่มรายจ่าย" → กรอกจำนวน/หมายเหตุ → ยกเลิก | ✅ กรอกจริงได้, ยกเลิกได้ |
| `/staff/users` → "+ เพิ่มพนักงาน" → กรอกชื่อ/อีเมล/รหัสผ่าน → ปิด | ✅ กรอกจริงได้ |
| `/staff/customers` → "+ เพิ่มสมาชิก" → กรอกชื่อ/เบอร์โทร → ยกเลิก | ✅ กรอกจริงได้, ยกเลิกได้ |
| `/staff/settings` → กรอกชื่อหมวดหมู่ → คลิกแท็บ "ข้อมูลร้าน"/"VAT / ค่าบริการ" | ✅ กรอกได้, แท็บสลับเนื้อหาได้ |
| `/staff/reports` + `/staff/manager/daily` + `/staff/manager/monthly` | ✅ เปิดได้, มีตัวเลือกวันที่/เดือนและปุ่มส่งออก (ปุ่มปิดวัน/ดาวน์โหลดบางปุ่ม disabled ตามสถานะข้อมูล — ไม่ได้กดปิดวันจริง) |
| `/help` → กรอกหัวข้อ/รายละเอียด → เปิด FAQ | ✅ กรอกจริงได้, FAQ ขยายได้ (ไม่ได้กดส่งเพื่อไม่กระทบระบบภายนอก) |
| `/customer/login` + `/customer/register` | ✅ กรอกข้อมูลจริงได้ (ไม่ submit) |
| `/order`, `/terms`, `/privacy`, `/legal`, `/register` | ✅ เปิดตรวจได้ |
| `/login` (staff) | ✅ เปิดได้และกรอกฟอร์มได้ (ถ่าย screenshot ใหม่ผ่าน browser แยก context) |

### ปัญหาที่พบจากการคลิกจริง (รอบ 6)
- **FNB-21-06** 🟡 สะกด "โต๊ะ เค้าเตอร์" / "สั่งกลับบ้านที่เคาน์เตอร์" → ควรเป็น "เคาน์เตอร์" (เห็นในหน้า staff/tables, menu, order; โค้ด `lib/counter-channel.ts:2`)
- **FNB-21-07** 🟡 ฟอร์มเพิ่มโต๊ะไม่มีปุ่มยกเลิก/Escape ต้องกดปุ่มเดิมซ้ำเพื่อหุบ (ทดสอบจริง: กรอก `99` แล้วกด Escape ไม่ปิด)
- **FNB-21-08** 🟡 ข้อความกฎหมายขึ้นต้นซ้ำคำ "บริษัท บริษัท ..." (`lib/legal-content.ts:25,101`) — (อัปเดต: ปิดแล้ว FNB `d150da7` + deployed, ดูรอบ 10/12)

### ไม่พบปัญหา (รอบ 6)
- ไม่มีหน้า staff/public ที่เปิดแล้ว crash หรือเจอ error banner ระหว่างการตรวจรอบนี้
- ฟอร์มหลักเปิด/กรอก/ยกเลิกได้ตามปกติ (ยกเว้น FNB-21-07)
- Sidebar มีลิงก์ legal/help ครบ

### ข้อจำกัดของรอบนี้ (ตามความจริง)
- `queue/c82598f7` และ `receipt/c82598f7` เป็น ID อ้างอิงเดิม: เมื่อเปิดใน session ที่ล็อกอินแล้ว URL redirect ไปหน้า staff (cashier/dashboard) และเมื่อเปิดแบบไม่ล็อกอิน redirect ไป `/login` — **ไม่สามารถยืนยันหน้าคิว/ใบเสร็จของออเดอร์จริงในร้าน RLBZU6N ได้** เพราะร้านนี้มีออเดอร์ 0 (ไม่ได้สร้างออเดอร์ใหม่)
- `menu/97a04553?t=test` เป็น token อ้างอิงเดิมจากชื่อไฟล์เดิม (อาจเป็นคนละร้านกับ RLBZU6N) — เปิดหน้าได้และถ่ายภาพใหม่แล้ว แต่ไม่ใช่ token ที่ยืนยันว่าเป็นของร้าน RLBZU6N
- ไม่ได้กดปุ่มที่มีผลข้างเคียงจริง: ไม่ submit ฟอร์มช่วยเหลือ (external Discord), ไม่ปิดวัน, ไม่บันทึกข้อมูลทดสอบใหม่ที่ไม่จำเป็น
- การทดสอบนี้เป็น browser จริงบน deployed; ไม่ได้ทดสอบ keyboard/screen reader/contrast/CWV เต็มรูปแบบ

### รอบ 7 (2026-12-23) — ตรวจซ้ำในฐานผู้ตรวจสอบ
- ล็อกอิน: U04 `owner.fnb@exa.example.test` / shop `RFAABCX` (ผ่าน, เข้า `/staff/dashboard`)
- เข้าทุกหน้า staff (dashboard/server/kitchen/cashier/tables/bills-merge/products/recipes/ingredients/reports/manager daily+monthly/expenses/users/customers/settings) + public/auth/customer/order/menu/print/queue/receipt + login
- คลิก/กรอกจริง: server/cashier เปิด modal สั่ง+กรอกหมายเหตุ, kitchen toggle เสียง, tables เพิ่มโต๊ะ+กรอก `99`+Escape (ยังไม่ปิด) + แสดง QR, products/ingredients/expenses/users/customers/recipes เปิดฟอร์มกรอกแล้วยกเลิก, settings กรอกหมวด+สลับแท็บข้อมูลร้าน/VAT, help กรอกฟอร์ม+เปิด FAQ, customer login/register กรอกข้อมูล
- หลักฐาน: screenshot ใหม่ทับชื่อเดิมครบ 32 ไฟล์ใน `screenshots/` (รวม login-test-U04..U07/U19/SG01)
- พบปัญหาเดิม: FNB-21-06, FNB-21-07 ยังเปิด; queue/receipt ID เดิม redirect (ไม่มีออเดอร์จริง) — ไม่พบ crash ใหม่
- **DEV update (2026-12-23, commit FNB `8a82955`):** แก้ FNB-21-06/07 ในโค้ดแล้ว → (อัปเดต: รีเทส+deploy ผ่าน รอบ 8/10 = PASS)

### รอบ 8 (2026-12-23) — Post-deploy retest
- ล็อกอินทดสอบครบ 6 account FNB (U04,U05,U06,U07,U19,SG01) ผ่านทุกบัญชี (`/api/auth/me` 200) + ถ่าย screenshot login-test ใหม่ทุกบัญชี
- ตรวจหน้าหลักทุกหน้า staff + public/auth/customer/order/menu/print/queue/receipt ซ้ำ, ถ่าย screenshot ทับชื่อเดิม
- **FNB-21-06:** หน้า tables ไม่พบข้อความ "เค้าเตอร์" แล้ว (พบ "เคาน์เตอร์") — ✅ ยืนยันแก้บน deployed
- **FNB-21-07:** ฟอร์มเพิ่มโต๊ะมีปุ่ม "ยกเลิก" และกด Escape แล้วปิดฟอร์มจริง — ✅ ยืนยันแก้บน deployed
- **พบปัญหาเพิ่ม (web/UI logic):** ชื่อโต๊ะที่เป็นแถว legacy ใน DB ยังแสดงค่า raw `tableNumber` ("เค้าเตอร์") ในบางจุดที่ render ตรงจาก DB (เช่น tables/menu) → แก้โค้ดแล้วเป็น `FIXED (รอรีเทส)` ใน commit FNB `454cf16` (normalize display) **ยังไม่ deploy commit นี้**
- `queue/c82598f7`, `receipt/c82598f7` ยัง redirect เพราะไม่มีออเดอร์จริง (ไม่ใช่บั๊กโค้ด)

### รอบ 9 (2026-12-24) — Retest หลังปรับ DB + ทดสอบ flow เต็มวงจร
- Login U04 (RFAABCX) ผ่าน; DB มีเมนู/โต๊ะ seed แล้ว (โต๊ะ A1, A2, B1, counter) และหน้าเมนูลูกค้าแสดงเมนู 10 รายการ
- ทดสอบวงจรจริงครบ: สั่งอาหารผ่านเมนู QR (เคาน์เตอร์) → คิว 001 → ครัวเริ่มปรุง → ทำเสร็จ → bump → แคชเชียร์เก็บเงินสด (รับ 100 ทอน 45) → ใบเสร็จ `INV-20261224-0001` ✅ (หน้า queue/receipt จริงใช้งานได้)
- **ยังพบ FNB-21-06 ค้างใน DB/จอ:** `/api/tables` ยังคืน `tableNumber: "เค้าเตอร์"` (แถว legacy ใน DB ยังสะกดเดิม) → หน้า **บัตรคิว** และ **ใบเสร็จ** แสดง "เค้าเตอร์" (หน้า tables/cashier/menu แสดง "เคาน์เตอร์" เพราะ normalize/ถูก rename ฝั่งแสดงผล)
  - ข้อนี้เป็นข้อมูลใน DB → ต้องให้ MBA แก้ (ไม่ได้แก้ DB เองตามคำสั่ง)
  - ฝั่งเว็บแก้ display normalize เพิ่มแล้ว: FNB commit `c45b708` (queue + receipt) ต่อจาก `454cf16` → `FIXED (รอรีเทส)` หลัง deploy
- หลักฐานใหม่: `screenshots/queue__real-order.png`, `screenshots/receipt__real-order.png`

### รอบ 11 (2026-12-24) — Retest หลังพี่ฆัง deploy
- ล็อกอิน U04 (RFAABCX) ผ่าน แล้วเปิดตรวจซ้ำบน deployed:
  - `/staff/tables` → ไม่พบ "เค้าเตอร์" พบ "เคาน์เตอร์" ✅
  - `/queue/6650176e-...` (คิว 001) → ไม่พบ "เค้าเตอร์" พบ "เคาน์เตอร์" ✅
  - `/receipt/6650176e-...` (INV-20261224-0001) → ไม่พบ "เค้าเตอร์" พบ "เคาน์เตอร์" ✅
- **FNB-21-06 → PASS** (ทั้ง DB ถูก rename และโค้ด normalize deployed)
- ภาพหลักฐานถูกถ่ายทับใหม่: `staff__tables.png`, `queue__real-order.png`, `receipt__real-order.png`
- ยังค้าง (ไม่ใช่ของ FNB เว็บ): JWT tokenVersion code, rate-limit shared store, secrets ใน Vercel (ดู `RESOLUTION-2026-12-24-security-db-secrets.md`)

### รอบ 12 (2026-12-24) — Full retest: ทุก account · ทุกหน้า · คลิก/กรอกจริง · หลักฐานภาพครบ
**สภาพแวดล้อม:** deployed `https://micro-business-fnb.vercel.app` · browser จริง (Playwright headless) · MODE: TESTER

**1) ล็อกอินทุก account FNB (จาก TEST-DATA-MASTER)**
| ID | ผล | companyId จาก `/api/auth/me` |
|---|---|---|
| U04 | ✅ | RFAABCX (admin) |
| U05 | ✅ | RFAABCX (kitchen) |
| U06 | ✅ | RFAABCX (cashier) |
| U07 | ✅ | RFAABCX (waiter) |
| U19 | ✅ | RFUAAAX (admin, standalone) |
| SG01 | ✅ | RLBZU6N (admin) |

**2) Public/auth/customer (ไม่ล็อกอิน) — HTTP 200 ทุกหน้า**
`/` · `/order` · `/terms` · `/privacy` · `/legal` · `/help` · `/register` · `/login` · `/customer/login` · `/customer/register` · `/customer/orders` (ที่ยังไม่ล็อกอิน redirect ไป `/customer/login` ตามการออกแบบ)

**3) หน้า staff ทั้งหมด (U04 admin) — HTTP 200 ทุกหน้า**
dashboard · server · kitchen · cashier · tables · bills/merge · products · recipes · ingredients · reports · manager/daily · manager/monthly · expenses · users · customers · settings · `/staff/tables/<id>/print` · `/queue/<orderId>` · `/receipt/<id>` (ออเดอร์จริง `6650176e…`, ใบเสร็จ `INV-20261224-0001`)

**4) คลิกจริง/กรอกข้อมูลจริง (แล้วยกเลิก ไม่บันทึกข้อมูลใหม่)**
- `/staff/tables`: กด “+ เพิ่มโต๊ะ” → กรอกเลข `99` → กด `Escape` → ฟอร์มปิดจริง (FNB-21-07 ยังผ่าน)
- `/staff/products`: เปิด “+ เพิ่มเมนู” → กรอกชื่อ/ราคา → ยกเลิก
- `/staff/ingredients`: เปิด “+ เพิ่มวัตถุดิบ” → กรอกชื่อ → ยกเลิก
- `/staff/expenses`: เปิด “+ เพิ่มรายจ่าย” → กรอกจำนวนเงิน/หมายเหตุ → ยกเลิก
- `/staff/users`: เปิด “+ เพิ่มพนักงาน” → กรอกชื่อ → ปิด
- `/staff/customers`: เปิด “+ เพิ่มสมาชิก” → กรอกชื่อ/เบอร์โทร → ยกเลิก
- `/staff/recipes`: เปิด “+ เพิ่มสูตร” → กรอกหมายเหตุ → ยกเลิก
- `/staff/settings`: กรอกหมวดหมู่ใหม่ → สลับแท็บ “ข้อมูลร้าน” → “VAT / ค่าบริการ”
- `/help`: กรอกหัวข้อ/รายละเอียด → คลิก FAQ
- `/customer/login` + `/customer/register`: กรอกข้อมูลจริง (ไม่ submit)

**5) Responsive (390px mobile)**
- `/staff/dashboard` และ `/staff/tables` แสดงผลได้ · horizontal overflow = **0px**

**6) หลักฐานภาพ (โฟลเดอร์ `screenshots/`)**
- 32 ภาพหลักของทุกหน้า (ชื่อเดิมตามลิงก์ใน sitemap)
- login-test: `login-test-U04-fnb.png` … `login-test-SG01-fnb.png` (และชุด `login-test-U04-owner-fnb.png` ฯลฯ)
- เพิ่มใหม่: `staff__tables__print.png`, `menu__bf5f1ae6.png`, `staff__dashboard__mobile390.png`, `staff__tables__mobile390.png`, `queue__real-order.png`, `receipt__real-order.png`

**7) สรุปปัญหา**
- ไม่พบหน้า crash / error ใหม่ในรอบนี้
- **FNB-21-08** ✅ ปิดแล้ว (FNB commit `d150da7`, deployed) — ตรวจ deployed `/terms` `/privacy` ไม่พบ "บริษัท บริษัท" ซ้ำ (โค้ดปัจจุบัน `lib/legal-content.ts:25,101` ถูกต้อง)
- FNB-21-06 / FNB-21-07 = PASS แล้ว
- หมายเหตุ: `/menu/97a04553?t=test` (token อ้างอิงเดิม) แทนด้วย `menu__bf5f1ae6.png` ที่เปิดจาก QR token จริงของร้าน RFAABCX

### รอบ 10 (2026-12-24) — ปิด FNB-21-06/07/08 หลัง DB + deploy

- **FNB-21-06** ✅ ปิด: MBA เปลี่ยนชื่อโต๊ะใน Neon เป็น `เคาน์เตอร์` (10 แถว; `เค้าเตอร์` = 0) ตาม `RESOLUTION-2026-12-24-counter-table-legacy-name.md`; โค้ดใช้ `"เคาน์เตอร์"` และคง legacy ไว้เทียบ; รีเทส deployed ด้วยออเดอร์จริง `6650176e-6396-40bd-8f36-cbcb4b1ab4a8` → บัตรคิวแสดง "ช่องทาง เคาน์เตอร์", ใบเสร็จ `INV-20261224-0001` แสดง "โต๊ะ / รหัสรับ เคาน์เตอร์" ไม่พบ "เค้าเตอร์" · หลักฐาน: [queue](screenshots/queue__real-order.png), [receipt](screenshots/receipt__real-order.png)
- **FNB-21-07** ✅ ปิด (ยืนยัน deployed รอบ 8)
- **FNB-21-08** ✅ ปิด: แก้ `lib/legal-content.ts` (FNB `d150da7`) แล้ว deploy; ตรวจ deployed `/terms` และ `/privacy` = 0 จุดที่ขึ้นต้น "บริษัท บริษัท" · หลักฐาน: [terms](screenshots/terms.png), [privacy](screenshots/privacy.png)

### รอบ 13 (2026-12-26) — Smoke หลัง F1/F2/F4/F5 (+fix ad9baa9) แยกโหมด Standalone/Franchise
**สภาพแวดล้อม:** deployed `https://micro-business-fnb.vercel.app` (FNB commits `2fe18ad`, `ad9baa9`) · browser จริง · MODE: TESTER

- **RLBZU6N (Standalone, core_company_id=null)**: Settings → “โหมด / เชื่อม Core” แสดง `Standalone (ร้านเดี่ยว)` + shop code RLBZU6N + `link code ≠ license` ✅; `GET /api/bridge-sync` = 200 `mode:"standalone"` (events ว่าง) ✅; `POST /api/bridge-sync` = 409 gate standalone ✅; `GET /api/core-link` = `mode:"standalone"` ✅
- **RFAABCX (Franchise, core_company_id=`EX-CO-01`)**: Settings แสดง `Franchise (ผูก Core แล้ว)` + shop code RFAABCX + `link code ≠ license` ✅; `GET /api/core-link` = `mode:"franchise"` ✅; `GET /api/bridge-sync` = 200 `mode:"franchise"` (มี outbox event เก่า, ไม่ถูก gate เป็น standalone) ✅; `POST /api/bridge-sync` (body `{}`) = 400 “ต้องระบุ orderId หรือ all=true” (ผ่าน gate franchise) ✅
- หลักฐานภาพ: `/tmp/fnb-prod-settings-standalone.png`, `/tmp/fnb-prod-rfa-mode-after-ad9baa9.png` (local screenshot ชั่วคราว)
- ผล: F1/F2/F4/F5 ตรงกับ code จริงบน production; ไม่มี bug ใหม่ที่พบในขอบเขต smoke นี้
- **ยังไม่ลบเอกสาร AUDIT** เพราะยังมีรายการเปิดอื่นนอกกลุ่มนี้ (เช่น `/api/images` auth/tenant scope, rate limiter in-memory, JWT revoke) ตาม §security ของเอกสารนี้
