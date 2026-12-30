# GAP REPORT — Micro-Business-Hotel vs นโยบายแม่ v1.0 (Phase A)

- วันที่ตรวจ: 2026-12-26
- อัปเดตเอกสารล่าสุด (doc refresh): 2026-12-26 — ตรวจโค้ดจริงล่าสุด + เทียบ `git log` แล้วปรับสถานะให้ตรง (ไม่แก้โค้ด/ไม่แตะ DB/ไม่ push/deploy)
- ผู้ตรวจ: Copilot (gpt-5.3-codex) — โหมดอ่านโค้ดจริง + ตรวจเอกสาร (Zero Guessing)
- ขอบเขตคำสั่ง: **ห้ามแก้โค้ด / ห้าม Migration / ห้ามแตะ DB / ห้าม Push/Deploy** (ทำแล้วเฉพาะอัปเดตเอกสารให้ตรงโค้ด)
- แหล่งอ้างอิงนโยบาย: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` (v1.0, 2026-12-25)
- โค้ดที่ตรวจ: `00-PRODUCTS/Micro-Business-Hotel` (commit local ล่าสุดใน repo ณ refresh: `434e5d2 2026-12-26 docs(agents): align with root MBSuite register/license policy`)

## สิ่งที่ทำในรอบนี้ (เอกสารเท่านั้น)
- อัปเดตเอกสารให้ตรงโค้ดจริง (แก้ drift): `00-PRODUCTS/Micro-Business-Hotel/README.md`, `00-PRODUCTS/Micro-Business-Hotel/MAINTENANCE.md`
  - ปรับส่วน "ยังไม่ implement" ให้สะท้อนความจริง: มีหน้า/CRUD ห้อง-จอง-แม่บ้าน และหน้าเชื่อม Core แล้ว; ช่องว่างที่เหลือคือรายงานรายได้โรงแรม, booking deposit/refund/check-in events เพิ่มเติม, และ UI retry outbox
- ไม่แก้โค้ดแอป, ไม่แตะ DB, ไม่ migration, ไม่ push/deploy

## Drift Refresh (2026-12-26) — ตรวจซ้ำโค้ดจริงหลัง commit H1-H4

หลักฐานที่ตรวจ (`00-PRODUCTS/Micro-Business-Hotel`, `git log -10`):
- `434e5d2` docs(agents): align with root MBSuite register/license policy
- `a577037` feat(hotel): H1-H4 shop mode, standalone outbox gate, human Core-link UI/API (2026-12-26)
- `84b6892` perf(auth): parallelize independent DB round trips on login, register and staff layout
- `29d9f4b` fix(staff): avoid login redirect loop when a revoked token is replayed
- `2a008e4` fix(proxy): Hotel session has no kind claim; accept any signed staff JWT with userId
- `fb79e09` fix(staff): page role guard, DB-backed session check, reliable login redirect, non-admin read-only UI
- `ab285c9` fix(users): block admin from deactivating their own account via PATCH

สิ่งที่ drift และแก้ให้ตรงในเอกสารรอบนี้:
- GAP header เดิมอ้าง commit ล่าสุด `c63b72d` (เก่า) → ปรับเป็น `434e5d2` พร้อมบันทึก refresh
- Gap 3.2 ข้อ 1/3/6 และข้อสังเกตบางส่วนถูกแก้ในโค้ดแล้วโดย H1-H4 / commits ถัดมา → เพิ่ม annotation สถานะโค้ดปัจจุบัน (ไม่ลบประวัติ finding เดิม)
- หมายเหตุ: การยืนยัน "deploy แล้ว" / "prod DB ตรง" ยังนอกขอบเขต (ห้าม deploy/ห้ามแตะ DB) — เอกสารนี้ยืนยันได้ระดับโค้ดใน repo + เอกสารหลักฐานที่มีอยู่

## 1) แยกบริบท Standalone vs Franchise (ตรวจทุกหน้า/API/logic)

### ตารางเปรียบเทียบ

| หัวข้อ | Standalone (โรงแรมเดี่ยว ไม่ผูก Core) | Franchise (ผูก Core) | หลักฐานโค้ด |
|---|---|---|---|
| การใช้งานหลัก | ครบในตัวเอง: สมัคร/ล็อกอิน, dashboard, ห้อง, จอง, เช็กอิน/เอาต์, แม่บ้าน, พนักงาน, ตั้งค่า | เหมือน Standalone + ผูกบริษัท Core + ส่ง event ทาง Bridge | หน้า: `app/staff/dashboard/page.tsx`, `rooms/page.tsx`, `bookings/page.tsx`, `housekeeping/page.tsx`, `users/page.tsx`, `settings/page.tsx`; API: `app/api/rooms/*`, `bookings/*`, `housekeeping/*`, `users/*`, `settings/route.ts` |
| การสมัคร/tenant | สร้างร้านใหม่เสมอ ได้รหัส `R`+6 (`shopCode`) เป็น tenant id; ไม่เข้าร่วมร้านเดิม | ไม่มี flow สมัครแบบ franchise แยก; ใช้ร้านที่สมัครแล้วค่อย "ผูก Core" ภายหลัง | `app/api/register/route.ts` (สร้าง shop + user admin + setting); `lib/tenant-policy.ts` (`SHOP_CODE_PATTERN`, `parseCompanyId`) |
| การล็อกอิน/tenant scope | Session เก็บ `companyId`; ทุก API ใช้ `requireRole()` + `companyId` จาก session | เหมือนกัน (ไม่มี cross-app SSO) | `app/api/auth/login/route.ts`, `lib/auth/session.ts`, `lib/auth/rbac.ts`, `lib/tenant-policy.ts` (`selectLoginCandidate`) |
| ผูก Core | ไม่ผูก (`shops.core_company_id` เป็น null) ก็ใช้งานได้ | ผูกด้วย one-time link code 8 ตัว ผ่าน Core Bridge `/api/bridge/link/claim` แล้วบันทึก `core_company_id` | `app/api/core-link/route.ts` (`normalizeLinkCode`, `callCore`, update `shop.coreCompanyId`); UI `app/staff/settings/page.tsx` แท็บ "เชื่อมต่อ Core" |
| รูปแบบรหัส | `shop code` = `R`+6 (`mbs_hotel_shops.code`/tenant) | `coreCompanyId` รับค่าเลขบริษัทจาก Core (`/^[1-9][0-9]*$/`) และเก็บเป็น string; แยก field จาก `shop.code` | `lib/tenant-policy.ts` (`isShopCode`/`parseCompanyId`), `prisma/schema.prisma` (`Shop.code`, `Shop.coreCompanyId`), `app/api/core-link/route.ts` (validate coreCompanyId) |
| Outbox/Bridge ส่งข้อมูล | **ถ้าไม่ตั้ง hub/key (`MBS_HUB_URL`/token)**: `hubConfig()` = null => `syncOrderPaid`/`syncBookingCheckedOut` return `{ok:true, skipped:true}` **ไม่เขียน outbox row**. **ถ้าตั้ง hub/key แต่ยังไม่ผูก Core**: เขียน `BridgeSyncEvent` สถานะ `awaiting_link` + lastError "not linked..." แล้ว **ไม่ส่ง HTTP** | เมื่อผูกแล้ว resolve `coreCompanyId` ได้ => เขียน outbox (`pending`) แล้วส่งไป Core `/api/bridge/sync` (bounded retry 3 ครั้ง, fail => `dead`) | `lib/bridge-sync.ts` (`hubConfig`, `resolveCoreCompanyId`, `syncOrderPaid`, `syncBookingCheckedOut`, `replayOrderEvents`), `app/api/bridge-sync/route.ts` |
| Trigger sync จริง | `hotel.booking.checked_out` ถูกเรียกเมื่อ checkout (`PATCH /api/bookings/[id]`) | เหมือนกัน; replay ได้ผ่าน `POST /api/bridge-sync` หลัง link | `app/api/bookings/[id]/route.ts` (เรียก `syncBookingCheckedOut`), `app/api/core-link/route.ts` (POST link เรียก `replayOrderEvents`) |
| License | ตรวจผ่าน MBA verify endpoint (`MBA_LICENSE_VERIFY_URL` + `MBS_LICENSE_VERIFY_TOKEN`) ด้วย `getShopLicense*`; ไม่มีการออก license เอง | เหมือนกัน (Single License Authority ฝั่งระบบคือ MBA) | `lib/license.ts`, `lib/auth/rbac.ts`, `proxy.ts` |
| ข้อมูล/สิทธิ์ | scope ด้วย `companyId` จาก session ทุก query; object-level check ด้วย `id + companyId` | เหมือนกัน; link/replay จำกัด admin ของร้านนั้น | ตัวอย่าง: `app/api/rooms/route.ts`, `rooms/[id]/route.ts`, `bookings/route.ts`, `bookings/[id]/route.ts`, `housekeeping/route.ts`, `housekeeping/[id]/route.ts` |

### สรุปแยกโหมด (ตามพฤติกรรมจริง)
- **Standalone ใช้งานได้จบในตัวเอง** สำหรับ flow โรงแรมหลัก (ห้อง/จอง/เช็กอิน-เอาต์/แม่บ้าน/ผู้ใช้/ตั้งค่า) โดยไม่ต้องมี Core session/DB.
- **การไม่ส่งข้อมูลไป Core เมื่อไม่ผูก**: เป็นจริงในแง่ "ไม่เรียก HTTP ส่งออก" (`awaiting_link`/`skipped`).
- **แต่ "ไม่เขียน outbox row เมื่อยังไม่ผูก" ไม่เป็นจริงทุกกรณี**: ถ้า env hub ถูกตั้งค่าแต่ร้านยังไม่ผูก Core โค้ดจะสร้าง/อัปเดต outbox row เป็น `awaiting_link` (ไว้ replay ภายหลัง) — ขัดกับข้อความนโยบายข้อ 1 ที่ระบุ "ต้อง ไม่ส่งข้อมูล และ ไม่เขียน outbox row".

## 2) ความปลอดภัย & Guardrails

| หัวข้อ | ผลตรวจ | หลักฐาน |
|---|---|---|
| Auth (no next-auth / no middleware.ts) | **ผ่าน** — ใช้ JWT cookie `session` (jose HS256) + `proxy.ts` guard `/staff`/`/login`/`/api`; ไม่พบ `middleware.ts` และไม่พบ next-auth ในโค้ดแอป | `lib/auth/session.ts`, `proxy.ts` (matcher `/staff/:path*`, `/login`, `/api/:path*`), โครงสร้างไฟล์ไม่มี `middleware.ts` |
| CSRF guard | **ผ่านแบบ baseline** — API เขียนรับ JSON/method เฉพาะ, cookie `sameSite:lax`, `httpOnly`, `secure` ใน prod; proxy ใส่ `x-mbs-write` ให้เฉพาะ mutating methods และลบค่าที่ client ส่งมา (`requestHeaders.delete("x-mbs-write")`) | `lib/auth/session.ts` (`sameSite: "lax"`), `proxy.ts` (set/delete `x-mbs-write`) |
| Secret/bridge key ไม่รั่วใน API response | **ผ่าน** — credential GET คืนแค่ `{has_key}`; POST/DELETE ไม่คืน key; bridge key เก็บเข้ารหัส (`bridgeKeyEnc`) และถอดเฉพาะฝั่ง server | `app/api/core-link/credential/route.ts` (`GET` คืน `has_key`), `lib/bridge-key.ts`, `lib/bridge-credential.mjs`, `prisma/schema.prisma` (`Shop.bridgeKeyEnc`) |
| Fail-closed endpoint ที่ใช้ service token / Hub config | **ผ่านบางส่วน** — ถ้า hub/key ไม่พร้อม `hubConfig()` คืน null และ sync ถูก skip; link/replay จะ fail ด้วย error ชัดเจน (`HUB_NOT_CONFIGURED`/503) ไม่ส่งต่อแบบเงียบ | `lib/core-link.ts` (`hubConfig`), `app/api/core-link/route.ts` (503 `HUB_NOT_CONFIGURED`), `lib/bridge-sync.ts` |
| Read-only เมื่อ license invalid | **ผ่าน (ฝั่ง API + UX แจ้งเตือน)** — proxy ติด `x-mbs-write` สำหรับ POST/PUT/PATCH/DELETE (ยกเว้น `/api/license/*`, `/api/auth/*`); `requireRole()` ตรวจ license และคืน `license_read_only`; staff layout แสดง banner โหมดอ่านอย่างเดียว | `proxy.ts`, `lib/auth/rbac.ts` (`isLicenseReadOnly` -> `license_read_only`), `app/staff/layout.tsx` (banner) |
| Token revocation | **ผ่าน (API + หน้า staff layout)** — JWT มี `tokenVersion`; `requireRole()` เทียบกับ DB ทุก API call; `app/staff/layout.tsx` ตรวจ DB (`active`/`tokenVersion`/`companyId`) แล้ว redirect `/login?expired=1` (parallel กับ license lookup). หมายเหตุ: layout ไม่เรียก `requireRole()` โดยตรง แต่มี DB-backed session check เทียบเท่าด้าน session validity; license/read-only ฝั่งหน้าแสดง banner และ API บังคับจริงผ่าน `requireRole()` + `x-mbs-write` | `lib/auth/session.ts`, `lib/auth/rbac.ts`, `app/staff/layout.tsx` |
| Role/page guard | **ผ่านระดับหน้า + API** — proxy กัน `/staff/users`, `/staff/settings` ให้ admin เท่านั้น และ rooms/bookings/housekeeping ให้ admin/cashier; หน้า `/login` มีกรณี `expired=1` เพื่อกัน redirect loop; API ก็ตรวจ role ซ้ำ. UI บางหน้าซ่อน action ตาม role (เช่น rooms admin-only manage) | `proxy.ts` (`canOpenStaffPage`), `app/login/LoginForm.tsx`, `app/staff/rooms/page.tsx`, แต่ละ API route เรียก `requireRole(...)` |
| DB/Role drift (schema vs code) | **พบความเสี่ยงต้องให้ MBA ตรวจบน Neon prod** — โค้ดใช้ `User.tokenVersion`, `Shop.bridgeKeyEnc`, `mbs_hotel_rate_limits` (shared rate limit), terms consent fields, bridge sync events; มี migrations ใน repo 10 ชุด แต่รอบนี้ไม่ได้ต่อ DB ตรวจของจริง | `prisma/schema.prisma`, `prisma/migrations/*` (10 folders), `lib/shared-rate-limit.ts`, `lib/auth/rbac.ts` |
| UX Copy (Settings/เชื่อมต่อ Core) | **ผ่าน (โค้ดปัจจุบัน, H3)** — หน้า settings ใช้คำภาษาคน: "เชื่อมต่อ Core", "รหัสลิงก์", "คีย์เชื่อมต่อ", "ยังไม่เชื่อมต่อ..." และระบุ `link code ≠ license`; API core-link map error เป็นข้อความไทย (ไม่มีศัพท์ดิบ `company_id/outbox/HMAC/401/token/seq/MBS_HUB_URL` ใน UI path ที่ตั้งใจ). ยังคงต้อง UAT คลิกจริงบน deployed เพื่อยืนยัน UX จริง | `app/staff/settings/page.tsx`, `app/api/core-link/route.ts` |

## 3) Gap Report (4 หัวข้อ)

### 3.1 จุดที่ตรงตามนโยบายแล้ว (Compliant)

1. **ไม่ใช้ next-auth / ไม่ใช้ middleware.ts / ใช้ proxy.ts** — `proxy.ts` ตรวจ session สำหรับ `/staff` และ `/login`, ใส่ `x-mbs-write` สำหรับ mutating API (ยกเว้น `/api/license/*`, `/api/auth/*`) (`proxy.ts`).
2. **แยก tenant ด้วย session companyId ทุก request** — API ใช้ `requireRole()` แล้วอ่าน `guard.companyId`; query ใส่ `companyId` เสมอ และมี object-level check (`id + companyId`) ก่อน update/delete (`lib/auth/rbac.ts`, `app/api/rooms/[id]/route.ts`, `bookings/[id]/route.ts`, `housekeeping/[id]/route.ts`).
3. **ไม่คืน secret/bridge key ใน response** — `GET /api/core-link/credential` คืน `{success:true, has_key}` เท่านั้น; key ถูกเข้ารหัสก่อนเก็บ (`app/api/core-link/credential/route.ts`, `lib/bridge-key.ts`).
4. **Link Core ใช้ one-time link code** — normalize/validate รูปแบบ 8 ตัว (`LINK_CODE_PATTERN`) และเรียก Core `/api/bridge/link/claim` ด้วย Bearer key ของร้าน (`lib/core-link.ts`, `app/api/core-link/route.ts`).
5. **แยก shop_code กับ coreCompanyId** — `Shop.code` เป็น tenant/shop code (`R`+6) ส่วน `coreCompanyId` เป็นเลขบริษัท Core ที่ validate แยก; ไม่ใช้ `company_id` เป็นรหัสร้าน (`prisma/schema.prisma`, `lib/tenant-policy.ts`, `app/api/core-link/route.ts`).
6. **License read-only เมื่อ invalid (ฝั่ง API)** — mutating API ถูกบังคับผ่าน `requireRole()` + `x-mbs-write` + `isLicenseReadOnly()` (`proxy.ts`, `lib/auth/rbac.ts`, `lib/license.ts`) และหน้า staff มี banner แจ้ง (`app/staff/layout.tsx`).
7. **Standalone ไม่พึ่ง Core ใน flow หลัก** — rooms/bookings/housekeeping/users/settings/dashboard ทำงานผ่าน DB ของโมดูลเอง; bridge ส่งออกถูก skip เมื่อไม่มี hub config (`lib/bridge-sync.ts`).
8. **Franchise ส่งข้อมูลแบบ outbox/idempotent เมื่อผูกแล้ว** — มี `BridgeSyncEvent` + `idempotencyKey` unique + bounded retry + replay หลัง link (`lib/bridge-sync.ts`, `prisma/schema.prisma`, `app/api/bridge-sync/route.ts`).
9. **UX หน้าเชื่อมต่อ Core ไม่มีศัพท์เทคนิคดิบหลักตาม checklist** — ไม่พบคำ `outbox/HMAC/401/token/seq/company_id` ใน `app/staff/settings/page.tsx` (มีคำว่า "คีย์เชื่อมต่อ Core"/"รหัสลิงก์" ซึ่งเป็นคำผู้ใช้).

### 3.2 จุดที่ไม่ตรง / ขัดนโยบาย v1.0 (Gaps & Conflicts)

1. **[RESOLVED ในโค้ดโดย H1-H2, `a577037`] Conflict (นโยบายข้อ 1 / Phase A ข้อ 1): "ไม่เขียน outbox row เมื่อยังไม่ได้ผูก" ไม่ตรงโค้ดทุกกรณี**  
   - พฤติกรรมเดิม (Phase A): เมื่อ hub config ถูกตั้งแต่ `coreCompanyId` ยังว่าง โค้ดเคยสร้าง/อัปเดต `BridgeSyncEvent` เป็น `awaiting_link` (ไม่ส่ง HTTP แต่มี outbox row).
   - สถานะปัจจุบัน (โค้ด): `lib/bridge-sync.ts` ตรวจ `resolveCoreCompanyId()` + `getShopMode()` แล้วถ้าไม่ใช่ franchise จะ `return { ok:true, skipped:true }` โดย **ไม่สร้าง/ไม่อัปเดต outbox row** (มีคอมเมนต์ policy H2 ในไฟล์). `getShopModeForTenant()` ใช้โดย `GET /api/bridge-sync` เพื่อ gate ตามโหมด.
   - หลักฐาน: `lib/bridge-sync.ts`, `lib/shop-mode.ts`, `app/api/bridge-sync/route.ts`, commit `a577037`.
   - คงเหลือ (นอกโค้ด): ตรวจ prod DB ว่ามี row `awaiting_link` ค้างจากก่อนแก้หรือไม่ (งาน MBA/เจ้าของ, ต้อง TOTP + อนุมัติ).

2. **[OPEN - owner decision pending] Drift เชิงสถาปัตยกรรม (owner intent/Service note): self-registration ยังเปิดอยู่**  
   - `/register` ยังสร้างร้านใหม่เองได้ทันที (public) แม้ README ระบุว่าเป็น drift รอทบทวนตามเจตนาเจ้าของ 2026-12-20 ("Core/สำนักงานใหญ่ควรสร้างสาขาและออกคีย์ให้สาขา").
   - ไม่ได้ขัดข้อความนโยบาย v1.0 โดยตรง แต่ขัดทิศทางที่บันทึกไว้และเสี่ยงปนบทบาท "สร้างสาขา" กับ Core ในอนาคต.
   - หลักฐาน: `app/api/register/route.ts`, `app/register/page.tsx`, `README.md` หมายเหตุเจตนาเจ้าของ.

3. **[RESOLVED ในโค้ดโดย H1-H2, `a577037`] Franchise gate ยังไม่แยกชัดเป็น "โหมด" ในเชิง domain flag**  
   - สถานะปัจจุบัน: มี `lib/shop-mode.ts` (`normalizeCoreCompanyId`, `getShopMode`) และ bridge-sync ใช้ gate นี้; Settings/UI แสดงโหมดจาก `coreCompanyId` ไม่ว่าง (รองรับทั้งเลขและตัวอักษร เช่น `RFAABCX`/`EX-CO-01`).
   - หลักฐาน: `lib/shop-mode.ts`, `lib/bridge-sync.ts`, `app/api/core-link/route.ts`, `app/staff/settings/page.tsx`.

4. **[OBSERVATION - by design] AuthN จริงของ endpoint `/api/bridge-sync` เป็นแค่ admin session (ไม่ใช่ service token inbound)**  
   - ใน Hotel ไม่มี endpoint รับ bridge inbound จาก Core; `/api/bridge-sync` เป็น endpoint ให้ admin ร้านดู/ retry เอง (session+role+tenant) ซึ่งเหมาะสม แต่ควรระบุชัดในเอกสารสถาปัตยกรรมเพื่อกันสับสน.
   - หลักฐาน: `app/api/bridge-sync/route.ts` (`requireRole("admin")`, ใช้ `getSessionCompanyId`).

5. **[RESOLVED ในเอกสาร] เอกสาร drift (แก้แล้วในรอบนี้ Phase A) — เคยทำให้เข้าใจผิดเรื่องสถานะฟีเจอร์**  
   - README/MAINTENANCE เคยบอกว่าหน้า rooms/bookings/housekeeping ยังไม่มี/ยังไม่มีหน้าจอเรียกใช้ ทั้งที่โค้ดมีจริง. (แก้แล้วในรอบ Phase A)
   - หลักฐานที่แก้: `00-PRODUCTS/Micro-Business-Hotel/README.md`, `MAINTENANCE.md`.

6. **[RESOLVED ในโค้ดโดย H3, `a577037` / ยังต้อง UAT deployed] ข้อสังเกตเล็ก (UX/ความชัดเจน): ข้อความ error บางจุดยังเป็นภาษาเทคนิคในโค้ด**  
   - H3 ปรับ Settings + core-link API ให้ใช้ข้อความภาษาคนและ map error ไทย (รวม `company_id ไม่ถูกต้อง`/`INVALID_LINK_CODE` path) และแสดงคำเตือน `link code ≠ license`.
   - หลักฐาน: `app/api/core-link/route.ts`, `app/staff/settings/page.tsx`.
   - คงเหลือ: ยืนยันบน deployed ด้วย UAT คลิกจริง (นอกขอบเขต doc-only).

### 3.3 ปัญหาทางเทคนิค / ข้อจำกัด (Technical Blockers)

1. **ไม่สามารถตรวจ Neon prod / schema จริงบน DB ได้ในรอบนี้** (no DB access, no TOTP, และคำสั่งห้ามแตะ DB) — จึงยืนยัน drift ได้แค่ระดับ repo code/migrations เทียบ schema file.
2. **ไม่สามารถยืนยัน behavior บน production Vercel/env จริง** (ห้าม deploy/login Vercel) — โดยเฉพาะค่า `MBS_HUB_URL`, `MBS_BRIDGE_TOKEN`, `MBA_LICENSE_*` ว่าตั้งแบบไหนในแต่ละ environment.
3. **ไม่มี test suite เฉพาะสำหรับ policy นี้ใน Hotel** ที่รันได้ทันทีโดยไม่ตั้ง DB/env (มี `scripts/tenant-isolation-check.mjs` แต่ต้อง `TEST_DATABASE_URL`/`BASE_URL`).
4. **Lint ของโปรเจกต์มี error เดิมค้างอยู่ (ไม่ใช่จากรอบนี้)** — `pnpm -s lint` fail ใน `db/seed.ts` (no-explicit-any) และ warning อื่น; `pnpm -s typecheck` ผ่าน. (ไม่ได้แก้เพราะเป็นโค้ดนอกขอบเขตงานเอกสารและคำสั่งห้ามแก้โค้ด)

### 3.4 ข้อเสนอแนวทางแก้ไข (Proposed Fix) — แยกงาน Hotel vs MBA

> สถานะ refresh 2026-12-26: ข้อ 1/2/4 มีการแก้โค้ดแล้วใน `a577037` (H1-H3). ข้อ 3/5 ยังเปิด.

#### A) งานแก้โค้ด Hotel (ต้องรออนุมัติ/คิวงานแยก)

1. **[DONE ในโค้ด `a577037` / H2] กำหนดพฤติกรรม outbox ให้ตรงนโยบาย**  
   - โค้ดปัจจุบัน: เมื่อไม่ใช่ franchise (coreCompanyId ว่าง/โหมด standalone) `syncOrderPaid`/`syncBookingCheckedOut` return skipped และ **ไม่สร้าง/ไม่อัปเดต** `BridgeSyncEvent`.

2. **[DONE ในโค้ด `a577037` / H1-H2] เพิ่ม "Franchise mode gate" ชัดเจน**  
   - มี `lib/shop-mode.ts` + ใช้ใน bridge-sync/core-link/settings/bridge-sync API.

3. **[OPEN - owner decision pending] ทบทวน self-registration (`/register`) ให้สอดคล้องเจตนาเจ้าของ**  
   - หากยืนยันว่า Core/สำนักงานใหญ่ต้องเป็นคนสร้างสาขา: ปิด/จำกัด `/register` หรือเปลี่ยนเป็น flow รับเชิญ/claim โดย Core-issued key/code เท่านั้น. (กระทบ UX/flow ต้องออกแบบก่อน)

4. **[DONE ในโค้ด `a577037` / H3; รอ UAT deployed] ปรับ UX copy/error mapping ให้คุยภาษาคน 100%**  
   - Settings + `/api/core-link` map error เป็นไทยและซ่อนศัพท์เทคนิคตาม checklist.

5. **[OPEN] เพิ่มเอกสารสถาปัตยกรรมย่อยของ Hotel**  
   - ระบุชัดว่า Hotel มีเฉพาะ outbound bridge (ไม่มี inbound service-token endpoint) และ `/api/bridge-sync` เป็น admin manual retry.

#### B) ข้อเสนอที่ต้องส่งให้ MBA ตรวจ/แก้ DB (ผ่าน Policy + TOTP ก่อนลงมือ)

1. **ตรวจ schema จริงบน Neon prod เทียบ migrations/schema ของ Hotel** โดยเฉพาะตาราง/คอลัมน์: `mbs_hotel_shops.core_company_id/bridge_key_enc`, `mbs_hotel_users.token_version/terms_*`, `mbs_hotel_bridge_sync_events`, `mbs_hotel_rate_limits`, index/unique ที่ tenant isolation ใช้.  
   - เหตุผล: โค้ดพึ่ง field เหล่านี้แล้ว แต่รอบนี้ตรวจได้แค่ repo.
2. **ตรวจว่าไม่มี role drift/privilege drift** สำหรับ `mbs_hotel_migrator` / `mbs_hotel_app` ตาม runbook (default privileges + grants บนตารางใหม่ โดยเฉพาะ `mbs_hotel_rate_limits`).
3. **ตรวจข้อมูล outbox ค้าง (`awaiting_link`/`dead`)** ในกรณีที่มี env hub ถูกตั้งก่อนผูก Core — เพื่อประเมินผลกระทบของ gap ข้อ 1.
4. **อย่าแก้ Production ก่อนอนุมัติรายข้อ** ตามนโยบายแม่ข้อ 3.

## 4) หลักฐานอ้างอิง (ไฟล์/บรรทัดสำคัญ)

- `proxy.ts` L1-91: auth redirect + role page guard + `x-mbs-write` injection
- `lib/auth/session.ts` L56-104: JWT cookie, tokenVersion ใน payload
- `lib/auth/rbac.ts` L33-99: `requireRole()` ตรวจ session+tenant+tokenVersion+role+license read-only
- `lib/tenant-policy.ts` L52-104, L141-192: shop code pattern, parseCompanyId, login candidate selection
- `lib/core-link.ts` L23-83: hubConfig (env URL + per-shop key), normalizeLinkCode, callCore
- `app/api/core-link/route.ts` L54-220: GET status, POST claim+save+replay, DELETE revoke
- `app/api/core-link/credential/route.ts` L29-121: has_key only, encrypt/store, ownership check against Core
- `lib/bridge-sync.ts` L57-250, 276-404: outbox + awaiting_link when not linked + send when linked
- `app/api/bridge-sync/route.ts` L15-61: admin-only list/retry outbox
- `app/api/bookings/[id]/route.ts` L163-196: checkout triggers `syncBookingCheckedOut`
- `app/staff/settings/page.tsx` L282-430: UI เชื่อมต่อ Core (link code/key) — ไม่แสดงศัพท์เทคนิคดิบตาม checklist
- `app/api/register/route.ts` L55-170: self-register creates new shop + admin
- `prisma/schema.prisma` L56-107, L248-273: `Shop.coreCompanyId/bridgeKeyEnc`, `User.tokenVersion/terms*`, `BridgeSyncEvent`
- `prisma/migrations/` (10 โฟลเดอร์): มี migrations รวม `add_bridge_key`, `add_rate_limits`, `add_token_version`, `add_terms_consent`, `add_shops`, `tenant_isolation`

## สถานะการปรับแก้ H1–H4 (2026-12-26, local only)

ตามคำตัดสินนโยบายของเจ้าของระบบ (FNB lesson) — **ไม่ push / ไม่ deploy / ไม่ migration / ไม่แตะ prod DB**:

| รายการ | สถานะ | วันที่ | Commit | ไฟล์ที่แก้จริง |
| --- | --- | --- | --- | --- |
| **H1** ตัวแยกโหมด Standalone/Franchise จาก `coreCompanyId` ไม่ว่างทุกแบบ (เลข/ตัวอักษร เช่น `RFAABCX` / `EX-CO-01`) | `[DONE]` | 2026-12-26 | `a577037` | `00-PRODUCTS/Micro-Business-Hotel/lib/shop-mode.ts` |
| **H2** งดสร้าง/อัปเดต `BridgeSyncEvent` ใน Standalone + gate `GET/POST /api/bridge-sync` ตามโหมด + ส่ง `company_ref` แบบตัวอักษรได้ | `[DONE]` | 2026-12-26 | `a577037` | `00-PRODUCTS/Micro-Business-Hotel/lib/bridge-sync.ts`, `app/api/bridge-sync/route.ts` |
| **H3** Settings แท็บ "เชื่อมต่อ Core" แสดงโหมด/รหัสโรงแรม/ข้อความ `link code ≠ license` + ผูก `/api/core-link` รับ `core_company_id` ไม่ว่างทุกแบบ + UX Copy และ API error ภาษาคน 100% (ไม่หลุด `INVALID_LINK_CODE`, `company_id`, `outbox`, `HMAC`, `401`, `token`, `seq`, `MBS_HUB_URL`) | `[DONE]` | 2026-12-26 | `a577037` | `00-PRODUCTS/Micro-Business-Hotel/app/staff/settings/page.tsx`, `app/api/core-link/route.ts` |
| **H4** `pnpm typecheck` + `pnpm build` ผ่าน; UAT มุมมองผู้ใช้จริงบน local dev (Happy + 2 Unhappy + Screenshot) + เจ้าของตรวจภาพและยืนยันผ่านครบ 4 ข้อ | `[DONE]` | 2026-12-26 | `a577037` | `Developer-Team/dev-queue/qa-2026-12-26/evidence/*.png`, `UAT-H1-H4.md` |
| **Anti-Drift** อัปเดตเอกสารคู่โค้ดให้ตรง H1–H3 | `[DONE]` | 2026-12-26 | `a577037` | `00-PRODUCTS/Micro-Business-Hotel/README.md`, `MAINTENANCE.md` |

**ยังคงเปิดตามคำสั่งเจ้าของ:** `/register` self-registration ยังไม่ปิดในรอบนี้; รายการ MBA (ตรวจ schema/outbox ค้างบน Neon prod) ยังรอคำสั่ง/อนุมัติแยกต่างหาก

## สถานะรายงานนี้
- **Phase A:** Gap Report จัดทำแล้ว (เอกสาร) ✅ — commit `d5763a0`
- **H1–H4:** `[DONE]` สมบูรณ์ ✅ — แก้โค้ดในเครื่อง + typecheck/build + UAT local + เจ้าของตรวจภาพและยืนยันผ่านครบ 4 ข้อ (2026-12-26) · commit `a577037` (Hotel) · doc commit `8ddb02b` (MBSuite root)
- **Push:** พี่ฆังแจ้งว่า push `a577037` (Hotel) และ `8ddb02b` (MBSuite root) แล้ว (เจ้าของดำเนินการเอง)
- **Doc refresh (2026-12-26):** ปรับรายงานนี้ให้ตรงกับโค้ดล่าสุดถึง `434e5d2` (พบ commit ถัดมา: `fb79e09`, `29d9f4b`, `2a008e4`, `ab285c9`, `84b6892`, `434e5d2`) — เป็นการอัปเดตเอกสารเท่านั้น ไม่ได้ทดสอบ deployed/prod DB ใหม่ในรอบนี้
- **ยังไม่ทำในรอบนี้:** migration / แตะ prod DB / ปิด `/register` / smoke test production หลัง deploy (เจ้าของจะทำต่อ)

## Follow-up: Local security remediation (2026-12-28)

- `app/api/auth/logout/route.ts` now verifies the signed cookie claims without depending on the DB-backed `getSession()` check, increments `tokenVersion`, and only clears the cookie after that update succeeds. A failed update is surfaced instead of returning logout success.
- The initial review's concern about Hotel `app/api/auth/me/route.ts` was a code-vs-report drift: `getSession()` already checks the active user, tenant, and current `tokenVersion`. That route was not changed.
- Implementation is in the current worktree and remains uncommitted per the task's no-commit constraint. Post-change runtime replay/UAT remain pending; this addendum does not mark the task `[DONE]`.
