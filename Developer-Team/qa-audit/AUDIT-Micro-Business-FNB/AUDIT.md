# Source Audit — Micro-Business-FNB

> ⚠️ **เอกสารหลักฐาน HISTORICAL (2026-11-10 → 2026-11-22, บางแถวแก้ 2026-12-15) — ไม่ใช่สถานะปัจจุบัน**
> - สถานะ ณ **2026-12-23** ให้อ้าง `AUDIT-CONTEXT.md` + `Micro-Business-FNB-SITEMAP.md` (ตรวจกับโค้ด HEAD `1891bc2`)
> - **รีวิวรอบ 6 (2026-12-23):** ลบ screenshot เก่าและถ่ายใหม่ครบ 32 ไฟล์ (ชื่อเดิม) + คลิก/กรอกจริงบน deployed (ดู SITEMAP §9) — FNB-21-06/07 ยังเปิด, queue/receipt ID เดิม redirect (ไม่มีออเดอร์จริงในร้าน RLBZU6N)
> - ลิงก์ `./...` ด้านล่างชี้ไปที่ `00-PRODUCTS/Micro-Business-FNB/` แล้ว (เดิม AUDIT.md เคยอยู่ที่ root ของ repo FNB)
> - ตัวเลข เช่น Node `24.18.0`, `9 migrations`, `58 passed` เป็นผล **ณ วันที่ตรวจ 2026-11-22** (ปัจจุบัน `engines.node=26` / `node v26.13.1`, migration 21 ตัว, prod 15 ณ 11-22 ตาม §7.1)
> - ข้อ §8 บางข้อถูกแก้ใน §9 หรือถูก **มติเจ้าของเปลี่ยน** (ดูหมายเหตุรายแถวใน §2) — เช่น takeaway self-order ปิดเมื่อ 2026-12-17 (`c52e898`)

**วันที่ตรวจ:** 2026-11-10 (ตรวจซ้ำ 2026-11-21, แก้ production DB และทดสอบซ้ำ 2026-11-22; ตรวจ UI โดยมนุษย์/ฌอนบน production 2026-11-22 — ดู §8)

**ขอบเขต:** static review ของ auth, tenant scoping, API, schema, หน้า UI และ env ที่โค้ดอ่านจริง รวมกับการรัน lint/typecheck/build, tenant isolation suite กับ PostgreSQL แบบ disposable และทดสอบด้วยเบราว์เซอร์จริงทั้ง production build ในเครื่องและ URL สาธารณะ

**ผลทดสอบ Production:** 2026-11-21 → **ยังไม่ผ่าน** (`POST /api/register` ตอบ 500, `/staff/dashboard` ขึ้น RSC error) ; 2026-11-22 หลังแก้ migration/grant บน shared PostgreSQL → **ผ่านแล้ว** (สมัคร 201, login 200, `/staff/dashboard` 200) — โค้ด logging ใหม่ deploy แล้ว 17:48 ICT (ดู §7.3)

**รอบ audit เพิ่มเติม 2026-11-22 (หลังอนุมัติ):** แก้ H1–H7/M1–M4/M7/M9 + low items ในโค้ด, ทดสอบฟังก์ชันจริงผ่านหมดบน disposable DB (ดู §7.2) ; หลังอนุมัติแยก apply migration 6 ตัวบน prod สำเร็จ 2026-11-22 16:57 ICT ตาม runbook (ดู §7.1/§7.2) ; **พี่ฆัง push + deploy เอง 17:46/17:48 ICT** smoke test prod ผ่าน (ดู §7.3) — AI ไม่ push/deploy/login Vercel

## 1. สรุป

- Authentication เป็น local ทั้งหมด: `/login` + `POST /api/auth/login` และ `/register` + `POST /api/register` ไม่มี SSO/Core
- F&B เป็น multi-tenant: 1 deployment หลายร้าน; tenant มาจาก session (staff/API) หรือแถวข้อมูลสาธารณะ (โต๊ะ/ออเดอร์/ใบเสร็จ) ไม่ใช่ env
- ร้านสมัครเองได้ที่ `/register`; ระบบสร้างรหัสร้าน `R`+6 และสร้างร้านใหม่เสมอ (ไม่เข้าร่วมร้านเดิม)
- Order flow ที่มีจริง: QR menu, สั่งอาหาร, โต๊ะ/บิล, KOT, ชำระเดี่ยว/รวมหลายออเดอร์ของโต๊ะเดียว, รวมบิลข้ามโต๊ะ (`/api/orders/merge`), รายงานรายวัน
- มี API + UI วัตถุดิบ/สูตรอาหาร/คำนวณต้นทุนแล้ว; ตัดสต็อกอัตโนมัติ (served/paid) + รายงาน COGS/gross profit มีแล้ว
- ยกเลิกออเดอร์หลัง send/served **ไม่คืนสต็อก** (ถือเป็น write-off ตาม invariant "no stock restore on post-serve cancel" ใน `AGENTS.md`); คืนสต็อกเฉพาะก่อนส่งของ; ออเดอร์ที่มี payment หรือถูกยกเลิกแล้วจะยกเลิกไม่ได้ (409) — แก้รอบ audit 2026-11-22 (ดู §7.2)
- CRM/สมาชิก: `/staff/customers`, `/api/customers`, สะสมแต้ม 1 แต้ม/100 บาทเมื่อชำระ
- Subscription: สถานะแพ็กเกจใน `shops` + แท็บ "แพ็กเกจ" (อ่านอย่างเดียว)
- UI ผูก/ถอดร้านกับ Core มีแล้ว: tab "เชื่อมต่อ Core" ใน `/staff/settings` + `/api/core-link` (link/unlink/replay); โมเดลวัตถุดิบ/สูตรอาหารมีครบ schema + API + UI + ตัดสต็อกอัตโนมัติ + รายงานต้นทุน

## 2. ประเด็นที่พบและสถานะ

| ระดับ | ประเด็น | หลักฐานจาก source | สถานะ |
|---|---|---|---|
| กลาง | โมเดลวัตถุดิบ/สูตรอาหารมีแล้ว (`Ingredient`, `Recipe`, `RecipeItem`) + API + UI + คำนวณต้นทุน + ตัดสต็อกอัตโนมัติ + รายงาน COGS/gross profit | [`prisma/schema.prisma`](../../00-PRODUCTS/Micro-Business-FNB/prisma/schema.prisma), [`app/api/ingredients/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/ingredients/route.ts), [`app/api/recipes/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/recipes/route.ts) | แก้แล้ว — schema/API/UI/auto-stock/COGS report พร้อม; batch settle ตัดสต็อกด้วยแล้ว; ยกเลิกหลังส่งของไม่คืนสต็อก (ดู §7.2) |
| กลาง | Bridge ส่งเฉพาะ `order.paid` แบบทั่วไป ไม่มีข้อมูลต้นทุน/สต็อก | [`lib/bridge-sync.ts`](../../00-PRODUCTS/Micro-Business-FNB/lib/bridge-sync.ts) | เปิด — ต้องออกแบบ event/สัญญาเพิ่ม |
| ต่ำ | ไม่มี UI สำหรับดู/กด retry Bridge outbox (มีเฉพาะ API) | [`app/api/bridge-sync/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/bridge-sync/route.ts) | เปิด — ต้องมีหน้าแอดมิน |
| ต่ำ | การเชื่อมช่องทางเดลิเวอรี (Grab/LINE MAN/ShopeeFood) | - | บล็อก — ไม่มี external API integration; ข้อจำกัดจากผู้ให้บริการ |
| ข้อมูล | SSO ถูกถอดออกแล้ว แต่คอลัมน์ `core_user_id` ยังอยู่ | [`prisma/schema.prisma`](../../00-PRODUCTS/Micro-Business-FNB/prisma/schema.prisma) | คงไว้เป็นประวัติ/ที่เชื่อม Core ในอนาคต |
| สูง | `DELETE /api/orders/[id]` (admin) ยกเลิกออเดอร์ได้แม้สถานะ `paid` โดยไม่ตรวจว่ามี payment/ต้อง refund; ระบบจะตั้ง `status: "cancelled"` | [`app/api/orders/[id]/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/orders/[id]/route.ts) | แก้แล้ว — กันทั้ง PATCH/DELETE ที่มี payment หรือ `paid` (409); refund ไม่ได้ implement ตามที่ตกลง |
| สูง | `POST /api/payments/batch` ตั้ง `paid` แต่ไม่เรียก `deductStockForOrder` (ชำระเดี่ยวใน `/api/payments` เรียก) → สต็อก/ต้นทุนคลาดเคลื่อนเมื่อเก็บเงินรวม | [`app/api/payments/batch/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/payments/batch/route.ts) | แก้แล้ว — เรียก `deductStockForOrder(tx, …)` ใน transaction เดียวกันกับการชำระและเขียน ledger |
| สูง | `syncOrderPaid` ข้ามทันทีโดยไม่เขียน outbox ถ้าไม่ได้ตั้ง `MBS_HUB_URL` หรือ `MBS_BRIDGE_TOKEN`; และถ้าเขียน outbox ล้มเหลวจะ log อย่างเดียวแล้วพยายามส่งต่อ → ยอดขายที่จ่ายแล้วอาจหลุดจากคิว | [`lib/bridge-sync.ts`](../../00-PRODUCTS/Micro-Business-FNB/lib/bridge-sync.ts) | แก้แล้ว — เขียน outbox ก่อนส่งเสมอ (standalone ได้ `awaiting_link`/`awaitingConfig`); เขียนไม่ได้ → fail-closed |
| กลาง | `receiptNumber` ถูกคำนวณจาก `findFirst` แล้วนับ seq ต่อโดยไม่มี unique constraint → concurrent settlement อาจได้เลขใบเสร็จซ้ำ | [`lib/receipt.ts`](../../00-PRODUCTS/Micro-Business-FNB/lib/receipt.ts), [`app/api/payments/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/payments/route.ts), [`app/api/payments/batch/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/payments/batch/route.ts) | แก้แล้ว — `pg_advisory_xact_lock` ต่อ tenant/วัน (ไม่ใช้ unique index เพราะ batch ใช้เลขเดียวกันหลาย order; ดู §7.2) |
| กลาง | `next` จาก query string ของ `/login` ถูกส่งเข้า `router.push` โดยไม่ validate → open redirect | [`app/login/page.tsx`](../../00-PRODUCTS/Micro-Business-FNB/app/login/page.tsx) | แก้แล้ว — จำกัด `/staff/...` ปฏิเสธ `//`, backslash และ control chars |
| กลาง | Rate limit ของ `/api/register` ใช้ `Map` ใน process และเชื่อ `x-forwarded-for` → ข้ามได้ด้วย header ปลอม/หลาย instance | [`lib/rate-limit.ts`](../../00-PRODUCTS/Micro-Business-FNB/lib/rate-limit.ts), [`app/api/register/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/register/route.ts) | แก้แล้วส่วนใหญ่ — ไม่เชื่อ forwarded header โดยค่าเริ่มต้น (`TRUST_PROXY_HEADERS=1` ต้องตั้งเอง) + แยก key ตาม IP และอีเมล; **ยังเป็น in-process `Map`** (หลาย instance ต้อง shared store ภายหลัง) |
| สูง | Staff/customer JWT ใช้ secret เดียวกันแต่ไม่มี `kind` → เอา customer token ใส่ cookie `session` ได้ session ปลอม; `findFirst({ id: undefined })` เสี่ยงเลือกผู้ใช้คนแรก | [`lib/auth/session.ts`](../../00-PRODUCTS/Micro-Business-FNB/lib/auth/session.ts), [`lib/auth/rbac.ts`](../../00-PRODUCTS/Micro-Business-FNB/lib/auth/rbac.ts), [`proxy.ts`](../../00-PRODUCTS/Micro-Business-FNB/proxy.ts) | แก้แล้ว — staff token มี `kind: "staff"`, ตรวจทั้ง `getSession()`/`requireRole()`/proxy, เปลี่ยนเป็น `findUnique` + guard `userId` |
| สูง | `/api/orders/merge` รวมแค่ `total` ไม่ preserving `subtotal`/VAT/service → ยอดในใบเสร็จไม่ตรง snapshot เดิม | [`app/api/orders/merge/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/orders/merge/route.ts) | แก้แล้ว — รวมทุก component แบบ legacy `total`-only fallback (ดู §7.2) |
| สูง | `DELETE /api/expenses/[id]` hard-delete รายจ่าย → ประวัติเงินสดหายจากรายงาน | [`app/api/expenses/[id]/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/expenses/[id]/route.ts), [`app/api/reports/monthly/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/reports/monthly/route.ts) | แก้แล้ว — soft-delete ด้วย `deletedAt`/`deletedById` และทุก query กรอง `deletedAt: null`; ต้อง migration บน prod (§7.2) |
| สูง | **ลูกค้าทั่วไปไม่มีทางรู้รหัสร้าน → ไม่มีทางสั่งอาหารได้** ทุกทางเข้า "สั่งกลับบ้าน" พาไป `/order?channel=takeaway` ที่ขึ้นข้อความให้ระบุรหัสร้าน แต่หน้านั้นไม่มีช่องกรอก; ฟอร์มสมาชิกก็บังคับรหัสร้าน → วนลูป | ตรวจคลิกจริงบน production 2026-11-22 (§8), [`app/order/page.tsx`](../../00-PRODUCTS/Micro-Business-FNB/app/order/page.tsx), [`app/customer/login/page.tsx`](../../00-PRODUCTS/Micro-Business-FNB/app/customer/login/page.tsx), [`app/customer/register/page.tsx`](../../00-PRODUCTS/Micro-Business-FNB/app/customer/register/page.tsx) | **เปิด — defect ที่พี่ฆังยืนยันว่าไม่ควรมี** (ต้องแก้ UX ให้สแกน QR / ผูก LINE / บันทึกลิงก์; รออนุมัติแก้โค้ด) → **อัปเดต 2026-12-23:** เจ้าของตัดสินใจ **2026-12-17 ปิด takeaway self-order ผ่าน QR** (`c52e898`): `/order?channel=takeaway` แสดงหน้า "สั่งกลับบ้านที่เคาน์เตอร์" (`components/order/takeaway-counter-notice.tsx`) และ `/order` (online pickup) มีช่องกรอกรหัสร้านแล้ว (`components/order/customer-entry.tsx`) — ข้อนี้ไม่ใช่ defect เปิดอีกต่อไปแต่เป็นมติผลิตภัณฑ์ |
| ต่ำ | ข้อความ browser validation `"Please fill out this field."` เป็นอังกฤษทั้งที่ฟอร์มเป็นไทย (`/register`, `/customer/register`, `/customer/login`) | ตรวจคลิกจริงบน production 2026-11-22 (§8) | เปิด — ควรใช้ `title`/ข้อความภาษาไทยให้สอดคล้อง |
| สูง | **ไม่มีเครื่องสร้าง/จัดการ QR Code ใน UI พนักงาน** — เจ้าของร้าน/พนักงานไม่มีทางสร้าง QR, ผูกลิงก์กับโต๊ะ/ร้าน, ดาวน์โหลด/พิมพ์ หรือคัดลอกลิงก์ไปแจก/แชร์ LINE | ตรวจคลิกจริงบน production 2026-11-22 (§8.3): เมนูหลังบ้าน 14 รายการไม่มีรายการ QR ; `/staff/tables`, `/staff/settings`, `/staff/customers`, `/staff/users`, dashboard หาคำว่า "QR" ไม่เจอ | **เปิด — defect ที่พี่ฆังชี้เพิ่ม 2026-11-22** (ต้องมีเครื่องสร้าง QR ให้ร้านก่อนที่ลูกค้าจะสแกนได้; รออนุมัติแก้โค้ด) → **ปิด 2026-12-23:** [`app/staff/tables/page.tsx`](../../00-PRODUCTS/Micro-Business-FNB/app/staff/tables/page.tsx) มี `QRCodeCanvas` + คัดลอก/ดาวน์โหลด/พิมพ์ และ [`app/api/tables/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/tables/route.ts) ส่ง `qrToken` ให้ admin เท่านั้น ; หมายเหตุ: ร้านกาแฟ (`shopType=coffee`) ปิด QR โต๊ะใน UI (ร้านข้าว `rice` ใช้ได้) |
| สูง | หน้าสั่งอาหารของลูกค้าโชว์ **รหัสร้านภายใน + `channel: takeaway`** แทนชื่อร้าน — ลูกค้าไม่รู้ว่า `RLB9FBC` คืออะไร และข้อความ channel เป็นภาษา dev | เปิดลิงก์ `/order?shop=RLB9FBC&channel=takeaway` 2026-11-22 (§8.4) | เปิด — ต้องโชว์ชื่อร้าน from shop record + ซ่อนพารามิเตอร์/internal state → **อัปเดต 2026-12-23:** `components/order/order-menu.tsx` / `app/menu/[tableId]/customer-menu.tsx` แสดงชื่อร้านและซ่อน `channel:`/รหัสแล้ว (ดู §9) ; และ takeaway ถูกปิดตาม `c52e898` |
| สูง | กด "เข้าสู่ระบบสมาชิก" จากหน้าสั่งอาหาร → ไป `/customer/login` **โดยไม่ส่งต่อรหัสร้าน** (ช่องรหัสร้านว่าง) → ลูกค้าต้องพิมพ์รหัสที่ไม่รู้ซ้ำ → วนลูป | คลิกจริง 2026-11-22 (§8.4) | เปิด — ต้อง preserve shop/table context ผ่าน login → กลับหน้าเมนูเดิม → **อัปเดต 2026-12-23:** `app/customer/login` / `register` ส่งต่อ `shop`/`next` กลับเมนูเดิมแล้ว (`lib/customer-nav.ts`) ตาม §9 |
| กลาง | กด `+ เพิ่มเมนู` ใน `/staff/products` แล้ว **ฟอร์มเปิดแต่ไม่มีช่องกรอก/ปุ่มบันทึกปรากฏ** ใน accessibility tree (หา "ชื่อ/ราคา/หมวดหมู่/บันทึก" ไม่เจอ) | คลิกจริง + `find` 2026-11-22 (§8.4) | เปิด — ต้องให้พี่ฆังช่วยดูภาพยืนยันก่อนสรุปว่า render fail → **อัปเดต 2026-12-23:** คลิกจริงบน deployed แล้วฟอร์มมี หมวดหมู่/ชื่อ/คำอธิบาย/ตัวเลือก/รูป/ยกเลิก/บันทึก ครบ (ดู sitemap §9) — ไม่ใช่ render fail |
| กลาง | หลายหน้าไม่มี empty state อธิบาย: `/staff/products`, `/staff/tables`, `/staff/users` เห็นแค่ปุ่ม `+ เพิ่ม…` ; `/staff/expenses` เห็นแค่ปุ่ม `โหลด` | คลิกจริง 2026-11-22 (§8.4) | เปิด — ควรบอกว่ายังไม่มีข้อมูลและจะเริ่มต้นยังไง |
| ต่ำ | หน้า `/customer/login` ของลูกค้ามีลิงก์ "login พนักงาน" ปนอยู่ → หลงทางข้ามบทบาทได้ | คลิกจริง 2026-11-22 (§8.4) | เปิด — ควรแยก audience ให้ชัด |
| สูง | **ไม่มีบทบาท "เด็กเสริฟ" ในระบบ** (มีแค่ `admin`/`kitchen`/`cashier`) และไม่มี UI สำหรับสั่งแทนลูกค้า → รับอาหารจากครัว → เสิร์ฟ แบบที่พี่ฆังอธิบาย | `prisma/schema.prisma` enum Role ; ตรวจ source `components/staff/*` ; คลิก production 2026-11-22 (§8.5) | เปิด — ต้องเพิ่ม role/server mode ที่เรียบง่ายมาก (3 ปุ่ม) หรือให้เด็กเสริฟใช้โหมดที่ซ่อนเมนูอื่นทั้งหมด → **ปิด 2026-12-23:** [`prisma/schema.prisma:14`](../../00-PRODUCTS/Micro-Business-FNB/prisma/schema.prisma) มี `waiter` ใน `enum Role` + หน้า `/staff/server` (3 ปุ่ม) ตาม §9 |
| กลาง | คิวครัวโชว์สถานะเป็นรหัสภาษาอังกฤษ (`pending`/`preparing`/`ready`/`served`) และปุ่ม "ส่งต่อเด็กเสริฟ (served)" — ฝั่งครัวต้องกดส่งต่อเอง แต่ไม่มีฝั่งเด็กเสริฟกดรับ/เสิร์ฟ | source `components/staff/kitchen-board.tsx` (§8.5) | เปิด — ใช้ภาษาไทยแบบ cashier board และเพิ่มการยืนยันรับ/เสิร์ฟฝั่งเด็กเสริฟ |
| กลาง | บัญชี demo ของพ่อครัว/แคชเชียร์ล็อกอิน production ไม่ได้ → ตรวจ role UX ด้วยการคลิกจริงไม่ได้ | คลิกจริง 2026-11-22: `kitchen@menu.local` / `cashier@menu.local` ขึ้น "อีเมลหรือรหัสผ่านไม่ถูกต้อง" (§8.5) | บล็อก — ต้องให้พี่ฆังสร้าง/ยืนยันบัญชีทดสอบ (การเขียนข้อมูลต้องอนุมัติ) → **อัปเดต 2026-12-23:** แก้ต้นทางแล้ว — `lib/staff-accounts.ts` สร้างบัญชีครัว/แคชเชียร์มาพร้อมร้านตอนสมัคร + `/api/users/setup` สำหรับร้านเก่า + หน้า `/staff/users` เปลี่ยน role/รีเซ็ตรหัสผ่าน (§9) |
| สูง | `POST /api/payments` รับ `customerId` จาก request โดยไม่ตรวจว่าเป็นสมาชิกของร้านเดียวกับ order → ผูกลูกค้าข้าม tenant และเพิ่มแต้มด้วย `update` ที่กรองแค่ `id` | [`app/api/payments/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/payments/route.ts) | แก้แล้ว (2026-12-15) — ตรวจ `id + companyId` ก่อนใช้ และเปลี่ยนแต้มเป็น `updateMany` ที่จำกัด `companyId` ใน transaction |
| กลาง | `POST /api/orders` (`source: "staff"`) ตรวจแค่ JWT + tenant ไม่เช็กสถานะบัญชีล่าสุด → บัญชีที่ถูกปิด/ลด role ยังสร้างออเดอร์ได้จน token หมดอายุ | [`app/api/orders/route.ts`](../../00-PRODUCTS/Micro-Business-FNB/app/api/orders/route.ts), [`lib/auth/session.ts`](../../00-PRODUCTS/Micro-Business-FNB/lib/auth/session.ts) | แก้แล้ว (2026-12-15) — staff branch ใช้ `requireRole()` (ตรวจ user ใน DB: active + role ล่าสุด) ทั้ง dine_in และ takeaway |

## 3. สิ่งที่แก้ไขแล้ว (ยืนยันจาก source)

- ลบ SSO (Core) ออกทั้งหมด: ไม่มี route, callback, verifier หรือปุ่มใน UI
- เพิ่ม self-registration ของร้านใหม่: `/register` + `POST /api/register` (รหัสร้าน `R`+6, reserved emails, rate limit) และบันทึก `shopName`/`ownerName` ลง `mbs_fnb_shops`
- เพิ่มตาราง `mbs_fnb_shops` และผูก `core_company_id` แบบ optional
- Tenant scoping ย้ายจาก env `MBS_COMPANY_ID` → session / แถวข้อมูลสาธารณะ ทั้ง API และหน้า staff
- Email policy: อีเมลทั่วไป unique ทั้งโมดูล; อีเมลทดสอบ unique ต่อร้าน (partial unique indexes)
- `POST /api/payments` และ `POST /api/payments/batch` scope order/payment ด้วย `companyId` จาก session
- หน้าใบเสร็จและ public menu อ่าน tenant จากแถวข้อมูลและตรวจ token
- `GET /api/products`, `/api/categories`, `/api/settings` ต้องมี staff session และ scope ตามร้านแล้ว
- `/api/settings` ยังคง key `store` = `{ storeName, backgroundColor }` และซิงก์ key `storeName` ให้ชุดรายงานที่ใช้ร่วมกัน
- หน้า customer menu อ่านสีพื้นหลังจาก server ตาม tenant ของโต๊ะ ไม่เรียก `/api/settings` ที่ต้องล็อกอิน
- `/api/kot` ใช้ `guard.companyId` จาก session
- Bridge outbox: เขียน event ก่อนส่ง, idempotency key unique, ร้านที่ยังไม่ผูก Core ได้สถานะ `awaiting_link`
- Seed: กำหนด `company_id` ให้ทุกแถว, upsert ร้านตาม `MBS_COMPANY_ID`, seed ลบเฉพาะข้อมูลของร้านนั้น
- Session production บังคับ `SESSION_SECRET` ≥ 32 ตัวอักษร
- Audit รอบที่สอง (2026-11-22): แยก `kind: "staff"` ออกจาก customer JWT, guard `userId` + `findUnique`, ตรวจ `kind` ใน proxy; `safeNext()` กัน open redirect; ไม่เชื่อ `x-forwarded-for` โดยค่าเริ่มต้น
- Batch settlement ตัดสต็อกและเขียน ledger ใน transaction เดียว; ใช้ `pg_advisory_xact_lock` กัน receipt seq ชน (รองรับใบเสร็จรวมหลายออเดอร์); merge บิลรวม subtotal/VAT/service ด้วย
- กันยกเลิกออเดอร์ที่มี payment/ชำระแล้ว (409); ไม่คืนสต็อกหลัง served/handoff; PAID/cancelled เป็น soft-cancel เสมอ
- Outbox เขียนก่อนส่งในทุกโหมด (standalone = `awaiting_link`) และ fail-closed ถ้าเขียนไม่ได้
- Cost snapshot ลง `IngredientUsage.unitCost/totalCost` (legacy fallback ราคาปัจจุบัน); DailyClose เป็น append-only ตาม `version`; expense soft-delete; วัตถุดิบ soft-deactivate; FK ledger จริง; GRANT guard ใน migration (ดู §7.2)

## 4. ผลการตรวจ

> ตัวเลขในหัวข้อนี้เป็นผล **ณ วันที่ตรวจ 2026-11-22** (historical) ; ปัจจุบัน `engines.node=26` / `node v26.13.1` และ repo มี 21 migration (ตรวจ 2026-12-23)

- `pnpm lint`: ผ่าน (0 errors, 6 warnings ที่ไม่บล็อก build) บน ESLint 10.15.0 + typescript-eslint (ใช้ TS 6 API ผ่าน alias `@typescript/typescript6`)
- `pnpm typecheck`: ผ่าน (TS 7.0.2 native `tsc`)
- `pnpm build`: ผ่าน (Next 16.4.6, Node 24.18.0 ณ 11-22, pnpm 12.21.0)
- E2E หลังอัปเกรด: `POST /api/auth/login` → `GET /api/auth/me` → `GET /staff/dashboard` ผ่าน HTTP 200 บน `next start` (production build)
- **ทดสอบผ่านเบราว์เซอร์จริง (2026-11-21)**: สมัคร → ล็อกอิน → เปิด dashboard บน `next start` (production build, ไม่ใช่ dev) สำเร็จ; ใช้รหัสร้าน `R`+6
- รัน `prisma migrate deploy` กับ PostgreSQL แบบ disposable: ผ่านทั้ง 9 migrations (ณ 11-22 ; ปัจจุบัน repo มี 21 migration)
- Seed ร้าน `1`: ผ่าน
- `pnpm test:tenant` (script `scripts/tenant-isolation-check.mjs`) กับ `mbs-fnb-tenant-pg` (port 5443): **58 passed, 0 failed**
  - DB constraints, self-registration, login/tenant selection, cross-tenant API, order/payment isolation, role guard, Bridge outbox (`success`, `awaiting_link`, retry after link)
- ไม่ได้เชื่อม Dev หรือ Production ของเจ้าของ (แต่เปิด URL สาธารณะของ production ผ่านเบราว์เซอร์จริง — ดูผลด้านล่าง)

### ผลทดสอบ production จริงผ่านเบราว์เซอร์ (2026-11-21, https://micro-business-fnb.vercel.app/)

- เปิดหน้า `/register` ด้วยเบราว์เซอร์จริง กรอกฟอร์มด้วยตนเอง 2 ครั้ง (อีเมล `@mbsuite.app` และ `@gmail.com`) → **POST /api/register ตอบ 500 ทั้งสองครั้ง** (response body ว่าง, Vercel request id `sin1::iad1::fx8jz-1795235630702-30d6ced6b1b6`), UI แสดง "สมัครเปิดร้านไม่สำเร็จ กรุณาลองใหม่"
- ล็อกอินผ่านหน้าเว็บด้วยบัญชีที่สมัคร → "อีเมลหรือรหัสผ่านไม่ถูกต้อง" (คาดหมาย เพราะการสมัครไม่สำเร็จ)
- ล็อกอินผ่านหน้าเว็บด้วย `admin@menu.local` / รหัสร้าน `1` → ผ่าน login แต่ `/staff/dashboard` แสดง "This page couldn't load" พร้อม error digest `2111664476`
- เดินผ่าน `/staff/*` ทุกหน้าด้วยเบราว์เซอร์: ทุกหน้าปกติ **ยกเว้น `/staff/dashboard`** (หน้านี้เป็น Server Component ที่ query Prisma ตรง ๆ หน้าอื่นเป็น client component ที่เรียก API)
- **ตรวจซ้ำด้วย production build ตัวเดียวกันในเครื่อง (`next start`, ไม่ใช่ dev)**: สมัคร + ล็อกอิน + dashboard (ทั้งบัญชีใหม่และ `admin@menu.local` / `1`) ผ่านทั้งหมด → ความผิดพลาดบน Vercel **เกิดจากสภาพแวดล้อม/DB ของ production ไม่ใช่โค้ดที่ทำซ้ำได้ในเครื่อง**
- **สรุปความพร้อม ณ 2026-11-21: ยังไม่ผ่าน** — ต้องตรวจ migration/สิทธิ์ DB production (แก้แล้ว 2026-11-22 ดู subsection ถัดไป)

### ผลตรวจ production เพิ่มเติม 2026-11-22 (สมัครผ่านเบราว์เซอร์จริง + probe แบบ read-only)

- กรอกฟอร์ม `/register` ด้วยข้อมูลที่เจ้าของให้ (ร้าน "อร่อยดี", owner `Ex0-Adam`, `adam.user.ex@gmail.com`, รหัสผ่านที่ระบุ) → UI ขึ้น "สมัครเปิดร้านไม่สำเร็จ กรุณาลองใหม่"; `POST /api/register` ตอบ **500** body ว่าง ใช้เวลา 4.73 วิ `x-vercel-id: sin1::iad1::6stsv-1795326627038-fe93e0dd7dd5`; ลองซ้ำด้วยอีเมลเดิมได้ 500 อีกครั้ง (3.35 วิ) → ไม่มีบัญชีถูกสร้าง
- validation path ยังทำงาน: อีเมลสงวน `admin@menu.local` → 409 ใน 0.91 วิ; login ด้วย `admin@menu.local` / รหัสร้าน `1` → 200; `/api/health/ready` → 200 `{"status":"ok","db":"ok"}` (0.73 วิ) — health check ทำแค่ `SELECT 1` จึงตรวจสิทธิ์/โครงสร้างตารางไม่เจอ
- probe ด้วย session admin (GET อย่างเดียวไม่เขียนข้อมูล): ผ่าน `/api/settings`, `/api/users`, `/api/products`, `/api/categories`, `/api/tables`, `/api/core-link`, `/api/bridge-sync`, `/api/ingredients`, `/api/recipes`; **500** ที่ `/api/customers`, `/api/kot`, `/api/reports/daily` (และ `/staff/dashboard` ตามผลเดิม)
- รูปแบบตรงกับคำอธิบายใน `../Micro-Business-Suite/docs/MODULE_MIGRATION_RUNBOOK.md` §5: migration ที่สร้างตารางไม่ได้ให้ default ACL → role `mbs_fnb_app` ขาด SELECT/INSERT/UPDATE/DELETE (หรือมี migration ที่ยังไม่ได้ apply) → health check ผ่านแต่ query จริง 500
- **สรุปสาเหตุ:** โครงสร้างฐานข้อมูล production ไม่ใช่โค้ดแอป — ตรวจด้วย `psql` พบ `_prisma_migrations` มีแค่ 6/9 ของ F&B, ตารางมี 13/14 (`mbs_fnb_customers` หาย) และ column `stock_deducted`, `customer_id`, `plan`, `subscription_status`, `subscription_expires_at` หาย → health check `SELECT 1` ผ่านแต่ query จริง 500

### การแก้ production DB และทดสอบซ้ำ 2026-11-22 (เจ้าของอนุมัติให้รัน)

ทำตาม `../Micro-Business-Suite/docs/MODULE_MIGRATION_RUNBOOK.md` §3 และ §5 บน shared DB `ep-delicate-base-b31rx7ol` ด้วยสคริปต์ `/tmp/opencode/apply_fnb_pending_migrations.py` (log: `/tmp/opencode/fnb_prod_pending_20261122-131748.log`):

**สิ่งที่ทำกับตาราง production ทั้งหมด (ละเอียด):**
1. `pg_dump -Fc` สำรองทั้ง DB → `/tmp/opencode/fnb_prod_pre_pending_20261122-131748.dump` (527,729 bytes) และ snapshot ledger + รายการตารางก่อนเปลี่ยน
2. `GRANT mbs_fnb_migrator TO neondb_owner WITH SET TRUE, INHERIT FALSE` (ชั่วคราว ตาม runbook)
3. รัน 3 migration ใน transaction แยก ด้วย `BEGIN; SET LOCAL ROLE mbs_fnb_migrator; <SQL>; COMMIT;`
   - `mbs_fnb_add_stock_deduction`: `ALTER TABLE mbs_fnb_orders ADD COLUMN IF NOT EXISTS "stock_deducted" BOOLEAN NOT NULL DEFAULT false`
   - `mbs_fnb_add_customers`: `CREATE TABLE mbs_fnb_customers` (`id` TEXT PK, `company_id` TEXT, `name` TEXT NOT NULL, `phone` TEXT, `points` INTEGER NOT NULL DEFAULT 0, `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP) + `CREATE INDEX mbs_fnb_customers_company_idx (company_id)` + `CREATE INDEX mbs_fnb_customers_phone_idx (phone)` + `ALTER TABLE mbs_fnb_orders ADD COLUMN IF NOT EXISTS "customer_id" TEXT`
   - `mbs_fnb_add_subscription`: `ALTER TABLE mbs_fnb_shops ADD COLUMN IF NOT EXISTS "plan" TEXT NOT NULL DEFAULT 'free', "subscription_status" TEXT NOT NULL DEFAULT 'active', "subscription_expires_at" TIMESTAMP(3)`
4. บันทึก ledger ด้วย `prisma migrate resolve --applied` ทั้ง 3 ตัว **หลัง DDL สำเร็จ** → ledger 9/9 applied
5. ภายใต้ `SET LOCAL ROLE mbs_fnb_migrator`: `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_* TO mbs_fnb_app` ทุกตาราง + `GRANT USAGE, SELECT ON SEQUENCE` → 14/14 ตาราง owner `mbs_fnb_migrator`, app role มี DML ครบ (ตรวจด้วย `has_table_privilege` = `t`)
6. `REVOKE SET OPTION FOR mbs_fnb_migrator FROM neondb_owner` และตรวจ `set_option = f`
7. **ไม่มีการ UPDATE/DELETE ของข้อมูลเดิม** — มีเฉพาะ CREATE TABLE / CREATE INDEX / ALTER TABLE (add column) / GRANT / REVOKE / ledger

**ผลทดสอบหลังแก้ (2026-11-22):**
- สมัครผ่าน UI จริงด้วยข้อมูลที่เจ้าของให้ → `POST /api/register` **201** `{"shop":{"code":"RLB9FBC","name":"อร่อยดี"},"user":{"id":"7b935f89-...","name":"Ex0-Adam","email":"adam.user.ex@gmail.com","role":"admin"}}` (4.56 วิ, `x-vercel-id: sin1::iad1::jwckl-1795328612129-3fce78702402`) ; ตรวจ DB: แถว `mbs_fnb_shops` (`RLB9FBC`, `plan=free`, `subscription_status=active`) และ `mbs_fnb_users` (`company_id=RLB9FBC`, `role=admin`) ถูกสร้างจริง
- login ผ่าน UI ด้วยอีเมล/รหัสผ่าน/รหัสร้าน `RLB9FBC` → API 200; `/staff/dashboard` → document **200** ไม่มี error digest เดิม `2111664476`
- โค้ด logging `[api/register]` deploy แล้ว 17:48 ICT (ดู §7.3)

### สิ่งที่แก้จากการตรวจรอบนี้

- `proxy.ts`: ตรวจความถูกต้องของ JWT ก่อนตัดสินใจ redirect (เดิมเช็คแค่มี cookie → cookie เก่าทำให้ `/login` ↔ `/staff/dashboard` redirect loop)
- `lib/auth/session.ts` + `.env.example`: ปฏิเสธ placeholder `SESSION_SECRET` ที่ยาวเกิน 32 ตัวอักษร (เดิมผ่าน guard ได้)
- `app/staff/tables/[id]/print/page.tsx`: บังคับ `requireRole` + กรองตาม `companyId` ของ session (เดิมเปิดเผย `qrToken` ของร้านอื่นได้)
- `lib/auth/rbac.ts`: ตรวจ role จากแถวผู้ใช้ใน DB ไม่ใช่จาก JWT (demotion มีผลทันที)
- `app/staff/dashboard/page.tsx`: log error จริงลง host log + แสดงข้อความแทนการ up 500 เปล่า + กัน null table
- `app/api/register/route.ts` (2026-11-22): จับ error ที่ไม่คาดคิด log ลง host log ด้วย tag `[api/register]` และคืน JSON `{ code: "REGISTRATION_FAILED" }` แทน 500 body ว่าง — deploy แล้ว 17:48 ICT (ดู §7.3 ; สาเหตุ production ยืนยันแล้วจาก migration ledger/สิทธิ์ DB ไม่ใช่จาก log)

## 5. ข้อจำกัด

- Tenant suite ต้องมี app server รันอยู่ (`BASE_URL`) สำหรับ HTTP checks; ถ้าไม่ตั้งจะตรวจเฉพาะ DB constraints
- Bridge checks ต้องตั้ง `EXPECT_BRIDGE=1` และเริ่มแอปด้วย `MBS_HUB_URL`/`MBS_BRIDGE_TOKEN`
- Suite เดิมไม่ได้ทดสอบ concurrent load; รอบ audit 2026-11-22 ทดสอบ settlement พร้อมกัน 2 คู่ด้วย curl จริง → ได้เลข `INV-20261122-0004` / `0005` ไม่ซ้ำ (advisory lock) แต่ `/api/orders/merge` ยังไม่มีชุดทดสอบอัตโนมัติ (ทดสอบด้วย curl แล้วผลถูกต้อง — ดู §7.2)
- ไม่ได้ตรวจ performance, accessibility หรือ browser compatibility เชิงลึก
- การตรวจครั้งนี้ปรับเอกสารให้ตรงกับ source; ไม่ได้เปลี่ยนพฤติกรรม product นอกเหนือจากที่ระบุในหัวข้อ 3

## 6. การปรับปรุงเอกสาร (2026-11-21)

- ถอด `AI-HANDOFF/` (รวม 3 ไฟล์ request), `AI-HANDOFF.md` และ `PROMPTS.md` ออกจาก repo ตามคำสั่งเจ้าของ — `PROMPTS.md` ไม่มีอยู่ใน repo ก่อนหน้านี้แล้ว จึงไม่มีไฟล์ให้ลบ
- เปลี่ยนหัวข้อ "AI-to-AI handoff" ใน [`AGENTS.md`](../../00-PRODUCTS/Micro-Business-FNB/AGENTS.md) เป็น "AI ownership": คงกติกา Kiro=UI / OpenCode=backend ไว้ แต่ลบพิธีการและลิงก์ไปยังไฟล์ที่ถอดออก
- ปรับลิงก์ใน [`README.md`](../../00-PRODUCTS/Micro-Business-FNB/README.md) และ [`MAINTENANCE.md`](../../00-PRODUCTS/Micro-Business-FNB/MAINTENANCE.md) ไม่ให้ชี้ไปยังไฟล์ที่หายไป; เพิ่มอาการ production ที่ตรวจเจอจริงและวิธีแจ้งปัญหาลงคู่มือผู้ดูแล
- แหล่งความจริงปัจจุบัน: `README.md` (ภาพรวม/stack/setup), `AUDIT.md` (ผลตรวจ/ความเสี่ยง), `MAINTENANCE.md` (ผู้ดูแลร้าน), `AGENTS.md` (กติกาธุรกิจ/วิศวกรรม)

## 7. ผลตรวจฟีเจอร์ R1–R10 และใบเสร็จม้วน (2026-11-22)

**สภาพแวดล้อมทดสอบฟีเจอร์/flow:** disposable DB `menu_online` + production build ในเครื่อง (`next start` ที่ `http://localhost:3100`) เบราว์เซอร์จริง + curl cookie jar + Playwright PDF — **รอบทดสอบไม่เขียน production DB** ; การ apply migration 6 ตัวบน prod เป็นขั้นตอนแยกที่อนุมัติภายหลัง 16:57 ICT (ดู §7.1) ; push/deploy โดยพี่ฆัง 17:46/17:48 ICT (ดู §7.3) — AI ไม่ push/deploy. รหัสร้านทดสอบ `RQJFR87`, tenant อื่น `RMXNHT6`.

**ผลทดสอบ (✅ ผ่าน / ❌ ไม่ผ่าน):**

| # | ความต้องการ | ผล | หลักฐาน |
|---|---|---|---|
| 1 | QR dine-in ระบุ channel | ✅ | `/menu/[id]?t=` แสดง "โต๊ะ A1 / dine_in"; token ผิด → 403 |
| 2 | Takeaway ไม่สแกน QR | ✅ | `/order?shop=RQJFR87&channel=takeaway` ไม่มี `tableId`, label "กลับบ้าน", จ่าย QR ฿64.20 |
| 3 | Online pickup + สมาชิก | ✅ | สมัคร `0812345678`, เวลารับ 16:30, รหัส `3681D0`, ประวัติ/ staff เห็นรหัสเดียวกัน |
| 4 | ครัว + หักสต็อกครั้งเดียว | ✅ | `pending→preparing→ready→served`; stock 1000→998 g, ledger 1 row; replay served → 400 ไม่หักซ้ำ |
| 5 | แคชเชียร์ + รวมบิล/ชำระ | ✅ | 3 channel ตรงกัน; จ่าย 60 → 400; จ่ายถูก → 200, `INV-20261122-0001` |
| 6 | ใบเสร็จครบฟิลด์ + ม้วน | ✅ | ราคา/ชิ้น ฿60, qty 1, line ฿60, subtotal ฿60, VAT ฿4.20, service ฿0.00, รวม ฿64.20; PDF 80.09×117.86 mm 1 หน้า |
| 7 | ปิดวัน | ✅ | พบ ❌ เดิม `/api/manager/daily-close` 500 `P2022` (column `totalRevenue` ไม่มีจริง) → แก้ `@map` ใน `prisma/schema.prisma` + regenerate + rebuild → 200, snapshot บันทึกสำเร็จ (revenue 64.20 / cost 2 / gross 62.20) |
| 8 | แจ้งเตือนวัตถุดิบ | ✅ | min stock 200→1000 → badge "ใกล้หมด" ขึ้น; เปลี่ยนกลับ → หาย |
| 9 | รายงานรายเดือน | ✅ | รายจ่าย ฿500 → revenue 64.20 / expense 500 / net −435.80 / COGS 1 / gross 59 ตรง API |
| 10 | Security regression | ✅ | wrong token 403; customer-session→staff API 401 (5 ตัว); anonymous order 403; tenant ข้าม→403, หน้าใบเสร็จ→404; kitchen cancel→403 |

**ข้อบกพร่องที่พบและแก้ระหว่างทดสอบ (2026-11-22):**
- `model DailyClose` ขาด `@map` (`total_revenue`, `total_cost`, `gross_profit`, `order_count`) → Prisma query column camelCase ที่ไม่มีในตาราง snake_case → 500 body ว่าง (flow 7)
- `app/api/settings/route.ts` เขียนทับ `storeName` เมื่อบันทึก VAT/service → แก้ให้คงค่าเดิม
- `/api/payments/batch` group รวมโต๊ะผิด → แก้ให้แยกตาม order
- product-detail modal ใน `components/order/order-menu.tsx` ไม่ถูก render → แก้
- `components/print-button.tsx` ยังอ้างอิงอยู่แม้เปลี่ยนหน้าใบเสร็จ → ถอดการ import ออก

**ใบเสร็จกระดาษม้วน:** หน้า `/receipt/[id]` เดิมใช้ `@page { margin: 12mm }` ไม่ระบุ `size` → browserตกไปใช้ Letter/A4; เปลี่ยนเป็น `@page { size: <width> <height>mm; margin: 0 }` โดยวัดความสูงจากเนื้อหาจริง (Chromium ไม่รองรับ `auto`) เลือกได้ 80mm (default) / 58mm จำใน `localStorage`; ตัด formatting ให้ monochrome และอ่านชื่อร้านจาก setting จริง หลักฐาน PDF: 80mm → 80.09×117.86 mm, 58mm → 57.83×117.86 mm, ทั้งคู่ 1 หน้า ไม่มี horizontal overflow (รายละเอียดใน `README.md` §9.3)

**คุณภาพ:** `pnpm typecheck` ผ่าน, `pnpm build` ผ่าน, `pnpm lint` 0 errors / 4 warnings (`@next/next/no-img-element` ที่มีอยู่เดิม), `git diff --check` ผ่าน (หลังตัด trailing whitespace ที่ Prisma generator เพิ่มใหม่ 4 บรรทัดใน `generated/prisma/internal/prismaNamespace.ts` — 39 บรรทัดเดิมใน HEAD เป็น generator artifact ที่มีอยู่แล้ว)

### 7.1 บัญชีผลกระทบต่อฐานข้อมูล (ตรวจจริง 2026-11-22)

**Local disposable — `postgresql://…@localhost:5432/menu_online` (DB ที่ถูกเขียนจริงในงานนี้)**
- `_prisma_migrations`: **15** รายการ `mbs_fnb_*` ถูก apply — 13 รายการเดิม (รวม 4 ตัวที่ยังเป็น untracked file: `mbs_fnb_add_customer_accounts_and_expenses`, `mbs_fnb_add_ingredient_min_stock`, `mbs_fnb_add_order_channels_and_charges`, `mbs_fnb_add_stock_usage_ledger`) + 2 ตัวใหม่ `mbs_fnb_audit_integrity`, `mbs_fnb_receipt_advisory_lock`
- นับจริงหลังทดสอบรอบที่สอง: shops 9, users 12, customers 2, orders 14, payments 7, ingredient usages 8, expenses 2 (ถูกลบ 1 แบบ soft-delete), daily closes 3, bridge sync events 5 (`awaiting_link`)
- audit **รอบแรก (ก่อนอนุมัติ)** เขียนแค่ `mbs_fnb_customers.last_login_at` ของ `0812345678` = `2026-11-22 08:39:16` (PoC H1); checksum working tree ก่อน/หลังตรงกันทุกไบต์ในช่วงนั้น (ภายหลังมีการแก้โค้ดตามที่อนุมัติ จึงไม่ใช้ checksum เดิมยืนยันงานรอบที่สอง)
- audit **รอบที่สอง (หลังอนุมัติ)** เขียนข้อมูล business เฉพาะ local: order/payment ใหม่ (batch + concurrent), stock deduction + ledger, outbox rows, expense soft-delete, daily close version 2/3 — prod ไม่มี business DML (มีเพียง DDL/GRANT จาก apply migration 6 ตัว 16:57 ICT ด้านล่าง)

**Prod shared Neon `ep-delicate-base-b31rx7ol` — สถานะหลัง apply สำเร็จ 2026-11-22 16:57 ICT**
- ก่อน apply (preflight 16:56): migrations ถึง `mbs_fnb_add_subscription` (9 รายการ, finished, `rolled_back_at=null`); ตาราง `mbs_fnb_*` 14 ตาราง; **ยังไม่มี** `mbs_fnb_ingredient_usages`, `mbs_fnb_expenses`, `mbs_fnb_daily_closes`; receipt duplicate 0; orders/customers 0 row
- หลัง apply: **15 migrations** finished (`rolled_back_at=null`) รวม 6 ตัวที่เพิ่ม; **17 ตาราง** owner `mbs_fnb_migrator` ทุกตาราง; คอลัมน์/index/FK/enum ตรวจด้วย `information_schema`/`pg_indexes`/`pg_constraint` ตรง schema; **`mbs_fnb_orders_company_receipt_key` ไม่มี** (ถูก drop โดย `mbs_fnb_receipt_advisory_lock` ตามออกแบบ); `has_table_privilege('mbs_fnb_app', …)` = `t` 17/17; `set_option=f` หลัง REVOKE; จำนวน orders/customers/expenses/daily_closes/usages = 0 หมด (ไม่มี business DML)
- หลักฐาน: สคริปต์ `/tmp/opencode/apply_fnb_audit_migrations_20261122.py` · log `/tmp/opencode/fnb_prod_audit_apply_20261122-165640.log` · backup `/tmp/opencode/fnb_prod_pre_audit_20261122-165640.dump` (531,562 bytes) · `prisma migrate status` = "Database schema is up to date!"
- หลัง deploy (17:48 ICT): ตรวจซ้ำ/read-only ได้ 15 migrations / 17 ตาราง / grant 17/17 / ข้อมูล business 0 row เหมือนเดิม — deploy ไม่เปลี่ยน schema และไม่เขียนข้อมูลเพิ่ม (ดู §7.3)
- อ้างไขว้ (เนื้อหายังเป็นก่อน apply 16:57 — อยู่ระหว่าง review ของเจ้าของ): `../Micro-Business-Admin/docs/DATA-DICTIONARY-2026-11-22.md`, `~/.config/opencode/skills/mbs-system-knowledge/references/09-data-dictionary.md`

### 7.2 audit fixes รอบที่สอง — โค้ด + local DB (2026-11-22, เจ้าของอนุมัติ)

แก้ในโค้ดแล้ว: H1 (staff JWT `kind`, guard `userId`, proxy), H2 (batch ตัดสต็อก), H3 (merge ทุก snapshot component), H4 (กัน paid cancel ทั้ง PATCH/DELETE), H6 (outbox เสมอ + fail-closed), H7 (ไม่คืนสต็อกหลังส่งของ), M1 (`pg_advisory_xact_lock` แทน unique index), M7 (`safeNext`), M8 (key/IP hardening) และ low items ฝั่ง API (ingredient ใช้ `active`, soft-deactivate แทน hard delete)

**หลักฐานทดสอบจริง (`next start` http://localhost:3100 + local `menu_online`):**

| รหัส | ผลที่วัดได้ |
|---|---|
| H1 | customer JWT ใส่ cookie `session` → `/api/auth/me` = `{"user":null}`, `/staff/dashboard` → 307 ไป `/login`, staff จริง → 200; staff API ยัง 401 |
| H2 | batch 2 ออเดอร์ 64.20×2 → 200 `INV-20261122-0002`; สต็อก 996→992, ledger +2 row (`unit_cost=0.50`, `total_cost=1.00`/row), outbox +2 `awaiting_link` |
| H3 | merge 2 ออเดอร์ → `subtotal=120.00`, `vatAmount=8.40`, `serviceCharge=0`, `total=128.40`, items 2 (ไม่เสีย VAT) |
| H4 | `DELETE /api/orders/[id]` ของ order `paid` → **409** พร้อมข้อความแจ้ง ไม่เปลี่ยนสถานะ |
| H7 | order `pending→preparing→ready→served` แล้ว cancel → สต็อก 984→984, ledger มีแค่ `deduct` 1 row **ไม่มี restore** |
| H5 | สร้างรายจ่าย 123.45 → total 623.45; soft-delete → 200; total 500, monthly `totalExpenses=500`; แถว DB มี `deleted_at`/`deleted_by_id` = `t` |
| M1 | settle พร้อมกัน 2 คู่ → `INV-20261122-0004` / `0005` ไม่ซ้ำ; batch ตั้งใจใช้เลขเดียวกันได้ (`0002` มี 2 order) เพราะใบเสร็จหนึ่งแผ่นรวมทั้ง batch |
| M2/M4/M9 | ตรวจ `pg_constraint`/`pg_indexes`: FK `ingredient`/`order` ครบ, unique `(order_id, ingredient_id, type)`, คอลัมน์ `unit_cost`/`total_cost`/`created_by_id` มีจริง; รายงาน COGS อ่าน cost snapshot (legacy fallback ราคาปัจจุบัน) |
| M3 | กดปิดวันซ้ำ → version **1→2→3**, แถวเก่าไม่ถูก UPDATE, UI เลือก version ล่าสุดต่อวันมาแสดง |
| Low | `DELETE /api/ingredients/[id]` → `active=false` (ไม่ลบแถว ledger), วัตถุดิบ inactive หายจาก `/api/ingredients/usage` และ preview ปิดวัน; `Order.table` ใช้ `onDelete: Restrict` |

**DDL ของ 2 migration audit (local `prisma migrate deploy` รวม 15 migrations; prod apply รอบ 16:57 ICT ก็จบที่ 15 migrations เช่นกัน):**
- `mbs_fnb_audit_integrity`: `expenses.deleted_at/deleted_by_id` + index; `ingredient_usages.unit_cost/total_cost/created_by_id` + unique usage + FK จริง; `daily_closes.version` + unique `(company,date,version)` + index `(company,date)`; `ingredients.active`; unique `(company_id, receipt_number)` **แต่ถูก drop โดย migration ถัดมา** เพราะขัดกับใบเสร็จรวมบิล; มี GRANT DML แบบมี guard ให้ `mbs_fnb_app`
- `mbs_fnb_receipt_advisory_lock`: `DROP INDEX mbs_fnb_orders_company_receipt_key` — ต้อง apply คู่กับตัวข้างบนเสมอ

**สถานะหลัง apply (2026-11-22 16:57 ICT):** prod apply 6 ตัวเสร็จตามลำดับ 1→6 (4 ตัว R1–R10 → `mbs_fnb_audit_integrity` → `mbs_fnb_receipt_advisory_lock`) ด้วย backup → preflight → `BEGIN; SET LOCAL ROLE mbs_fnb_migrator; …; COMMIT;` ต่อ migration → `prisma migrate resolve --applied` หลัง commit → GRANT DML `mbs_fnb_app` → `REVOKE SET OPTION` + ตรวจโครงสร้าง/สิทธิ์แล้ว (ดู §7.1) ; หลักฐาน `/tmp/opencode/fnb_prod_audit_apply_20261122-165640.log` ; push/deploy โดยพี่ฆังและ smoke test อยู่ใน §7.3

### 7.3 Push / deploy โดยเจ้าของ + smoke test prod (2026-11-22 17:46–17:48 ICT)

| ขั้นตอน | ผู้ทำ | หลักฐาน |
|---|---|---|
| commit | AI ตามอนุมัติ | `6a21dab6f7768c64700013e64a9bad3121f32758` · 17:45:30 +07:00 |
| push | **พี่ฆังเท่านั้น** | `.git/logs/refs/remotes/origin/master` → `update by push` 17:46:13 +07:00 เป็น `6a21dab` ; `refs/remotes/origin/master` = HEAD ; (เครื่อง AI ไม่ได้ login gh → GitHub API ตอบ 404 จึงใช้ reflog ที่ push อัปเดตให้เป็นหลักฐาน) |
| deploy | **พี่ฆังเท่านั้น** | `https://micro-business-fnb.vercel.app/` → 200 ; `x-vercel-id: sin1::iad1::znx6g-1795344515224-45163e23859b` @ `Sun, 22 Nov 2026 10:48:35 GMT` |

**Smoke test หลัง deploy (GET/read-only — ไม่เขียน prod):**

| Path | HTTP | ผล |
|---|---|---|
| `/api/health` | 200 | `{"status":"ok"}` |
| `/api/health/ready` | 200 | `{"status":"ok","db":"ok"}` — DB พร้อมใช้หลัง migration/GRANT |
| `/api/auth/me` | 200 | `{"user":null}` |
| `/staff/dashboard`, `/staff/kitchen` | 307 | redirect ไป `/login` (guard ทำงาน) |
| `/order`, `/customer/login` | 200 | route ใหม่จาก commit นี้ deploy จริง |
| `/receipt/probe-nonexistent` | 307 | redirect (ไม่มี order/token ใน prod) — ไม่มีข้อมูลรั่ว |

ตรวจ prod DB แบบ read-only หลัง deploy: 15 migrations, 17 ตาราง, `mbs_fnb_orders_company_receipt_key` ไม่มี, `has_table_privilege('mbs_fnb_app', …)` ผ่าน 17/17, orders/customers/expenses/daily_closes/usages = 0 หมด → deploy ไม่เปลี่ยน schema/ข้อมูล

**ข้อจำกัดของหลักฐาน:** ไม่สามารถยืนยัน commit บน GitHub แบบ authenticated ได้จากเครื่องนี้ (gh ไม่ได้ login, unauthenticated API ได้ 404 เพราะ repo private) — ยืนยันได้เฉพาะ reflog ของ remote-tracking ref ที่อัปเดตโดย push ; AI ไม่ push/deploy/login Vercel ในรอบนี้

## 8. ตรวจสอบโดยมนุษย์ (ฌอน, Audit) บน production — 2026-11-22

> **Historical:** ข้อ P1–P12 ใน §8 ถูกแก้ใน §9 (โค้ด/local) และยืนยันกับโค้ด 2026-12-23 ยกเว้น §8.1 ที่ **เจ้าของเปลี่ยนมติ 2026-12-17** (ปิด takeaway self-order ผ่าน QR, `c52e898`) ; สถานะล่าสุดดู `AUDIT-CONTEXT.md` / `Micro-Business-FNB-SITEMAP.md`

**วิธี:** ใช้เบราว์เซอร์ในแอป คลิก/กรอกจริงเหมือนมนุษย์อย่างเดียว **ไม่ยิง API ไม่รันสคริปต์ทดสอบ** ; URL `https://micro-business-fnb.vercel.app/` ; ไม่เขียนข้อมูลใหม่ลง production (กดส่งฟอร์มเฉพาะช่องว่างเพื่อทดสอบ validation, ล็อกอินด้วยบัญชี demo ที่เอกสารระบุ `admin@menu.local` / `admin123456` / รหัสร้าน `1`)

### 8.1 Defect หลัก (พี่ฆังยืนยัน 2026-11-22): ลูกค้าไม่มีทางรู้รหัสร้าน → สั่งอาหารไม่ได้เลย

**หลักฐานจากการคลิกจริง (ทุกทางให้ผลเหมือนกัน):**

| เริ่มจาก | คลิก | ผลที่เห็น |
|---|---|---|
| `/` หน้าแรก | "สั่งกลับบ้าน" (nav) | ไป `/order?channel=takeaway` → `"ต้องระบุรหัสร้าน (เช่น /order?shop=RLB9FBC&channel=takeaway) หรือเข้าสู่ระบบสมาชิก"` |
| `/customer/login` | "สั่งกลับบ้านแบบไม่ต้องสมัคร" | หน้าเดิม ข้อความเดิม |
| `/login` | "สั่งกลับบ้าน" | หน้าเดิม ข้อความเดิม |
| `/order?channel=takeaway` | "เข้าสู่ระบบสมาชิก" / "สมัครสมาชิก" | ฟอร์ม `/customer/login` / `/customer/register` **บังคับกรอก "รหัสร้าน"** → ลูกค้าไม่มีทางรู้ → วนกลับมาเท่าเดิม |

**ทำไมถึงเป็น defect:** ข้อความแนะนำให้ระบุรหัสร้าน แต่ *หน้า `/order` ไม่มีช่องให้กรอกรหัสร้าน* ; ทางเดียวที่ระบบเปิดคือผู้ดูแลร้านต้องแจกรหัสร้าน `R`+6 ให้ลูกค้าเอง (หรือลูกค้าต้องมี QR link อยู่แล้ว) — ไม่เป็นมิตรกับลูกค้าใหม่และไม่ scalable

**ความคาดหวังของพี่ฆัง (บันทึกเป็น requirement):**
- ลูกค้า **ไม่มีทางรู้รหัสร้าน** → การบังคับพิมพ์รหัสร้านคือความผิดพลาดที่ไม่ควรมี
- ทางเข้าหลักต้องง่าย: **สแกน QR code** ที่ร้านแจก (shop/table มากับ URL อยู่แล้ว) → เปิดเมนูได้ทันที ไม่ต้องกรอกอะไร
- ลูกค้าที่เป็นสมาชิกต้องเป็นได้ง่าย: **ผูกกับ LINE** (เช่น LIFF/OA) หรือ **บันทึก/แชร์ลิงก์** ไว้กดซ้ำได้ ไม่ต้องจำรหัสร้าน
- ต้องเป็นมิตรกับลูกค้า — ถ้ายุ่งยากเกินไปลูกค้าจะไม่อยากใช้

**แนวทางแก้ (ยังไม่แก้โค้ด — รอพี่ฆังอนุมัติ):**
1. ทำให้ `/order` มีทางเข้าที่ไม่ต้องพึ่งรหัสร้านที่พิมพ์เอง: QR/short link ต้องพก `shop` + `table` มาด้วยเสมอ ; ถ้าจะรองรับทางเข้าแบบค้นหา ให้ค้นจากชื่อร้านแทนรหัสภายใน
2. เพิ่มปุ่ม "บันทึก/แชร์ลิงก์ร้านนี้" (localStorage หรือ bookmark) และผูก LINE สำหรับสมาชิก
3. ปรับข้อความใน `/order` ให้บอกวิธีที่ถูกต้อง (สแกน QR / เปิดลิงก์จากร้าน) แทนการให้เดารหัสร้าน
4. เพิ่ม regression check แบบคลิกจริง: เข้า `/` → กด "สั่งกลับบ้าน" → ต้องเห็นเมนูของร้านได้โดยไม่พิมพ์รหัสร้าน

### 8.2 สิ่งที่ตรวจแล้วปกติ (read-only)

- หน้าแรก `/`, `/register`, `/customer/register`, `/customer/login`, `/login` โหลดปกติ ; กดส่งฟอร์มด้วยช่องว่างขึ้น browser validation ถูกต้อง (แต่เป็นอังกฤษ — ดูตาราง §2)
- ล็อกอินพนักงานด้วยบัญชี demo ผ่าน → `/staff/dashboard` แสดงปกติ (ไม่มี error digest `2111664476` เหมือนรอบก่อน)
- คลิกเมนูหลังบ้านแล้วเปิดได้: dashboard, `/staff/kitchen` ("ยังไม่มีคำสั่งอาหาร"), `/staff/products`, `/staff/ingredients` ("ยังไม่มีวัตถุดิบ"), `/staff/recipes` ("ยังไม่มีสูตรอาหาร"), `/staff/reports` ("ใบสั่งที่ชำระแล้ว (0)"), `/staff/manager/daily`, `/staff/manager/monthly`, `/staff/expenses`
- `/staff/settings` เปิดได้ทั้ง 6 แท็บ: หมวดหมู่เมนู / ข้อมูลร้าน / VAT และค่าบริการ / รูปลักษณ์ / เชื่อมต่อ Core / แพ็กเกจ (Subscription) — **ไม่ได้กดบันทึก**
- ไม่ได้กดปุ่มที่เขียนข้อมูล (`ปิดวัน / บันทึกสรุป`, `+ เพิ่มเมนู`, `+ เพิ่มสูตร`, `บันทึกอัตรา` ฯลฯ) และไม่ได้สมัครร้าน/สมาชิกใหม่บน production

### 8.3 Defect ที่พี่ฆังชี้เพิ่ม (2026-11-22): ไม่มีเครื่องสร้าง QR Code สำหรับเจ้าของร้าน/พนักงาน

**หลักฐานจากการคลิกจริง (ล็อกอิน demo เดิม ไม่เขียนข้อมูล):**

| ที่ตรวจ | สิ่งที่เห็น |
|---|---|
| เมนูด้านข้างหลังบ้าน (14 รายการ: ศูนย์ปฏิบัติงาน, คิวครัว, แคชเชียร์, โต๊ะและบิล, เมนู, วัตถุดิบ, สูตร, รายงาน, ปิดวัน, รายงานรายเดือน, รายจ่าย, พนักงาน, สมาชิก, ตั้งค่า) | **ไม่มีรายการ QR / สร้าง QR / พิมพ์ QR** |
| `/staff/tables` (โต๊ะและบิล) | มีแค่ปุ่ม `+ เพิ่มโต๊ะ` ; หาคำว่า "QR" ในหน้า → **ไม่พบ** ; ไม่มีปุ่มดู/ดาวน์โหลด/คัดลอก QR หรือลิงก์ต่อโต๊ะ |
| `/staff/settings` (6 แท็บ) | ไม่มีแท็บ QR ; หาคำว่า "QR" → **ไม่พบ** |
| `/staff/customers` | มีแค่ `+ เพิ่มสมาชิก` + "ยังไม่มีสมาชิก" — ไม่มี QR สมาชิก/ลิงก์ผูก LINE |
| `/staff/users` | มีแค่ `+ เพิ่มพนักงาน` |
| `/staff/dashboard` | หาคำว่า "QR" → **ไม่พบ** |

**ทำไมถึงเป็น defect:** 8.1 บอกว่าทางเข้าของลูกค้าต้องเป็นการสแกน QR แต่ฝั่งร้าน **ไม่มีเครื่องมือสร้าง QR ให้เลย** → เจ้าของร้าน/พนักงานไม่มีทางผูกลิงก์กับโต๊ะ/ร้าน, พิมพ์แจก, หรือคัดลอกไปส่งทาง LINE → วงจรยังติดที่เดิม แม้แก้ 8.1 แล้วก็ยังใช้ไม่ได้จริง

**ความคาดหวังของพี่ฆัง (บันทึกเป็น requirement):**
- ต้องมี **เครื่องสร้าง QR Code** ที่เจ้าของร้าน/พนักงานกดได้เอง
- สร้าง + **ผูกลิงก์ QR** กับโต๊ะ/ร้านได้ ; ดู/ดาวน์โหลด/พิมพ์ได้ ; คัดลอกลิงก์ไปแชร์ LINE ได้
- ต้องทำงานคู่กับ 8.1: ลูกค้าสแกนแล้วเปิดเมนูได้ทันที โดยไม่พิมพ์รหัสร้าน

**แนวทางแก้ (ยังไม่แก้โค้ด — รอพี่ฆังอนุมัติ):**
1. `/staff/tables`: ต่อแถวโต๊ะมีปุ่ม "QR โต๊ะ" → แสดง QR จาก public URL ที่พก `shop` + `table` + token → ดาวน์โหลด PNG/PDF, พิมพ์, คัดลอกลิงก์
2. หน้าใหม่ `/staff/qr` หรือแท็บใน `/staff/settings`: "QR ร้าน/เมนู" สำหรับสั่งกลับบ้าน + QR สมัครสมาชิก/ผูก LINE
3. ผูกกับ 8.1: ลิงก์จาก QR ต้องพา `/order?shop=…&table=…` แล้วเข้าสู่ระบบสมาชิกได้ง่าย (LIFF / บันทึกลิงก์)
4. regression check แบบคลิกจริง: `/staff/tables` → กดปุ่ม QR → เห็น QR และลิงก์ → เปิดลิงก์ → เห็นเมนูโดยไม่พิมพ์รหัสร้าน

**ข้อจำกัดของหลักฐาน:** ไม่ได้กด `+ เพิ่มโต๊ะ` เพราะเป็นการเขียนข้อมูลจริงลง production — ถ้าพี่ฆังอนุมัติให้สร้างโต๊ะทดสอบในร้าน demo ผมจะคลิกตรวจต่อได้ว่าหลังเพิ่มโต๊ะมี QR ให้หรือไม่

### 8.4 ตรวจครบวงจรตามที่พี่ฆังสั่ง (2026-11-22): "อะไรที่ยากเกินไป ไม่ควรมี"

**หลักการที่พี่ฆังให้ยึด:** ลูกค้าไม่ใช่ dev และไม่รู้ระบบ — เขาต้องการแค่ **สั่งอาหาร → เช็คบิล → จ่ายเงิน → กลับบ้าน** ; ฝั่งพนักงาน/เจ้าของร้านก็ต้องการขั้นตอนน้อยที่สุด ; ทุกจุดที่บังคับให้เดา/พิมพ์รหัส/อ่านภาษา dev คือ friction ที่ต้องกำจัด

**วิธีตรวจ:** คลิก/กรอกจริงเหมือนมนุษย์ ; เปิดลิงก์ `/order?shop=RLB9FBC&channel=takeaway` แทนการแตะ QR (ร้านนี้มีจริงตาม §7) ; **ไม่ยิง API ไม่รันสคริปต์ ไม่เขียนข้อมูล production**

| # | จุดที่ตรวจ | สิ่งที่เจอ (หลักฐาน) | ทำไมยาก / ไม่ควรมี | ความคาดหวัง |
|---|---|---|---|---|
| 1 | ทางเข้าลูกค้า (หน้าแรก / customer login / staff login) | ทุกปุ่ม "สั่งกลับบ้าน" ไป `/order?channel=takeaway` → ขึ้นข้อความให้ระบุรหัสร้าน แต่ไม่มีช่องกรอก (§8.1) | ลูกค้าไม่มีทางรู้รหัสร้าน → ตันตั้งแต่ก้าวแรก | แตะ QR/ลิงก์แล้วเข้าเมนูได้เลย |
| 2 | หน้าสั่งอาหารด้วยลิงก์ร้านจริง `?shop=RLB9FBC&channel=takeaway` | หัวข้อแสดง **"ร้าน RLB9FBC"** และบรรทัด **"channel: takeaway"** ให้ลูกค้าเห็น ; ด้านล่าง "ยังไม่มีเมนูในร้านนี้" | โชว์รหัสภายใน + debug param แทนชื่อร้าน ; ลูกค้าไม่เข้าใจว่า RLB9FBC คืออะไร ; ไม่มีข้อความบอกว่าต้องเพิ่มเมนู | โชว์ชื่อร้านจริง, ซ่อน channel, ถ้าเมนูว่างให้ข้อความที่เข้าใจได้ |
| 3 | กด "เข้าสู่ระบบสมาชิก" จากหน้าสั่งอาหาร | ไป `/customer/login` ; URL ไม่มี `shop` ; หาคำว่า `RLB9FBC` ในหน้า ไม่เจอ → ช่องรหัสร้านไม่ถูกใส่ให้ ; ฟอร์มขอ รหัสร้าน + เบอร์โทร + รหัสผ่าน | บริบทร้านหายตอนข้ามหน้า → ลูกค้าต้องพิมพ์รหัสที่ไม่รู้ซ้ำ ; 3 ช่องกรอกเพื่อแค่สั่งอาหารคือหนักเกินไป | ส่งต่อ shop/table ผ่าน login, ผูก LINE/LIFF หรือบันทึกลิงก์ให้กดซ้ำ |
| 4 | หน้า `/customer/login` | มีลิงก์ "login พนักงาน" อยู่ในหน้าเดียวกับลูกค้า ; มี "สั่งกลับบ้านแบบไม่ต้องสมัคร" ที่ไปตันเหมือน #1 | ปนบทบาท หลงทางได้ ; ทางเลือกที่ดูเหมือนทางลัดแต่ตัน | แยกหน้าลูกค้า/พนักงานให้ชัด ; เอาลิงก์ที่ตันออก |
| 5 | ฝั่งร้าน: `/staff/tables` | มีแค่ `+ เพิ่มโต๊ะ` → กดแล้วขึ้นช่อง "เช่น D1" + ปุ่ม "เพิ่ม" (ฟอร์มสั้น ใช้ได้) ; แต่ **หลังจากนั้นไม่มี QR/ลิงก์โต๊ะให้ใช้** (§8.3) ; ไม่มีข้อความอธิบายว่ายังไม่มีโต๊ะ | เพิ่มโต๊ะได้แต่เอาไปใช้ไม่ได้ → ขั้นตอนที่ดูเหมือนเสร็จแต่ไม่เสร็จ | หลังเพิ่มโต๊ะต้องได้ QR + ลิงก์ทันที |
| 6 | ฝั่งร้าน: `/staff/products` | มีแค่ `+ เพิ่มเมนู` ไม่มี empty state ; กดแล้ว **[form] ปรากฏแต่ไม่มีช่องกรอก/ปุ่มบันทึก** ใน accessibility tree ; wait คำว่า "ชื่อ" 3 วิ ไม่พบ ; find "ราคา/หมวดหมู่/ชื่อเมนู/บันทึก/ยกเลิก" ไม่พบทั้งหมด | ถ้าจริงคือเพิ่มเมนูไม่ได้ → วงจรสั่งอาหารติด ; อย่างน้อยต้องตรวจภาพยืนยัน (โมเดลนี้ไม่รับภาพ) | ฟอร์มต้องมีชื่อ/ราคา/หมวดหมู่ + ปุ่มบันทึก ; ขอพี่ฆังช่วยคลิกดูภาพ จุดนี้ |
| 7 | ฝั่งร้าน: `/staff/users`, `/staff/expenses` | users มีแค่ `+ เพิ่มพนักงาน` ; expenses มีแค่ปุ่ม `โหลด` ไม่มีข้อความ "ยังไม่มีรายจ่าย" | ไม่รู้ว่าหน้าโหลดช้าหรือยังไม่มีข้อมูล | ใส่ empty state ทุกหน้า |
| 8 | ฝั่งร้าน: `/staff/settings` → "ข้อมูลร้าน" | มี heading + `[LabelText]` ที่ **ไม่มีข้อความกำกับ** (ช่องกรอกไม่มี label ที่อ่านได้) | accessibility ต่ำ คนใช้ไม่แน่ใจว่ากรอกอะไร | ระบุ label ให้ชัดทุกช่อง |
| 9 | วัน/รายงาน: `/staff/manager/daily`, `/staff/manager/monthly` | ต้องกด "โหลดข้อมูล" / "โหลดรายงาน" เองก่อนถึงจะเห็นตัวเลข | ขั้นตอนเพิ่มที่ไม่จำเป็นสำหรับผู้ใช้ทั่วไป | โหลดอัตโนมัติเมื่อเปิดหน้า (หรืออธิบายว่าทำไมต้องกด) |
| 10 | วงจรจ่ายเงิน/เช็คบิล | **ไม่สามารถคลิกทดสอบได้จริงบน production**: ร้าน demo ไม่มีโต๊ะ/เมนู/ออเดอร์ (cashier ขึ้น "ยังไม่มีออเดอร์ที่ค้างเรียกเก็บ", kitchen "ยังไม่มีคำสั่งอาหาร", reports "ใบสั่งที่ชำระแล้ว (0)") ; การจะทดสอบต้องสร้างโต๊ะ+เมนู+ออเดอร์ = เขียนข้อมูล production | ติดข้อจำกัดด้านข้อมูล ไม่ใช่หลักฐานว่าปกติ | รอพี่ฆังอนุมัติ/create ข้อมูลทดสอบในร้าน demo (หรือ disposable DB) แล้วคลิกต่อ: สั่ง → KOT → เช็คบิล → จ่าย → ใบเสร็จ |

**สรุปความยากที่ควรกำจัด (เรียงตามลำดับวงจรลูกค้า):**
1. รหัสร้าน (ไม่ควรให้ลูกค้ารู้/พิมพ์เลย) — §8.1
2. ไม่มีเครื่องสร้าง QR ให้ร้าน — §8.3
3. หน้าเมนูโชว์รหัสภายใน + debug channel แทนชื่อร้าน — #2
4. ข้ามไป login แล้วบริบทร้านหาย — #3
5. ฟอร์มเพิ่มเมนูดูเหมือนว่าง — #6 (รอยืนยันภาพ)
6. empty state/ข้อความอธิบายขาดในหลายหน้า — #5, #7
7. validation ภาษาอังกฤษ + label ไม่ชัด — §2, #8

### 8.5 มุมมองตามบทบาทงานจริง (พี่ฆังสั่ง 2026-11-22): เจ้าของร้าน / พนักงาน / เด็กเสริฟ / แคชเชียร์ / พ่อครัว

**หลักการที่พี่ฆังอธิบายเพิ่ม (แก้ความเข้าใจเดิม):** เด็กเสริฟ **ไม่ต้องรู้ระบบเลย** — หน้าที่มีแค่ 3 ขั้นตอน: (1) กดสั่งอาหารแทนลูกค้า (2) เห็นว่าพ่อครัวทำเสร็จแล้วไปรับอาหาร (3) นำไปเสิร์ฟลูกค้า ถ้าต้องเรียนรู้เยอะ เขาจะไม่ซื้อโปรแกรม

**สิ่งที่ตรวจได้จากการคลิกจริงบน production:**

| บทบาท | สิ่งที่เจอ | ผล |
|---|---|---|
| เจ้าของร้าน / ผู้ดูแล (`admin@menu.local`) | ล็อกอินผ่าน ; เห็นเมนูข้างซ้าย **14 รายการ** (dashboard, คิวครัว, แคชเชียร์, โต๊ะและบิล, เมนู, วัตถุดิบ, สูตร, รายงาน, ปิดวัน, รายงานรายเดือน, รายจ่าย, พนักงาน, สมาชิก, ตั้งค่า) | เยอะแต่สมเหตุสมผลสำหรับเจ้าของ ; ยังติดปัญหาไม่มี QR (§8.3) และฟอร์มเพิ่มเมนูว่าง (§8.4 #6) |
| พ่อครัว (`kitchen@menu.local` / `kitchen123456` / รหัสร้าน `1`) | **ล็อกอินไม่ได้** → ขึ้น "อีเมลหรือรหัสผ่านไม่ถูกต้อง" | ตรวจ role ด้วยคลิกไม่ได้ → ต้องให้พี่ฆังจัดการบัญชีทดสอบ |
| แคชเชียร์ (`cashier@menu.local` / `cashier123456` / รหัสร้าน `1`) | **ล็อกอินไม่ได้** → ขึ้นข้อความเดียวกัน | ติดเหมือนด้านบน ; หน้า `/staff/cashier` ที่เปิดด้วย admin เห็น "ยังไม่มีออเดอร์ที่ค้างเรียกเก็บ" |
| เด็กเสริฟ | **ไม่มี role นี้ในระบบ** (`enum Role` มีแค่ `admin`, `kitchen`, `cashier`) ; ฟอร์ม "+ เพิ่มพนักงาน" มี combobox เลือก role แต่ไม่มีตัวเลือก waiter | ไม่มีบัญชีที่ออกแบบให้เด็กเสริฟโดยเฉพาะ ; ถ้าให้ใช้ role อื่นจะได้สิทธิ์เกินจำเป็น |

**หลักฐานจาก source (อ่านเพื่อเสริม เนื่องจากล็อกอิน role อื่นไม่ได้ — ไม่ได้ใช้ API หรือรันสคริปต์):**
- `components/staff/shell.tsx` กรองเมนูตาม role: พ่อครัวเห็น **2 รายการ** (ศูนย์ปฏิบัติงาน, คิวครัว) ; แคชเชียร์เห็น **8 รายการ** (ศูนย์ปฏิบัติงาน, แคชเชียร์, โต๊ะและบิล, วัตถุดิบ, สูตรอาหาร, รายงานยอดขาย, รายจ่าย, สมาชิก) ; เจ้าของเห็น 14
  - แคชเชียร์ยังต้องเจอ วัตถุดิบ/สูตร/รายจ่าย ซึ่งเป็นงานหลังบ้าน ไม่ใช่งานเก็บเงิน → ยังเรียนรู้เยอะเกินไป
- `components/staff/kitchen-board.tsx`: ปุ่มของครัวคือ "เริ่มปรุง" → "ทำเสร็จ (ready)" → **"ส่งต่อเด็กเสริฟ (served)"** ; แสดงบรรทัด `สถานะ: {order.status}` เป็นรหัสอังกฤษ
  - ครัวเป็นฝ่ายกด "ส่งต่อเด็กเสริฟ" เอง แต่ **ไม่มีหน้าของเด็กเสริฟกดยืนยันรับ/เสิร์ฟ** → ไม่ตรงกับ workflow ที่พี่ฆังอธิบาย
  - ข้อความปุ่ม/สถานะผสมภาษา dev (`(served)`, `ready`) → ไม่เป็นมิตรกับพ่อครัว
- `components/staff/cashier-board.tsx`: มี label ภาษาไทยดีแล้ว ("รอครัวรับ", "กำลังปรุง", "พร้อมส่งมอบ", "ส่งมอบแล้ว") ; source มีปุ่ม `+ สั่งอาหารให้ลูกค้า` แต่ใน accessibility tree ของ production **ไม่ปรากฏ** (wait เจอข้อความใน DOM แต่ snapshot ไม่มี ref ให้กด) → ต้องให้พี่ฆังช่วยดูภาพในแท็บแคชเชียร์ว่าปุ่มมองเห็นและกดได้หรือไม่

**ความคาดหวังของพี่ฆัง (บันทึกเป็น requirement):**
- เด็กเสริฟต้องการ UI ที่ **ไม่ต้องเรียนรู้**: หน้าเดียวที่มีแค่ 3 การกด — สั่งแทนลูกค้า / รับอาหารเมื่อครัวทำเสร็จ / เสิร์ฟแล้ว
- ต้องมี role "เด็กเสริฟ" (หรือโหมด waiter) แยกจาก cashier/kitchen ; ซ่อนวัตถุดิบ/สูตร/รายจ่าย/ตั้งค่าออกจากหน้าเขา
- ครัวทำเสร็จต้องเป็นสัญญาณให้เด็กเสริฟเห็น (ไม่ใช่ให้ครัวกดแทน) ; ใช้ภาษาไทยล้วน ไม่โชว์ `served`/`ready`

**ข้อจำกัดของหลักฐาน:** ไม่มีบัญชีพ่อครัว/แคชเชียร์บน production และไม่มีข้อมูลโต๊ะ/เมนู/ออเดอร์ → ไม่สามารถคลิกตรวจ workflow จริงได้ ; การสร้างบัญชี/ข้อมูลทดสอบเป็นการเขียน production ต้องได้รับอนุมัติจากพี่ฆังก่อน (ตามที่แจ้งใน §8.4 #10)

**หมายเหตุ:** ฌอนทำหน้าที่ audit เท่านั้น — บันทึก finding ลงเอกสาร แต่ **ไม่ได้แก้โค้ด** ; การแก้ต้องได้รับอนุมัติก่อนตามกฎของพี่ฆัง

---

## 9. Status ของ finding §8 หลัง UX fix round (2026-11-22 — โค้ด/local เสร็จ, ยังไม่ commit/push/deploy)

> หมวดนี้เขียนโดย Developer เพื่อปิด loop §8 ตาม [UX_FEEDBACK.md](../../00-PRODUCTS/Micro-Business-FNB/UX_FEEDBACK.md) (ฌอน) · finding เดิมด้านบน **คงไว้เป็นหลักฐานตรวจรับ** ใช้ชื่อรหัส `S-*`/`C-*` จาก UX_FEEDBACK เป็นตัวอ้างอิง · โค้ดแก้แล้วทดสอบในเครื่องเท่านั้น **ยังไม่ deploy / ยังไม่ให้ฌอนคลิกตรวจรับบน prod**

| finding | สิ่งที่แก้ (source) | สถานะ |
|---|---|---|
| §8.1 / C-B1 ทางเข้าลูกค้าตัน | `app/order/page.tsx` เขียนใหม่ + `components/order/customer-entry.tsx` (มีช่องรหัสร้าน), `normalizeShopCode`, deep link `?shop=` | ✅ โค้ด/local · ⏳ รอตรวจรับด้วยคน |
| §8.3 / S-B1 ไม่มี QR | `/api/tables` ส่ง `shopCode` ; `app/staff/tables/page.tsx` QR ต่อโต๊ะ+QR ร้าน พร้อม copy/download/print ; `lib/data/qr.ts#shopOrderUrl()` | ✅ โค้ด/local · ⏳ รอตรวจรับ |
| §8.4 #2 / C-B2 โชว์รหัส+channel | `components/order/order-menu.tsx`, `app/menu/[tableId]/customer-menu.tsx` โชว์ชื่อร้าน ซ่อน `channel:`/รหัส, loading state โชว์ชื่อ | ✅ โค้ด/local · ⏳ รอตรวจรับ |
| §8.4 #3,#4 / C-B3 บริบทร้านหาย | `app/customer/login\|register` ส่งต่อ `shop`/`next` กลับเมนูเดิม ; `lib/customer-nav.ts` แยกทางลูกค้า/พนักงาน | ✅ โค้ด/local · ⏳ รอตรวจรับ |
| §8.4 #5 / S-F4 โต๊ะไม่มี QR หลังเพิ่ม | confirm + ข้อความสถานะ + QR โผล่ทันทีใน `app/staff/tables/page.tsx` | ✅ โค้ด/local · ⏳ รอตรวจรับ |
| §8.4 #6 / S-B4 ฟอร์มเพิ่มเมนูว่าง | `app/staff/products/page.tsx` label/required/validation ไทย + "กำลังบันทึก..." + ยืนยัน ; empty state พร้อมลิงก์ตั้งค่า | ✅ โค้ด/local · ⏳ รอฌอนช่วยดูภาพยืนยัน (#6 เดิมรอยืนยันภาพ) |
| §8.4 #7 / S-F4 empty state | users/expenses/customers มี "ยังไม่มี…" + แนะนำขั้นตอนแรก ; users form label/loading ไทย | ✅ โค้ด/local |
| §8.4 #8 / S-F6 label ไม่ชัด | `app/staff/settings/page.tsx` label "ชื่อร้าน" + helper + saving state | ✅ โค้ด/local |
| §8.4 #9 / S-F5 กดโหลดเอง | `app/staff/manager/daily\|monthly` โหลดอัตโนมัติอยู่แล้ว ; เปลี่ยนปุ่มเป็น "รีเฟรชข้อมูล/รายงาน" | ✅ โค้ด/local |
| §8.4 #10 วงจรจ่ายเงิน | ยัง **ทดสอบด้วยคนไม่ได้บน prod** (ต้องสร้างโต๊ะ/เมนู/ออเดอร์ = เขียน prod) | ⛔ รอพี่ฆังอนุมัติข้อมูลทดสอบ |
| §8.5 / S-B2 ไม่มีเด็กเสริฟ | role `waiter` ใน schema + `mbs_fnb_add_waiter_role` ; `/staff/server` 3 ปุ่ม ; API จำกัดให้ served เท่านั้น ; kitchen หยุดที่ "ทำเสร็จแล้ว" | ✅ โค้ด/local (enum มีใน local DB แล้ว) · ⚠️ **prod ยังไม่ apply migration นี้** · ⏳ รอตรวจรับ |
| §8.5 / S-F2,S-F3 ภาษา/เมนู | kitchen-board ไทยล้วน, shell nav แยก role | ✅ โค้ด/local |
| §8.2 / S-B3 kitchen/cashier ล็อกอินไม่ได้ | รอบแรกปรับข้อความ login ไทย ; **รอบสองแก้ที่ต้นทาง** — `lib/staff-accounts.ts` สร้างบัญชีมาพร้อมร้านตอนสมัคร + หน้าสมัครแสดงรหัสผ่านครั้งเดียว + `/api/users/setup` สำหรับร้านเก่า + เปลี่ยน role/รีเซ็ตรหัสผ่านในบัญชีเดิม (ดู README §9.9) | ✅ โค้ด/local 11/11 · ⏳ รอฌอนคลิกตรวจรับบน prod |
| §9 ใหม่ / S-B5 (ร้าน B) บังคับจดรหัส / เดาหมวดอีเมล | `POST /api/register` ตั้ง session ให้เจ้าของทันที + หน้าสำเร็จมีปุ่มเข้าหน้าร้าน ; `app/login/page.tsx` โชว์ช่องรหัสร้านเฉพาะ shared test email และปรับข้อความบัญชีมาพร้อมร้าน | ✅ โค้ด/local · ⏳ รอฌอนคลิกตรวจรับ |

**Hardening เพิ่มหลัง reviewer (Medium):** `GET /api/tables` projection ตาม role — `qrToken` เฉพาะ admin, `active`/`orders`/`shopCode` เฉพาะ admin+cashier, kitchen/waiter ได้แค่ `id`+`tableNumber` ; `app/staff/tables/page.tsx` ซ่อนปุ่มจัดการ/QR ตามสิทธิ์ + อ่าน field ที่อาจไม่มีแบบ defensive ; `app/staff/tables/[id]/print/page.tsx` จำกัด admin+cashier (เดิม kitchen อ่าน/พิมพ์ `qrToken` ได้) — commit ต่อจาก `2603284` ; งาน Playwright/column คู่ขนานไม่ได้ถูกรวมใน commit นี้ และถูกเจ้าของสั่งลบออกจาก working tree 22:23 ICT (สำรองไว้ที่ `/tmp/opencode/fnb_parallel_work_backup_20261122-222353`)

**S-B3 รอบสอง (บัญชีมาพร้อมร้าน):** ฌอนชี้แจงว่าระบบสร้าง/ล็อกอินที่เขาลองเองทำงานจริงแล้ว แต่การให้เจ้าของร้านสร้างแยก + เพิ่ม LINE เป็นปัญหาฝ่าย Dev — แก้ด้วย `lib/staff-accounts.ts`, `app/api/register/route.ts`, `app/register/page.tsx`, `app/api/users/setup/route.ts`, `app/staff/users/page.tsx` ; ตรวจ enum `mbs_fnb_role` ก่อนสร้าง waiter เพื่อไม่ให้ deployment ก่อน migration พัง ; tenant ยังมาจาก session/shop code เหมือนเดิม (ล็อกอินด้วย shopCode ผิด → 401) ; S-B5 เพิ่ม auto-login หลังสมัคร + ซ่อนช่องรหัสร้านสำหรับอีเมลปกติ

**ตรวจ local:** `git diff --check` (เฉพาะไฟล์ที่แก้) · scoped `tsc --noEmit` และ ESLint ผ่าน ; เดิมตอน commit `2603284`: `pnpm typecheck` · `pnpm lint` (0 error) · `pnpm build` ผ่าน ; `pnpm prisma migrate deploy` เฉพาะ `mbs_fnb_add_waiter_role` บน local (ไม่แตะ prod) ; `/tmp/opencode/fnb-ux-local-test.mjs` **19/19 PASS** ; หลังลบงานคู่ขนาน: full `pnpm typecheck` · `pnpm lint` (0 error / 3 `<img>` warning เดิม) · `pnpm build` · `git diff --check` ผ่าน ; working tree สะอาด (ไม่มีไฟล์แก้ค้าง/untracked) ; S-B3 รอบสอง: full `pnpm typecheck` · `pnpm lint` (0 error / 3 warning เดิม) · `pnpm build` · `git diff --check` ผ่าน + `/tmp/opencode/fnb-sb3-check.mjs` **11/11 PASS** (2 ร้าน, 6 บัญชีไม่ซ้ำ, auto-login หลังสมัคร, cross-shop 401, setup idempotent, role switch, password reset)

**ข้อจำกัด/รอพี่ฆัง (เหมือน §8 เดิม):** AI ไม่ push/deploy/login Vercel ; migration `mbs_fnb_add_waiter_role` ต้อง apply บน prod ตาม runbook ก่อน waiter ใช้ได้จริง ; ข้อมูลทดสอบ (โต๊ะ/เมนู/ออเดอร์) + การคลิกตรวจรับของฌอนเป็นของพี่ฆัง/ฌอนเท่านั้น ; AI ยิง API เฉพาะ local disposable DB (`menu_online`) ไม่ได้เขียนข้อมูล prod ในรอบนี้
