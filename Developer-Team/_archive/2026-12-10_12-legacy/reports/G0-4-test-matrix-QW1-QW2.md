# G0-4 — Test Matrix: Runtime / Concurrency / Click / E2E (QW1 + QW2)

**Task ID:** OR-09 (G0-4) · **Assignee:** OpenRouter Free `liquid/lfm-3-1.7b:free` → ส่งมอบเป็น checklist + commands  
**วันที่เขียน:** 2026-12-12 · **สถานะ:** **PENDING** — ยังไม่ได้รันจริง รออนุมัติให้ตั้ง **disposable local PostgreSQL / local test server** เท่านั้น  
**ขอบเขตบังคับ:** disposable DB / local test server เท่านั้น — **ห้ามแตะ prod DB, ห้าม push/deploy/login Vercel, ห้ามแตะ `.env*`/`05-SECRETS`, ห้าม commit/push**  
**ตัวตนผู้เขียน:** Nemotron (อ่าน/รายงานเท่านั้น ตามบทบาท global — ไม่แก้โค้ด/Config/DB)

---

## 1. วัตถุประสงค์

สร้างเช็คลิสต์ทดสอบรันไทม์ (runtime), การแข่งขันข้อมูล (concurrency), การคลิกจริง (click/E2E) ครอบคลุมงานคิว **QW1** และ **QW2** ทั้งหมด ใช้ **disposable DB/local test server เท่านั้น** เพื่อยืนยันว่า diff ใน working tree ปัจจุบันทำงานถูกต้องก่อนพิจารณา commit (ยังไม่ push)

เอกสารนี้ **ไม่ใช่หลักฐานว่ารันแล้วผ่าน** — เป็นเช็คลิสต์พร้อมคำสั่งที่รอการอนุมัติให้ตั้ง disposable DB ก่อนจึงจะรันจริงได้ (อ้างอิงข้อจำกัดใน `AUDIT-2026-12-12-business-gaps.md` § "What blocks runtime / real DB / click / E2E verification?")

---

## 2. อ้างอิงแหล่งข้อมูล (แหล่งความจริง)

| เอกสาร | path | เนื้อหาที่ใช้อ้างอิง |
|---|---|---|
| Dev Queue README | `Developer-Team/dev-queue/README.md` | กติกา local-only, working tree ปัจจุบันเป็นฐาน, QW1-1..QW1-7, DoD กลาง |
| คิว Flint | `Developer-Team/dev-queue/Flint.md` | F-01..F-07 (QW1-1, QW1-5, QW2-1, QW2-3, QW2-4, QW2-5, QW2-6) |
| คิว Iceman | `Developer-Team/dev-queue/Iceman.md` | I-01..I-07 (QW1-2, QW1-3, QW1-4, QW1-6, QW1-7, QW2-2, I-07 concurrency รอ G0-4) |
| คิว Nemotron | `Developer-Team/dev-queue/Nemotron.md` | N-01..N-05 (อ่าน/ตรวจ diff, evidence, transition) |
| คิว OpenRouter Free | `Developer-Team/dev-queue/OpenRouter-Free.md` | OR-09 = G0-4 matrix, disposable DB only, checklist + commands |
| INDEX | `Developer-Team/dev-queue/INDEX.md` | การแบ่งงาน Flint/Iceman ต่อ QW1/QW2 |
| Audit ช่องว่างธุรกิจ | `Developer-Team/reports/AUDIT-2026-12-12-business-gaps.md` | Seaglass findings F1–F5, I1–I5 ที่ต้องครอบใน matrix |
| รายงานย่อยที่เกี่ยวข้อง | `Developer-Team/reports/` | F3, F4, F5 (Pharmacy), F4 (Rental), I1, I3, I4, I5 (Hotel) |

---

## 3. ข้อจำกัดและเงื่อนไขก่อนรัน (Preconditions)

### 3.1 ห้ามโดยเด็ดขาด (ไม่มีข้อยกเว้น)

- ❌ ห้ามเขียน/อ่าน prod DB (`DATABASE_URL` ของ production)
- ❌ ห้ามรัน migration/ALTER/DROP ที่ prod
- ❌ ห้าม `git push`, deploy, login Vercel
- ❌ ห้ามแตะไฟล์ `.env*` ทุกแบบและโฟลเดอร์ `05-SECRETS`
- ❌ ห้ามอ้างว่ารัน runtime/click/E2E แล้ว ถ้ายังไม่ได้รันจริงบน disposable DB

### 3.2 ต้องมีก่อนจึงจะรันจริง (รออนุมัติจากพี่ฆัง)

1. เริ่ม **disposable local PostgreSQL** (หรือ test DB ที่ได้รับอนุมัติ) เท่านั้น — รัน migration บน test DB เท่านั้น
2. Seed ร้านค้าทดสอบ ผู้ใช้/บทบาท สินค้า ล็อตสต็อก สัญญา ห้อง การจอง — **ห้ามใช้ข้อมูลจริงจาก prod**
3. มี `DATABASE_TEST_URL` (หรือเทียบเท่า) ชี้ไปยัง disposable DB เท่านั้น ไม่ปนกับ `.env*` ของ production
4. มีบัญชีทดสอบต่อบทบาท (admin, cashier, pharmacist, staff, owner) ตามแต่โมดูล
5. พี่ฆังอนุมัติ scope การทดสอบนี้เป็นลายลักษณ์อักษรแล้ว

### 3.3 สถานะปัจจุบันของสภาพแวดล้อม (ข้อเท็จจริง)

- ยัง **ไม่มี** local PostgreSQL test server รันอยู่ (`pg_isready` ตอบไม่ได้)
- ยังไม่มี test server URL + credential + test shop + safe test data ที่เตรียมไว้
- ดังนั้น G0-4 ขณะนี้คือ **เช็คลิสต์ + คำสั่ง** รอการตั้ง disposable DB ก่อนจึงรันได้

---

## 4. เมทริกซ์ทดสอบ QW1 (ตรวจ QW1-1 ถึง QW1-7)

สัญลักษณ์: **R** = Runtime (เรียก API/โหลดหน้า), **C** = Concurrency (ส่งพร้อมกัน 2+ Request บน disposable DB), **K** = Click/E2E (คลิกจริงบน browser/local test server), **DB** = ต้องใช้ disposable DB

### QW1-1 — Rental: modal สร้างงวดค่าเช่าบน list ว่าง/กรองว่าง (`app/staff/rents/page.tsx`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW1-1-R1 | R | เปิดหน้า `/staff/rents` ตอนไม่มีงวด (`filtered.length === 0`) | โหลดหน้าได้ ไม่พัง crash | ✅ |
| QW1-1-R2 | R | คลิก "สร้างงวดค่าเช่า" บน list ว่าง | Modal เปิด (createOpen=true) แม้ filtered ว่าง | ⚠️ (ต้องคลิกจริง) |
| QW1-1-R3 | R | กรองแล้วไม่เจอรายการ → คลิกสร้างงวด | Modal เหมือนกัน แสดงได้ | ⚠️ |
| QW1-1-R4 | R | `openCreateModal()` ถูกเรียกแม้ `GET /api/contracts` ล้มเหลว | UI ไม่ถูกบล็อก เปิด modal ได้ ข้อความ error ไม่กลืน modal | ⚠️ |
| QW1-1-R5 | R | error/success banner มองเห็นเหนือ modal (z-index พอ) | banner มองเห็น ไม่ถูก modal บัง | ⚠️ |
| QW1-1-K1 | K | คลิกปุ่มสร้าง → เลือกสัญญา → จำนวนเงิน prefill ตาม `contract.rentAmount` → วันครบกำหนด → POST `/api/rents` → reload รายการ | งวดใหม่ปรากฏในลิสต์ หลัง reload | ✅ (ต้องมี DB) |
| QW1-1-K2 | K | POST `/api/rents` ล้มเหลว (API error) | แสดง error จาก API ผ่าน banner เดิม ไม่ใช่ข้อความทั่วไป | ✅ (ต้องมี DB) |

**ไฟล์เกี่ยวข้อง:** `00-PRODUCTS/Micro-Business-Rental/app/staff/rents/page.tsx`  
**อ้างอิง:** Flint F-01, Seaglass F4 (rental create-on-empty bug)

---

### QW1-2 — Pharmacy: POST ใบสั่งยาบังคับ `status=pending` เท่านั้น (`app/api/prescriptions/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW1-2-R1 | R | POST `/api/prescriptions` body `status=completed` | ถูกปฏิเสธ (400/409) ไม่สร้างใบสั่งยา completed | ✅ |
| QW1-2-R2 | R | POST body `status=cancelled` | ถูกปฏิเสธ (หรือจัดการตามนโยบายที่ตกลง) | ✅ |
| QW1-2-R3 | R | POST body `status=pending` (หรือไม่ส่ง status) | สร้างใบสั่งยาสถานะ pending สำเร็จ | ✅ |
| QW1-2-R4 | R | GET `/api/prescriptions` | คืนรายการใบสั่งยาตาม company scope | ✅ |
| QW1-2-UX | R/K | ข้อความ error เป็นภาษาไทยสะกดถูก (เช่น "จ่ายยา" ไม่ใช่ "ชำดายยา") | อ่านเข้าใจ ไม่มีคำสะกดผิด | — |

**ไฟล์เกี่ยวข้อง:** `00-PRODUCTS/Micro-Business-Pharmacy/app/api/prescriptions/route.ts`  
**อ้างอิง:** Iceman I-01, Seaglass F5 (POST completed bypass), F3 (typo ชำดายยา)

---

### QW1-3 — Pharmacy: transition สถานะ + atomic dispense + FEFO (`app/api/prescriptions/[id]/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW1-3-R1 | R | PATCH `pending → completed` สำเร็จ | สถานะเป็น completed + ตัดสต็อก FEFO + เขียน `StockMovement` type `dispense` ใน transaction เดียว | ✅ |
| QW1-3-R2 | R | PATCH `pending → completed` แต่สต็อกไม่พอ | Transaction rollback ทั้งหมด ไม่ตัดสต็อกบางส่วน ตอบ 409 | ✅ |
| QW1-3-C1 | C | ส่ง PATCH `pending → completed` ใบสั่งยาเดียวกันพร้อมกัน 2+ Request | สำเร็จแค่ 1 Request ส่วนที่เหลือได้ 409 (atomic claim สถานะ) ป้องกัน double-dispense | ✅ (disposable DB) |
| QW1-3-C2 | C | ส่ง PATCH เปลี่ยนสถานะ + ปรับ qty สต็อกพร้อมกัน | ไม่มี stale delta qty 最終ถูกต้อง ตาม ledger | ✅ |
| QW1-3-T1 | R | PATCH `completed → pending` | ถูกบล็อก (ห้ามย้อนกลับจนกว่าจะมี reversal policy) | ✅ |
| QW1-3-T2 | R | PATCH `completed → cancelled` | ถูกบล็อก | ✅ |
| QW1-3-T3 | R | PATCH `cancelled → completed` | ถูกบล็อก (จนกว่าจะมี reversal policy) | ✅ |
| QW1-3-T4 | R | PATCH `completed → completed` (ซ้ำ) | ไม่ตัดสต็อกซ้ำ ไม่สร้าง movement ซ้ำ | ✅ |
| QW1-3-D1 | R | DELETE ใบสั่งยาสถานะ completed ที่มี movement | ถูกปฏิเสธ (protected by ledger) | ✅ |
| QW1-3-F1 | R | FEFO เรียง `expiryDate asc` (tie-break `batchNo asc`) ข้าม batch หมดอายุ / qty<=0 | ตัดจากล็อตที่หมดอายุเร็วที่สุดก่อน snapshot batchNo/expiryDate/productName | ✅ |
| QW1-3-Typo | R | ตรวจข้อความ error/label ภาษาไทยทั้งหมดใน API + UI | ไม่มีคำสะกดผิด เช่น "ชำดายยา" | — |

**ไฟล์เกี่ยวข้อง:** `00-PRODUCTS/Micro-Business-Pharmacy/app/api/prescriptions/[id]/route.ts`  
**อ้างอิง:** Iceman I-02, Seaglass F5 (concurrency/transitions/delete-ledger), OR-06 reversal policy

---

### QW1-4 — Pharmacy: stock-batch race + delete policy (`app/api/stock-batches/[id]/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW1-4-R1 | R | PATCH เปลี่ยน `qty` ของล็อต | อัปเดต batch + สร้าง `StockMovement` type `adjustment` (qty = newQty - oldQty) ใน transaction เดียว | ✅ |
| QW1-4-R2 | R | PATCH โดยไม่เปลี่ยน `qty` | ไม่สร้าง movement ใหม่ | ✅ |
| QW1-4-C1 | C | PATCH ปรับ `qty` ของล็อตเดียวกันพร้อมกัน 2+ Request | qty 最終ถูกต้อง ไม่มีการเขียนทับสูญหาย (no stale delta) | ✅ |
| QW1-4-D1 | R | DELETE ล็อตที่มี `StockMovement` อยู่แล้ว | ถูกปฏิเสธ (no hard-delete after ledger history) | ✅ |
| QW1-4-D2 | R | DELETE ล็อตที่ยังไม่มี movement (unused) | ตามนโยบายที่ตกลง (อนุญาตเฉพาะกรณีปลอดภัย หรือห้าม hard-delete) | ✅ |
| QW1-4-RX | R | อ่าน/ตรวจ/เขียนอยู่ใน transaction เดียว | ไม่มี race window ระหว่าง check กับ write | ✅ |

**ไฟล์เกี่ยวข้อง:** `00-PRODUCTS/Micro-Business-Pharmacy/app/api/stock-batches/[id]/route.ts` (+ `route.ts` POST)  
**อ้างอิง:** Iceman I-03, Seaglass F5 (delete/ledger conflict)

---

### QW1-5 — Core: recurring หน้า admin gate + company scope (`app/recurring/page.tsx`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW1-5-R1 | R | เข้า `/recurring` ด้วยบทบาท admin | แสดงหน้าได้ | ✅ |
| QW1-5-R2 | R | เข้า `/recurring` ด้วยบทบาทไม่ใช่ admin | ถูกกัน (gate) ไม่รั่วข้อมูล | ✅ |
| QW1-5-R3 | R | Query ใช้ `company_id` scope ตรงกับ schema จริง | ไม่มี cross-tenant leak เห็น recurring ของบริษัทอื่น | ✅ (หลาย company ใน DB) |
| QW1-5-R4 | R | ไม่มีข้อมูล → แสดง `loadError` แยกจาก `empty state` ชัดเจน | ผู้ใช้แยกออกว่า "โหลดผิดพลาด" vs "ไม่มีข้อมูล" | ✅ |
| QW1-5-R5 | R | ข้อความ error ไม่เปิดเผยข้อมูลลับ (เช่น stack/query/schema) | ข้อความ generic ปลอดภัย | — |

**ไฟล์เกี่ยวข้อง:** `00-PRODUCTS/Micro-Business-Suite/app/recurring/page.tsx`  
**อ้างอิง:** Flint F-02

---

### QW1-6 — Core: bridge sync legacy shared token ปิด default (`app/api/bridge/sync/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW1-6-R1 | R | เรียก bridge sync โดยไม่มี env `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN=true` | ปฏิเสธ legacy shared token (default deny) | — |
| QW1-6-R2 | R | ตั้ง env `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN=true` (test server เท่านั้น) | อนุญาต legacy shared token รับ `company_id` จาก body | — |
| QW1-6-RR | R | Regression test: caller เดิม (FNB/Retail/Hotel/Pharmacy/Rental/Service bridge callers) ยังทำงานได้ | ไม่มี integration เดิมพังจากการปิด default token | — |

**ไฟล์เกี่ยวข้อง:** `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/sync/route.ts`  
**อ้างอิง:** Iceman I-04, QW1-6 ต้องรอ **G0-2 policy** ก่อนเปลี่ยน behavior เพิ่ม — matrix นี้ครอบเฉพาะ default deny + regression เท่านั้น

---

### QW1-7 — Core: invoice delete defense-in-depth (`app/api/invoices/delete/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW1-7-R1 | R | DELETE invoice resolving company ก่อนลบ + เช็ก ownership | ลบเฉพาะ invoice ของบริษัทตัวเอง ไม่ลบของบริษัทอื่น | ✅ (หลาย company) |
| QW1-7-E1 | R | ค้นหา `app/api/expenses/*` หรือ expense action จริง | **ไม่พบ** (evidence-based — ไม่สร้างไฟล์หลอก) รายงานว่าไม่มี expense route ที่รั่ว | — |

**ไฟล์เกี่ยวข้อง:** `00-PRODUCTS/Micro-Business-Suite/app/api/invoices/delete/route.ts`  
**อ้างอิง:** Iceman I-05, Seaglass evidence check (ไม่พบ expense routes)

---

## 5. เมทริกซ์ทดสอบ QW2 (ตรวจ QW2-1 ถึง QW2-6)

### QW2-1 — Hotel: POST status enum ตรงกับ PATCH (`app/api/rooms/route.ts`, `app/api/bookings/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW2-1-R1 | R | POST `/api/rooms` body `status` ส่งค่า outside enum | ตอบ 400/422 ปฏิเสธ | — |
| QW2-1-R2 | R | POST `/api/bookings` body `status` ส่งค่า outside enum | ตอบ 400/422 ปฏิเสธ | — |
| QW2-1-R3 | R | POST ส่งค่า status canonical (เดียวกับ PATCH รับ) | สร้างสำเร็จ | ✅ |

**อ้างอิง:** Flint F-04, Seaglass I5 #10 (status validation on POST)

---

### QW2-2 — Hotel: booking state machine (`app/api/bookings/[id]/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW2-2-T1 | R | `reserved → checked_in` | สำเร็จ ห้องเปลี่ยนเป็น occupied | ✅ |
| QW2-2-T2 | R | `checked_in → checked_out` | สำเร็จ ตั้ง `checkOut` ถ้าเดิม null, set room cleaning + pending housekeeping | ✅ |
| QW2-2-T3 | R | `checked_out` ซ้ำ (idempotent) | ไม่สร้าง housekeeping ซ้ำ คืน no-op / 409 ตามนโยบาย | ✅ |
| QW2-2-T4 | R | `reserved → cancelled` | สำเร็จ ไม่เปลี่ยนสถานะห้อง (ถ้ายังไม่ check_in) | ✅ |
| QW2-2-T5 | R | `checked_in → cancelled` | ตามนโยบายที่ตกลง (ไม่รั่วสถานะ) | ✅ |
| QW2-2-T6 | R | ส่งสถานะไม่ถูก transition (เช่น `reserved → checked_out` โดยไม่ผ่าน checked_in) | ถูกปฏิเสธ | ✅ |
| QW2-2-R1 | R | checkout ส่งเฉพาะ `status=checked_out` โดย `checkOut=null` | API auto-set `checkOut ?? existing.checkOut ?? now()` | ✅ |
| QW2-2-C1 | C | checkout booking เดียวกันพร้อมกัน 2+ Request | สร้าง housekeeping แค่ 1 ครั้ง ไม่มี duplicate task | ✅ |
| QW2-2-R2 | R | เปลี่ยน `roomId` (reschedule/ย้ายห้อง) | จัดการห้องเก่า (reset สถานะ) + ห้องใหม่ (อัปเดต) ไม่ค้าง | ✅ |
| QW2-2-O1 | R | reschedule/ย้ายห้อง → recheck overlap | ไม่จองห้องทับกัน | ✅ |

**อ้างอิง:** Iceman I-06, Seaglass I5 #6–#8 (checkOut auto-set, duplicate housekeeping, full state machine)

---

### QW2-3 — Hotel: housekeeping completed → room available (`app/api/housekeeping/[id]/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW2-3-R1 | R | PATCH housekeeping `status=completed` | room.status กลับเป็น `available` (ปิด loop checkout→cleaning→housekeeping→available) | ✅ |
| QW2-3-R2 | R | PATCH housekeeping completed ซ้ำ (idempotent) | ไม่ส่งผลข้างเคียง ไม่ตั้ง room ซ้ำ | ✅ |
| QW2-3-P1 | — | Policy ยังไม่ชัด → ไม่เดา ให้เสนอทางเลือก | รายงานทางเลือกแทนการแก้สุ่ม | — |

**อ้างอิง:** Flint F-06, Seaglass I3+I5 #9 (room ready), OR-04

---

### QW2-4 — Retail: promotion PATCH merged-object validation (`app/api/promotions/[id]/route.ts`)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW2-4-R1 | R | PATCH ส่งเฉพาะ `promoType=percent` โดยไม่ส่ง `value` | Validate merged object (existing + patch) → ถ้า merged invalid (value ขาด/เกิน) ต้องตอบ 400/409 ไม่ปล่อย state invalid | ✅ |
| QW2-4-R2 | R | PATCH ส่งเฉพาะ `value` ตอน `promoType=percent` ค่าเดิม `amount` ค่า >100 | ตรวจ merged 最終 ถ้า invalid → ปฏิเสธ | ✅ |
| QW2-4-R3 | R | PATCH ส่งเฉพาะ `startDate` หรือ `endDate` เพียงตัวเดียว | เปรียบเทียบกับ `existing.startDate/endDate` ของอีกตัว ถ้า overlap/ผิด lógica → ปฏิเสธ | ✅ |
| QW2-4-R4 | R | PATCH พร้อมกัน `promoType + value + startDate + endDate` | Validate object 最終ครบถ้วนก่อน commit | ✅ |

**อ้างอิง:** Flint F-05, Seaglass I1 #12 (partial patch validation), OR-02

---

### QW2-5 — Pharmacy: UX/copy review (หน้าใบสั่งยา)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW2-5-U1 | K | หน้าใบสั่งยา label "รอชำระ/ชำระแล้ว" | ปรับให้อ่านเป็นสถานะใบสั่งยาไม่ใช่การชำระเงิน | — |
| QW2-5-U2 | K | API error `409` โผล่ใน UI รวมถึงข้อความ Thai | ไม่ซ่อน `data.error` แสดงให้ผู้ใช้เข้าใจ | — |
| QW2-5-U3 | K | ตรวจคำสะกดไทยทั้งหมดในหน้าใบสั่งยา + stock-batch | ไม่มีคำผิด (เช่น "ชำดายยา" → "จ่ายยา") | — |
| QW2-5-U4 | K | หน้า stock-batch มีปุ่ม edit/delete | ตามนโยบาย delete/reversal ที่ตกลง (ถ้ายังไม่มี policy ให้ระบุว่า "ตั้งใจไม่ทำ") | — |

**อ้างอิง:** Nemotron OR-07, Seaglass F3 #11

---

### QW2-6 — Docs drift (README/AGENTS/AUDIT ให้ตรงกับโค้ดจริง)

| # | ประเภท | Szenario / เช็คลิสต์ | ผลที่คาดหวัง (Pass) | DB |
|---|---|---|---|---|
| QW2-6-D1 | D | docs ระบุสถานะจริง: implemented / verified-local / runtime-not-run / intentional remaining | ไม่มี claim ว่า "รันแล้ว" สำหรับสิ่งที่ยังไม่ได้รันบน disposable DB | — |
| QW2-6-D2 | D | เอกสารแยก current vs historical (ไม่ทับเส้นทาง FNB ที่ลบแล้วกับที่ตั้งใจคงไว้) | คลุม `App/components/lib` routes จริง | — |
| QW2-6-D3 | D | ไม่ blanket-delete `/staff/settings`, `/api/categories`, `/api/settings`, `/api/products`, `/api/reports/daily`, `/api/upload`, `/api/images` โดยไม่มี reference/product decision | รายงานให้พี่ฆังตัดสินแยกไฟล์ต่อไฟล์ | — |

**อ้างอิง:** Nemotron OR-08, Seaglass docs drift § (Hotel/Rental/Pharmacy/Retail)

---

## 6. เช็คลิสต์ Concurrency รวม (I-07) — รอ G0-4 อนุมัติ disposable DB

| # | Szenario concurrent | Repo | Endpoint | ผลที่คาดหวัง |
|---|---|---|---|---|
| I-07-C1 | Prescription complete พร้อมกัน 2+ Request ใบสั่งยาเดียวกัน | Pharmacy | `PATCH /api/prescriptions/[id]` → completed | สำเร็จ 1 รายการ อีกตัวได้ 409 ไม่มี double-dispense |
| I-07-C2 | Stock adjust พร้อมกัน 2+ Request ล็อตเดียวกัน | Pharmacy | `PATCH /api/stock-batches/[id]` qty | qty 最終ถูกต้อง ไม่สูญหาย |
| I-07-C3 | Booking checkout ซ้ำพร้อมกัน | Hotel | `PATCH /api/bookings/[id]` → checked_out | Housekeeping สร้างแค่ 1 งาน checkOut auto-set ถูกต้อง |
| I-07-C4 | Promotion patch ชนกันพร้อมกัน | Retail | `PATCH /api/promotions/[id]` | merged object ถูก validate ไม่มี state invalid ค้าง |

**เงื่อนไข:** รันได้ต่อเมื่อมี disposable DB เท่านั้น ห้ามใช้ prod DB (อ้างอิง Iceman I-07)

---

## 7. เช็คลิสต์ Click / E2E ระดับหน้าและปุ่ม (ทุก repo ใน QW1/QW2)

คลิกจริงบน local test server ทุกปุ่ม/ลิงก์/ฟอร์ม/modal/dropdown ตามบทบาทผู้ใช้ (admin, cashier, pharmacist, staff) ห้ามคลิกบน production deployment

### 7.1 Rental (`00-PRODUCTS/Micro-Business-Rental`)
- [ ] `/staff/rents` — คลิก "สร้างงวดค่าเช่า" บน list ว่างและหลังกรองว่าง → modal เปิด
- [ ] Modal สร้างงวด — เลือกสัญญา → prefill จำนวน → วันครบกำหนด → POST → reload
- [ ] Error banner จาก API แสดงเมื่อ POST ล้มเหลว
- [ ] dropdown contract, date picker dueDate ทำงานถูกต้อง

### 7.2 Pharmacy (`00-PRODUCTS/Micro-Business-Pharmacy`)
- [ ] หน้าใบสั่งยา (list + สร้าง + เปลี่ยนสถานะ) — คลิกทุกปุ่ม action
- [ ] หน้า stock-batches (รับเข้า + list FEFO) — คลิก edit/delete ตามนโยบาย
- [ ] แสดง error 409 รวมข้อความไทยเมื่อ transition ผิด / สต็อกไม่พอ
- [ ] dashboard ไม่ลิงก์ไป JSON ดิบ `/api/prescriptions` อีกแล้ว

### 7.3 Hotel (`00-PRODUCTS/Micro-Business-Hotel`)
- [ ] `/staff/rooms`, `/staff/bookings` — คลิกสร้าง/แก้/เปลี่ยนสถานะ (check-in/out/cancel)
- [ ] Housekeeping — คลิกเปลี่ยนสถานะ completed → ตรวจ room กลับเป็น available
- [ ] ปุ่ม FNB ค้าง (`/menu/[tableId]`, `/receipt/[id]`) — **ยืนยันว่าถูกลบ/ย้ายแล้ว ไม่เปิดสาธารณะ**

### 7.4 Retail (`00-PRODUCTS/Micro-Business-Retail`)
- [ ] `/staff/promotions` — คลิก list/create/edit/toggle/delete promotion
- [ ] PATCH promotion ผ่าน UI — validate merged object แสดง error ตามผล

### 7.5 Core (`00-PRODUCTS/Micro-Business-Suite`)
- [ ] `/recurring` — admin gate กันบทบาทอื่น loadError vs empty state
- [ ] Bridge sync — default deny legacy token (ทดสอบบน test server เท่านั้น)
- [ ] Invoice delete — ป้องกันลบ invoice ของบริษัทอื่น

---

## 8. คำสั่งที่ใช้ (Commands) — รันหลังมี disposable DB แล้ว

### 8.1 เตรียมสภาพแวดล้อมทดสอบ (รออนุมัติ)

```bash
# ตรวจว่า local PostgreSQL พร้อมหรือไม่ (คาดว่ายังไม่รัน — pg_isready ตอบไม่ได้ ปัจจุบัน)
pg_isready

# หากมีการอนุมัติ ให้เริ่ม disposable local PostgreSQL แล้วเซ็ต DATABASE_TEST_URL
# ตัวอย่าง (ปรับตามที่พี่ฆังอนุมัติ):
export DATABASE_TEST_URL="postgresql://testuser:testpass@localhost:5432/mbs_test?schema=public"

# รัน migration บน test DB เท่านั้น (ห้ามแตะ prod)
cd /home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Pharmacy
npx prisma migrate deploy --schema prisma/schema.prisma  # หรือเทียบตาม repo
```

### 8.2 รัน typecheck / lint / build ต่อ repo ที่แตะ (DoD กลาง)

```bash
cd /home/neon13/workspace/services/next/BMSuite

# Pharmacy
cd 00-PRODUCTS/Micro-Business-Pharmacy && pnpm typecheck && pnpm lint && pnpm build

# Core (Suite)
cd ../Micro-Business-Suite && pnpm typecheck && pnpm lint && pnpm build

# Hotel
cd ../Micro-Business-Hotel && pnpm typecheck && pnpm lint && pnpm build

# Rental
cd ../Micro-Business-Rental && pnpm typecheck && pnpm lint && pnpm build

# Retail
cd ../Micro-Business-Retail && pnpm typecheck && pnpm lint && pnpm build
```

### 8.3 Seed ข้อมูลทดสอบบน disposable DB (ไม่ใช้ข้อมูล prod)

```bash
# ตัวอย่าง — ต้องมีไฟล์ seed ของแต่ละ repo ถ้ามี หากไม่มีให้เขียน fixture ใหม่แยกต่างหาก
cd 00-PRODUCTS/Micro-Business-Pharmacy
DATABASE_URL="$DATABASE_TEST_URL" node scripts/seed-testdata.mjs   # ถ้ามีสคริปต์seed ถ้าไม่มีให้สร้างใหม่แยก
```

### 8.4 รันทดสอบตามเมทริกซ์

- Runtime/API: เรียก endpoint ตามตาราง §4–§5 บน local test server
- Concurrency: ส่ง request พร้อมกัน 2+ ตาม §6 บน disposable DB
- Click/E2E: คลิกจริงบน browser ตาม §7 บน local test server (ห้าม production)

### 8.5 เก็บกวาดหลังทดสอบ

```bash
# ลบ disposable DB / test data หลังทดสอบเสร็จ (ไม่กระทบ prod)
dropdb mbs_test   # ตัวอย่าง ปรับตามที่ตั้งไว้
unset DATABASE_TEST_URL
```

---

## 9. เกณฑ์ผ่าน / ไม่ผ่าน และ Definition of Done (DoD)

### 9.1 เกณฑ์ผ่านแต่ละรายการ

| สถานะ | ความหมาย |
|---|---|
| ✅ PASS | ผลจริงตรงกับ "ผลที่คาดหวัง" บน disposable DB / local test server |
| ⚠️ CLICK-ONLY | ยืนยันได้เฉพาะการคลิกจริง ยังไม่มี DB รองรับ (ต้องรอ disposable DB) |
| ❌ FAIL | ผลไม่ตรงคาดหวัง ต้องแก้โค้ดแล้วทดสอบใหม่ |
| ⏸️ BLOCKED-POLICY | รอ policy (G0-2/G0-3/G0-4) ตั้งใจไม่ทำชั่วคราว |
| ⬜ NOT-RUN | ยังไม่ได้รัน (รออนุมัติ disposable DB) |

### 9.2 DoD กลาง (ทุกงานที่แตะ)

- [ ] รัน `pnpm typecheck && pnpm lint && pnpm build` ใน repo ที่แก้ (ถ้ามี test ที่เกี่ยวข้องให้รันด้วย)
- [ ] ไม่ claim runtime/click/E2E/DB จริง ถ้ายังไม่ได้รันบน disposable DB
- [ ] อัปเดต docs (README/AGENTS/AUDIT) ให้ตรงกับโค้ดจริงทุกไฟล์ที่แตะ
- [ ] ห้าม push/deploy/แตะ prod DB/แตะ `.env*`
- [ ] รายงานสั้น: ไฟล์ที่แตะ, ผลคำสั่ง, ความเสี่ยงที่เหลือ, สิ่งที่รอพี่ฆังอนุมัติ

---

## 10. สิ่งที่ตั้งใจไม่ทำ (รอ policy)

| รายการ | เหตุผล | รออะไร |
|---|---|---|
| เปิด default legacy shared token ใหม่ | กระทบ integration เดิม เสี่ยงสูง | **G0-2** policy 决정 |
| Reversal policy prescription (`completed→pending/cancelled`) | ยังไม่มีนโยบายการคืนสต็อก/ชดเชย | **G0-3** reversal policy |
| Hard-delete ล็อตที่มี movement | ชนกับ ledger audit trail | **G0-3/G0-4** delete policy |
| รัน runtime/click/E2E จริง | ยังไม่มี disposable local PostgreSQL test server | **G0-4** disposable DB อนุมัติ |
| Migration/ALTER/schema ใดๆ | ห้ามแตะ schema ในคิวนี้ | พี่ฆังอนุมัติแยกต่างหาก |

---

## 11. เทมเพลตรายงานส่งมอบ (ใช้เมื่อรันจริงแล้ว)

หลังได้รับอนุมัติแล้วรันจริง ให้กรอกและแนบกับรายงาน:

```
## G0-4 Execution Summary
- วันที่รัน: __________
- Disposable DB: __________ (URL คอมโพเนนต์ไม่เปิดเผย credential จริง)
- Local test server: __________ (port / URL)
- บทบาทผู้ใช้ทดสอบ: admin, cashier, pharmacist, staff (ระบุที่ทดสอบจริง)

### ผลคำสั่ง (ต่อ repo)
- Pharmacy: typecheck __ / lint __ / build __
- Core: typecheck __ / lint __ / build __
- Hotel: typecheck __ / lint __ / build __
- Rental: typecheck __ / lint __ / build __
- Retail: typecheck __ / lint __ / build __

### ผลทดสอบตามเมทริกซ์
| ID | ผล (PASS/FAIL/CLICK-ONLY/NOT-RUN) | หมายเหตุ |
|---|---|---|
| QW1-1-R1..K2 | | |
| QW1-2-R1..R4 | | |
| QW1-3-R1..T4, C1-C2, D1 | | |
| QW1-4-R1..D2, C1 | | |
| QW1-5-R1..R5 | | |
| QW1-6-R1,R2,RR | | |
| QW1-7-R1,E1 | | |
| QW2-1-R1..R3 | | |
| QW2-2-T1..T6, R1-R2, C1, R2, O1 | | |
| QW2-3-R1..R2 | | |
| QW2-4-R1..R4 | | |
| QW2-5-U1..U4 | | |
| I-07-C1..C4 | | |

### ไฟล์ที่แตะ (ถ้ามี)
1. __________
2. __________

### ความเสี่ยงที่เหลือ / รอพี่ฆังอนุมัติ
______________________________________________________
```

---

## 12. Compliance Check (ตรวจก่อนส่งรายงาน)

- [ ] ทำเฉพาะใน scope G0-4 / QW1-QW2 ที่ OR-09 กำหนด
- [ ] ไม่แตะ prod DB / env จริง / secret / `.env*` / `05-SECRETS`
- [ ] ไม่ commit / push / deploy
- [ ] ไม่เดาข้อมูลที่ไม่มีหลักฐาน — ทุกคำตอบอ้างจากไฟล์จริงใน repo หรือระบุว่า "ยังไม่ได้รัน"
- [ ] รายงานระบุชัดว่ารายการใด `NOT-RUN` เนื่องจากรอ disposable DB

---

**ผู้เขียน:** Nemotron (อ่าน/รายงานเท่านั้น — ไม่แก้โค้ด/Config/DB ตามบทบาท global)  
**ขออนุมัติ:** พี่ฆัง อนุมัติให้ตั้ง disposable local PostgreSQL / local test server เพื่อรัน G0-4 ตามเช็คลิสต์นี้ หรือไม่ครับ
