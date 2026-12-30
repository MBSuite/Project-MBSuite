# Gap Report — Micro-Business-Service (Policy v1.0)

- วันที่: 2026-12-27
- ผู้จัดทำ: OpenCode (Iceman) — Phase A (Docs-Only & Gap Report)
- ขอบเขต: อ่านโค้ดจริง + อัปเดตเอกสารเท่านั้น (ห้ามแก้โค้ดแอป/ห้าม Migration/ห้ามแตะ Production DB/ห้าม Push/Deploy/ห้าม reset หรือ commit ทับไฟล์ค้างเดิม)
- โค้ดอ้างอิง: `00-PRODUCTS/Micro-Business-Service` (git repo แยก) HEAD `ea93d42` (`docs(agents): align with root MBSuite register/license policy`)
- MBSuite repo HEAD ขณะตรวจ: `4a72fc5` (worktree มีไฟล์แก้ค้าง/ลบค้างจำนวนมากนอกขอบเขตงานนี้ — **ไม่ได้แตะ/ไม่ได้ reset**)

## แหล่งความจริงที่ยึด (Policy v1.0)

- `AGENTS.md` (root MBSuite, 2026-12-27) — Standalone First (`/register` เปิดเสมอ), `license_key` = MBA เท่านั้น, `link_code` ≠ license, `shop_code = R+6`
- `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` (2026-12-25) — Franchise Push Sync (สาขา push ขึ้นเมื่อออนไลน์, MBA ไม่ manual pull รายวัน), 2FA/TOTP สำหรับงานสำคัญ, DB isolation/secret/TLS/proxy/CSP
- `MBSUITE-PRESENTATION-MASTER.md` + `TEST-DATA-MASTER.md` (บริบทมาตรฐานกลาง/ข้อมูลทดสอบ)

## สรุปผู้บริหาร (Phase A)

| หัวข้อ | สถานะ | สรุป |
|---|---|---|
| 1) Standalone vs Franchise (code/data flow) | **GAP** | โค้ดมีเงื่อนไข hub/link อยู่แล้ว แต่ **Standalone ที่มี hub config แต่ยังไม่ผูก Core ยังสร้าง `BridgeSyncEvent` สถานะ `awaiting_link` ได้** (ขัดเจตนานโยบาย "Standalone ไม่สร้าง outbox/ไม่ส่งข้อมูลออก") |
| 2) ความปลอดภัย & Guardrails | **GAP บางส่วน** | มี `proxy.ts` (ไม่มี middleware/next-auth), JWT cookie, license_read_only (`x-mbs-write`), bridge key เข้ารหัส; แต่ **ไม่มี tokenVersion/session revoke**, CSP มี `unsafe-inline` (ยังไม่มี `unsafe-eval`), upload ใช้ magic bytes แต่เก็บที่ Vercel Blob (external) |
| 3) UX Copy (/staff/settings + API) | **GAP เล็ก** | หน้า Settings ใช้คำ "Core/คีย์เชื่อมต่อ/รหัสลิงก์" พอเข้าใจ แต่ยังมีศัพท์เทคนิค/ความเสี่ยงสับสน (`Shop Code`, `Company: ID...`, `MBS_HUB_URL/MBS_BRIDGE_TOKEN` ในข้อความ API, `SESSION_SECRET` ในข้อความ API) |
| 4) ความเสี่ยง DB/Migration/Grants | **ต้องตรวจ Read-Only โดย MBA** | โค้ดพึ่งพาตาราง/คอลัมน์ด้านล่าง; Phase A ไม่แตะ DB ไม่รัน migration ไม่ grant |

---

## 1) ตารางแยกบริบท Standalone vs Franchise (เทียบโค้ดจริง)

### 1.1 ตารางเปรียบเทียบ

| มิติ | Policy v1.0 (เป้าหมาย) | โค้ดจริง (HEAD `ea93d42`) | ผล |
|---|---|---|---|
| Standalone เริ่มต้น | สมัคร `/register` ได้เสมอ, ได้ `shop_code` (`R+6`), ยังไม่ผูก Core | `/register` สร้าง shop ใหม่ + `R+6` + admin เสมอ (`app/api/register/route.ts`, `lib/tenant-policy.ts`) | ✅ ตรง |
| Standalone ทำงานจบในตัวเอง | 100% ไม่อยู่ใต้ Core, ไม่สร้าง outbox (`BridgeSyncEvent`), ไม่ส่งข้อมูลออก, ขึ้นตรง License กับ MBA เท่านั้น | ถ้า **ไม่มี hub config** (`MBS_HUB_URL` หรือ key) `syncContractPaid()` return `skipped` ไม่เขียน outbox (`lib/bridge-sync.ts`) · แต่ถ้า **มี hub config แต่ยังไม่ link** จะ **สร้าง outbox `awaiting_link`** แล้วคิวไว้ (`syncContractPaid`) | ⚠️ **GAP** (กรณี hub config + ยังไม่ link) |
| Franchise ผูกเครือ | ผูกด้วย `link_code`/คีย์เชื่อมโยงจาก Core (ไม่ใช่ License) อ้างอิง `shop_code` | `/api/core-link` รับ link code, call Core claim/revoke/status, บันทึก `shops.coreCompanyId` หลัง Core ยืนยัน (`app/api/core-link/route.ts`) | ✅ ตรงหลักการ |
| `coreCompanyId` รองรับ non-numeric? | shop_code เป็น `R+6`; การผูก Core ใช้ core company id (numeric) ใน payload/validate | `Shop.coreCompanyId` เป็น `String?` (schema) แต่ flow link/bridge ใช้ **numeric เท่านั้น** (`/^[1-9][0-9]*$/`) สำหรับ Core company id; tenant เองรองรับ numeric หรือ `R+6` (`tenant-policy.ts`) | ✅ ตรงเจตนา (tenant รองรับ R+6 + legacy numeric; coreCompanyId เป็น numeric string) |
| License | Standalone ขอ/ต่ออายุกับ MBA โดยตรง; Franchise ขอผ่าน CORE แต่ MBA เป็นผู้ออก/ต่ออายุ/ระงับ; CORE ไม่ออก license เอง | โมดูลเก็บ key ใน StoreSetting และ verify กับ MBA (`lib/license.ts`) / read-only guard (`lib/auth/rbac.ts`, `proxy.ts`) — ไม่มี flow ออก license เอง | ✅ ตรง (ฝั่งโมดูลเป็น consumer) |
| Franchise Push Sync | สาขา push ขึ้นเองเมื่อออนไลน์; MBA ไม่ manual pull รายวัน | โค้ดมี outbox push ไป Core `/api/bridge/sync` เมื่อ trigger (contract paid) และมี replay/retry (`retryOutboxEvents`) — เป็น “push จากฝั่งโมดูล/สาขา” เมื่อมีเหตุการณ์/ถูกเรียก ไม่ใช่ MBA pull | ✅ ทิศทางตรง (push) แต่ดูข้อ GAP ด้าน standalone |

### 1.2 จุดโค้ดที่ตรวจ (หลักฐาน)

- `lib/bridge-sync.ts`
  - `hubConfig()` = มี `MBS_HUB_URL` + (shop bridge key หรือ legacy `MBS_BRIDGE_TOKEN`) ถึงจะส่งได้
  - `resolveCoreCompanyId()` = numeric tenant คืนค่าได้เลย; shop code (`R+6`) ต้องมี `shops.coreCompanyId` numeric ที่ผูกแล้วเท่านั้น มิฉะนั้น `null`
  - `syncContractPaid()`:
    - ไม่มี hub config -> `return { ok:true, skipped:true }` (ไม่เขียน outbox)
    - มี hub config แต่ไม่ linked -> สร้าง/อัปเดต `BridgeSyncEvent` status `awaiting_link` + lastError “not linked...” แล้ว `return { ok:true, skipped:true, awaitingLink:true }` (**สร้าง outbox**)
    - linked -> persist pending แล้ว `deliver()` ไป Core `/api/bridge/sync` (max 3 ครั้ง, timeout 8s) mark success/dead
  - `replayAwaitingLinkEvents()` / `retryFailedEvents()` / `retryOutboxEvents()` = retry เฉพาะสถานะที่ระบุ, ต้อง hub config + linked
- `app/api/bridge-sync/retry/route.ts` = admin trigger retry (`retryFailedEvents`) สำหรับ dead/awaiting_link
- `app/api/service-contracts/[id]/pay/route.ts` (ตรวจชื่อไฟล์มีอยู่) เป็น trigger ฝั่งธุรกิจของการ sync (event ชำระสัญญา)
- `lib/core-link.ts` + `app/api/core-link/route.ts` = ผูก/ยกเลิก link กับ Core ผ่าน Bridge API, บังคับ link เฉพาะ tenant ที่เป็น shop code (`isLinkableTenant`)
- `lib/bridge-sync-payload.mjs` = event `service.contract.paid`, idempotency `service:service.contract.paid:<contractId>`, ส่ง `company_id` (numeric) เมื่อ linked หรือ `shop_code` เมื่อ unlinked

### 1.3 ชื่อ Event หลักของ Service (สำหรับ Franchise Push Sync)

| Event | Producer/Trigger | Idempotency | หมายเหตุ |
|---|---|---|---|
| `service.contract.paid` | เมื่อชำระสัญญาบริการ (`/api/service-contracts/[id]/pay` -> `syncContractPaid`) | `service:service.contract.paid:<contractId>` | event เดียวที่มี producer จริงในโค้ดปัจจุบัน |

> หมายเหตุ: `BridgeSyncEvent.event` default ใน schema ยังเป็น `order.paid` (legacy placeholder) แต่ producer จริงส่ง `service.contract.paid`; ไม่มี producer `order.paid`.

### 1.4 Gap ที่ต้องตัดสิน (Phase B ภายหลัง ไม่ทำใน Phase A)

- **GAP-SVC-SYNC-01 (สำคัญ):** Standalone + hub configured + ยังไม่ link => outbox `awaiting_link` ถูกสร้างได้ ขัดข้อความนโยบาย “Standalone ไม่สร้าง outbox/ไม่ส่งข้อมูลออก”. ต้องเลือกทิศทาง: (A) ห้ามสร้าง outbox เมื่อ tenant ไม่ได้อยู่โหมด Franchise/ยังไม่ link, (B) ถือว่าเป็น “pre-link queue” แต่ต้องเปลี่ยนถ้อย/เงื่อนไขนโยบายให้ชัด, (C) บังคับว่า Standalone ต้องไม่มี hub/key config.
- **GAP-SVC-SYNC-02:** ไม่มีสถานะ/flag แยก “โหมด Standalone vs Franchise” ชัดใน schema; ตอนนี้อนุมานจาก `coreCompanyId`/hub config/linkability.
- **GAP-SVC-SYNC-03:** การ push เกิดเมื่อมีธุรกรรม (ชำระสัญญา) + retry manual; ยังไม่ใช่ scheduler “ตามรอบเวลา” แต่ทิศทางเป็น push อยู่แล้ว (สอดคล้องส่วนทิศทาง ไม่ใช่ pull).

---

## 2) ความปลอดภัย & Guardrails

| รายการ | โค้ดจริง | สถานะ | หมายเหตุ/Gap |
|---|---|---|---|
| `proxy.ts` (ไม่ใช้ `middleware.ts`/next-auth) | มี `proxy.ts` matcher `/staff/:path*`, `/login`, `/api/:path*`; ไม่มี `middleware.ts`; ใช้ JWT cookie ชื่อ `session` | ✅ | ตรงนโยบายเว็บ/session ข้อ proxy.ts |
| JWT/cookie session | `jose` HS256, cookie `session` httpOnly/sameSite=lax/secure(prod)/7d (`lib/auth/session.ts`) | ✅ | ไม่มี session table/server revoke |
| tokenVersion | ไม่พบใน schema/session/rbac | ❌ GAP | เปลี่ยนรหัส/ปิดบัญชีไม่ revoke session เก่า (มีข้อจำกัดเดิมบันทึกใน audit) |
| license_read_only (`x-mbs-write`) | `proxy.ts` ใส่ `x-mbs-write=1` เฉพาะ write methods บน `/api/*` (ยกเว้น `/api/auth/*`, `/api/license/*`) และลบ header เดิม; `requireRole()` บล็อกเมื่อ license read-only | ✅ | อ่านได้/เขียนถูกกันเมื่อ license ไม่ valid |
| bridgeKeyEnc | `Shop.bridgeKeyEnc` เก็บคีย์เข้ารหัส; API credential ไม่คืน key (`lib/bridge-key.ts`, `app/api/core-link/credential/route.ts`, `bridge-credential.mjs`) | ✅ | แต่ยังพึ่ง `SESSION_SECRET` เป็นส่วนเข้ารหัส/ถอด (ต้องระวัง rotation) |
| Upload/images | Upload ตรวจ magic bytes + ขนาด 5MB + private Vercel Blob (`app/api/upload/route.ts`); images proxy ตรวจสิทธิ์ admin + ownership ของ product ใน tenant (`app/api/images/[...pathname]/route.ts`) | ✅/⚠️ | ปลอดภัยขึ้นกว่าการเปิด public blob; ยังพึ่ง Vercel Blob (external) |
| Rate limit | Login/register ใช้ DB-backed limiter + fallback in-memory (`lib/login-rate-limit.ts`, `lib/rate-limit.ts`) | ⚠️ | มี fallback in-memory เมื่อ DB ใช้งานไม่ได้ (นโยบายต้องการ DB shared store เป็นมาตรฐาน) |
| Secret ใน API response | core-link/credential ไม่คืน key; auth/me คืนข้อมูล user ที่จำเป็น | ✅ (เท่าที่ตรวจ) | ต้องคงมาตรฐาน “ไม่คืน secret/token” |
| CSP | มี CSP ใน `next.config.ts` แต่มี `script-src 'unsafe-inline'`, `style-src 'unsafe-inline'` (ไม่มี `unsafe-eval`) | ⚠️ GAP | ตรงข้อ “ห้าม unsafe-eval บน Production” แต่ยังไม่แข็งแรงสุด |

---

## 3) UX Copy Audit — `/staff/settings` (แท็บเชื่อมต่อ Core) + API error

### 3.1 สิ่งที่พบ (หลักฐาน)

**หน้า Settings (`app/staff/settings/page.tsx`)**
- แท็บ/ข้อความ: “เชื่อมต่อ Core”, “คีย์เชื่อมต่อ Core (ของร้านนี้)”, “ผู้ดูแล Core เป็นผู้ออกคีย์ให้บริษัท/สาขาของคุณ...”
- ปุ่ม/สถานะ: “บันทึกคีย์”, “ลบคีย์”, “สถานะ: มีคีย์เชื่อมต่ออยู่/ยังไม่มีคีย์”
- แสดง `Shop Code:` และ `Company: {name/ID...}` เมื่อเชื่อมแล้ว
- ใช้คำ “รหัสลิงก์” (input placeholder “ใส่รหัสลิงก์”) — **ไม่ใช้คำว่า Link Code/License** ใน UI ตรงนี้
- ข้อความ confirm: “ยกเลิกคีย์นี้? ร้านจะส่งข้อมูลไป Core ไม่ได้จนกว่าจะใส่คีย์ใหม่”

**API error/ข้อความที่เกี่ยวข้อง**
- `app/api/core-link/route.ts`: “ยังไม่ได้ตั้งค่า MBS_HUB_URL / MBS_BRIDGE_TOKEN สำหรับเชื่อม Core” (มีชื่อ env/ศัพท์เทคนิค) / “รหัสเชื่อมต่อไม่ถูกต้อง (8 ตัวอักษร)”
- `app/api/core-link/credential/route.ts`: “ยังไม่ได้ตั้งค่า SESSION_SECRET สำหรับเก็บคีย์อย่างปลอดภัย”, “คีย์นี้ไม่ได้เป็นของบริษัทที่ร้านนี้เชื่อมอยู่”
- `lib/bridge-sync.ts` (log/internal error): “Shop ... not linked to a Core company yet...”, “bridge is not configured ...”

### 3.2 ผลการประเมิน UX Copy

| จุด | ผล | รายละเอียด |
|---|---|---|
| ศัพท์เทคนิคหลุดสู่ผู้ใช้ (UI) | ⚠️ เล็ก | UI แสดง `Shop Code` (อังกฤษ+คำเทคนิค) และกรณี fallback แสดง `Company: ID: ...` |
| ศัพท์เทคนิคหลุดสู่ผู้ใช้ (API->UI) | ⚠️ GAP | ข้อความ API มี `MBS_HUB_URL / MBS_BRIDGE_TOKEN`, `SESSION_SECRET` (ชื่อ env) — ถ้าแสดงตรงใน UI จะเป็นศัพท์เทคนิค/ความลับเชิงระบบ |
| สับสน Bridge Key / Link Code / License | ⚠️ เสี่ยงกลาง | UI แยก “คีย์เชื่อมต่อ Core” กับ “รหัสลิงก์” พอสมควร แต่ยังไม่อธิบายชัดว่า “รหัสลิงก์/คีย์เชื่อมต่อ ≠ License” และไม่ได้บอกว่าการใช้งาน/ต่ออายุสิทธิ์เป็นเรื่อง MBA License แยกต่างหาก |
| พฤติกรรมเมื่อ standalone | ⚠️ | ไม่มีข้อความอธิบายชัดว่า “ร้าน Standalone ไม่ต้องเชื่อม Core และไม่ส่งข้อมูลออก” ในหน้า settings (ข้อความปัจจุบันเน้นการเชื่อม) |

### 3.3 ข้อเสนอแนะเชิงเอกสาร (ไม่แก้โค้ดใน Phase A)

- เปลี่ยนคำใน UI (อนาคต): `Shop Code` -> `รหัสร้าน`, หลีกเลี่ยง `ID:...`
- เปลี่ยน error ให้เป็นภาษาคน: แทนชื่อ env ด้วย “ระบบเชื่อมต่อ Core ยังไม่พร้อมใช้งาน กรุณาติดต่อผู้ดูแล”
- เพิ่มข้อความแยกความหมาย: “คีย์/รหัสเชื่อมต่อ Core ใช้สำหรับเชื่อมเครือเท่านั้น ไม่ใช่รหัส License (สิทธิ์ใช้งานออกโดย MBA)”
- สำหรับร้าน Standalone: ระบุชัดว่าไม่จำเป็นต้องเชื่อม Core

---

## 4) ความเสี่ยง DB / Migration / Grants (สำหรับ MBA ตรวจ Read-Only)

> Phase A ไม่แตะ DB/ไม่รัน migration/ไม่ grant. รายการนี้เพื่อให้ MBA เทียบกับของจริงแบบ Read-Only.

### 4.1 ตาราง/คอลัมน์ที่โค้ดพึ่งพา (สำคัญ)

| ตาราง | คอลัมน์/ข้อกำหนดที่โค้ดใช้ | ใช้โดย |
|---|---|---|
| `mbs_service_shops` | `code` (PK, รูปแบบ numeric หรือ `R+6`), `name`, `owner_name`, `owner_email`, `core_company_id` (nullable unique), `bridge_key_enc`, timestamps | register, core-link, bridge key, bridge sync resolve company |
| `mbs_service_users` | `id`, `company_id`, `name`, `email`, `password_hash`, `role`, `active`, `terms_accepted_at`, `terms_version`, `core_user_id?` | auth/rbac/users/register |
| `mbs_service_store_settings` | composite (`company_id`,`key`) + `value` JSON | storeName, licenseKey |
| `mbs_service_categories` | `id`,`company_id`,`name`,`sort_order`,`created_by_id` | categories/products UI |
| `mbs_service_products` | `id`,`company_id`,`category_id`,`name`,`description`,`price`,`image_url`,`active`,`created_by_id` | products/bookings/contracts |
| `mbs_service_bookings` | `company_id`,`customer_name`,`service_id`,`start_time`,`end_time`,`status`,`note`,`status_before_cancel`,`created_by_id` | bookings/reminders |
| `mbs_service_contracts` | `company_id`,`customer_name`,`service_id`,`start_date`,`end_date`,`amount`,`status`,`status_before_cancel`,`created_by_id` | contracts/reminders/pay/renew |
| `mbs_service_bridge_sync_events` | `order_id`,`company_id`,`event`,`idempotency_key` unique, `payload`,`status`,`attempts`,`last_error`,`next_attempt_at` | bridge sync outbox/retry |
| `mbs_service_login_rate_limits` | `key`,`window_start`,`count`,`updated_at` | login throttle (DB shared store) |
| `mbs_service_rate_limits` (อ้างในโค้ด) | ใช้โดย `lib/rate-limit.ts` ผ่าน raw SQL (`INSERT ... ON CONFLICT ... RETURNING count`) | register/api rate limit |

### 4.2 ความเสี่ยง/ข้อสังเกต

- **RISK-SVC-DB-01:** โค้ดใช้ตาราง `mbs_service_rate_limits` (generic rate limit) แต่ในโฟลเดอร์ migrations ที่เห็นมี `mbs_service_login_rate_limits` ชัดเจน; ต้องให้ MBA ตรวจว่า `mbs_service_rate_limits` มีจริงใน Neon/สิทธิ์ grant ถูกต้อง (ไม่เช็ก DB ใน Phase A).
- **RISK-SVC-DB-02:** โค้ดพึ่งพา `mbs_service_shops.bridge_key_enc` และ migration `mbs_service_add_bridge_key` มีอยู่; ต้องยืนยัน apply status/grants ใน env เป้าหมายผ่านรายงาน MBA (ไม่แตะ DB).
- **RISK-SVC-DB-03:** ไม่มี `tokenVersion` ใน schema/session -> ไม่รองรับ session revoke ระดับ DB (design gap).
- **RISK-SVC-DB-04:** migration naming ส่วนใหญ่มี prefix `mbs_service_` แต่มีโฟลเดอร์ `20261224_users_unique_per_company_email` (ไม่มี prefix เดียวกัน) — ต้องตรวจ convention/ledger consistency.
- **RISK-SVC-DB-05:** grants/ownership ตามมาตรฐาน shared DB (migrator owner, app DML) ต้องยืนยันโดย MBA read-only check; โค้ดพึ่งพา DML ครบทุกตารางบน.

### 4.3 สิ่งที่ต้องขอให้ MBA ตรวจ (Read-Only)

1. มีตารางครบตาม §4.1 โดยเฉพาะ `mbs_service_rate_limits` และ `mbs_service_bridge_sync_events`
2. คอลัมน์ `mbs_service_shops.bridge_key_enc`, `core_company_id` (unique/nullable), `code` CHECK รองรับ `R+6` และ legacy numeric
3. unique/index ที่เกี่ยวกับ email tenant policy + idempotency key ของ bridge outbox
4. grants DML ให้ role app ของ service และ ownership/migrator role ตามมาตรฐาน
5. ว่ามีข้อมูล outbox `awaiting_link` ค้างจากร้านที่ยังไม่ link หรือไม่ (สัญญาณ GAP-SVC-SYNC-01)

---

## 5) คำแนะนำสำหรับ Phase B (หลังได้รับอนุมัติเท่านั้น)

- ตัดสินใจเชิงนโยบาย/ดีไซน์สำหรับ GAP-SVC-SYNC-01 ก่อนแก้โค้ด
- ถ้าอนุมัติแก้: ทำเป็นชุด S1-S5 แยก PR/commit ตามนโยบาย (โค้ดเล็ก + เอกสาร + test) โดยไม่แตะ prod DB โดยตรง
- เพิ่มเอกสารอธิบายใน Settings/Help ว่า Bridge Key / Link Code / License คือคนละอย่าง
- ไม่ทำ email verification/reset/session revoke ใน Phase นี้ (ตามคำสั่งพี่ฆัง)

## 6) หลักฐานคำสั่งที่รัน (Phase A)

- `git status --short` (MBSuite root + service repo) — ตรวจแล้ว, พบ worktree root มีไฟล์ค้างนอกขอบเขตจำนวนมาก (ไม่แตะ)
- `git log -n 10 --oneline` (service repo) — HEAD `ea93d42`
- อ่านโค้ด: `proxy.ts`, `lib/bridge-sync.ts`, `lib/core-link.ts`, `lib/license.ts`, `lib/auth/*`, `app/api/core-link/*`, `app/api/bridge-sync/retry/route.ts`, `app/staff/settings/page.tsx`, `prisma/schema.prisma`, migrations list
- `pnpm typecheck` + `pnpm build` (service repo) — ดูผลในส่วนสรุปตอบกลับพี่ฆัง (รันหลังเขียนเอกสาร)

## Follow-up: Local security remediation (2026-12-28)

- `app/api/auth/logout/route.ts` no longer suppresses a failed `tokenVersion` update; the cookie is cleared only after revocation succeeds.
- The `tokenVersion` checks already present in Service session/RBAC code contradict the Phase A statement that the field/check did not exist. `app/api/auth/me/route.ts` already uses `requireRole()` and was not changed.
- Implementation is in the current worktree and remains uncommitted per the task's no-commit constraint. Post-change runtime replay/UAT remain pending; this addendum does not mark the task `[DONE]`.
