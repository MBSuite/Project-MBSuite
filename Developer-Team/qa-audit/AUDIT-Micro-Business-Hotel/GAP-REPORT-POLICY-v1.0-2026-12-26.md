# GAP REPORT — Micro-Business-Hotel vs นโยบายแม่ v1.0 (Phase A)

- วันที่ตรวจ: 2026-12-26
- ผู้ตรวจ: Copilot (gpt-5.3-codex) — โหมดอ่านโค้ดจริง + ตรวจเอกสาร (Zero Guessing)
- ขอบเขตคำสั่ง: **ห้ามแก้โค้ด / ห้าม Migration / ห้ามแตะ DB / ห้าม Push/Deploy** (ทำแล้วเฉพาะอัปเดตเอกสารให้ตรงโค้ด)
- แหล่งอ้างอิงนโยบาย: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` (v1.0, 2026-12-25)
- โค้ดที่ตรวจ: `00-PRODUCTS/Micro-Business-Hotel` (commit local ล่าสุดที่เห็นใน repo: `c63b72d 2026-12-23 fix(hotel): enforce tenant-scoped image access`)

## สิ่งที่ทำในรอบนี้ (เอกสารเท่านั้น)
- อัปเดตเอกสารให้ตรงโค้ดจริง (แก้ drift): `00-PRODUCTS/Micro-Business-Hotel/README.md`, `00-PRODUCTS/Micro-Business-Hotel/MAINTENANCE.md`
  - ปรับส่วน "ยังไม่ implement" ให้สะท้อนความจริง: มีหน้า/CRUD ห้อง-จอง-แม่บ้าน และหน้าเชื่อม Core แล้ว; ช่องว่างที่เหลือคือรายงานรายได้โรงแรม, booking deposit/refund/check-in events เพิ่มเติม, และ UI retry outbox
- ไม่แก้โค้ดแอป, ไม่แตะ DB, ไม่ migration, ไม่ push/deploy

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
| Token revocation | **ผ่านฝั่ง API / มีข้อสังเกตฝั่งหน้า** — JWT มี `tokenVersion`; `requireRole()` เทียบกับ DB ทุก API call; layout ตรวจ tokenVersion/active/companyId แล้ว redirect. แต่ layout ไม่ใช้ `requireRole()` จึงการบังคับ license/read-only ฝั่งหน้าพึ่ง banner+API 403 | `lib/auth/session.ts`, `lib/auth/rbac.ts`, `app/staff/layout.tsx` |
| Role/page guard | **ผ่านระดับหน้า + API** — proxy กัน `/staff/users`, `/staff/settings` ให้ admin เท่านั้น และ rooms/bookings/housekeeping ให้ admin/cashier; API ก็ตรวจ role ซ้ำ | `proxy.ts` (`canOpenStaffPage`), แต่ละ API route เรียก `requireRole(...)` |
| DB/Role drift (schema vs code) | **พบความเสี่ยงต้องให้ MBA ตรวจบน Neon prod** — โค้ดใช้ `User.tokenVersion`, `Shop.bridgeKeyEnc`, `mbs_hotel_rate_limits` (shared rate limit), terms consent fields, bridge sync events; มี migrations ใน repo 10 ชุด แต่รอบนี้ไม่ได้ต่อ DB ตรวจของจริง | `prisma/schema.prisma`, `prisma/migrations/*` (10 folders), `lib/shared-rate-limit.ts`, `lib/auth/rbac.ts` |
| UX Copy (Settings/เชื่อมต่อ Core) | **ผ่านโดยส่วนใหญ่** — หน้า settings ใช้คำภาษาคน: "เชื่อมต่อ Core", "รหัสลิงก์", "คีย์เชื่อมต่อ", "ยังไม่เชื่อมต่อ..." ไม่มีการแสดง `company_id/outbox/HMAC/401/token/seq` ใน UI | `app/staff/settings/page.tsx`; ข้อความ error ฝั่ง API บางจุดยังมีศัพท์เทคนิคใน message (เช่น "company_id ไม่ถูกต้อง", "HUB_NOT_CONFIGURED" ใน code) แต่ไม่ถูก render ตรง ๆ เป็นศัพท์ดิบส่วนใหญ่ถูก map เป็นข้อความไทย |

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

1. **Conflict (นโยบายข้อ 1 / Phase A ข้อ 1): "ไม่เขียน outbox row เมื่อยังไม่ได้ผูก" ไม่ตรงโค้ดทุกกรณี**  
   - เมื่อ `MBS_HUB_URL` + key ถูกตั้งค่า แต่ `core_company_id` ยังว่าง (`resolveCoreCompanyId` คืน null) โค้ดจะ `create/update BridgeSyncEvent` สถานะ `awaiting_link` พร้อม `lastError` แล้วค่อย return skipped (ไม่ส่ง HTTP).  
   - ผล: ไม่ส่งข้อมูลออกจริง แต่ **มีการเขียน outbox row** ใน DB โมดูล.  
   - หลักฐาน: `lib/bridge-sync.ts` (`syncOrderPaid` ~บรรทัด 116-176, `syncBookingCheckedOut` ~บรรทัด 342-403).

2. **Drift เชิงสถาปัตยกรรม (owner intent/Service note): self-registration ยังเปิดอยู่**  
   - `/register` สร้างร้านใหม่เองได้ทันที (public) แม้ README ระบุว่าเป็น drift รอทบทวนตามเจตนาเจ้าของ 2026-12-20 ("Core/สำนักงานใหญ่ควรสร้างสาขาและออกคีย์ให้สาขา").  
   - ไม่ได้ขัดข้อความนโยบาย v1.0 โดยตรง แต่ขัดทิศทางที่บันทึกไว้และเสี่ยงปนบทบาท "สร้างสาขา" กับ Core ในอนาคต.  
   - หลักฐาน: `app/api/register/route.ts`, `app/register/page.tsx`, `README.md` หมายเหตุเจตนาเจ้าของ.

3. **Franchise gate ยังไม่แยกชัดเป็น "โหมด" ในเชิง domain flag**  
   - ระบบใช้เงื่อนไขรวม: มี hub config + มี coreCompanyId => ส่งได้; ไม่มี coreCompanyId => awaiting_link/skip. ไม่มี field/flag โหมด franchise ชัดเจน (นอกจาก `coreCompanyId` และการมี key/hub).  
   - ความเสี่ยง: การตั้ง env hub ใน standalone environment อาจทำให้เกิด outbox awaiting_link โดยไม่ตั้งใจ (เชื่อมกับ gap ข้อ 1).  
   - หลักฐาน: `lib/bridge-sync.ts`, `lib/core-link.ts`.

4. **AuthN จริงของ endpoint `/api/bridge-sync` เป็นแค่ admin session (ไม่ใช่ service token inbound)**  
   - นโยบายถามเรื่อง "fail-closed บน endpoint ที่ต้องใช้ service token" — ใน Hotel ไม่มี endpoint รับ bridge inbound จาก Core; `/api/bridge-sync` เป็น endpoint ให้ admin ร้านกดดู/ retry เอง (session+role+tenant) ซึ่งเหมาะสม แต่ควรระบุชัดในเอกสารสถาปัตยกรรมเพื่อกันสับสน.  
   - หลักฐาน: `app/api/bridge-sync/route.ts` (`requireRole("admin")`, ใช้ `getSessionCompanyId`).

5. **เอกสาร drift (แก้แล้วในรอบนี้) — เคยทำให้เข้าใจผิดเรื่องสถานะฟีเจอร์**  
   - README/MAINTENANCE เคยบอกว่าหน้า rooms/bookings/housekeeping ยังไม่มี/ยังไม่มีหน้าจอเรียกใช้ ทั้งที่โค้ดมีจริง. (แก้แล้วในรอบนี้)  
   - หลักฐานที่แก้: `00-PRODUCTS/Micro-Business-Hotel/README.md`, `MAINTENANCE.md`.

6. **ข้อสังเกตเล็ก (UX/ความชัดเจน): ข้อความ error บางจุดยังเป็นภาษาเทคนิคในโค้ด**  
   - เช่น `app/api/core-link/route.ts` มีข้อความ/รหัสอย่าง `INVALID_LINK_CODE`, `company_id ไม่ถูกต้อง` ใน response message; UI settings ส่วนใหญ่ map เป็นข้อความไทยแล้ว แต่ยังมี fallback `data?.error` บางจุด. ไม่ใช่ความลับ แต่ยังไม่ "คุยภาษาคน" 100%.  
   - หลักฐาน: `app/api/core-link/route.ts`, `app/staff/settings/page.tsx`.

### 3.3 ปัญหาทางเทคนิค / ข้อจำกัด (Technical Blockers)

1. **ไม่สามารถตรวจ Neon prod / schema จริงบน DB ได้ในรอบนี้** (no DB access, no TOTP, และคำสั่งห้ามแตะ DB) — จึงยืนยัน drift ได้แค่ระดับ repo code/migrations เทียบ schema file.
2. **ไม่สามารถยืนยัน behavior บน production Vercel/env จริง** (ห้าม deploy/login Vercel) — โดยเฉพาะค่า `MBS_HUB_URL`, `MBS_BRIDGE_TOKEN`, `MBA_LICENSE_*` ว่าตั้งแบบไหนในแต่ละ environment.
3. **ไม่มี test suite เฉพาะสำหรับ policy นี้ใน Hotel** ที่รันได้ทันทีโดยไม่ตั้ง DB/env (มี `scripts/tenant-isolation-check.mjs` แต่ต้อง `TEST_DATABASE_URL`/`BASE_URL`).
4. **Lint ของโปรเจกต์มี error เดิมค้างอยู่ (ไม่ใช่จากรอบนี้)** — `pnpm -s lint` fail ใน `db/seed.ts` (no-explicit-any) และ warning อื่น; `pnpm -s typecheck` ผ่าน. (ไม่ได้แก้เพราะเป็นโค้ดนอกขอบเขตงานเอกสารและคำสั่งห้ามแก้โค้ด)

### 3.4 ข้อเสนอแนวทางแก้ไข (Proposed Fix) — แยกงาน Hotel vs MBA

#### A) งานแก้โค้ด Hotel (ต้องรออนุมัติ/คิวงานแยก)

1. **กำหนดพฤติกรรม outbox ให้ตรงนโยบาย (สำคัญสุด)**  
   - ถ้านโยบายยืนยันว่า "Standalone ที่ยังไม่ผูก Core ต้องไม่เขียน outbox row" จริง: แก้ `lib/bridge-sync.ts` ให้เมื่อ `coreCompanyId` ยัง null **ไม่สร้าง/ไม่อัปเดต** `BridgeSyncEvent` (return skipped + awaitingLink แบบ in-memory log เท่านั้น) หรือสร้างเฉพาะเมื่ออยู่ในโหมด franchise ที่ตั้งใจเปิด.  
   - ถ้าต้องการคง replay queue: ต้องขอแก้ข้อความนโยบายให้ระบุชัดว่า "ไม่ส่งออก แต่อนุญาตคิว outbox local แบบ awaiting_link ได้เมื่อเปิดโหมดเชื่อมต่อ" (policy clarification).

2. **เพิ่ม "Franchise mode gate" ชัดเจน**  
   - เช่นเงื่อนไข `isFranchiseLinked = Boolean(coreCompanyId)` และแยก config flag ชัดเจนสำหรับ bridge-enabled environment; ป้องกันการตั้ง hub env แล้วทำให้ standalone สร้าง awaiting_link ไม่ตั้งใจ.

3. **ทบทวน self-registration (`/register`) ให้สอดคล้องเจตนาเจ้าของ**  
   - หากยืนยันว่า Core/สำนักงานใหญ่ต้องเป็นคนสร้างสาขา: ปิด/จำกัด `/register` หรือเปลี่ยนเป็น flow รับเชิญ/claim โดย Core-issued key/code เท่านั้น. (กระทบ UX/flow ต้องออกแบบก่อน)

4. **ปรับ UX copy/error mapping ให้คุยภาษาคน 100%**  
   - map error code จาก `/api/core-link` เป็นข้อความไทยกลางในหน้า settings (ไม่แสดง `company_id`/code ดิบเมื่อไม่จำเป็น).

5. **เพิ่มเอกสารสถาปัตยกรรมย่อยของ Hotel**  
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
- **ยังไม่ทำในรอบนี้:** migration / แตะ prod DB / ปิด `/register` / smoke test production หลัง deploy (เจ้าของจะทำต่อ)
