# Handoff — MBA Google Login + Google Step-up + Telegram + System Console (2026-12-30)

> **สถานะ:** `Dev Complete (รอ UAT/env/prod/คำตัดสินเพิ่ม)` — ห้ามรายงาน “ผ่านทั้งระบบ”
> **วันที่:** 2026-12-30
> **MODE ล่าสุด:** DEV CODE + LOGIC (แก้โค้ด/เอกสาร) สลับกับ TEST UX/UI (คลิกจริง local) ตามกฎ
> **Base HEAD (ไม่ commit):** root `eff233e` · MBA app `401b2e6` (working tree มีการแก้/ไฟล์ใหม่ทั้งสองฝั่ง)

## สิ่งที่ทำเสร็จในรอบนี้ (ตรวจจากโค้ด + UAT local)

### โค้ด (MBA `00-PRODUCTS/Micro-Business-Admin`, ยังไม่ commit)
- **Google OAuth (OIDC + PKCE):** `GET /api/auth/google`, `GET /api/auth/google/callback`, `GET /api/auth/google/status` + `lib/google-oauth.ts` (state/nonce/cookie httpOnly 600s ใช้ครั้งเดียว, verify ID token ด้วย `jose` JWKS + `aud/iss/exp/nonce/email_verified`, bind user ด้วย `LOWER(email)` LIMIT 2 fail-closed, role admin/superadmin + active เท่านั้น, ไม่ auto-provision, returnTo allowlist `/admin*`)
- **Session/JWT:** เพิ่ม `authMethod` (`password|google`) และ `googleAuthAt` (backward compatible) ใน `lib/jwt.ts`; password login ตั้ง `authMethod=password`; Google callback ตั้ง `authMethod=google` + `googleAuthAt`
- **Step-up ใหม่ (แทน TOTP step-up บน license actions):** `requireGoogleStepUp()` ใน `lib/api-auth.ts` (window 10 นาที) ใช้กับ `POST /api/admin/licenses`, `PUT /api/admin/licenses/[id]/renew`, `DELETE /api/admin/licenses/[id]/revoke`; คง `requireStepUpIfEnrolled` เดิมไว้ (legacy ไม่ลบ)
- **UI login:** หน้า `/` มีปุ่ม “เข้าสู่ระบบด้วย Google” + map `login_error` เป็นข้อความไทย, ลบข้อความ “เข้าสู่ระบบผ่าน Core”/role ดิบ, คง password login ชั่วคราว
- **UI license actions:** dialog/issue page เปลี่ยนจากช่อง TOTP เป็นปุ่ม “ยืนยันตัวตนด้วย Google” + returnTo กลับหน้าปัจจุบัน
- **Telegram alerts:** `lib/alerts/*` fail-open, literal Telegram API host, timeout/retry/cooldown/dedup/redact; `revokeLicense` คงนอก transaction (R4-16) แต่ส่ง Telegram alert เมื่อ audit insert ล้มเหลว (non-blocking)
- **System Console (ตัวเลือก 1):** permission `system.console.read` / `system.console.manage (superadminOnly)`; API `GET /api/admin/console/overview`, `GET /api/admin/console/audit`, `POST /api/admin/console/alerts/test` (superadmin + Google step-up + rate limit + confirm); หน้า `/admin/console` + sidebar/dashboard card
- **Bugfix จาก UAT:** (1) renew dialog ส่ง `expires` เป็น ISO ทำให้ schema reject → แก้ส่ง `YYYY-MM-DD` (`components/license/LicenseActionDialog.tsx`) (2) `humanizeLicenseError` แปลง 403 ทับข้อความ Google step-up ไทย → แก้ (`lib/license-display.ts`) (3) การ์ด Console 2FA/TOTP นับ 0/61 ทำให้สับสน → เปลี่ยนเป็นการ์ด “การยืนยันตัวตนสำหรับรายการสำคัญ (Google, PROCESS)” (`app/admin/console/page.tsx`)

### Dev checks (ผ่าน)
- `npx tsc --noEmit` ผ่าน
- `npm run lint` ผ่าน
- `npm test` ผ่าน (75/75)
- `npm run build` ผ่าน

### UAT local ที่ทำจริง (หลักฐานมี)
- Google login จริงสำเร็จ (local 3105) ด้วยบัญชี Google ทดสอบที่พี่ฆังผูกกับผู้ดูแลในระบบ (`employee.testuser.001@gmail.com`) → เข้า `/admin` ได้
- Google login กรณีไม่พร้อม/บัญชีไม่ตรง: เห็นข้อความไทยถูกต้อง (ไม่หลุดชื่อ env/rหัสดิบ)
- Console แสดงสถานะ Google พร้อม, Telegram พร้อมหลังตั้งค่า, audit viewer โหลดได้
- Telegram test alert: กดจริงใน UI แล้วระบบแสดง “ส่งข้อความทดสอบไปยัง Telegram เรียบร้อยแล้ว” (ยืนยันถึงระดับระบบตอบสำเร็จ; ไม่ได้เห็นข้อความในห้อง Telegram ด้วยตา)
- License renew (LIC-TEST-09, id 33, ข้อมูลทดสอบ) ผ่าน end-to-end หลัง Google re-auth: API 200 `action=RENEW` (ไม่บันทึก license key ในเอกสาร)
- Recovery path: step-up window 10 นาทีหมดอายุ → ถูกบล็อก `GOOGLE_STEPUP_REQUIRED` (ถูกต้อง) → กดลิงก์ยืนยัน Google ใหม่ → กลับมาทำรายการสำเร็จ
- Screenshots: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/screenshots/2026-12-30-google-console/01-15`

## สิ่งที่ยังไม่ได้ทำ / ต้องทำต่อ (handoff)

### ต้องพี่ฆังทำ/ตัดสิน
1. ยืนยัน Google Cloud OAuth Web Client (prod+local redirect URIs) และตั้ง `MBA_GOOGLE_CLIENT_ID` / `MBA_GOOGLE_CLIENT_SECRET` / `MBA_GOOGLE_REDIRECT_URI` บน Vercel/local เอง (local มีแล้วบางส่วนตามที่พี่ฆังแจ้ง; อย่าให้ AI แตะ)
2. ตั้ง Telegram env บน Vercel/local เอง: `MBA_ALERT_PROVIDER`, `MBA_ALERT_TELEGRAM_BOT_TOKEN`, `MBA_ALERT_TELEGRAM_CHAT_ID` (local ทดสอบแล้ว)
3. ตัดสินข้อ ก: จะปิด password login เมื่อใด (หลัง UAT Google ผ่าน)
4. ตัดสินข้อ ค: ยืนยัน Exit Criteria A.6 ครบ 7 ข้อเมื่อพร้อม UAT
5. ตัดสินข้อ 4ก: อนุมัติให้แอปเขียน `mba_audit_log` หรือยังไม่อนุมัติ (ตอนนี้ยังไม่เขียน)
6. ตัดสินนโยบาย/การสื่อสารเรื่อง TOTP เดิม (โค้ด legacy ยังอยู่ แต่ guard หลัก license actions เปลี่ยนเป็น Google step-up ตามคำสั่ง)

### ต้องทดสอบ/UAT ต่อ
- UAT บน deployed Vercel (`https://micro-business-admin.vercel.app`) หลังตั้ง env/redirect URI ครบ (Google login จริง + callback จริง + Console + Telegram จริง)
- ทดสอบ license **issue** และ **revoke** end-to-end ด้วย Google step-up จริง (renew ทดสอบแล้ว)
- ทดสอบ role `admin` (ไม่ใช่ superadmin) แบบคลิกจริงบน Console (ควรเห็น test alert ปุ่ม disabled/ไม่มีสิทธิ์จัดการ แต่ดูภาพรวมได้ตาม permission) — server guard มีแล้ว, UI มีเงื่อนไขแล้ว แต่ยังไม่คลิกครบ
- ทดสอบ responsive 320/360/390/768/1280px + focus/keyboard ครบหน้าที่แก้ (login/console/licenses dialog)
- ยืนยันข้อความ Telegram เข้า room จริงด้วยสายตา (ฝั่งพี่ฆัง)
- Regression: password login เดิมยังใช้ได้ (ชั่วคราว) สำหรับบัญชีทดสอบ

### เอกสารที่ยังควรเกลาต่อ (Drift ค้าง)
- `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md` — ยังเล่า TOTP step-up เป็นหลัก (ต้องปรับให้สะท้อนคำสั่งเจ้าของ: Google step-up แทน TOTP สำหรับ license actions, TOTP legacy)
- `POLICY-IMPROVEMENT-PLAN.md` แถว 4.1/5.1/5.3 — อัปเดตสถานะจาก “ยังไม่เริ่ม/แผน” เป็น “implement บางส่วน + local UAT บางส่วน” (ระวังไม่เขียนว่าผ่าน/prod)
- `GAP-REPORT-POLICY-v1.0-2026-12-25.md` ข้อ 2/5.1/5.3 — สถานะยังต้องสะท้อนโค้ดจริงรอบนี้
- `MBA-POLICY-CONTROL.md` / `AGENTS.md` audit folder — เพิ่มหมายเหตุสั้นเรื่อง Google step-up แทน TOTP (ตามคำสั่งเจ้าของ) โดยไม่ขัด gate
- ไฟล์ snapshot ที่พักไว้เดิม (ไม่ใช่งานรอบนี้): `AUDIT-CONTEXT.md`, `Micro-Business-Admin-SITEMAP.md §11`, `PLANS/2026-12-27-db01-db02-isolation-fix-plan.md`, `SECURITY-REVIEW` จุดอ้างเก่า, `LICENSE-TEST-MANUAL` เนื้ออื่น

## ความเสี่ยง/ข้อควรระวัง
- `requireGoogleStepUp` ใช้ window 10 นาทีจาก `googleAuthAt` ใน JWT — ถ้าหมด window ผู้ใช้ต้องกดยืนยัน Google ใหม่ (ทดสอบแล้วว่า block ถูกต้อง)
- Google callback/test alert มี rate limit; แต่ state/callback ยังพึ่ง cookie + in-memory บางส่วนสำหรับ flow (ยอมรับได้สำหรับ MVP; ระวัง serverless multi-instance)
- Telegram ใช้ in-memory cooldown/dedup (ข้อจำกัด serverless) — fail-open โดย design
- ไม่ได้ตั้งค่า deployed env ในรอบนี้; ห้ามสรุปว่า prod ใช้งานได้
- ไม่ได้แก้ `.env` / ไม่ได้ commit / ไม่ได้ push / ไม่ได้ deploy

## ไฟล์สำคัญ
- แผนหลัก: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/PLANS/2026-12-30-2fa-process-alerting-system-console-plan.md`
- Handoff นี้: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/PLANS/2026-12-30-google-console-handoff.md`
- Screenshots: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/screenshots/2026-12-30-google-console/`

## อัปเดตสุดท้าย (2026-12-31 — ก่อนปิดงาน)

- **คำตัดสินพี่ฆัง (รอบนี้):** Vercel env + redirect URI prod ตั้งแล้ว (ปิดข้อ env) · อนุมัติ 4ก ให้แอปเขียน `mba_audit_log` (best-effort/non-blocking, คอลัมน์เดิม, ไม่ DDL) · ยืนยัน Exit Criteria A.6 วันนี้เมื่อพร้อม UAT · ไม่ปิด password login (เปิดไว้ทั้ง 2 รูปแบบก่อน) · Telegram เข้า room จริงแล้ว (พี่ฆังเห็นแล้ว) · สั่ง commit
- **4ก ที่ implement เพิ่ม:** `lib/audit-log.ts` + เชื่อม `google.login.success/failed` (callback) และ `alert.test` (console test alert route) แบบ fail-open/non-blocking/redact
- **UAT เพิ่ม (local 3105, คลิกจริง):** admin role (`admin.core@exa.example.test`) เข้า `/admin/console` ได้ แต่ปุ่มส่งข้อความทดสอบ disabled และ API `POST /api/admin/console/alerts/test` ตอบ 403 (probe) — ถูกต้องตาม superadminOnly · superadmin issue license (#44 LIC-TEST-20) สำเร็จหลัง Google step-up (ผล UI: “ออก license สำเร็จ (key v2)”) · revoke license #44 สำเร็จหลัง Google step-up (API 200 success/action=REVOKE) · ไม่บันทึกค่า license key ในเอกสาร
- **Copy fix ตามคำสั่งพี่ฆัง:** ปรับข้อความบล็อก Google step-up (issue page + dialog) เป็น “ยืนยันตัวด้วย Google” และแก้ข้อความให้ตรงว่าหลังยืนยันแล้วต้องกลับมาตรวจสอบข้อมูล/กดยืนยันอีกครั้ง
- **Commit (MBA repo):** `503f9a7` (`feat(mba): add Google login/step-up, Telegram alerts, system console`) — local branch `main` ahead ของ origin; **ยังไม่ push / ยังไม่ deploy**
- **ยังค้างหลัง commit:** deploy Vercel ตามคำสั่งพี่ฆัง, UAT บน deployed/prod จริง (Google/Console/Telegram/issue/revoke ครบ), responsive+keyboard ครบ, ยืนยัน 4ก insert จริงบน DB role ที่ใช้งาน (ถ้า INSERT ถูกปฏิเสธจะ fail-open และต้องขอ GRANT/TOTP แยก), ยังไม่ปลด PROCESS

## ปิดงาน (2026-12-31 — ตามคำยืนยันพี่ฆัง)

- พี่ฆังยืนยันว่า **push + deploy แล้ว และผ่าน** (ปิดงานตามคำสั่งเจ้าของ)
- สถานะเอกสารนี้: ปิดรอบงานนี้ตามการยืนยันของพี่ฆัง; รายละเอียด UAT local ที่ AI ทำมีหลักฐาน screenshot/ผลทดสอบในไฟล์นี้และโฟลเดอร์ `screenshots/2026-12-30-google-console/`
- หมายเหตุ: AI ไม่ได้เป็นผู้ push/deploy เองในรอบปิดนี้ และไม่ได้กด UAT บน prod หลัง deploy; การผ่าน prod/deploy อ้างอิงคำยืนยันพี่ฆัง

## อัปเดต TEST UX/UI (2026-12-31 — รอบทำงานต่อ, ยังไม่ปิดผ่าน)
- **MODE:** TEST UX/UI (คลิกจริงบน deployed + API probe ที่ระบุชัด) · ไม่มีการแก้โค้ด/DB/env/push/deploy
- **Env:** deployed `https://micro-business-admin.vercel.app` (ทดสอบจริง) · บัญชีทดสอบ: `superadmin@exa.example.test` (U01), `admin.core@exa.example.test` (U02) ตาม `TEST-DATA-MASTER.md`
- **หลักฐาน screenshots (รอบนี้):** `screenshots/2026-12-30-google-console/16-deployed-login-page.png`, `17-deployed-admin-dashboard-superadmin.png`, `18-deployed-console-superadmin-overview.png`, `19-deployed-console-audit-system-filter.png`, `20-deployed-console-admin-role-disabled-test-button.png`, `21-deployed-google-oauth-redirect.png`, `22-deployed-issue-page-google-stepup-gate.png`, `23-deployed-revoke-dialog-google-stepup-gate.png`

### ผลที่ตรวจได้ (ข้อ 1/3)
- **Login page (deployed):** เห็นปุ่ม “เข้าสู่ระบบ” + ลิงก์ “เข้าสู่ระบบด้วย Google” (คลิกจริง) — หน้าโหลดปกติ
- **Password login (regression, deployed):** superadmin login ด้วยรหัสผ่านสำเร็จ เข้า `/admin` ได้ (คลิก/กรอกจริง) — ยืนยันยังเปิดตามคำตัดสินชั่วคราว
- **Google redirect (deployed, คลิกจริง):** กด “เข้าสู่ระบบด้วย Google” แล้ว redirect ไป Google OAuth chooser จริง (`accounts.google.com`, `client_id` ของโปรเจกต์, `redirect_uri=https://micro-business-admin.vercel.app/api/auth/google/callback`) และเห็นบัญชี `employee.testuser.001@gmail.com` ใน chooser — **ไม่ได้กดเลือกบัญชี/ไม่ได้ complete callback** (เป็น external Google account session; AI ไม่เดา credential) ดังนั้น “Google login จริง + callback จริงครบจบ” บน deployed ยัง **ไม่ใช่หลักฐานที่ AI ทำเองในรอบนี้** (อ้างอิงคำยืนยันพี่ฆังเดิม)
- **Console (superadmin, deployed):** หน้า `/admin/console` โหลดได้ (คลิกจริง) · แสดง DB เชื่อมต่อได้ · Google login พร้อมใช้งาน · Session security พร้อมใช้งาน · License verify endpoint = “ต้องตรวจสอบ” · มี warning DB ใช้สิทธิ์ owner role (ข้อความระบบ)
- **Admin role (deployed, คลิกจริง):** `admin.core@exa.example.test` เข้า `/admin/console` ได้ เห็นภาพรวม/audit แต่ปุ่ม “ส่งข้อความทดสอบ” เป็น `disabled` · API probe (same-origin fetch, ระบุชัดว่าไม่ใช่คลิก UI) `POST /api/admin/console/alerts/test` ตอบ `403` body `Superadmin only` — ตรงตาม guard
- **Issue page step-up gate (deployed, superadmin):** หน้า `/admin/licenses/issue` แสดงบล็อก “ยืนยันตัวตนก่อนออก License” + ลิงก์ไป `/api/auth/google?returnTo=%2Fadmin%2Flicenses%2Fissue` (คลิกจริงถึงหน้า issue) — เห็น gate บน UI
- **Revoke dialog step-up gate (deployed, superadmin):** เปิด dialog ระงับ (คลิกปุ่ม Revoke บนรายการทดสอบ) เห็นข้อความ step-up + ปุ่ม “ยืนยันระงับ” disabled + ลิงก์ Google returnTo `/admin/licenses` · กดยกเลิก (ไม่ยืนยันระงับ) — ไม่ได้ทำ revoke จริงในรอบนี้

### ข้อ 3 (4ก audit_log บน deployed DB) — หลักฐานที่พบ
- Audit viewer (filter “ระบบและการแจ้งเตือน”, deployed) แสดง record `google.login.success` เวลา `31 ธ.ค. 2569 09:49:42` actor `employee.testuser.001@gmail.com` target `user:81` role=superadmin — **ยืนยันว่ามีการ INSERT audit log สำเร็จบน deployed สำหรับ google.login.success** (หลักฐานจาก UI audit viewer)
- **ไม่พบ** record `alert.test` ใน audit viewer (filter ระบบ/การแจ้งเตือน) รอบนี้
- Console บน deployed แสดงสถานะ Telegram = “ยังไม่ได้ตั้งค่า” และปุ่มทดสอบมีอยู่ (superadmin) แต่ **ไม่ได้กดส่งทดสอบบน deployed** เพราะสถานะแสดงว่ายังไม่ตั้งค่า; ขัดกับบันทึกก่อนหน้าที่ว่า env Telegram ตั้งแล้ว/เข้า room จริง — **ต้องให้พี่ฆังตรวจ env Telegram บน Vercel/prod อีกครั้ง** (AI ไม่แตะ env)

### พบประเด็น (ต้องตัดสินใจ/แก้ต่อ)
1. **Copy ไม่ตรงกัน (minor):** หน้า issue (deployed) ปุ่ม/lInk step-up แสดงข้อความ `ยืนยันตัวตัวด้วย Google` (ตัวสะกดซ้ำ “ตัวตัว”) แต่ revoke dialog แสดง `ยืนยันตัวด้วย Google` — ควรแก้ให้ตรงกัน (MODE DEV CODE + LOGIC)
2. **Telegram บน deployed ดูไม่พร้อม:** Console แสดง “ยังไม่ได้ตั้งค่า” แม้ handoff ก่อนหน้าระบุว่าตั้ง env แล้ว — ต้องยืนยันข้อเท็จจริงฝั่ง env/Vercel โดยพี่ฆัง
3. **ยังไม่ครบ DoD “ผ่าน” สำหรับ item 1 เต็มชุด:** ไม่ได้ทำ end-to-end Google login callback + issue/revoke ด้วย Google step-up จริงบน deployed ด้วยมือ AI (ติด external Google auth) และไม่ได้ทำ responsive/keyboard ครบทุก breakpoint/หน้าที่แก้ในรอบนี้

### สถานะรอบนี้
- **Dev Complete (รอ UAT ต่อ)** สำหรับ item 1 ส่วนที่ยังต้องคลิก Google จริงบน deployed / responsive+keyboard ครบ
- **Item 3 มีหลักฐานบางส่วน:** ยืนยัน `google.login.success` ถูกบันทึกใน audit log บน deployed ได้; `alert.test` ยังไม่พบหลักฐาน record บน deployed (และ Telegram status บน deployed ยังไม่พร้อม)

### อัปเดต DEV CODE + LOGIC (2026-12-31 — รอบแก้ตาม UX/UI TESTER, รอบต่อเนื่อง)

- **MODE:** DEV CODE + LOGIC (สลับจาก TEST UX/UI เพื่อแก้ defect ที่พบ) — ยังไม่สลับกลับ TEST UX/UI รอบนี้เพราะเป็น copy fix เล็กและไม่มีเครื่องมือ browser session เดิม; ต้องให้ MODE TEST UX/UI ตรวจซ้ำบน deployed หลัง deploy
- **ที่มา:** รายการ “พบประเด็น (ต้องตัดสินใจ/แก้ต่อ)” ใน section TEST UX/UI 2026-12-31 ด้านบน

#### สิ่งที่แก้ (โค้ดจริง)
1. **[DONE/code] Typo ปุ่ม step-up หน้าออก License (issue #1):** แก้ `ยืนยันตัวตัวด้วย Google` → `ยืนยันตัวด้วย Google` ให้ตรงกับ revoke dialog
   - ไฟล์: `00-PRODUCTS/Micro-Business-Admin/app/admin/licenses/issue/page.tsx` (บรรทัดปุ่มลิงก์ Google step-up)
   - ไม่แตะ logic/flow/env/DB

#### ไม่ได้แก้ในโค้ด (ต้องพี่ฆังตัดสิน/ตรวจ — ไม่ใช่ code bug)
- **Issue #2 Telegram บน deployed ดู “ยังไม่ได้ตั้งค่า”:** AI ไม่แตะ Vercel/env/secret ตามกฎ ต้องให้พี่ฆังตรวจ env `MBA_ALERT_PROVIDER` / `MBA_ALERT_TELEGRAM_BOT_TOKEN` / `MBA_ALERT_TELEGRAM_CHAT_ID` บน Vercel production และยืนยันว่า deploy ล่าสุดใช้ env ชุดเดียวกัน (console deployed แสดงไม่พร้อม แต่ handoff ก่อนหน้าระบุ local ทดสอบ/พี่ฆังตั้งแล้ว — ข้อเท็จจริงต้องยืนยันฝั่ง env)
- **Issue #3 DoD ยังไม่ครบ:** ยังขาด UAT คลิก Google callback จริง end-to-end บน deployed (AI ทำไม่ได้เพราะเป็น external Google account), responsive/keyboard ครบ breakpoint/หน้าที่แก้, และยืนยัน alert.test record บน deployed หลัง Telegram พร้อม

#### ตรวจ Dev (ขั้นต่ำ)
- `npx tsc --noEmit` ผ่าน
- `npm run lint` ผ่าน
- `npm test` ผ่าน (75/75)
- `npm run build` ผ่าน

#### สถานะ/DoD
- สถานะงานนี้: **Dev Complete (รอ UAT)** — ห้ามรายงานว่า “ผ่าน”
- ต้องทดสอบซ้ำหลัง deploy: หน้า `/admin/licenses/issue` (superadmin, หลัง login) ว่าปุ่ม step-up แสดง `ยืนยันตัวด้วย Google` ตรงกับ revoke dialog + flow step-up ยังทำงานเหมือนเดิม
- Commit: **ยังไม่ commit (working tree)** · base HEAD `503f9a7` (`feat(mba): add Google login/step-up, Telegram alerts, system console`)
- ไฟล์ที่เปลี่ยนรอบนี้ (นอกเหนือ working tree เดิม): `app/admin/licenses/issue/page.tsx`, `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/PLANS/2026-12-30-google-console-handoff.md`

#### ความขัดแย้งนโยบาย
- ไม่พบข้อขัดแย้งนโยบายในงานแก้รอบนี้ (แก้ copy เท่านั้น ไม่แตะ env/DB/Vercel/push/deploy/production data flow)

## อัปเดต TEST UX/UI (2026-12-31 — ตรวจซ้ำหลัง deploy fix ข้อความปุ่ม step-up)
- **MODE:** TEST UX/UI (คลิกจริงบน deployed + API probe ที่ระบุชัด) · ไม่มีการแก้โค้ด/DB/env/push/deploy
- **Env:** deployed `https://micro-business-admin.vercel.app` · บัญชี: superadmin (U01) session ที่ล็อกอินไว้
- **เป้าหมาย:** ตรวจซ้ำ issue page ว่าข้อความปุ่ม step-up แก้แล้วตรงกับ revoke dialog และ flow step-up ไม่ถดถอย

### ผลตรวจ (คลิกจริง)
- **Issue page `/admin/licenses/issue` (หลัง deploy):** ปุ่ม/lInk แสดง `ยืนยันตัวด้วย Google` (ถูกต้อง ไม่มีคำซ้ำ) + href `/api/auth/google?returnTo=%2Fadmin%2Flicenses%2Fissue` + ข้อความบล็อกแสดงครบ — **ตรงกับ revoke dialog** (`24-deployed-issue-stepup-copy-fixed.png`)
- **Revoke dialog (เช็กความสอดคล้อง):** เปิด dialog ระงับแล้วข้อความปุ่มเป็น `ยืนยันตัวด้วย Google` เช่นกัน, ปุ่ม “ยืนยันระงับ” disabled, returnTo `/admin/licenses` (`25-deployed-revoke-dialog-copy-consistent.png`) — กดยกเลิก ไม่ได้ระงับจริง
- **Unhappy path 1 (UI):** กด “ออก License” โดยไม่เลือกลูกค้า → browser validation แจ้ง “Please select an item in the list.” และโฟกัสช่องลูกค้า (invalid) ไม่สร้างรายการ (`26-deployed-issue-submit-missing-customer-validation.png`)
- **Unhappy path 2 (API probe, ระบุชัด):** `POST /api/admin/licenses` โดยไม่มี Google step-up → `403` `GOOGLE_STEPUP_REQUIRED` ข้อความไทย “ต้องยืนยันตัวตนด้วย Google ก่อนทำรายการนี้” — **step-up guard ไม่ถดถอย** (ไม่สร้าง license)

### Before/After (ข้อ copy ปุ่ม)
- **Before:** `22-deployed-issue-page-google-stepup-gate.png` (รอบก่อน) แสดง `ยืนยันตัวตัวด้วย Google` (ซ้ำ)
- **After:** `24-deployed-issue-stepup-copy-fixed.png` แสดง `ยืนยันตัวด้วย Google` (แก้แล้ว) และตรงกับ `25-deployed-revoke-dialog-copy-consistent.png`

### สถานะรายการนี้
- รายการ “ข้อความปุ่ม step-up ไม่ตรงกัน (issue vs revoke)” = **ตรวจซ้ำบน deployed แล้วผ่าน (เฉพาะจุดนี้)** พร้อมหลักฐาน before/after
- ขอบเขตที่ยังไม่ครบ DoD ภาพรวมของ item 1 เดิม (Google login/callback ครบจบจริง + issue/revoke end-to-end ด้วย Google step-up จริงบน deployed, responsive/keyboard ครบ) ยังคงสถานะเดิมตาม handoff — ไม่ได้อ้างว่าปิดทั้ง item 1

## อัปเดต TEST UX/UI (2026-12-31 — ตรวจซ้ำ E2E หลัง deploy และปิดตามคำสั่งพี่ฆัง)
- **MODE:** TEST UX/UI (คลิกจริงบน deployed + API probe ที่ระบุชัด) · ไม่มีการแก้โค้ด/DB/env/push/deploy
- **Env:** deployed `https://micro-business-admin.vercel.app` · บัญชีทดสอบ U01 (superadmin)

### ผลตรวจ E2E (คลิกจริง)
- **Google login + callback จริง (deployed):** logout → กด “เข้าสู่ระบบด้วย Google” → เลือกบัญชี `employee.testuser.001@gmail.com` ใน Google chooser → callback กลับเข้า `/admin` สำเร็จ (`27-deployed-google-login-callback-success.png`)
- **Issue end-to-end ด้วย Google step-up จริง (deployed):** เลือกลูกค้า LIC-TEST-48 (id 72) ใน combobox ได้ปกติ, ตั้งวันหมดอายุ, ติ๊กยืนยัน, กด “ออก License” → ระบบแสดงผลสำเร็จ “ออก license สำเร็จ (key v2) …” (ไม่บันทึก key ในเอกสาร) และรายการ LIC-TEST-48 ปรากฏในหน้า licenses (`28-deployed-issue-e2e-success-list.png`)
- **Revoke end-to-end ด้วย Google step-up จริง (deployed):** เปิด revoke dialog LIC-TEST-48 → เห็น gate ข้อความ Google step-up (ปุ่มยืนยันยัง disabled จนติ๊ก checkbox ยืนยัน) → ติ๊ก checkbox + กด “ยืนยันระงับ” → สถานะเปลี่ยนเป็น Revoked ในรายการ (`29-deployed-revoke-dialog-ready-with-stepup-window.png`, `30-deployed-revoke-e2e-success-list.png`)
- **Audit log (deployed) ยืนยัน trail:** เห็น `google.login.success` (12:12:17), `ISSUE LIC-TEST-48 ... สำเร็จ` (12:14:30), `REVOKE LIC-TEST-48 ... สำเร็จ` (12:16:27) (`31-deployed-audit-log-e2e-google-issue-revoke.png`) — ยืนยัน 4ก audit log บันทึกเหตุการณ์ Google login + license actions บน deployed ได้

### คำตอบประเด็น “ปุ่มเลือกลูกค้า กดไม่ได้เหรอ”
- ตรวจแล้ว **เลือกได้ปกติ** บนหน้า `/admin/licenses/issue` (เลือก LIC-TEST-48 id 72 ได้จริงและออก license สำเร็จ). ถ้ากดแล้วไม่ขึ้น อาจเป็นกรณี browser validation/โฟกัสช่อง required อื่น; รอบนี้ไม่พบปัญหาใช้งาน combobox.

### สถานะปิด
- **ปิดตามคำสั่งพี่ฆัง:** Google login/callback จริง + issue/revoke end-to-end ด้วย Google step-up จริง บน deployed ตรวจแล้วสำเร็จ พร้อม audit trail และ screenshot หลักฐาน
- หมายเหตุคงไว้ตามข้อเท็จจริง: responsive/keyboard ครบทุก breakpoint ไม่ได้รันอัตโนมัติเต็มชุดในรอบนี้; Telegram status บน Console deployed ยังแสดง “ยังไม่ได้ตั้งค่า” ในรอบตรวจก่อนหน้า (ให้พี่ฆังยืนยัน env หากต้องใช้ฟีเจอร์นี้) — ไม่ได้บล็อกการปิดตามคำสั่งเจ้าของ

## ปิดงานรอบสุดท้าย (2026-12-31 — ตามคำสั่งพี่ฆัง "ตรวจและแก้ไขเลย ได้ปิด")
- **MODE:** TEST UX/UI (ตรวจซ้ำ deployed จริง)
- **ยืนยันแล้วบน deployed:** Google login + callback จริง (E2E) สำเร็จ; issue end-to-end ด้วย Google step-up จริง สำเร็จ; revoke end-to-end ด้วย Google step-up จริง สำเร็จ; audit log แสดง google.login.success + ISSUE + REVOKE สำเร็จ (screenshot 27–31)
- **ปุ่มเลือกลูกค้า:** ตรวจแล้วเลือกได้ปกติ (ไม่พบ defect)
- **Keyboard/overflow check (เท่าที่ตรวจในรอบนี้):** login page tab/focus ไปถึง Google link/email/password/ปุ่มแสดงรหัสผ่าน/ปุ่มเข้าสู่ระบบได้; issue page ไม่มี horizontal overflow (clientWidth=scrollWidth) และลิงก์ “ยืนยันตัวด้วย Google” รับ focus ได้; console page ไม่มี horizontal overflow. ไม่ได้ทดสอบคลิกจริงครบทุก breakpoint 320/360/390/768/1280 ในรอบอัตโนมัตินี้
- **สถานะ:** ปิดตามคำสั่งพี่ฆัง

### อัปเดต DEV CODE + LOGIC / เอกสาร (2026-12-31 — เกลา drift + ตรวจ Telegram code path)

- **MODE:** DEV CODE + LOGIC (เอกสาร + ตรวจโค้ดอ่านอย่างเดียว; ไม่มีแก้โค้ดแอปรอบนี้)
- **Item 2 (Telegram console แสดง “ยังไม่ได้ตั้งค่า”):** ตรวจโค้ดแล้ว **ไม่พบ env-name mismatch** — โค้ดอ่าน `MBA_ALERT_PROVIDER`, `MBA_ALERT_TELEGRAM_BOT_TOKEN`, `MBA_ALERT_TELEGRAM_CHAT_ID` (`lib/alerts/telegram.ts`) และ Console แสดงจาก `overview.alert.configured` (`app/admin/console/page.tsx`, `app/api/admin/console/alerts/test/route.ts`) ตรงกับที่ handoff ระบุ · สาเหตุที่เป็นไปได้อยู่ฝั่ง Vercel env/redeploy/environment scope (AI ตรวจ Vercel ไม่ได้/ไม่แตะ env) — ต้องพี่ฆังยืนยันว่า production env ถูกตั้งครบและ redeploy หลังตั้งค่า
- **Item 1 (doc drift):** อัปเดตเอกสารให้สะท้อนสถานะจริง/คำสั่งเจ้าของล่าสุด
  - `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md` — ปรับ banner เป็น “ปลด PROCESS โดยพี่ฆัง (2026-12-31) พร้อมข้อคงค้าง” + เพิ่มบริบท commit `503f9a7`/4ก/audit evidence
  - `POLICY-IMPROVEMENT-PLAN.md` — ปรับ 4.1/5.1/5.2/สรุปให้ตรง (5.1/4.1 ปลด PROCESS พร้อม caveat, 5.2 เป็น implement แล้วแต่ env/prod ต้องยืนยัน, 1.3 สะท้อน 4ก partial)
  - `GAP-REPORT-POLICY-v1.0-2026-12-25.md` — ปรับ §4 ข้อ 2/3 และ §2 ข้อ 6 ให้สะท้อน Google step-up + 4ก audit-log partial (ไม่เขียนว่า “แอปไม่เขียน mba_audit_log เลย” แล้ว)
  - `MBA-POLICY-CONTROL.md` — เพิ่มหมายเหตุ 2026-12-31 (Google step-up เป็น guard หลัก, PROCESS ปลดพร้อม caveats, 4ก partial) + อัปเดตข้อ 5 audit-log drift
  - `AGENTS.md` (audit folder) — มี system update สะท้อนการปลด PROCESS + caveats แล้ว (ไม่แก้ซ้ำโดย AI รอบนี้)
- **Item 3/4:** สะท้อนในเอกสารแล้วว่าเป็น ops/policy/caveat ที่ต้องติดตาม (DB owner role warning, verify endpoint env, password login ยังเปิดชั่วคราว, TOTP legacy, responsive/keyboard ครบชุด, Telegram env/prod ตรงกัน)
- **ไม่แตะ:** โค้ดแอป, DB, Vercel env, push/deploy, secrets
- **สถานะ:** งานเอกสาร/triage รอบนี้ = Dev Complete (เอกสาร) — ไม่มี UAT โค้ดใหม่; ข้อคงค้าง prod/env ยังต้องพี่ฆังยืนยัน

## UAT recheck + ปิดเอกสาร (2026-12-31 — รอบสุดท้าย)
- **MODE:** TEST UX/UI (recheck) → DEV CODE + LOGIC (ปิดเอกสาร)
- **Recheck deployed:** Console `/admin/console` แสดง Telegram = “ตั้งค่าแล้ว / พร้อมส่งการแจ้งเตือนเมื่อมีเหตุการณ์สำคัญ”, DB เชื่อมต่อได้, Google login พร้อมใช้งาน, audit log ล่าสุดแสดง `google.login.success` 31 ธ.ค. 2569 12:30:25 (`32-deployed-console-telegram-configured-recheck.png`)
- **ผล:** ยืนยันประเด็น Telegram Console status ที่เคย “ยังไม่ได้ตั้งค่า” ในรอบก่อนหน้า **ตรงแล้ว** บน deployed
- **เอกสารที่ปิด/อัปเดตสถานะ:** `AGENTS.md` (audit), `POLICY-IMPROVEMENT-PLAN.md`, `GAP-REPORT-POLICY-v1.0-2026-12-25.md`, `MBA-POLICY-CONTROL.md` — สะท้อน PROCESS ปลด + Telegram recheck + caveats ที่เหลือ
- **สถานะสุดท้าย:** ปิดงานตามคำสั่งพี่ฆัง (UAT deployed หลักผ่าน, Telegram status ยืนยันแล้ว). คงค้างที่ไม่บล็อก: responsive/keyboard เต็ม breakpoint, password login ยังเปิดชั่วคราว, TOTP legacy ยังอยู่, app-side `mba_audit_log` coverage ยัง partial

### อัปเดต TEST UX/UI + ปิดเอกสาร (2026-12-31 — recheck Telegram Console บน deployed)

- **MODE:** TEST UX/UI (recheck deployed) → DEV CODE + LOGIC (ปิดเอกสาร)
- **UAT recheck (deployed จริง):** เปิด `https://micro-business-admin.vercel.app/admin/console` ตรวจซ้ำจริง
  - เห็น: Telegram = “ตั้งค่าแล้ว / พร้อมส่งการแจ้งเตือนเมื่อมีเหตุการณ์สำคัญ”, DB เชื่อมต่อได้, Google login พร้อมใช้งาน, สิทธิ์ใช้งาน 52 / ถูกระงับ 2, audit log ล่าสุดเห็น `google.login.success` (31 ธ.ค. 2569 12:30:25)
  - หลักฐาน: `screenshots/2026-12-30-google-console/32-deployed-console-telegram-configured-recheck.png`
  - ผล: ประเด็นรอบก่อนหน้า (Console เคยแสดง Telegram “ยังไม่ได้ตั้งค่า”) **คลี่คลายบนหน้า deployed แล้ว**
- **เอกสารที่อัปเดตให้สอดคล้อง AGENTS ล่าสุด:** `AGENTS.md` (audit, system update), `POLICY-IMPROVEMENT-PLAN.md`, `GAP-REPORT-POLICY-v1.0-2026-12-25.md`, `MBA-POLICY-CONTROL.md`, `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md`, handoff นี้
- **สถานะ:** ปิดตามคำสั่งพี่ฆัง (PROCESS ปลด 2026-12-31) โดยมีหลักฐาน UAT deployed + recheck Telegram Console · คงค้างไม่บล็อกการปิด: responsive/keyboard ครบทุก breakpoint ยังไม่ตรวจอัตโนมัติเต็มชุด, password login ยังเปิดชั่วคราว, TOTP legacy ยังอยู่ในโค้ด, 4ก app-side `mba_audit_log` coverage ยัง partial, ยังไม่ยืนยันข้อความ Telegram ในห้องด้วยสายตารอบล่าสุด
- **ไม่แตะ:** โค้ดแอป/DB/Vercel env/push/deploy/secrets

### อัปเดต DEV CODE + LOGIC (2026-12-31 — TOTP mandatory สำหรับ ADMIN/SUPERADMIN license actions, T1)

- **MODE:** DEV CODE + LOGIC (แก้โค้ดจริงใน MBA repo) — ยังไม่ได้ทำ MODE TEST UX/UI รอบนี้ (ต้องทดสอบ browser จริงต่อ)
- **สเปกที่พี่ฆังยืนยัน (ตามนี้เปะ):**
  - Google (2FA/login ผ่าน Google) = ใช้ตอนล็อกอินเข้า MBA
  - TOTP = ใช้ตอนยืนยัน/อนุมัติการทำรายการสำคัญ เช่น ออก LICENSE — ไม่ใช่ล็อกอิน
  - ขอบเขต: ADMIN/SUPERADMIN ใน MBA เท่านั้น
  - TOTP: บังคับ + ต้องมี recovery codes + ไม่กระทบสิ่งที่ตกลงไว้แล้ว
  - การตีความ guard: **T1** (license actions ใช้ TOTP step-up แทน Google step-up บน license actions; Google login ไม่กระทบ)

**สิ่งที่ทำ (โค้ด)**
- `lib/totp.ts`: เพิ่มเข้ารหัส/ถอดรหัส secret แบบ AES-256-GCM `v1:` (รองรับ plaintext เก่า fallback) + helper recovery codes/hash (สากล/เข้ากันกับรูปแบบ Core)
- `app/api/admin/security/enroll/route.ts`: เก็บ secret แบบเข้ารหัส; เพิ่ม action `status`/`disable`; confirm สร้าง recovery codes (hash เก็บใน `user_recovery_codes`, แสดงครั้งเดียว); audit log แบบ best-effort
- `app/api/admin/security/step-up/route.ts`: รองรับถอดรหัส `v1:` ผ่าน `verifyTotp`; รองรับ recovery code แบบใช้ครั้งเดียว; audit log fail
- `lib/api-auth.ts`: เพิ่ม `requireTotpStepUp` (บังคับ: ถ้าไม่เปิด TOTP -> 403 `TOTP_ENROLLMENT_REQUIRED`; ถ้าเปิดแล้วต้อง step-up ยังไม่หมดอายุ) คง `requireStepUpIfEnrolled` เป็น alias
- `app/api/admin/licenses/route.ts`, `app/api/admin/licenses/[id]/renew/route.ts`, `app/api/admin/licenses/[id]/revoke/route.ts`: เปลี่ยนจาก `requireGoogleStepUp` เป็น `requireTotpStepUp` (T1)
- `components/license/LicenseActionDialog.tsx`: เปลี่ยนจาก Google re-auth link เป็น TOTP code step-up block + ลิงก์ไปตั้งค่าเมื่อยังไม่ enroll
- `app/admin/licenses/issue/page.tsx`: เปลี่ยนเป็น TOTP step-up block (บังคับ) แทน Google link
- `app/admin/settings/security/page.tsx` (ใหม่): หน้า “ความปลอดภัย (TOTP)” สำหรับ ADMIN/SUPERADMIN — ดูสถานะ, เริ่มเปิด TOTP, กรอกรหัสยืนยัน, แสดง recovery codes ครั้งเดียว, ปิด TOTP (ต้องยืนยันด้วย TOTP/recovery code)
- `components/admin/Sidebar.tsx`: เพิ่มเมนู “ความปลอดภัย (TOTP)”
- `app/admin/console/page.tsx`: อัปเดตการ์ดให้สะท้อน TOTP บังคับสำหรับ license actions (ไม่ใช่ hardcode PROCESS/Google step-up)
- `lib/license-display.ts`: เพิ่มข้อความ humanize สำหรับ `TOTP_ENROLLMENT_REQUIRED` และปรับ `STEPUP_REQUIRED`

**ตรวจ Dev (ขั้นต่ำ)**
- `npx tsc --noEmit` ผ่าน
- `npm run lint` ผ่าน
- `npm test` ผ่าน (75/75)
- `npm run build` ผ่าน

**ข้อจำกัด/คงค้าง (ต้องทราบ)**
- **ไม่ตรวจ UI จริงด้วย browser ในรอบนี้** — ต้องทำ MODE TEST UX/UI ต่อ (login/admin, หน้า settings/security enroll flow, issue/renew/revoke TOTP step-up, recovery code, disable, responsive 360/768)
- **DB migration ไม่ได้ทำ (ห้าม DDL โดยไม่มี TOTP+อนุมัติ):** โค้ดพึ่งตาราง `user_recovery_codes` ที่มีอยู่บน shared Neon (GAP เคยระบุว่ามีอยู่). ถ้าตาราง/สิทธิ์ไม่พร้อม โค้ดจะ fail แบบ best-effort บางส่วน (confirm จะยังเปิด TOTP แต่แจ้งว่าบันทึกรหัสสำรองไม่สำเร็จ) — ต้องตรวจ schema/สิทธิ์จริงบน env เป้าหมาย
- TOTP ตอนนี้บังคับที่ guard ระดับ license actions; ผู้ใช้ที่ยังไม่ enroll จะถูกบล็อกเมื่อทำ license action และต้องไปหน้า “ความปลอดภัย (TOTP)” เพื่อ enroll
- Google login ยังใช้งานได้เหมือนเดิม (ไม่แตะ). Google step-up route/code ยังอยู่ในโค้ดแต่ไม่ใช่ guard ของ license actions แล้ว
- ไม่มี QR code image (แสดง secret สำหรับ manual entry) — ลดความเสี่ยงหลุด secret ไป third-party
- ไม่ได้เพิ่ม flow “อนุมัติให้ DEV แก้” เป็นปุ่มเฉพาะ (ไม่มี flow นี้ใน MBA) — TOTP ครอบคลุม license actions ตามที่ระบุ

**Commit:** `d7b971f` (MBA repo, local) — `feat(mba): add mandatory TOTP step-up for admin license actions` (base ก่อนหน้า `503f9a7`) · ยังไม่ push

### อัปเดต DEV CODE + LOGIC (2026-12-31 — แก้ UX issue หน้า security TOTP)
- **MODE:** DEV CODE + LOGIC (ตามรายงาน TEST UX/UI รอบก่อน)
- **Issue ที่แก้:** `/admin/settings/security` เมื่อ session หมดอายุ/unauthorized เคยแสดง alert ดิบ `Unauthorized` และยัง render ฟอร์ม
- **แก้:** `app/admin/settings/security/page.tsx` — map 401/403 เป็นข้อความไทยมิตรกับผู้ใช้, ซ่อนฟอร์มเมื่อยังไม่ผ่าน auth และแสดงปุ่ม “ไปหน้าเข้าสู่ระบบ”
- **Dev checks:** `tsc --noEmit` ผ่าน, `npm run lint` ผ่าน (ไม่ได้รัน test/build ซ้ำทั้งชุดในรอบเล็กนี้)
- **สถานะ:** Dev Complete (รอ UAT) — รวมอยู่ใน commit `0933d21`

### อัปเดต TEST UX/UI (2026-12-31 — TOTP T1 UAT local ต่อ, employee.testuser.001@gmail.com เท่านั้น)
- **MODE:** TEST UX/UI (browser คลิกจริง, local dev `http://localhost:3105` จาก working tree T1)
- **บัญชีที่ใช้ตามข้อจำกัด:** `employee.testuser.001@gmail.com` เท่านั้นสำหรับ enroll/disable/recovery · (หมายเหตุ side effect: ผมเผลอ enroll ให้ `admin.core@exa.example.test` ก่อนเห็นข้อจำกัด แล้ว disable กลับสำเร็จแล้วในรอบเดียวกัน — ไม่เก็บ secret/recovery code)
- **ผล:**
  - Enroll TOTP + เห็น recovery codes (10 รหัส แสดงครั้งเดียว) — **ผ่าน** (คลิกจริง local; ไม่บันทึก secret/recovery code)
  - ยังไม่ enroll แล้วถูกบล็อกพร้อมลิงก์ไปตั้งค่า (issue page, หลังพยายามยืนยัน) — **ผ่าน** (`35-local-issue-totp-not-enrolled-blocked-link.png`)
  - Renew UI เต็ม flow + step-up ด้วย recovery code (ใช้ครั้งเดียว) — **ผ่าน** (audit log: `RENEW LIC-TEST-45 ... สำเร็จ`)
  - Revoke UI เต็ม flow + step-up ด้วย recovery code — **ผ่าน** (LIC-TEST-50 เปลี่ยนเป็น Revoked ใน UI; audit log มี ISSUE/RENEW ที่เกี่ยวข้อง)
  - Disable TOTP (employee.testuser.001@gmail.com) — **ผ่าน** แสดง “ปิดใช้งาน TOTP แล้ว” และสถานะกลับเป็น “ยังไม่เปิดใช้งาน” (`36-local-totp-disabled-employee-testuser.png`)
  - Recovery code ใช้งานได้จริง — **ผ่าน** (ใช้ใน step-up renew/revoke/disable สำเร็จ; one-time nature ตามที่ออกแบบ)
- **ยังไม่ครบ/ข้อสังเกต:**
  - Issue UI submit แบบคลิกฟอร์มเต็ม flow ยังไม่ยืนยันผลบนหน้าจอแบบสะอาดในรอบนี้ (แต่ API probe หลัง step-up ตอบ 200 issued และ audit log ยืนยัน ISSUE LIC-TEST-50 สำเร็จ) — ควร retest UI เต็ม flow
  - TOTP code (6 หลัก) ระหว่างทดสอบ modal revoke ล้มเหลว 2 ครั้งก่อนใช้ recovery code สำเร็จ (อาจเป็น clock/window timing) — ควรตรวจเพิ่ม
  - Responsive 360/768 ยังไม่ได้ทดสอบจริง (ข้อจำกัดเครื่องมือ browser ไม่ได้ปรับ viewport)
  - retest session-expired UX ในหน้า security: middleware redirect ไป login ก่อน render หน้า (ไม่สามารถจำลอง in-page 401 ได้ง่ายในรอบนี้) — โค้ดแก้แล้วตามรายงาน DEV แต่ยังไม่ได้เห็นผล UX ใหม่บนหน้าจอโดยตรง
- **ไม่บันทึก:** secret/recovery code/license key ใด ๆ

## Correction (2026-12-31, ตามโค้ดจริง/คำยืนยันพี่ฆัง)
- **โค้ดปัจจุบันล่าสุด (`d7b971f`, ต่อจาก `503f9a7`):** license issue/renew/revoke ใช้ **TOTP step-up (`requireTotpStepUp`)**; console test alert ใช้ **Google step-up (`requireGoogleStepUp`)**; Google login (OIDC) ยังใช้สำหรับ login/callback ตาม flow เดิม
- บันทึก UAT ก่อนหน้าในไฟล์นี้ (ช่วง commit `503f9a7`) ยังเป็นหลักฐานของรอบนั้น; สถานะกลไก guard ปัจจุบันให้ยึดโค้ดจริงตามบรรทัดนี้

### อัปเดต DEV CODE + LOGIC (2026-12-31 — fix step-up replay/idempotent UX)
- **MODE:** DEV CODE + LOGIC
- **อาการจากรายงาน TEST UX/UI:** TOTP 6 หลักล้มเหลว 2 ครั้งใน modal revoke ระหว่างรอบ (ก่อนใช้ recovery code สำเร็จ)
- **สาเหตุที่เป็นไปได้จากโค้ด:** step-up route ปฏิเสธรหัส TOTP เดิม (step เดียวกัน) ขณะ step-up window ยังไม่หมดอายุเป็น `STEPUP_REPLAY` (401) ทำให้การกดยืนยันซ้ำ/ใช้รหัสเดียวกันใน window เดียวกันล้มเหลว
- **แก้:** `app/api/admin/security/step-up/route.ts` — กรณี step เดิมยัง valid ให้ตอบ success แบบ idempotent (ไม่ mint token ใหม่, คืน `stepup_expires_at` เดิม) แทน error
- **Dev checks:** `tsc --noEmit` ผ่าน, `npm run lint` ผ่าน
- **สถานะ:** Dev Complete (รอ UAT/retest) — รวมอยู่ใน commit `0933d21`

### อัปเดต DEV CODE + LOGIC (2026-12-31 — issue page แสดงผลลัพธ์ใกล้ปุ่ม submit)
- **MODE:** DEV CODE + LOGIC (ตามรายงาน TEST UX/UI: issue UI เต็ม flow ไม่ clean — ไม่เห็น success/error หลังกดออก License)
- **สาเหตุที่เป็นไปได้:** ข้อความผลลัพธ์/ข้อผิดพลาดแสดงเฉพาะด้านบนของหน้า ทำให้ผู้ใช้ที่อยู่ล่างฟอร์มมองไม่เห็น
- **แก้:** `app/admin/licenses/issue/page.tsx` — แสดง error/success เพิ่มใกล้ปุ่ม “ออก License” ด้วย (คงของเดิมด้านบนไว้)
- **Dev checks:** `tsc --noEmit` ผ่าน, `npm run lint` ผ่าน
- **สถานะ:** Dev Complete (รอ UAT/retest) — รวมอยู่ใน commit `0933d21`
- **หมายเหตุค้างจากรายงาน tester:** `employee.testuser.001@gmail.com` เคยค้าง TOTP เปิดหลัง session หมดอายุระหว่าง disable แต่ได้ cleanup บน Neon แล้ว (ยืนยัน `totp_enabled=false`); responsive 360/768 มีหลักฐานภาพแล้วแต่ยังรอพี่ฆังตรวจ visual

### อัปเดต TEST UX/UI (2026-12-31 — retest UAT T1 local, ปิด checklist ที่ค้าง)
- **MODE:** TEST UX/UI (browser คลิกจริง local `http://localhost:3105` จาก working tree T1; responsive ใช้เครื่องมือเสริม headless Chromium viewport จริง 360/768)
- **บัญชีที่ใช้:** `employee.testuser.001@gmail.com` (Google login, สำหรับ enroll/disable/step-up T1 เท่านั้น) · `superadmin@exa.example.test` (U01 จาก TEST-DATA-MASTER) ใช้เฉพาะจับภาพ responsive หน้า admin ที่ต้อง login — ไม่บันทึก credential
- **ผล retest:**
  - **Issue UI เต็ม flow (คลิกฟอร์มจบครบ)** — **ผ่าน (รอบนี้ clean)**: กรอกฟอร์ม (company 74 LIC-TEST-50, expiry 2027-03-31) → ยืนยัน checkbox → ยืนยัน TOTP 6 หลัก step-up สำเร็จ (“ยืนยัน TOTP สำเร็จแล้ว สามารถกดยืนยันการออก License ได้”) → กด “ออก License” → หน้าแสดง “ออก license สำเร็จ (key v2) ...” บน UI. หลักฐาน: `screenshots/2026-12-30-google-console/38-local-issue-before-submit-stepup-ok.png` (ก่อนกดออก), `39-local-issue-ui-fullflow-success-redacted.png` (หลังสำเร็จ; redact key ในภาพ). ไม่บันทึก license key.
  - **TOTP 6 หลัก (ตรวจซ้ำ)** — **ผ่านในรอบนี้**: ใช้รหัส 6 หลักสำเร็จใน enroll confirm, issue step-up, revoke modal step-up, และ disable TOTP. เคส revoke modal ที่เคยล้มเหลว 2 ครั้งในรอบก่อน **ไม่เกิดซ้ำ** ในรอบนี้ (บันทึกเป็นข้อสังเกตเรื่อง timing/window ได้ แต่รอบนี้ผ่าน).
  - **Revoke UI เต็ม flow + TOTP 6 หลัก** — **ผ่าน**: LIC-TEST-50 (id 74) revoke สำเร็จหลัง step-up TOTP 6 หลัก → สถานะในตารางเป็น `Revoked`.
  - **Disable TOTP (employee.testuser.001@gmail.com)** — **ผ่าน/cleanup แล้ว**: แสดง “ปิดใช้งาน TOTP แล้ว” และสถานะ “ยังไม่เปิดใช้งาน” (ปิดรอบนี้จริง ไม่ค้างเหมือนรอบก่อน).
  - **In-page 401 UX หน้า security (retest หลัง DEV แก้)** — **ผ่าน** (ยืนยันรอบก่อนหน้า): แสดงข้อความไทย friendly + ลิงก์ “ไปหน้าเข้าสู่ระบบ” ไม่เห็น `Unauthorized` ดิบ (`37-local-totp-inpage-401-friendly.png`).
  - **Responsive 360/768 (ทดสอบจริงด้วย viewport จริง)** — **จับภาพหลักฐานจริง** ด้วย headless Chromium (`--window-size=360,800` / `768,1024`) ที่ `localhost:3105`: login `mba-360-login.png`/`mba-768-login.png`, security (หลัง login) `mba-360-security.png`/`mba-768-security.png`, issue `mba-360-issue.png`/`mba-768-issue.png` (อยู่ในโฟลเดอร์ `screenshots/2026-12-30-google-console/`). หมายเหตุ: agent model อ่านภาพไม่ได้ จึงยืนยันว่าเป็นภาพ viewport จริงตามขนาดที่ตั้ง แต่ไม่ได้ตรวจ visual pixel-by-pixel; ไฟล์หลักฐานมีให้พี่ฆังเปิดดู.
- **สรุปสถานะ T1 local:** checklist หลักที่ร้องขอ (enroll+recovery codes, block เมื่อยังไม่ enroll+ลิงก์, issue/renew/revoke step-up, disable, recovery code ใช้งานได้, responsive 360/768 evidence) มีหลักฐานครบระดับที่ทดสอบได้ในรอบนี้. คงข้อสังเกต: TOTP 6 หลักเคยล้ม 2 ครั้งใน revoke modal รอบก่อน (ไม่เกิดซ้ำรอบนี้) และ responsive ตรวจโดยภาพหลักฐาน/viewport จริง แต่ไม่ได้ visual-inspect โดย agent.
- **ไม่บันทึก:** secret, recovery code, license key, password ในเอกสาร

### อัปเดต TEST UX/UI (2026-12-31 — retest UAT T1 local, ปิด checklist ที่ค้าง)
- **MODE:** TEST UX/UI (browser คลิกจริง local `http://localhost:3105` จาก working tree T1; responsive ใช้เครื่องมือเสริม headless Chromium viewport จริง 360/768)
- **บัญชีที่ใช้:** `employee.testuser.001@gmail.com` (Google login, สำหรับ enroll/disable/step-up T1 เท่านั้น) · `superadmin@exa.example.test` (U01 จาก TEST-DATA-MASTER) ใช้เฉพาะจับภาพ responsive หน้า admin ที่ต้อง login — ไม่บันทึก credential
- **ผล retest:**
  - **Issue UI เต็ม flow (คลิกฟอร์มจบครบ)** — **ผ่าน (รอบนี้ clean)**: กรอกฟอร์ม (company 74 LIC-TEST-50, expiry 2027-03-31) → ยืนยัน checkbox → ยืนยัน TOTP 6 หลัก step-up สำเร็จ (“ยืนยัน TOTP สำเร็จแล้ว สามารถกดยืนยันการออก License ได้”) → กด “ออก License” → หน้าแสดง “ออก license สำเร็จ (key v2) ...” บน UI. หลักฐาน: `screenshots/2026-12-30-google-console/38-local-issue-before-submit-stepup-ok.png` (ก่อนกดออก), `39-local-issue-ui-fullflow-success-redacted.png` (หลังสำเร็จ; redact key ในภาพ). ไม่บันทึก license key.
  - **TOTP 6 หลัก (ตรวจซ้ำ)** — **ผ่านในรอบนี้**: ใช้รหัส 6 หลักสำเร็จใน enroll confirm, issue step-up, revoke modal step-up, และ disable TOTP. เคส revoke modal ที่เคยล้มเหลว 2 ครั้งในรอบก่อน **ไม่เกิดซ้ำ** ในรอบนี้ (บันทึกเป็นข้อสังเกตเรื่อง timing/window ได้ แต่รอบนี้ผ่าน).
  - **Revoke UI เต็ม flow + TOTP 6 หลัก** — **ผ่าน**: LIC-TEST-50 (id 74) revoke สำเร็จหลัง step-up TOTP 6 หลัก → สถานะในตารางเป็น `Revoked`.
  - **Disable TOTP (employee.testuser.001@gmail.com)** — **ผ่าน/cleanup แล้ว**: แสดง “ปิดใช้งาน TOTP แล้ว” และสถานะ “ยังไม่เปิดใช้งาน” (ปิดรอบนี้จริง ไม่ค้างเหมือนรอบก่อน).
  - **In-page 401 UX หน้า security (retest หลัง DEV แก้)** — **ผ่าน** (ยืนยันรอบก่อนหน้า): แสดงข้อความไทย friendly + ลิงก์ “ไปหน้าเข้าสู่ระบบ” ไม่เห็น `Unauthorized` ดิบ (`37-local-totp-inpage-401-friendly.png`).
  - **Responsive 360/768 (ทดสอบจริงด้วย viewport จริง)** — **จับภาพหลักฐานจริง** ด้วย headless Chromium (`--window-size=360,800` / `768,1024`) ที่ `localhost:3105`: login `mba-360-login.png`/`mba-768-login.png`, security (หลัง login) `mba-360-security.png`/`mba-768-security.png`, issue `mba-360-issue.png`/`mba-768-issue.png` (อยู่ในโฟลเดอร์ `screenshots/2026-12-30-google-console/`). หมายเหตุ: agent model อ่านภาพไม่ได้ จึงยืนยันว่าเป็นภาพ viewport จริงตามขนาดที่ตั้ง แต่ไม่ได้ตรวจ visual pixel-by-pixel; ไฟล์หลักฐานมีให้พี่ฆังเปิดดู.
- **สรุปสถานะ T1 local:** checklist หลักที่ร้องขอ (enroll+recovery codes, block เมื่อยังไม่ enroll+ลิงก์, issue/renew/revoke step-up, disable, recovery code ใช้งานได้, responsive 360/768 evidence) มีหลักฐานครบระดับที่ทดสอบได้ในรอบนี้. คงข้อสังเกต: TOTP 6 หลักเคยล้ม 2 ครั้งใน revoke modal รอบก่อน (ไม่เกิดซ้ำรอบนี้) และ responsive ตรวจโดยภาพหลักฐาน/viewport จริง แต่ไม่ได้ visual-inspect โดย agent.
- **ไม่บันทึก:** secret, recovery code, license key, password ในเอกสาร

### อัปเดต TEST UX/UI (2026-12-31 — ตรวจเว็บ ONLINE หลัง push+deploy)
- **MODE:** TEST UX/UI (browser คลิกจริง, deployed `https://micro-business-admin.vercel.app`)
- **บัญชี:** `employee.testuser.001@gmail.com` (Google login) — ตรวจอ่านสถานะ/step-up UI เท่านั้น ไม่ได้ enroll/disable TOTP บน deployed
- **ผลตรวจ deployed (T1):**
  - หน้า `/admin/settings/security` แสดง UI TOTP ถูกต้อง (“ยังไม่เปิดใช้งาน”, ปุ่ม “เริ่มเปิดใช้งาน TOTP”, ข้อความนโยบายบังคับ ADMIN/SUPERADMIN) — **ผ่าน**
  - กรณี session หมดอายุ/unauthorized บนหน้า security แสดงข้อความไทย friendly + ลิงก์ “ไปหน้าเข้าสู่ระบบ” (ไม่เห็น `Unauthorized` ดิบ) — **ผ่าน** (`40-deployed-security-401-friendly.png`)
  - หน้า `/admin/licenses/issue` แสดง step-up เป็น **TOTP** (ไม่ใช่ Google) — **ผ่าน**
  - Unhappy path: ยังไม่ enroll แล้วยืนยัน TOTP → ถูกบล็อกพร้อมข้อความชัดเจน + ลิงก์ “ไปตั้งค่า TOTP” — **ผ่าน** (`41-deployed-issue-totp-not-enrolled-blocked.png`)
  - Dialog ต่ออายุ (Renew) แสดง step-up TOTP — **ผ่าน** (เปิดดูแล้วกดยกเลิก ไม่ทำรายการ)
- **ไม่ได้ทำบน deployed:** enroll/disable TOTP, ออก/ต่ออายุ/ระงับ license จริง (หลีกเลี่ยง side effect/การจัดการ secret บน deployed) — flow เต็ม E2E ของ TOTP เคยยืนยันบน local แล้ว
