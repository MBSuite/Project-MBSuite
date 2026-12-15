<!-- CHECKED BY SEAGLASS 2026-12-12 — see "Seaglass audit comments" at end. -->

# AUDIT — ช่องว่างเชิงธุรกิจ 4 โมดูล + license enforcement · 2026-12-12

> ผู้ตรวจ: ฌอน · วิธีตรวจ: enumerate `app/**/page.tsx`, `app/api/**/route.ts`, อ่าน handler ที่ export, อ่าน `prisma/schema.prisma`, grep การใช้งานจริงใน UI — **ยังไม่ใช่ click-check บน DB จริง**
> ขอบเขต: Retail · Hotel · Pharmacy · Rental (+ license ของ Service/FNB)

---

## 0. สรุปตัดสิน

| # | เรื่อง | ระดับ | หลักฐาน |
|---|---|---|---|
| 1 | **license ไม่ถูกบังคับใช้ในทุกโมดูล** — Retail/Pharmacy มีแค่หน้าตั้งค่า, Hotel/Rental/Service/FNB ไม่มีเลย | 🔴 ธุรกิจ | `proxy.ts` ของ Retail/Pharmacy ไม่เช็ค license; อีก 4 repo ไม่มี `lib/license*` |
| 2 | Retail: โปรโมชัน **ไม่ถูกใช้ตอนขายจริง** — ไม่มีที่อ้างถึงนอกจาก dashboard + API | 🔴 ธุรกิจ | grep `promotion` ใน `app/api`/`app/staff/pos` = 0 (นอก `/api/promotions`) |
| 3 | Pharmacy: ใบสั่งยา **ไม่ตัดสต็อกล็อตยา** และรับเข้าล็อต **ไม่บันทึก StockMovement** | 🔴 ธุรกิจ | `/api/prescriptions` ไม่มี `stockBatch`/`stockMovement`; `/api/stock-batches` สร้าง batch อย่างเดียว |
| 4 | Hotel: `Housekeeping` เป็น **UI ตาย** — ไม่มี API/ฟอร์มสร้างหรือปิดงานที่ไหนเลย | 🟠 | grep `housekeeping` เจอแค่ dashboard ที่อ่านอย่างเดียว |
| 5 | Hotel/Rental: route FNB ค้างและ **เปิดสาธารณะ** (`/menu/[tableId]`, `/receipt/[id]`) | 🟠 ความปลอดภัย/ภาพลักษณ์ | `proxy.ts` matcher = `/staff`, `/login` เท่านั้น |
| 6 | Rental: หน้าจอส่ง `paidDate` แต่ API/DB ใช้ `paidAt` → ฟิลด์ตาย และไม่แสดงวันชำระ | 🟠 บั๊ก | `app/staff/rents/page.tsx:10,68` vs `app/api/rents/[id]/route.ts` (`UpdateSchema.paidAt`) |
| 7 | Pharmacy: dashboard ลิงก์ตรงไป **JSON ดิบ** `/api/prescriptions` | 🟠 UX | `app/staff/(workspace)/dashboard/page.tsx:42` |
| 8 | Retail/Hotel: API แก้ไข/ลบรายการหลักไม่มี (`PATCH/DELETE`) | 🟠 | `/api/promotions` = GET+POST; `/api/rooms`,`/api/bookings` = GET+POST |
| 9 | Hotel: ไม่มี API เปลี่ยนสถานะการจอง (เช็กอิน/เอาต์) และไม่มี `[id]` ของห้อง/การจอง | 🟠 flow | route list §2.2 |

---

## 1. Retail — `Micro-Business-Retail`

### มีวันนี้
- หน้า: `/staff/dashboard` (แสดงโปรโมชันแบบอ่านอย่างเดียว), `pos`, `products`, `stock`, `reports`, `users`, `settings`
- API: `/api/promotions` (GET/POST), `/api/orders`, `/api/payments`, `/api/stock`, `/api/products`
- license: `lib/license.ts` + `/api/license/{configure,status}` + การ์ดใน settings — **แต่ไม่มีการบล็อกการใช้งาน**

### ขาด / ผิด
| เรื่อง | รายละเอียด | ต้องทำ |
|---|---|---|
| หน้าโปรโมชัน | ไม่มี `/staff/promotions`; เมนูไม่มีรายการ | สร้างหน้าจอ list/create/edit/toggle/delete |
| API แก้/ลบ | ไม่มี `app/api/promotions/[id]/route.ts` | เพิ่ม PATCH/DELETE (+ tenant guard) |
| ผลต่อยอดขาย | POS/orders/payments **ไม่เคยอ่าน Promotion**; `Order`/`Payment` ไม่มีฟิลด์ส่วนลด | ต้องตัดสินใจ: (A) UI จัดการอย่างเดียว = 1–2 ชม. · (B) ใช้จริงตอนขาย = เพิ่ม schema (discount) + migration + POS logic (ต้องอนุมัติ DB) |
| license | ตั้งค่าได้ แต่ไม่บังคับ | ตัดสินใจนโยบาย + ทำ proxy/page gate |

---

## 2. Hotel — `Micro-Business-Hotel`

### มีวันนี้
- หน้า: `/staff/dashboard` (สรุปห้อง, arrivals, departures, housekeeping — **อ่านอย่างเดียวทั้งหมด**), `products`, `reports`, `settings`, `users` + FNB ค้าง `tables`, `tables/[id]/print`
- API: `/api/rooms` (GET/POST), `/api/bookings` (GET/POST), ที่เหลือเป็น FNB (`menu`, `orders`, `payments`, `tables`, `orders/[id]/transfer`)
- license: **ไม่มีไฟล์/API เลย**

### ขาด / ผิด
| เรื่อง | รายละเอียด | ต้องทำ |
|---|---|---|
| หน้าห้องพัก | ไม่มีหน้า CRUD ห้อง; `POST /api/rooms` มีแต่ไม่มี UI; ไม่มี `[id]` สำหรับแก้/ลบ/เปลี่ยนสถานะ | สร้าง `/staff/rooms` + `api/rooms/[id]` |
| หน้าจอง | ไม่มี UI สร้างการจอง (`POST /api/bookings` พร้อมใช้ + ตรวจ overlap แล้ว) | สร้าง `/staff/bookings` (list + ฟอร์มจอง) |
| เช็กอิน/เอาต์ | booking status เปลี่ยนได้แค่ตอนสร้าง; ไม่มี `api/bookings/[id]`; ไม่มีการอัปเดตสถานะห้อง | เพิ่ม PATCH (check-in/out/cancel) + sync สถานะห้อง |
| แม่บ้าน | `Housekeeping` มีใน DB แต่ไม่มี API/ฟอร์ม/VDO — dashboard จึงว่างถาวร | เพิ่ม `api/housekeeping` (POST/PATCH) + ปุ่มใน dashboard |
| FNB ค้าง (สาธารณะ) | `/menu/[tableId]`, `/receipt/[id]` เปิดได้โดยไม่ต้อง login (proxy ไม่คลุม) | ลบหรือย้ายออก + ลบ API FNB ที่ไม่ใช้ (`menu`,`orders`,`payments`,`tables`,`transfer`) |
| license | ไม่มี | ต้องเพิ่มตามนโยบาย |

---

## 3. Pharmacy — `Micro-Business-Pharmacy`

### มีวันนี้
- หน้า: dashboard (นับใบสั่งยา + ล็อตใกล้หมดอายุ/คงเหลือ — อ่านอย่างเดียว), products, reports, settings, users
- API: `/api/prescriptions` (GET/POST), `/api/stock-batches` (GET/POST), license configure/status
- license: มีการตั้งค่า แต่ **ไม่บังคับใช้**

### ขาด / ผิด
| เรื่อง | รายละเอียด | ต้องทำ |
|---|---|---|
| หน้าใบสั่งยา | ไม่มี; dashboard ลิงก์ไป `/api/prescriptions` (JSON ดิบ) | สร้าง `/staff/prescriptions` (list + สร้าง + เปลี่ยนสถานะ) |
| API ใบสั่งยา | ไม่มี `[id]` (แก้/จ่ายยา/ยกเลิก) | เพิ่ม PATCH/DELETE + สิทธิ์ pharmacist |
| หน้าl็อตยา | ไม่มี; มีแต่ dashboard อ่าน | สร้าง `/staff/stock-batches` (รับเข้า + list FEFO) |
| **ตัดสต็อก** | จ่ายยาแล้ว **ไม่ลด `StockBatch.qty`** และไม่เขียน `StockMovement` | เพิ่ม transaction: FEFO ตัดล็อต + movement + กันสต็อกติดลบ |
| รับเข้าล็อต | `POST /api/stock-batches` สร้าง batch แต่ไม่เขียน movement → ไม่มี audit trail | เพิ่ม StockMovement ตอนรับเข้า |
| เมนู | nav ชี้ `#prescriptions`/`#stock` (anchor ใน dashboard) | เปลี่ยนเป็นหน้าใหม่ |
| FNB ค้าง | `/receipt/[id]` + API `orders/payments` | ลบ/ย้าย |

---

## 4. Rental — `Micro-Business-Rental`

### มีวันนี้
- หน้า: dashboard, assets, contracts, **rents (list + mark paid)**, maintenance, products, reports, settings, users + FNB ค้าง tables
- API: `/api/rents` (GET/POST), `/api/rents/[id]` (GET/PATCH/DELETE), contracts + `[id]/renew`, assets, maintenance
- license: **ไม่มี**

### ขาด / ผิด
| เรื่อง | รายละเอียด | ต้องทำ |
|---|---|---|
| ฟอร์มสร้างงวด | API POST พร้อม (ตรวจ contract tenant แล้ว) แต่หน้า `/staff/rents` ไม่มีฟอร์ม | เพิ่มฟอร์ม (เลือกสัญญา + จำนวน + วันครบกำหนด) |
| Bug ฟิลด์ | หน้าส่ง `paidDate`; API รับ `paidAt`; type ฝั่งหน้าเป็น `paidDate` → ค่าวันชำระไม่ถูกใช้/ไม่แสดง | เปลี่ยน type + body เป็น `paidAt` และแสดงผล |
| FNB ค้าง (สาธารณะ) | `/menu/[tableId]`, `/receipt/[id]`, `/staff/tables`, `/staff/tables/[id]/print`, `/staff/products`, `/staff/reports` + API menu/orders/payments/tables/transfer | ลบหรือย้าย (products/reports อาจแทนด้วยของ Rental เอง) |
| license | ไม่มี | ต้องเพิ่มตามนโยบาย |

---

## 5. License enforcement — สรุปทั้งระบบ

| repo | `lib/license` | `/api/license/*` | บังคับใช้จริง |
|---|---|---|---|
| Retail | ✅ | ✅ | ❌ (proxy ไม่เช็ค) |
| Pharmacy | ✅ | ✅ | ❌ (proxy ไม่เช็ค) |
| Hotel | ❌ | ❌ | ❌ |
| Rental | ❌ | ❌ | ❌ |
| Service | ❌ | ❌ | ❌ |
| FNB | ❌ | ❌ | ❌ |

> แปลว่าวันนี้ธุรกิจใช้งานได้เต็มรูปแบบโดยไม่มี license แม้แต่โมดูลที่มีหน้าตั้งค่า — ต้องตัดสินใจว่าจะ "gate" ที่ชั้นไหน (proxy / layout / API) และจะให้โหมดหมดอายุทำอะไร (อ่านได้/เขียนไม่ได้/ล็อกทั้งระบบ)

---

## 6. ลำดับแก้ที่แนะนำ (ทำทีเดียวเป็นชุด)

### ชุด A — ปลอดภัย/ของตาย (ควรทำก่อน, เสี่ยงต่ำ)
1. Rental: แก้ `paidDate` → `paidAt` + แสดงวันชำระ
2. Hotel/Rental: ลบ/ย้าย route + API FNB ค้าง (ปิด `/menu`, `/receipt` สาธารณะ)
3. Pharmacy: เลิกลิงก์ `/api/prescriptions` ดิบ → ชี้หน้าใหม่ (ทำคู่ชุด B)
4. Hotel: เพิ่ม API + UI แม่บ้าน (ปิด UI ตาย)

### ชุด B — หน้าแกนที่ API พร้อมแล้ว (ไม่ต้อง migration)
5. Retail `/staff/promotions` + `api/promotions/[id]` (PATCH/DELETE)
6. Hotel `/staff/rooms`, `/staff/bookings`, `api/rooms/[id]`, `api/bookings/[id]` (check-in/out/cancel)
7. Pharmacy `/staff/prescriptions`, `/staff/stock-batches`, `api/prescriptions/[id]`, `api/stock-batches/[id]`
8. Rental ฟอร์มสร้างงวดใน `/staff/rents`

### ชุด C — ต้องตัดสินใจ/แตะ schema
9. Retail: ให้โปรโมชันมีผลกับยอดขายจริง (เพิ่ม discount ใน Order/Payment + migration + POS)
10. Pharmacy: ตัดสต็อก FEFO + StockMovement ตอนจ่ายยา/รับเข้า (transaction)
11. License gate ทั้ง 6 โมดูล (ต้องเลือกจุด block + พฤติกรรมเมื่อหมดอายุ + env prod)

> ชุด A–B ไม่แตะ DB schema จึงทำได้ในเครื่องและตรวจด้วย typecheck/build ได้ทันที · ชุด C ต้องขออนุมัติก่อนแตะ migration/prod

---

## Seaglass audit comments — checked 2026-12-12

**Checked by Seaglass.** Re-read this audit, `DISPATCH-2026-12-12-dev-queue.md`, all F1–F5 + I1–I5 reports, F8/F10 verification reports, TASK-DB-003, TASK-UI-001 records, current source, route inventory, schema references, docs and commits. Independently ran `pnpm typecheck`, `pnpm lint`, `pnpm build`, and relevant tests. No production/prohibited areas were touched. **In this follow-up, added audit comments only:** repo `README` / `AGENTS` / `AUDIT` notes, central audit notes, F4 report note, and one JSX comment in Rental `app/staff/rents/page.tsx`; no source logic changed.

### Verification results

- **PASS:** Hotel / Pharmacy / Rental / Retail / Service `pnpm typecheck && pnpm lint && pnpm build`; no `0 errors`, warnings listed in console are pre-existing.
- **PASS:** Micro-Business-Suite `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`; lint `0 errors`, existing warnings; full test exit `0`; generated `next-env.d.ts` restored.
- **PASS:** `tests/migration-safety.test.mjs` `12/12`, B1–B4 + original cases; no `migrations/manual/*.sql` changed.
- **PASS:** `migration-safety` actual `fix_column_types.sql` + rollback checked through test.
- **PASS:** F1 `paidDate` no longer present; `paidAt` sent + shown.
- **PASS:** F2 Hotel + Rental required FNB routes/pages/APIs removed; required references in `app components lib` no longer exist; protected models + Rental/Hotel core routes remain.
- **PASS:** F3 required prescription + stock-batch UI/API + role + `companyId` + nav + dashboard links.
- **PASS:** F5 serial FEFO + rollback + `409`, `receive` + `dispense` + `adjustment`, `StockMovement`, transaction boundaries; no schema change.
- **PASS:** I1 promotion CRUD + validation + admin + `companyId` + shell/dashboard + README; no POS/schema.
- **PASS:** I2 required FNB removal + no dangling required references in `app components lib`.
- **PASS:** I3 housekeeping CRUD + pending/in_progress/completed + note + room tenant + shell/dashboard.
- **PASS:** I4 room CRUD + allowed statuses + admin + `companyId` + DELETE booking check + shell.
- **PASS:** I5 booking `[id]`, `reserved/checked_in/checked_out/cancelled`, `roomId/checkOut/total`, `checked_in→occupied`, `checked_out→cleaning + pending housekeeping`, `cancelled` no room change, cross-tenant checks, UI + shell.
- **PASS:** TASK-DB-003 comments stripping + schema/`ONLY` + `SET DATA TYPE` + `EXECUTE` ALTER forms + real backup/rollback DDL + fail-closed `unparsed ALTER`; commit `4996590`.
- **PASS:** UI-001 replaced images checked:
  - Pharmacy `1600×2000`, `112,779 bytes`
  - Rental `2048×1152`, `142,228 bytes`
  - Service `1600×2000`, `131,886 bytes`
  - RGB, no EXIF/XMP, `<400 KB`, no visible text/logo/people in image analysis
- **Original audit:** findings 1–9 re-checked individually. Finding 1 license remains HOLD; finding 2 real sales discount remains HOLD; named findings addressed by Rental F1 + Pharmacy F3/F5 + I1 + I3 + I4 + I5 only to extent dispatch says; finding 5 required FNB removals verified but non-required FNB leftovers remain; finding 8 closed only for promotions/rooms/bookings named; finding 9 check-in/out implemented but full state machine not claimed.

### Confirmed findings / must fix

1. **[RENTAL F4 — CONFIRMED BUG / MUST FIX]** `00-PRODUCTS/Micro-Business-Rental/app/staff/rents/page.tsx`  
   `{createOpen && (...)}` is rendered only inside `filtered.length !== 0`.  
   On no rents or filtered-empty, clicking **สร้างงวดค่าเช่า** calls `openCreateModal()`, `createOpen=true`, but no modal renders.  
   F4 requires create on empty/filtered + prefill + POST + reload + API error.  
   **Fix:** move `{createOpen && (...)}` outside `filtered.length===0 ? ... : ...`.  
   **Flint please answer:** why was this not done, or what slipped through? A source comment has also been placed at the affected location.  
   **Checked by Seaglass.**
2. **[PHARMACY F5 — CONFIRMED BYPASS]** `app/api/prescriptions/route.ts` permits `POST status="completed"`. `POST` creates prescription directly; FEFO + insufficient-stock + `StockMovement` currently happen only on `PATCH [id]` transition to `completed`.  
   **Fix:** restrict POST to `pending/cancelled`, or run same atomic FEFO transaction; never create completed without checking + dispensing.
3. **[PHARMACY F5 — CONCURRENCY]** Checks + writes are not atomic enough. `existing.status`, `batch.qty`, `existing.qty` are read before transactional writes; no `FOR UPDATE`, atomic `updateMany`, serializable transaction, or unique completion claim.  
   Concurrent `completed`, concurrent adjustment, or concurrent dispense can over-dispense, lose adjustment, or dispense same prescription twice.  
   **Fix + test:** atomic conditional updates or row locks; claim `not completed→completed`; read current `qty` inside transaction; 2+ concurrent requests on disposable DB.
4. **[PHARMACY F5 — TRANSITIONS]** `completed→pending`, `completed→cancelled`, `cancelled→completed`, re-enter `completed`; leaving completed doesn't restock; re-entering completed can dispense again. `DELETE completed` doesn't reverse `dispense`.  
   **Fix:** explicit allowed transitions; restock/compensation policy for cancellation/delete/reversal; don't silently double-dispense.
5. **[PHARMACY F5 — DELETE/LEDGER CONFLICT]** `POST` always writes `receive`; `DELETE stock-batches/[id]` rejects any existing movement. Newly received batch cannot be hard-deleted even if unused.  
   **Fix:** choose “no hard-delete after ledger history” + explicit reversal/compensation policy, or permit only safe no-movement case; preserve immutable audit.
6. **[HOTEL I5 — CHECKOUT AUTO-SET REPORT MISMATCH]** `checked_out` doesn't set `checkOut` when existing `checkOut=null`. API caller sending only `status=checked_out` leaves it `null`. UI sends current `checkOut`, but that doesn't prove API auto-set.  
   **Fix:** implement `checkOut ?? existing.checkOut ?? new Date()`, or correct requirement + I5 report; test omitted/null/valid/invalid checkOut.
7. **[HOTEL I5 — DUPLICATE HOUSEKEEPING]** repeated `checked_out` doesn't check `existing.status`; it sets cleaning + creates another pending task.  
   **Fix:** only create on `checked_in→checked_out`, or return no-op/`409`; test repeated checkout + existing pending task.
8. **[HOTEL I5 — FULL FLOW / STATE MACHINE]** checked_in/checked_out doesn't check `available/reserved`, no overlap recheck on reschedule, `checked_in→checked_out` legal path not enforced, old room isn't reset when `roomId` changes, repeated status handling isn't complete.  
   **Fix:** explicit transitions `reserved→checked_in→checked_out`, `reserved→cancelled`, `checked_in→cancelled`, policy for checked_out/cancelled; handle old + new room; test.
9. **[HOTEL I3 + I5 — ROOM READY]** checkout sets `cleaning` + pending housekeeping; `PATCH housekeeping status=completed` doesn't set `room.status=available`.  
   Not a hard violation of dispatch I3, but operationally checkout→cleaning→housekeeping→available isn't closed.  
   **Fix:** set room `available` on completed if required; test.
10. **[HOTEL I4 / I5 — STATUS VALIDATION]** `POST /api/rooms` `status` isn't enum-limited unlike `[id] PATCH`; `POST /api/bookings` `status` isn't enum-limited unlike `[id] PATCH`.  
    **Fix:** `z.enum(...)`, test invalid create status.
11. **[PHARMACY F3 — UX/API]** prescription UI creates only items with existing `productId`, although API permits `productName + productId=null`; `changeStatus` hides `data.error` incl `409`; `409` text has `ชำดายยา`; stock-batch UI lacks edit/delete; prescription `รอชำระ/ชำระแล้ว` labels read as payment not prescription.  
    **Fix:** decide unlisted medicine; surface server error; correct Thai; expose PATCH/DELETE only with policy + permission; clarify labels.
12. **[RETAIL I1 — PARTIAL PATCH VALIDATION]** `app/api/promotions/[id]/route.ts` checks only fields in current PATCH, not merged final object.  
    - `promoType="percent"` + no `value`, current `amount value>100` can switch invalidly
    - `value` current `percent` + checks already covered only when value sent; need re-check exact conditions
    - sending only `startDate` or `endDate` doesn't compare with `existing.startDate` / `existing.endDate`
    - `promoType + value + startDate + endDate` must validate final `value`, `promoType`, `startDate`, `endDate`, not only fields present  
    **Fix + test:** fetch existing `value/promoType/startDate/endDate`, validate merged object; test partial date + type + value PATCH.
13. **[PHARMACY F5 — REPORT ACCURACY]** F5 serial description says expired check `expiryDate` “มากกว่า start...” but actual code checks `expiryDate < startOfBangkokToday`. Code + F10 correct; F5 wording needs correction.  
    F5 report says runtime not run; don't convert static checks into runtime claims.
14. **[I5 — REPORT ACCURACY]** `checkOut` auto-set wording in I5 report doesn't match API; see finding 6.
15. **[F3 — REPORT ACCURACY]** F3 repo report says no runtime; don't count F3 runtime as verified just because F5 build passed.
16. **[F4 — REPORT ACCURACY]** F4 report says typecheck/lint/build + read diff but doesn't click; it also doesn't reveal empty-list rendering bug; original dispatch acceptance still not fully satisfied.
17. **[F2/I2/F3/F5 — REPORT SCOPE]** removal checks are for `app components lib`, not docs. Build + removed routes don't prove anti-drift; docs findings below.

### Docs drift / anti-drift — checked by Seaglass

#### Hotel `00-PRODUCTS/Micro-Business-Hotel`
- `README.md`
  - `/staff/dashboard read-only`, no `/staff/rooms`, no `/staff/bookings`, no housekeeping; `/api/rooms`,`/api/bookings` GET/POST only; `[id]`, check-in/out/cancel, I3 added
  - Legacy POS/menu lists removed FNB routes/pages + APIs + components; verify actual route inventory
  - `/menu/[tableId]`, `/receipt/[id]`, `/staff/tables`, `/staff/tables/[id]/print`, `/staff/products`, `/staff/reports`, `/api/orders`, `/api/payments`, `/api/tables`, `/api/menu`, `kitchen-board`, `cashier-board`, `order-modal`, `lib/data/qr`, `lib/data/public`, `lib/use-staff-orders` references are stale
  - non-required FNB-named APIs not automatically removed
- `AGENTS.md` — `Verified code status`, `GET/POST only`, `no hotel-specific CRUD`, shared FNB routes list conflicts with current tree; housekeeping/check-in/out implemented but runtime not verified; old paths in repo instructions must match removals
- `AUDIT.md` — historical FNB references incl removed `app/menu/[tableId]`, `/api/payments`, `/api/orders`, `/receipt`; mark historical or update
- **Required action:** update actual routes, shell, APIs, pages, removed components, verification status; don't delete non-required routes without reference/product decision

#### Rental `00-PRODUCTS/Micro-Business-Rental`
- `README.md`
  - Legacy POS/menu lists `/staff/products`, `/staff/tables`, `/staff/reports`, `/staff/settings`, `/menu`, `/receipt`, FNB APIs
  - verified removed: `/staff/products`, `/staff/tables`, `/staff/tables/[id]/print`, `/staff/reports`, `/menu/[tableId]`, `/receipt/[id]`, `/api/orders`, `/api/payments`, `/api/tables`, `/api/menu`
  - **not removed:** `/staff/settings`, `/api/settings`, `/api/products`, `/api/categories`, `/api/reports/daily`, `/api/upload`, `/api/images`
  - `/api/categories` actually used by `/staff/settings`
- `AGENTS.md` — Legacy POS/menu claims removed pages/routes still available; lists removed components; conflicts F2; says routes/menu share repo without nuance
- `AUDIT.md` — stale `Legacy POS` lines referencing removed pages; separate current vs historical
- F1/F4 `/staff/rents` changes require README/AUDIT anti-drift per repo instructions; current docs don't reflect `paidAt` display + create-installment UI + empty-list bug status
- **Required action:** precise reclassify, don't blanket-delete `/staff/settings`, `/api/categories`, `/api/settings`, `/api/products`, `/api/reports/daily`, `/api/upload`, `/api/images`

#### Pharmacy `00-PRODUCTS/Micro-Business-Pharmacy`
- `README.md`
  - `GET/POST /api/prescriptions`, `GET/POST /api/stock-batches`, `/staff/prescriptions`, `/staff/stock-batches` — no UI claims stale; actual `app/staff/(workspace)/prescriptions`, `stock-batches`
  - `/api/prescriptions/[id]`, `/api/stock-batches/[id]` not listed in initial F3 claims; actual added
  - FNB leftovers in section 3 + section 4 contradict scope; non-required doesn't mean removed
  - Section 4 stale items:
    - “การตัดสต็อกอัตโนมัติเมื่อจ่ายยาหรือชำระเงิน” — prescription F5 added, payment stock deduction still not
    - “audit trail ... no logic writing movement” — F5 adds `receive`, `dispense`, `adjustment`
    - “หน้าจอจัดการใบสั่งยา” — F3 added
    - “หน้าจอเพิ่ม/แก้ไขล็อตยา” — F3 list + receive; API `[id]` edit; need precision, not simply delete
    - “เชื่อมใบสั่งยากับล็อตยา/การตัดสต็อก” — F5 prescription→FEFO added
- `AGENTS.md` current facts still says **no stock deduction / no logic writing stock movements / no dedicated prescription/batch UI**; F3/F5 contradict
- `AUDIT.md` contains historical FNB audit + links to removed FNB files; mark historical or update; don't reuse old “no stock” status
- **Actual FNB leftovers still present** (not removed by F1–F5): `/receipt`, `/api/orders`, `/api/orders/[id]`, `/api/orders/[id]/receipt`, `/api/orders/[id]/transfer`, `/api/orders/active`, `/api/payments`, `/api/payments/batch`, `/api/reports/daily`, `/staff/reports`, `/api/products`, `/api/categories`, `/api/settings`, `/api/upload`, `/api/images`, `/api/bridge-sync`; `/staff/reports` links `/receipt/...`
- **Required action:** separate implemented + verified + intentionally remaining + HOLD; don't claim all FNB removed

#### Retail `00-PRODUCTS/Micro-Business-Retail`
- README `promoType percent/amount`, `startDate/endDate`, active, no POS/schema, no real sales totals; **no contradiction found in today's I1 scope**
- README promotions section notes “not automatically connected” which is accurate HOLD

#### UI-001 stale comments
- `app/page.tsx` comments in Pharmacy/Rental/Service still say `1344×756`, old KB size, old overlay; actual image dimensions/sizes are corrected
- Hotel + Retail `1344×756` old images remain; FNB `1376×768`, over CWV, CGI note remains; see `TASK-UI-001`
- no click/contrast/LCP/deploy checks; Final Gate separate

### What blocks runtime / real DB / click / E2E verification?

**Not because no check was requested, but because checks not explicitly authorized/safe/possible in current dispatch + environment.** We did not silently skip; we are requesting approval.

- **DISPATCH-2026-12-12 §0** forbids `git push`, deploy, login Vercel, prod DB, `.env*`, `05-SECRETS`; no production verification is allowed without owner approval.
- **Global safety** requires no production DB writes/migrations; runtime write tests require **disposable test DB**, test data, and explicit safe test URL; no test may hit prod.
- **Schema/migration** are forbidden in F1–F5 / I1–I5; runtime FEFO/checkout testing still possible only on disposable DB, not prod.
- **Final click check** dispatch explicitly says separate **Final Gate 15–16/12**; not part of current closed queue.
- **No local PostgreSQL test server** is currently running; `pg_isready` returned no response; no test server URL + credentials + test shop + safe test data were provided.
- **Click/E2E** requires local or approved test deployment + authenticated test users per role + test scenarios; **no production clicking**, no prod test orders/prescriptions/bookings, no `.env` reads. No external side effects.
- **Automated checks passed** only prove typecheck/lint/build/test; they cannot prove FEFO on real DB, checkout→housekeeping→room flow, or user UX.

**พี่ฆังสั่งให้ฌอนขออนุมัติพี่ฆังขอตรวจสอบโดยละเอียด**  
Please explicitly approve / provide safe scope for:

1. Start **disposable local PostgreSQL** or approved test DB; run migrations on test DB only
2. Seed test shops, users/roles, products, stock batches, contracts, rooms, bookings; use no prod data
3. Run runtime + concurrency test matrix in `Verification still required` / Seaglass findings above
4. Start approved test server; run **click/E2E** every page/button/link/form/modal/dropdown per repo UX rules; test admin/cashier/pharmacist etc per module
5. Run FEFO + checkout + housekeeping + promotion + rent + prescription + stock + license scenarios
6. Run screenshots + console/network checks + contrast/LCP/CLS if requested
7. Verify docs against runtime; no push/deploy unless separately authorized

### Checked-by marker
**Checked by Seaglass · 2026-12-12 · source + commits + docs + build/lint/typecheck/test · runtime/DB/click/E2E pending explicit owner approval**
