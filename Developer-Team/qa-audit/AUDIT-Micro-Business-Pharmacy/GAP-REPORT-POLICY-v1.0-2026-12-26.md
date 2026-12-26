# Gap Report — Policy MBA Ops/Security v1.0 (Phase A, Docs-Only)

- วันที่ตรวจ: 2026-12-26
- ผู้ตรวจ: Iceman (OpenCode, read-only audit)
- ขอบเขต: อ่านโค้ด/เอกสาร/สถานะ git เท่านั้น — ไม่แก้โค้ดแอป, ไม่ทำ migration, ไม่แตะ Production DB, ไม่ push/deploy
- Repo เป้าหมาย: `00-PRODUCTS/Micro-Business-Pharmacy` (HEAD local: `a9cbc07 docs(agents): align with root MBSuite register/license policy`)
- Production URL (อ้างอิง master): `https://micro-business-pharmacy.vercel.app/`
- แหล่งความจริงที่อ่าน: `MBSuite/AGENTS.md`, `TEST-DATA-MASTER.md`, `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md`, เอกสาร/โค้ดใน repo Pharmacy (`AGENTS.md`, `README.md`, `MAINTENANCE.md`, `proxy.ts`, `prisma/schema.prisma`, API/หน้า settings/register/login/core-link/license/bridge)

## สถานะ Git ก่อนเริ่มงาน (บังคับ)

- `00-PRODUCTS/Micro-Business-Pharmacy`: working tree clean (ไม่มีไฟล์ค้าง/uncommitted)
- `MBSuite` root repo: มี uncommitted changes จำนวนมากที่ **ไม่เกี่ยวข้องกับงานนี้** (มีไฟล์ M/D/?? ตาม `git status --short`) — ไม่ได้แตะ/ลบ/reset/commit ทับ
- หมายเหตุ: มีเอกสาร audit เดิมในโฟลเดอร์ `Developer-Team/qa-audit/AUDIT-Micro-Business-Pharmacy/` อยู่แล้ว (AUDIT/SITEMAP/UX/SECURITY/RESOLUTION ฯลฯ) — ไม่ได้แก้ไฟล์เหล่านั้น

## ผลตรวจเบื้องต้น (read-only)

- `pnpm typecheck`: ผ่าน (exit 0, ไม่มี error)
- `pnpm build`: ผ่าน (Next.js 16.4.6 production build สำเร็จ, มี route ทั้ง static/dynamic ตาม output)

## 1) ตารางแยกบริบท Standalone vs Franchise

| หัวข้อ | สถานะในโค้ด/เอกสาร (Pharmacy) | หลักฐานโค้ด | ประเมินเทียบ Policy v1.0 |
|---|---|---|---|
| สมัคร `/register` เปิดเสมอ (Standalone First) | **มี** — หน้า `/register` + `POST /api/register` สร้างร้านใหม่เสมอ | `app/register/page.tsx`, `app/api/register/route.ts` (สร้าง `Shop` + admin user + `storeName`) | ✅ สอดคล้องเจตนา "สมัครเปิดร้านเองได้เสมอ" |
| ได้ `shop_code` รูปแบบ `R+6` | **มี** — ใช้ `generateShopCode()` สร้างรหัสร้านและใช้เป็น tenant/shop code | `app/api/register/route.ts`, `lib/utils/uid` (อ้างอิง), schema `Shop.code` เป็น PK | ✅ สอดคล้อง |
| ร้านสมัครเอง = Standalone เริ่มต้น ไม่ผูก Core | **มี** — register ไม่ผูก Core; `coreCompanyId` ว่าง | `app/api/register/route.ts` (ไม่เรียก Core), `Shop.coreCompanyId` nullable | ✅ สอดคล้อง |
| ห้ามใช้ `company_id` เป็นรหัสร้าน | **ส่วนใหญ่สอดคล้อง** — tenant ใช้ shop code/session; มี legacy numeric tenant support บางจุด (ถือเป็น Core company id เดิม) | `lib/tenant-policy.ts`/core-link `isLinkableTenant` (link เฉพาะ shop code), schema `companyId` ยังใช้เป็น tenant scope ภายใน | ⚠️ ต้องระวังเอกสาร/UX ไม่ให้สื่อว่า company_id = รหัสร้าน (โค้ดแยกแนวคิดได้ระดับหนึ่ง แต่มี legacy numeric id) |
| เชื่อม Core ภายหลัง (ไม่บังคับ) | **มี** — แท็บ "เชื่อมต่อ Core" + API `/api/core-link` claim/revoke/status กับ Core Bridge | `app/staff/(workspace)/settings/page.tsx`, `app/api/core-link/route.ts`, `lib/core-link.ts` | ✅ มีช่องทางเชื่อม (แต่ดูข้อ Policy Franchise ด้านล่าง) |
| `coreCompanyId` ในโมดูล | **มี** — เก็บใน `mbs_pharmacy_shops.core_company_id` และอัปเดตเมื่อ claim สำเร็จ | `prisma/schema.prisma` (`Shop.coreCompanyId`), `app/api/core-link/route.ts` | ✅ สอดคล้องแนวคิดผูกบริษัท Core |
| ส่ง `shop_code` ให้ CORE ตอนขอ license (Standalone) | **ไม่พบ flow นี้** — ไม่มี flow ขอ license ผ่าน Core; license เป็น key ที่ใส่เองแล้วตรวจกับ MBA | `lib/license.ts`, `/staff/settings` tab License | ✅ ไม่ขัดนโยบาย Standalone (Standalone ขอ/ต่ออายุกับ MBA โดยตรงผ่าน key ที่ MBA ออก) |
| Franchise ขอ license ผ่าน CORE แล้ว CORE ขอ MBA ให้ | **ไม่พบในโมดูล Pharmacy** — Pharmacy ไม่มีหน้าที่ออก/ต่ออายุ license; มีแค่ verify key กับ MBA | `lib/license.ts` (verify only) | ⚠️ ช่องว่างเชิงระบบ: โมดูลไม่ทำ แต่ต้องพึ่ง MBA/Core process ภายนอก (ถูกต้องตามบทบาท) |
| `link_code` / Shop Affiliation Key (CORE ออกเพื่อผูกเครือ) | **มีการใช้ link code 8 ตัวใน UI/API เชื่อม Core** | `app/api/core-link/route.ts` (`normalizeLinkCode`, claim), settings tab core-link | ⚠️ ต้องแยกคำให้ชัดใน UX ว่า "รหัสเชื่อมต่อ Core" ≠ "License key" (เห็นแยกแท็บแล้ว แต่มีข้อความเสี่ยงสับสนเล็กน้อย) |
| portal=owner/staff ตอน login | **มีบังคับ** — LoginForm ส่ง `portal`; API ตรวจ `canRoleSignInToPortal` | `app/login/LoginForm.tsx`, `app/api/auth/login/route.ts`, `lib/auth/login-portal.ts` | ✅ สอดคล้อง TEST-DATA-MASTER |
| Bridge sync / outbox | **มี** — counter-sale `pharmacy.sale.paid` เขียน/ส่ง outbox; ร้านไม่ผูก Core จะ `awaiting_link` และไม่ส่ง | `lib/bridge-sync.ts`, `app/api/bridge-sync/route.ts`, `app/api/payments/*` | ✅ สอดคล้องแนว standalone/linked; ⚠️ ต้องไม่แสดงศัพท์ outbox ให้ผู้ใช้ (UI ส่วนใหญ่ไม่แสดง) |
| Franchise Push Sync (สาขา push ขึ้นกลาง) | **ไม่พบกลไกนี้ในโมดูล** — มีแต่ bridge sync อีเวนต์ขายไป Core hub | code search/bridge implementation | ⚠️ ไม่ใช่หน้าที่หลักของ Pharmacy โดยตรง แต่ Policy MBA ระบุภาพรวมระบบ; ต้องระบุเป็นช่องว่างระดับสถาปัตยกรรม (ไม่ใช่แก้ในโมดูลนี้) |

## 2) ความปลอดภัยและ Guardrails

| หัวข้อ | ผลตรวจ | หลักฐาน | ระดับ |
|---|---|---|---|
| ไม่มี `next-auth` | **ผ่าน** — ไม่พบการใช้ next-auth ในโค้ด | search/imports ไม่มี | ✅ |
| ไม่มี `middleware.ts` ใช้ `proxy.ts` | **ผ่าน** — มี `proxy.ts` ทำ UI gate + cookie clear + เขียน header `x-mbs-write` | `proxy.ts` (matcher `/owner/:path*`, `/staff/:path*`, `/login`, `/api/:path*`) | ✅ |
| Secret/bridge key ไม่รั่วใน response | **ค่อนข้างดี** — bridge key ไม่คืนค่า key, คืนแค่ `has_key`; license key เก็บเข้ารหัส at-rest; ตรวจ license ผ่าน server-side call ไป MBA | `app/api/core-link/credential/route.ts`, `lib/license.ts` (`encryptBridgeKey`/decrypt), `app/api/license/status/route.ts` | ✅/⚠️ |
| Bridge key เก็บแบบเข้ารหัส | **มี** — `Shop.bridgeKeyEnc` + เข้ารหัสด้วย `SESSION_SECRET` envelope (`v1.*`) | `prisma/schema.prisma`, `lib/bridge-credential.mjs`, credential route | ✅ |
| License key เก็บแบบเข้ารหัส | **มี** — `StoreSetting` key `licenseKey` ถูกเข้ารหัสก่อนเก็บ | `lib/license.ts` (`saveLicenseKey`/`decryptLicenseValue`) | ✅ |
| Fail-closed เมื่อ hub ไม่พร้อม (ส่ง bridge) | **ค่อนข้างปลอดภัย** — ไม่มี hub config/token จะไม่ส่ง/คิวแบบ standalone (`skip_no_hub`/`hub_not_configured`) และไม่ทำให้ flow ขายล่ม; retry ถูกจำกัด | `lib/bridge-sync.ts`, `app/api/bridge-sync/route.ts` | ✅ (สำหรับ bridge send) |
| Fail-closed เมื่อ license ไม่ valid (write actions) | **มีแนว read-only guard** — proxy ตั้ง `x-mbs-write` สำหรับ API write และ license มี `isLicenseReadOnly/licenseReadOnlyMessage`; API บางจุดคืน `license_read_only` (เช่น core-link) | `proxy.ts`, `lib/license.ts`, `app/api/core-link/route.ts` | ⚠️ ต้องยืนยัน coverage ทุก write API ว่า enforce เหมือนกันครบ (Phase A ไม่ได้ไล่ทุก route ลึก) |
| License invalid → ห้ามทำเป็นใช้งานปกติแบบเงียบ | **มี** — หน้า settings แสดงสถานะ invalid/unverified; guard มี `license_read_only` | settings page, license lib | ⚠️ ยังต้อง UAT จริงว่าผู้ใช้เห็นข้อความชัดและไม่สับสน |
| Token revocation | **มี** — `tokenVersion` ใน user/JWT check ฝั่ง session | `prisma/schema.prisma` (`User.tokenVersion`), auth/session logic (อ้างอิง AGENTS/README) | ✅ (เชิงโครงสร้าง) |
| RBAC ฝั่ง server/API | **มี** — `requireRole` อ่าน role จาก DB; proxy มี UI gate ราย path; staff pages ใช้ active-session checks | `lib/auth/rbac.ts`, `proxy.ts`, `lib/auth/active-session.ts` | ✅ |
| Rate limit | **มี** — Postgres table `mbs_pharmacy_rate_limits` + in-memory fallback | `lib/rate-limit.ts`, register/login routes | ⚠️ ดูช่องว่าง schema/migration ด้านล่าง |
| การป้องกันสมัครซ้ำ/unique | **มีบางส่วน** — email reserved/shared rules + unique violation handling; migration `20261224_users_unique_per_company_email` มีอยู่ | `app/api/register/route.ts`, migrations folder | ⚠️ ชื่อร้านซ้ำยังไม่ถูกบังคับตาม MAINTENANCE handoff note |
| ข้อมูลอ่อนไหวใน log/response | **ไม่พบการคืน secret ตรง ๆ** ใน route ที่ตรวจ; แต่ error จาก Core อาจถูกส่งกลับเป็นข้อความ | core-link route returns `res.error/body.error` บางกรณี | ⚠️ ต้อง sanitize ข้อความ upstream ให้เป็นภาษาคน |

## 3) UX Copy Audit (Settings/เชื่อมต่อ Core + error messages)

### สิ่งที่พบ (จากโค้ดจริง)

| จุด | ข้อความ/พฤติกรรม | ความเสี่ยง | ข้อเสนอแนะ (ไม่แก้โค้ดในรอบนี้) |
|---|---|---|---|
| Settings tab "เชื่อมต่อ Core" | มีคำว่า `MBS_HUB_URL / คีย์เชื่อมต่อ Core` ในข้อความเตือน unconfigured | **รั่วศัพท์เทคนิค/env var** (`MBS_HUB_URL`) ให้ผู้ใช้เห็น | เปลี่ยนเป็นข้อความคนทั่วไป เช่น "ระบบยังไม่พร้อมเชื่อมต่อ Core ในตอนนี้ กรุณาติดต่อผู้ดูแล" |
| Settings แสดงสถานะ linked | แสดง `Company ID: ...` | **ศัพท์เทคนิค** (`Company ID`) อาจสับสน/ไม่จำเป็นต่อผู้ใช้ร้าน | ซ่อน ID เทคนิค หรือแสดงเฉพาะชื่อบริษัทที่เข้าใจง่าย + รหัสร้าน |
| Settings unsupported/unconfigured | มีข้อความ "รหัสบริษัทเดิม..." / "tenant id..." ใน API response บางจุด (`link_supported=false reason`) แต่ UI ใช้ข้อความไทยค่อนข้างดี | API reason มีศัพท์เทคนิค (`tenant id`) | อย่าส่ง reason เทคนิคไป UI โดยตรง; map เป็นข้อความผู้ใช้ |
| Core-link errors | `thaiCoreError()` map code เป็นไทยได้ดีหลายกรณี แต่ fallback คืน `fallback` ดิบ หรือ "เกิดข้อผิดพลาด" | เสี่ยงข้อความดิบจาก upstream/Core หลุด (อาจมี code/ข้อความเทคนิค) | บังคับ allowlist ข้อความผู้ใช้เท่านั้น; log รายละเอียดฝั่ง server |
| Core-link API error messages | คืนข้อความเช่น `ยังไม่ได้ตั้งค่า MBS_HUB_URL / MBS_BRIDGE_TOKEN...`, `Core ปฏิเสธการเชื่อมต่อ` | มี env var และศัพท์เชิงระบบ | แยก internal message กับ user message |
| License tab | ใช้คำว่า `License`, `Tier`, `MBS.....` placeholder, แสดง ISO datetime ในวงเล็บ | คำว่า License/Tier อาจเทคนิคเล็กน้อย แต่พอรับได้; ISO datetime เป็นเทคนิค | ใช้คำไทยเสริม เช่น "สิทธิ์ใช้งาน (License)" และซ่อน ISO หากไม่จำเป็น |
| Login | ข้อความชัดเจนเรื่องรหัสร้าน/อีเมลทดสอบ; มี `เกิดข้อผิดพลาด: + errorMsg` กรณี catch | `errorMsg` จาก browser/runtime อาจหลุดอังกฤษ/เทคนิค | แสดงข้อความไทยมาตรฐาน + เก็บ detail ใน console/log เท่านั้น |
| Register | ข้อความส่วนใหญ่เป็นภาษาไทย เข้าใจง่าย | มี `code` ใน response (ไม่แสดงใน UI) | ok |
| คำที่ต้องแยกให้ชัด | แท็บแยก "เชื่อมต่อ Core" กับ "License" แล้ว | ยังไม่มีคำอธิบายสั้น ๆ ว่า "รหัสเชื่อมต่อ Core" ไม่ใช่ "License key" | เพิ่มข้อความช่วย 1 บรรทัดใต้หัวข้อทั้งสองแท็บ |

### สรุป UX Copy Audit

- **ไม่พบคำว่า `outbox/HMAC/401/token/seq` หลุดในหน้า Settings โดยตรง** (จากการค้นในไฟล์ settings page)
- **พบศัพท์เทคนิคที่หลุดจริง:** `MBS_HUB_URL` (settings UI), `Company ID` (settings UI), `tenant id` (API response reason), ข้อความ error ดิบจาก upstream/fetch อาจหลุด
- **การแยก link code vs license:** โครงสร้างแท็บแยกชัดแล้ว แต่ยังควรเพิ่มข้อความอธิบายสั้นเพื่อกันสับสนผู้ใช้จริง (ผ่านเกณฑ์ UAT ข้อ 3 ต้องทดสอบหน้าจอจริง)

## 4) Drift / ช่องว่าง & ความเสี่ยง DB

| รายการ | สิ่งที่พบ | ความเสี่ยง | สิ่งที่ต้องทำต่อ (ไม่ทำใน Phase A) |
|---|---|---|---|
| เอกสาร drift (README/MAINTENANCE) | README ระบุ migration 7 ไฟล์ แต่จริงมี 12 โฟลเดอร์ migration; MAINTENANCE บางส่วนยังบอกว่าไม่มีหน้าล็อต/ไม่มีตัดสต็อก/ไม่มีหน้าใบสั่งยา ซึ่งไม่ตรงโค้ดปัจจุบัน | ทีม/AI อ่านผิด ทำงานซ้ำหรือพลาด | **แก้แล้วใน Phase A นี้** (เฉพาะ docs) |
| Migration ใน repo vs DB จริง | มี migration ใหม่หลัง baseline (bridge_key, terms_consent, unlimited_branches, users_unique_per_company_email) — รอบนี้ไม่ได้ยืนยันบน Neon/Docker | schema drift/runtime error ถ้า DB ไม่ทัน | ให้ MBA/เจ้าของตรวจ migration status บน Neon/Docker แบบ read-only ก่อน apply ใด ๆ |
| ตาราง `mbs_pharmacy_rate_limits` | โค้ดใช้ raw SQL กับตารางนี้ แต่ไม่พบ model ใน Prisma schema และไม่เห็น migration สำหรับตารางนี้ในโฟลเดอร์ migrations | drift สูง: deploy/env ใหม่อาจไม่มีตาราง; พึ่ง fallback in-memory | ตรวจว่า Neon/Docker มีตารางจริงไหม; ถ้าใช้จริงควรเพิ่ม migration/schema source-of-truth ที่เหมาะสม (ผ่านแผนอนุมัติ) |
| RLS ไม่เปิด | เอกสารระบุชัดว่ายังไม่เปิด RLS พึ่ง companyId ในโค้ด | ความเสี่ยง tenant isolation ถ้า query พลาด | ทำตามแผน RLS/MBA policy โดยแยก phase |
| Subscription/billing | ยังไม่ implement ในแอป (มี scaffold example เท่านั้น) | ความคาดหวังผิด | ระบุในเอกสาร/roadmap ชัดเจน |
| Core-link key flow ซับซ้อน | มีทั้ง `bridgeKeyEnc` ต่อร้าน และ flow เชื่อม link code กับ Core; settings UI มีทั้ง 2 ส่วน | ผู้ใช้สับสน/ตั้งค่าผิด | ต้องมี UX copy + runbook ชัด และ UAT จริง |
| License authority boundary | โค้ด verify กับ MBA เท่านั้น (ถูกต้อง) แต่กระบวนการออก key จริงอยู่ฝั่ง MBA/owner | ถ้า MBA ไม่ออก key จะใช้งานแบบ license ไม่ได้ | ต้องอิง SOP ฝั่ง MBA |
| ข้อความ error upstream | core-link แสดง `remoteError`/fallback จาก Core ได้ | หลุดศัพท์เทคนิค/ข้อมูลภายใน | sanitize + map เป็นข้อความผู้ใช้ |
| Legacy numeric tenant IDs | ยังรองรับ/ถือว่าเป็น Core company id เดิมในบางกรณี | สับสนเรื่อง company_id vs shop_code | คง backward compat แต่ห้ามใช้คำอธิบายผิดใน UI/docs |

## สรุปสถานะ Phase A

- **Docs drift ที่แก้ในรอบนี้:** `README.md`, `MAINTENANCE.md`, `AGENTS.md` (อัปเดตให้ตรงโค้ดจริง/ยืนยันการอ้างอิง root policy) — ยังไม่ commit จนกว่าจะรันตรวจและจัดชุดไฟล์
- **Gap Report:** จัดทำไฟล์นี้ตาม 4 หัวข้อที่กำหนด
- **Code changes:** ไม่มี
- **Migration/DB/Push/Deploy:** ไม่มี

## หลักฐานคำสั่งที่ใช้ตรวจ

- `git status --short` (ทั้ง Pharmacy repo และ MBSuite root)
- `git log --oneline -5`
- อ่านไฟล์นโยบาย/เอกสาร/โค้ดด้วย `sed/find/ls`
- `pnpm typecheck` (ผ่าน)
- `pnpm build` (ผ่าน)

## คำแนะนำก่อน Phase ถัดไป (ต้องรออนุมัติ)

1. ทำ UAT จริงตามเกณฑ์ 4 ข้อ (ห้ามรายงาน "ผ่าน" ถ้าขาด) โดยเฉพาะ flow register/login portal, settings license, settings core-link
2. ให้ MBA ตรวจ migration/table บน Neon แบบ read-only: migrations 8-11 และตาราง `mbs_pharmacy_rate_limits`
3. แก้ UX copy ที่หลุดศัพท์เทคนิค (`MBS_HUB_URL`, `Company ID`, error ดิบ) ใน PR/commit แยก (Phase โค้ด) หลังได้รับอนุมัติ
4. ทบทวน coverage ของ license read-only guard บนทุก write API (audit เชิงลึก)
