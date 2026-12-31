# แผนงาน 3 เรื่องจากเจ้าของ (ฉบับอัปเดตตามคำตอบอนุมัติ 4 ข้อ): 2FA เมล์จริง + Google Login · แจ้งเตือน Telegram Bot · System Console สำหรับ ADMIN

> **สถานะเอกสาร:** **ปิดรอบงานตามคำยืนยันพี่ฆัง (2026-12-31): push+deploy แล้ว ผ่าน** — (อัปเดต implement 2026-12-30; local UAT บางส่วนโดย AI + prod/deploy ผ่านตามคำยืนยันพี่ฆัง) · แก้โค้ดแอป MBA ใน repo `00-PRODUCTS/Micro-Business-Admin` แล้ว แต่ **ยังไม่เขียน DB ไม่ DDL บน Neon ไม่แตะ env/secret/Vercel ไม่ deploy ไม่ `git commit`/`git push`** (working tree; base HEAD MBA `401b2e6`, root `eff233e`)
> **MODE ที่ใช้ตอนเขียน/อัปเดตแผน:** `MODE DEV CODE + LOGIC` (**ขอบเขตเอกสารแผนและหมายเหตุอ้างอิงสถานะเท่านั้น** — ไม่แก้ไฟล์ใน `00-PRODUCTS/Micro-Business-Admin`)
> **Anti-Drift metadata:** วันที่แก้ `2026-12-30` · สถานะ commit: **`ยังไม่ commit — working tree`** บน root repo `/home/employee1/Workspace/employee1/MBSuite` (base HEAD `eff233e`) · โค้ด MBA (`00-PRODUCTS/Micro-Business-Admin`) HEAD `401b2e6` working tree สะอาด (ไม่ได้แก้) · Core (`00-PRODUCTS/Micro-Business-Suite`) HEAD `55abc46` working tree สะอาด · ใช้ SELECT Neon แบบ **read-only เท่านั้น** (`SET default_transaction_read_only=on`, `ssl:{rejectUnauthorized:true}`) และอ่านโค้ด — **ไม่ได้คลิก UI ในรอบนี้ จึงไม่มีการรายงาน "ผ่าน UAT"**
> **ไฟล์ที่แก้ในรอบอัปเดตตามคำตอบ 4 ข้อนี้ (5 ไฟล์ในโฟลเดอร์ audit):** `PLANS/2026-12-30-2fa-process-alerting-system-console-plan.md` (ไฟล์นี้), `POLICY-IMPROVEMENT-PLAN.md` (Phase 5, สรุป, Anti-Drift metadata), `GAP-REPORT-POLICY-v1.0-2026-12-25.md` (§3 หมายเหตุ 2FA และ §4.1), `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md` (banner สถานะ `PROCESS` และ checklist enroll U01), `MBA-POLICY-CONTROL.md` (บล็อกคำสั่งเจ้าของเพิ่มเติม 2026-12-30) — **ไฟล์ snapshot อื่นที่พักไว้ในรอบก่อนยังคงพักต่อ (ดู §1.3)**
> **ลำดับชนะเอกสารเมื่อขัดกัน:** root/repo `AGENTS.md` → `POLICY-MBA-OPS-SECURITY-v1.0.md` → `MBA-POLICY-CONTROL.md` → `POLICY-IMPROVEMENT-PLAN.md` / Gap Report → แผนนี้ · ส่วนที่เป็นความต้องการเชิงนโยบายใหม่ของเจ้าของ ให้ยึดคำสั่งล่าสุดของพี่ฆัง และเมื่ออนุมัติลงมือโค้ดแล้วต้องอัปเดตเอกสารแม่ให้ตรงในรอบเดียวกันตาม DoD Anti-Drift
> **การจัดการรหัส TOTP 6 หลักที่แนบท้ายข้อความคำตอบ 4 ข้อ:** พี่ฆังแนบรหัส TOTP มาท้ายข้อความ แต่ไม่ได้ระบุงานเขียน DB เป้าหมาย และคำตอบข้อ 4 ระบุชัดว่า **"ไม่ต้อง DDL บน Neon"** · รหัส TOTP มีอายุประมาณ 30 วินาทีและใช้ได้ครั้งเดียว ดังนั้นในรอบนี้ **ไม่ได้นำไปใช้ ไม่ได้ลองยิงซ้ำ ไม่ได้บันทึกค่ารหัสลงไฟล์หรือคำตอบ และขณะนี้รหัสนั้นหมดอายุแล้ว** — เมื่อถึงเวลาต้องเขียน DB ที่ได้รับอนุมัติจริงเท่านั้น จะขอรหัส TOTP **ใหม่ สด ๆ ณ เวลานั้น** เฉพาะงาน DB นั้น (และจะไม่ขอให้พี่ฆังส่ง password หรือ TOTP secret ในแชต)

---

## 1. ที่มา — คำสั่งและคำตอบอนุมัติล่าสุดของพี่ฆัง (2026-12-30)

### 1.1 คำตอบ 4 ข้อล่าสุดของพี่ฆัง (แหล่ง: ข้อมูลยืนยันจากเจ้าของ — ตรวจจากข้อความ user ล่าสุดจริง ไม่มีข้อความใหม่ต่อท้าย)

| ข้อ | คำตอบของพี่ฆัง (ถอดความตรงตามสาระ/ต้นข้อความ) | ผลต่อแผนนี้ |
|---|---|---|
| **1. 2FA / Login** | `"เพื่อปิดประเด็นนี้ เราจะทำ 2FA เลย โดยจะใช้ เมล์จริง และล็อกอินผ่าน GOOGLE"` | **ทิศทางหลักของ Workstream A คือ 2FA/การยืนยันตัวตนด้วย "เมล์จริง" + "ล็อกอินผ่าน Google"** — ยกเลิกการรอเลือก A2-a/A2-b และยกเลิกแนวทาง "คงรอด้วยรหัสผ่านเป็นทางสุดท้าย" ที่เคยเสนอในฉบับก่อน · สถานะติดตามยังคงเป็น **`PROCESS`** ตามคำสั่งเดิม ("จนกว่าจะทดสอบทุกอย่างหมดแล้ว") จนกว่าจะพัฒนาและ UAT ครบ + พี่ฆังยืนยันปิด |
| **2. ช่องทางแจ้งเตือน** | `"โอเคอนุมัติ Telegram Bot"` | **อนุมัติช่องทาง Telegram Bot เป็นช่องทางเดียวของ MVP** — เลิกถาม/เลิกเสนอทางเลือก LINE OA และ Discord ในขอบเขต MVP (Workstream B ใช้ Telegram เท่านั้น) |
| **3. System Console** | `"อนุมัติตามคำแนะนำ 1"` (ตัวเลือก 1) | **อนุมัติตัวเลือก 1:** ดู System Console ได้เฉพาะ role `admin` + `superadmin` · action / ส่ง test alert เฉพาะ `superadmin` (`superadminOnly: true`) — Workstream C ล็อกสิทธิ์ตามนี้ ไม่ถามซ้ำ |
| **4. Secret แจ้งเตือน (P1)** | `"P1: ยืนยันเก็บ token/webhook ใน env ฝั่ง server (MBA_ALERT_*) (แนะนำ — ไม่เก็บลง DB ไม่ต้อง DDL บน Neon ค่าจริงพี่ฆังตั้งเอง)"` | **ยืนยันเฉพาะการเก็บ secret ของ alert ไว้ใน env ฝั่ง server ชื่อขึ้นต้น `MBA_ALERT_*`** (ไม่เก็บลง DB ไม่ต้อง DDL MVP และค่าจริงบน Vercel **พี่ฆังตั้งเอง**) · **ส่วนที่ถามรวมมาในข้อ P1 เดิม** (ให้แอปเขียน `mba_audit_log` และย้าย audit ของ `revokeLicense` เข้า transaction เดียว) **ยังไม่ได้รับการยืนยันในคำตอบนี้** → แยกเป็นหัวข้อ "รอยืนยัน" ใน §5 ห้ามเขียนเหมือนอนุมัติแล้ว |

### 1.2 สิ่งที่เปลี่ยน/ยกเลิกจากแผนฉบับก่อนหน้า (ห้ามอ้างถึงเป็นทางเลือกที่ยังเปิดอยู่อีก)

- **เลิกคำถามเลือกช่องทางแจ้งเตือน (LINE OA / Telegram / Discord):** ตัด provider `line` และ `discord` ออกจากขอบเขต MVP ไม่มี env `MBA_ALERT_LINE_*` หรือ `MBA_ALERT_DISCORD_*` และไม่มี adapter ของสองช่องทางนี้ในงาน MVP
- **เลิกทางเลือก A2-a (ซ่อน/แก้ข้อความชั่วคราวโดยไม่แตะ login เป็นข้อเสนอหลัก) และ A2-b (คงข้อความเก่า + test note):** แทนด้วยแผน Google login จริง + ปรับ UX Copy หน้า login ให้ตรงกับ flow ใหม่เมื่อลงมือโค้ด (ดู Workstream A ข้อ A.4)
- **เลิกแนวคิด "คง login รหัสผ่านอย่างเดียวเป็นทางสุดท้าย":** รหัสผ่านยังคงมีอยู่ในระบบตอนนี้และอาจใช้ช่วงเปลี่ยนผ่านเท่านั้น (ต้องขอพี่ฆังยืนยันขอบเขตช่วงเปลี่ยนผ่าน — ดู §8 คำถามข้อ 2) ไม่ใช่เป้าหมายสุดท้ายของการปิดประเด็น 2FA
- **ยังไม่ใช้รหัส TOTP ที่แนบมา:** ไม่มีคำสั่ง DDL บน Neon และคำตอบข้อ 4 ยืนยัน "ไม่ต้อง DDL บน Neon" จึงไม่มีเหตุให้ใช้รหัสนั้น (และรหัสหมดอายุไปแล้ว)

### 1.3 ขอบเขตเอกสารที่ยังพักไว้ (ตอบตรง ๆ: ยังบอกไม่ได้ว่าเอกสารทุกไฟล์ในโฟลเดอร์ตรงกันทั้งหมดแล้ว)

เอกสารต้นทางที่ใช้งานติดตามสถานะหลัก 4 ไฟล์ (`POLICY-IMPROVEMENT-PLAN.md`, `GAP-REPORT-POLICY-v1.0-2026-12-25.md`, `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md`, `MBA-POLICY-CONTROL.md`) และไฟล์แผนนี้ถูกซิงก์ตามคำตอบ 4 ข้อแล้วในรอบนี้ แต่ **ไฟล์ snapshot ต่อไปนี้ยังไม่ได้เกลาเนื้อหาที่เหลือ** ตามคำสั่งเดิม `"เขียนแผนไว้ก่อนแก้ไข"`:

1. `AUDIT-CONTEXT.md` — มี `M` จากการแก้ scope รอบแรก แต่ L35, L46, L49–54 ยังเป็น snapshot เก่า (2026-12-23) และยังไม่มีข้อความสะท้อนคำตอบ 4 ข้อใหม่
2. `PLANS/2026-12-27-db01-db02-isolation-fix-plan.md` — แก้แค่บรรทัด scope รอบแรก header L3–15 และป้าย SQL snapshot ยังค้างเดิม
3. `Micro-Business-Admin-SITEMAP.md` — แก้ไปเฉพาะ L5–6 และ L15 ในรอบก่อน **§11 ที่เหลือยังไม่ได้เกลา**
4. `Micro-Business-Admin-SECURITY-REVIEW.md` — แก้เฉพาะจุดอ้างอิงสถานะบางส่วนในรอบ 2–3 จุดอ้างเก่าอื่น (เช่น รายละเอียด 2FA/login) ยังไม่ได้เกลาตามทิศเมล์จริง + Google login
5. `LICENSE-TEST-MANUAL.md` — ลบรหัสผ่านลิเทอรัล 2 จุดไปแล้วตามกฎความลับ แต่เนื้อหาอื่นที่เกี่ยวกับ 2FA/login ยังไม่ได้ปรับตามคำตอบ 4 ข้อ
6. `OWNER-QUEUE-PARKED.md` — คงสถานะ **`PARKED`** ตามเดิม **แผนนี้ไม่เสนอให้พี่ฆังสั่งทำงานในไฟล์นี้**

---

## 2. ข้อเท็จจริงที่ตรวจแล้ว (แยกแหล่งหลักฐานชัดเจน — ไม่ใช่การคลิก UI)

### 2.1 ฝั่ง Google Login / บัญชีผู้ใช้ / การผูกอีเมล (ตรวจจากโค้ด MBA `401b2e6`, Core `55abc46`, local `.env` และ SELECT Neon read-only)

- **MBA ยังไม่มี Google login เลย (ตรวจจากโค้ด):**
  - `package.json` ของ MBA มี `jose`, `bcryptjs`, `pg`, `zod`, Next `16.4.6` — **ไม่มี** `next-auth`, `@auth/core`, `@react-oauth/google` หรือ `googleapis` · `app/api/auth/` มีเพียง `login/route.ts` และ `logout/route.ts`
  - `app/api/auth/login/route.ts` ตรวจ `bcrypt.compare` + `String(user.status ?? '').toLowerCase() === 'active'` แล้วออก `createSessionToken({ id, email, name, role })` (`lib/jwt.ts` — `jose` HS256 ด้วย `NEXTAUTH_SECRET || AUTH_SECRET`, อายุ 1 วัน) และ `setSessionCookie` (`lib/session.ts:10` — cookie ชื่อ `session-token`, `httpOnly: true`, `secure` เฉพาะ production, `sameSite: 'lax'`, `path: '/'`, `maxAge: 86400`) · **ไม่มีขั้นถาม TOTP ตอน login** และไม่ได้บล็อก `totp_enabled=true`
- **Core ก็ยังไม่มี Google login แบบ Sign-in with Google (ตรวจจากโค้ด Core `55abc46`):**
  - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REDIRECT_URI` ใน Core ใช้สำหรับ **Google Drive API** เท่านั้น (`lib/google-server.ts`, `app/api/google-drive/*`) ไม่ใช่ OAuth สำหรับยืนยันตัวตนเข้าแอป
  - ที่มาของประโยค "เข้าสู่ระบบผ่าน Core" ในข้อความเดิมคือ **Core มี TOTP 2FA** (`lib/two-factor.ts` เข้ารหัส `totp_secret` แบบ AES-256-GCM ขึ้นต้น `v1:`, pending token และ routes `/api/auth/2fa/*` + UI `components/TwoFactorSettings.tsx`)
  - ดังนั้นถ้าจะทำ Google login ให้ MBA ทางเลือกที่สะอาดที่สุดคือทำ **MBA-native Google OAuth (Authorization Code + OIDC)** ภายใน MBA เอง ไม่ต้องพึ่ง Core ออก session ให้
- **ค่า `GOOGLE_*` ใน local `.env` ของ MBA เป็นของ Drive ฝั่ง Core (ตรวจ local `.env` — อ่านเฉพาะชื่อ key/ความยาว/URL callback ไม่พิมพ์ secret):**
  - `GOOGLE_CLIENT_ID` (present), `GOOGLE_CLIENT_SECRET` (present), `GOOGLE_REDIRECT_URI` = `https://micro-business-suite.vercel.app/api/google-drive/callback`
  - `GOOGLE_CLIENT_ID` ใน local `.env` ของ MBA **เท่ากับ**ของ local Core และ `GOOGLE_REDIRECT_URI` ชี้กลับไปที่ **โดเมน Core + path callback ของ Google Drive** → **ห้ามนำ `GOOGLE_REDIRECT_URI` ค่านี้มาใช้เป็น callback ของ Google login บน MBA เด็ดขาด** และไม่ควรใช้ OAuth client ชุด Drive ปนกับ login ของ MBA (เสี่ยงชน scope/refresh token ของ Drive และ consent screen ไม่ตรง) — แผนนี้จึงเสนอ env เฉพาะของ MBA ชื่อ `MBA_GOOGLE_CLIENT_ID`, `MBA_GOOGLE_CLIENT_SECRET`, `MBA_GOOGLE_REDIRECT_URI` (ดู A.2)
  - การมี `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` ใน local `.env` **ไม่ได้ยืนยันว่ามีค่านี้บน Vercel** ของ MBA
- **`public.users` บน Neon (SELECT read-only 2026-12-30):**
  - จำนวน **60 แถว**: `role='admin'` 56, `role='superadmin'` 2, `role='user'` 2 · `totp_enabled=true` เป็น **`0/60`** และ `totp_secret IS NULL` ทั้ง **60/60** แถว (`user_recovery_codes` 0 แถว)
  - `status` มีทั้ง `'Active'` และ `'active'` — โค้ด login และ `loadAuthUser` (`lib/mbs-permissions.ts:75-105`) เช็ก `LOWER(status) = 'active'` จึงรับทั้งสองรูปแบบ
  - โดเมนอีเมลทั้งหมด: `license.example.test` 50, `exa.example.test` 8, `signup.example.test` 1, `mbsuite.app` 1 · **อีเมล Gmail / `googlemail.com` = 0 แถว** และ `.example.test` เป็นโดเมนสงวนสำหรับทดสอบ **ไม่ใช่เมล์จริงที่รับอีเมลหรือผูก Google จริงได้**
  - แถวเดียวที่ไม่ใช่ `.test` คือ **`id=1`, `email=admin@mbsuite.app`, `name=Admin`, `role=superadmin`, `status='Active'`, `totp_enabled=false`** → **ยังยืนยันไม่ได้**ว่าอีเมลนี้เป็น Google Workspace / Gmail จริงที่พี่ฆังควบคุมอยู่หรือไม่ (ต้องถามพี่ฆัง ห้ามเดา — ดู §8 คำถามข้อ 1)
  - คอลัมน์ของ `users` ที่เกี่ยวข้อง: `email` (`character varying`, NOT NULL, มี unique index `users_email_key` บน `(email)` แบบ case-sensitive, แต่โค้ดตรวจซ้ำด้วย `LOWER(email)` และปัจจุบัน `COUNT(*) = COUNT(DISTINCT LOWER(email)) = 60`), `password` (NOT NULL), `role` (nullable), `status` (nullable) · **ไม่มีคอลัมน์ `google_id`, `oauth_sub` หรือ `auth_provider`** → การผูกด้วย verified email ใน MVP จึงทำได้ **โดยไม่ต้อง DDL บน Neon**
- **ช่องทางเตรียม/ผูกอีเมลจริงเข้าบัญชี `admin`/`superadmin` (ตรวจจากโค้ด ไม่ใช่ SQL ตรง):**
  - **ทางเลือกที่ 1 — แก้อีเมลแถวเดิมผ่านหน้าจอจริง `/admin/users/[id]/edit`:** หน้า `app/admin/users/[id]/edit/page.tsx` มีช่อง `name="email"` (`type="email"`) และ submit `PUT /api/admin/users/[id]` ด้วย `email` จริง · API ใช้ guard `requirePermission(request, 'users.update')` (`app/api/admin/users/[id]/route.ts:45`), ห้าม `admin` แก้บัญชี `superadmin` (`:54-57` เฉพาะ `superadmin` เท่านั้นที่แก้ `superadmin` ได้), ห้ามให้ role `admin`/`superadmin` นอกจาก `superadmin` กำหนด (`:63-65`), เช็กอีเมลซ้ำด้วย `LOWER(email)` แล้วคืน 409 `'Email already in use'`, บังคับ `removesLastActiveSuperadmin` และเก็บ `email` เป็น lowercase
  - **ผลพลอยได้ด้าน session เมื่อเปลี่ยน `email`:** `loadAuthUser` (`lib/mbs-permissions.ts:84`) query ด้วย `WHERE id = $1 AND LOWER(email) = LOWER($2)` โดย `email` มาจาก JWT เดิม → เมื่อแก้ `email` ใน DB แล้ว **JWT เดิมที่ถืออีเมลเก่าจะใช้กับ route ที่ผ่าน `requirePermission` ไม่ได้ทันที** (ได้ 401) ช่วยตัด session เก่าบนบัญชีเดิม (ส่วน `proxy.ts` page guard ยังเช็กแค่ลายเซ็น/`role` ใน JWT — เป็นข้อจำกัดเดิมที่บันทึกไว้ใน `MBA-POLICY-CONTROL.md` Drift ข้อ 6)
  - **ทางเลือกที่ 2 — สร้าง user ใหม่ผ่านหน้าจอ `/admin/users/create`:** หน้า `app/admin/users/create/page.tsx:52` ส่ง `POST /api/admin/users` (guard `users.create` ใน route; การกำหนด `role` เป็น `admin`/`superadmin` ทำได้เฉพาะ `superadmin` ตาม `CreateUserSchema`/เงื่อนไข route, บังคับกรอก `password` และเช็ก email ซ้ำ 409) · เหมาะถ้าพี่ฆังต้องการคงบัญชีเดิมไว้และแยกบัญชีเมล์จริงใหม่ (สร้างด้วยรหัสผ่านชั่วคราวที่พี่ฆังกำหนดเอง ไม่ส่งในแชต)
  - **ข้อควรระวังของ `PUT /api/admin/users/[id]` (ตรวจจากโค้ด):** การแก้ `email`, `role`, `status` หรือ `password` ผ่าน endpoint นี้ **ไม่ได้ bump `password_changed_at`** (`:88-91`) และเมื่อ login ด้วย Google ที่ออก JWT ใหม่ใน**วินาทีเดียวกัน**กับการเปลี่ยน `password_changed_at` (เช่นเพิ่ง logout แล้ว login ซ้ำภายในวินาทีเดียวกัน) `loadAuthUser` อาจปฏิเสธ token ใหม่เพราะเงื่อนไข `issuedAt < changedAtSec` หรือ token เก่าในวินาทีเดียวกันยังผ่าน (`iat === changedAtSec`) → ตอน implement ต้องทดสอบเคสนี้และวางแผนแก้เงื่อนไขเวลาให้รัดกุมโดยไม่ทำให้เพิ่ง login แล้วโดนเตะออกตัวเอง
  - **ทางเลือก SQL ตรงบน Neon:** ทำได้เฉพาะเมื่อมีคำสั่งอนุมัติเฉพาะงานจากพี่ฆัง **และ TOTP สด ณ เวลาทำจริง** (+ ตรวจซ้ำ SELECT/API จริงตามกฎ) — แผนนี้แนะนำให้ใช้ **flow UI/API ของแอปที่มี guard ครบ** มากกว่าการรัน SQL ตรง

### 2.2 Proxy, Rate limit, RBAC และ Session Guard (ตรวจจากโค้ด `401b2e6`)

- **`proxy.ts`:**
  - `isPublicPath` เปิด `/api/auth/` ทั้ง prefix (รวมถึง `/` `/login` `/api/health` `/api/license/verify`) → route ใหม่ `/api/auth/google/*` จึงเข้าถึงได้โดยไม่ต้องแก้ `isPublicPath` **แต่** proxy จะข้าม general rate limit (`rateLimited` 120/นาที/IP in-memory) สำหรับ public paths (`proxy.ts:107-120` — เฉพาะ `/api/license/verify` ที่ถูกแยกให้ผ่าน `rateLimited` ไว้ก่อน) ⇒ **route `/api/auth/google/*` ต้องมี rate limit ของตัวเองทุก handler**
  - `proxy.ts` บังคับทั้ง `/admin*` และ `/api/admin/*` ต้องมี JWT `session-token` ที่ verify ผ่านและ `role` เป็น `admin` หรือ `superadmin` (`isPrivileged`) → `/admin/console` และ `/api/admin/console/*` จึงอยู่ใต้ guard ชั้นนี้อัตโนมัติโดย **ห้ามใส่ใน `isPublicPath`**
- **Login rate limit เดิม:** `app/api/auth/login/route.ts` ใช้ตาราง `login_rate_limits` 10 ครั้ง/นาที/IP แบบ **fail-open** (เมื่อ query ตารางนี้ล้มเหลวจะไม่จำกัดจำนวน) — route Google login ต้องมี rate limit ของตัวเอง และต้องตัดสินใจพฤติกรรมตอน DB ล่มให้ไม่เงียบ (อย่างน้อย log/แจ้งเตือน ไม่ปล่อย brute force ผ่านไร้บันทึก)
- **`hasPermission` / `requirePermission` (จุดสำคัญสำหรับ Workstream C):**
  - `hasPermission` (`lib/mbs-permissions.ts:127-146`) มีลำดับดังนี้: (1) `const descriptor = BY_SLUG.get(slug); if (!descriptor) return false;` **มาก่อน** (2) `if (descriptor.superadminOnly) return isSuperadmin(user);` (3) `if (isPrivileged(user)) return true;` (4) ค่อย query `user_groups` + `group_permissions` ด้วย `ACTION_COLUMN[action]` (`read` → `can_read`, `manage` → `can_manage`)
  - ⇒ **ถ้าใช้ slug ใหม่ที่ยังไม่ได้เพิ่มใน `PERMISSION_CATALOG` แม้แต่ `superadmin` ก็จะถูกปฏิเสธ (`false`) ทันที** เพราะ `!descriptor` คืน `false` ก่อน `isPrivileged` bypass → ต้องเพิ่ม slug ใน `PERMISSION_CATALOG` เสมอ (แค่เพิ่มใน array ฝั่งโค้ด ไม่ต้อง DDL และไม่ต้อง INSERT ลง `group_permissions` บน Neon)
  - `requirePermission(request, slug, options)` (`lib/api-auth.ts:60-92`): ตรวจ JWT `getSessionClaims` → CSRF Origin check สำหรับ non-GET/HEAD/OPTIONS (`originIsValid` บังคับ host ตรงกัน, `allowMissingOrigin` default `false` — ห้ามเปิดกับ route browser) → `loadAuthUser(claims.id, claims.email, claims.iat)` (อ่าน `role`, `status`, `totpEnabled` สดจาก DB) → option `superadminOnly` (`api-auth.ts:83-85`) → `hasPermission(slug)`
- **Step-up TOTP เดิม:** `requireStepUpIfEnrolled` (`lib/api-auth.ts:96-115`) ข้ามทันทีเมื่อ `!user.totpEnabled` · ปัจจุบัน `0/60` เปิด TOTP จึงยังไม่บังคับใครเลย · ถ้าอนาคตยังใช้ TOTP step-up สำหรับ license action คู่กับ Google login จะยังติด cross-app `v1:` blocker ด้านล่าง

### 2.3 TOTP `v1:` Cross-App Key, `mba_audit_log` และ `revokeLicense` (ตรวจจากโค้ด + SELECT Neon read-only)

- **Cross-app `totp_secret` `v1:` (สำคัญเฉพาะส่วนที่ยังใช้ TOTP):**
  - Core `lib/two-factor.ts:104-131`: `encryptSecret` ใช้ `aes-256-gcm` คืน `v1:<iv base64>:<tag base64>:<ciphertext base64>` โดย key = `sha256(source)` และ `source = MBS_2FA_ENCRYPTION_KEY || GOOGLE_TOKEN_ENCRYPTION_KEY || NEXTAUTH_SECRET || AUTH_SECRET` · `decryptSecret` ถ้าไม่ขึ้นต้น `v1:` จะคืน plaintext เดิม (fallback)
  - MBA `lib/totp.ts:50-67` (`verifyTotp`) ทำ `base32Decode` ตรง ๆ ไม่มี `decryptSecret` และ `enroll` ของ MBA เก็บ base32 plaintext → บัญชีที่ enroll ผ่าน Core จะ verify ใน MBA ไม่ผ่าน
  - **ตรวจ local `.env` แบบเทียบ SHA-256 hash โดยไม่พิมพ์ค่า secret (2026-12-30):** ทั้ง MBA local `.env` และ Core local `.env.local` ต่างก็ไม่มี `MBS_2FA_ENCRYPTION_KEY` และ resolve key ไปที่ **`GOOGLE_TOKEN_ENCRYPTION_KEY`** ซึ่ง **ค่าตรงกัน (`true`)** ⇒ ใน local dev ตอนนี้ key ตรงกันถ้าใช้ chain เดียวกับ Core · **แต่ค่า env บน Vercel ของทั้งสองโปรเจกต์ยังยืนยันไม่ได้** (อ่าน Vercel ไม่ได้ตามกฎ)
  - ข้อนี้เป็น blocker เฉพาะเมื่อ **TOTP step-up / enroll ยังถูกใช้งานต่อ** หลังมี Google login — ถ้าพี่ฆังตัดสินใจให้ Google login แทน TOTP ใน flow login จะไม่กระทบการ login ด้วย Google แต่ยังกระทบ license step-up ถ้ามีการเปิด TOTP (ดู A.5 และ §8 คำถามข้อ 2)
- **`mba_audit_log` บน Neon (SELECT `information_schema` + `pg_indexes` 2026-12-30):**
  - คอลัมน์จริง: `id` (`bigint`, **`GENERATED ALWAYS AS IDENTITY`** → **ห้ามส่ง `id` ใน INSERT**), `actor` (`text`, NOT NULL), `action` (`text`, NOT NULL), `target` (`text`, nullable), `status` (`text`, NOT NULL, default `'done'::text`), `details` (`text`, nullable — **เป็นข้อความ text ไม่ใช่ `jsonb`**), `created_at` (`timestamptz`, NOT NULL, default `now()`)
  - ⇒ เมื่อแอปเขียนตารางนี้ ให้ `INSERT INTO mba_audit_log (actor, action, target, status, details) VALUES ($1, $2, $3, $4, $5)` (หรือละ `status`/`created_at` ให้ใช้ default ก็ได้ แต่แนะนำส่ง `status` ชัดเจน) **ห้ามส่ง `id` และ `created_at` ไม่จำเป็นต้องส่ง**
  - **ไม่มี DB function ชื่อ `log_audit` ใน Neon** — `log_audit()` เป็นฟังก์ชัน **bash** ใน `scripts/sync-docker-from-neon.sh:61-63` ที่ INSERT ลง `mba_audit_log` โดยตรง · ดังนั้นโค้ด TypeScript ในแอปต้องเขียน SQL `INSERT` เอง (ใช้ parameterized query ผ่าน `query`/`withTransaction` ของ `lib/db.ts`) ห้ามเรียก `SELECT log_audit(...)`
  - ตารางนี้ไม่มี non-internal triggers · ข้อมูลเดิมมี **6 แถว** (actor `mba-agent` 4, `sync-docker-from-neon` 2) ล่าสุด `2026-12-24` และ **แอป MBA ยังไม่มีโค้ดเขียนตารางนี้เลย**
  - local `.env` ต่อด้วย role `neondb_owner` ซึ่งมีสิทธิ์ `SELECT`/`INSERT` แต่ **DB role ที่แอปใช้จริงบน Vercel ยังยืนยันไม่ได้** → ตอน implement ต้องตรวจสิทธิ์ `INSERT` ของ runtime role ด้วย (ถ้าขาดสิทธิ์ต้องขออนุมัติ GRANT + TOTP แยกต่างหาก ห้ามสมมติว่า INSERT ผ่าน)
- **`revokeLicense` (`lib/license-service.ts:268-295`):** ทำ `UPDATE companies` ก่อน แล้วค่อย `insertEvent` (`subscription_events`) นอก transaction แบบ best-effort โดย comment **R4-16** ในโค้ดระบุเจตนาไว้ชัดเจนว่า **ไม่ย้าย audit เข้า transaction เดียว เพราะไม่ต้องการให้ audit ล้มเหลวแล้วทำให้การระงับ license ที่สำเร็จแล้วกลายเป็น error/rollback** → แผนนี้จึง **ไม่เสนอย้ายเข้า transaction เดียวโดยพลการ** แต่เสนอทางเลือก "แจ้ง Telegram ทันทีเมื่อ audit ของ revoke ล้มเหลว" แทน และรอพี่ฆังยืนยัน (ดู §5.2)

### 2.4 สิ่งที่ยังยืนยันไม่ได้ (ห้ามเขียนเป็นข้อเท็จจริงที่พิสูจน์แล้ว)

1. ค่า env จริงบน **Vercel** ของ MBA และ Core (`MBA_ALERT_*`, `MBA_GOOGLE_*`, `GOOGLE_*`, `MBS_LICENSE_VERIFY_TOKEN` ที่ `/api/health` บน deployed รายงาน `verifyTokenConfigured:false`, key เข้ารหัส `v1:` บน Vercel ว่าตรงกันหรือไม่, DB role จริงของ runtime) — AI อ่าน Vercel env ไม่ได้ตามกฎ
2. ว่าอีเมล `admin@mbsuite.app` เป็น Google Workspace / Gmail จริงของพี่ฆังหรือไม่ และพี่ฆังจะใช้อีเมลใดเป็นบัญชีหลักที่ล็อกอินด้วย Google
3. Google Cloud OAuth Client ID / Secret สำหรับ login ของ MBA และ Authorized Redirect URI ที่ลงทะเบียนใน Google Cloud Console จริง (ต้องให้พี่ฆังสร้าง/ตั้งค่าฝั่ง Google Cloud และ Vercel เอง หรือสั่งพร้อมให้สิทธิ์ชัดเจน)
4. Runtime ของ **production Franchise Push Sync** ฝั่งรับ Push (endpoint/monitor/alert เมื่อสาขา push ขึ้น Neon ล้มเหลว) — ยังไม่พบในโค้ด MBA `401b2e6` จึงยังไม่สามารถ hook Telegram alert เข้ากับ "push จากสาขาล้มเหลว" บน production ได้ทันที (ต้องมี endpoint/จุดรับ Push จริงก่อน — ดู Workstream B)

---

## 2.5 Drift Report (Code vs Doc) — แยกหัวข้อตามกฎ Anti-Drift

> รายการนี้คือความไม่ตรงกันระหว่าง **เอกสาร/นโยบาย/คำสั่งเจ้าของ** กับ **โค้ดและระบบจริง ณ 2026-12-30** — รอบนี้แก้เฉพาะเอกสารแผน/เอกสารต้นทางที่ระบุ ยัง **ไม่ได้แก้โค้ด/DB/Vercel** เพราะคำสั่งล่าสุดคือ `"เขียนแผนไว้ก่อนแก้ไข"`

1. **Google login ยังไม่มีทั้งใน MBA และ Core:**
   - *คำตอบเจ้าของ:* "2FA ... ใช้เมล์จริง และล็อกอินผ่าน GOOGLE"
   - *โค้ดจริง:* MBA `401b2e6` ไม่มี Google OAuth client/route/ปุ่ม Google และ login ปัจจุบันเป็น bcrypt password-only (`app/api/auth/login/route.ts`); Core `55abc46` ก็ไม่มี Sign-in with Google (มีแค่ Google Drive OAuth ใน `lib/google-server.ts`) · `users` ไม่มีคอลัมน์ OAuth `sub`/`google_id` (ผูกด้วย verified `email` ได้โดยไม่ DDL แต่ต้องตรวจ `email_verified` เข้มงวด)
2. **`GOOGLE_REDIRECT_URI` ที่มีอยู่ชี้ callback ของ Google Drive บนโดเมน Core:**
   - local `.env` ของ MBA มี `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` ซึ่งชุดเดียวกับ Core local และ `GOOGLE_REDIRECT_URI` = `https://micro-business-suite.vercel.app/api/google-drive/callback` — ถ้าเอามาใช้กับ Google login ของ MBA จะ redirect ผู้ใช้กลับไปที่ Core และเข้าสู่ handler ของ Drive แทนที่จะเป็น login ของ MBA
3. **ข้อความหน้า login `app/page.tsx:115-116` ขัดกับ backend และขัดทิศทางใหม่ของเจ้าของ:**
   - `app/page.tsx:116` ยังแสดง "บัญชีที่เปิด 2FA ต้องเข้าสู่ระบบผ่าน Core" (พร้อมลิงก์ไป Core) ทั้งที่ backend `/api/auth/login` อนุญาตบัญชีเปิด TOTP login ด้วยรหัสผ่านได้แล้ว และทิศทางใหม่ของพี่ฆังคือล็อกอินผ่าน Google ด้วยเมล์จริงใน MBA ไม่ใช่ส่งต่อไป Core
4. **บัญชีผู้ใช้ใน Neon ไม่มีเมล์จริงสำหรับ Google login เลยนอกจาก `admin@mbsuite.app` ที่ยังไม่ยืนยันความเป็น Google account:**
   - 59/60 แถวเป็นโดเมน `.test` (`license.example.test`, `exa.example.test`, `signup.example.test`) ใช้รับ Google OAuth จริงไม่ได้ · ต้องเตรียมบัญชีเมล์จริงผ่าน flow ที่อนุมัติก่อนจึงจะ UAT Google login จริงได้
5. **เอกสารต้นทางก่อนรอบนี้ยังรอเลือกสิ่งที่พี่ฆังตัดสินแล้ว:**
   - ฉบับก่อนเขียน "รอเลือก LINE OA / Telegram / Discord", "รอเลือก A2-a/A2-b หรือตีความบล็อกไว้ก่อน", "System Console รออนุมัติตัวเลือกสิทธิ์" และเขียนรวมว่า `revokeLicense` จะย้ายเข้า transaction เดียวใน P1 ซึ่งพี่ฆัง **ยังไม่ได้ยืนยัน** → รอบนี้แก้ให้ตรงแล้วใน 5 ไฟล์ตามหัวเอกสาร แต่ไฟล์ snapshot ที่พักไว้ (§1.3) ยังมีข้อความเก่าอยู่
6. **Drift เดิมอื่นที่ยังอยู่ (ไม่ได้แก้ในรอบนี้ — บันทึกไว้ให้ไม่หลง):**
   - `humanizeLicenseError` (`lib/license-display.ts:65`) แปล `STEPUP_REQUIRED` (403) เป็น "สิทธิ์ไม่เพียงพอ (403)" และมี `(401)/(403)/(400)/(503)`, `LICENSE_SALT`, `MBS_CORE_URL / MBS_ADMIN_LICENSE_TOKEN` หลุด + `<label>` ซ้อน `<label>` ใน `components/license/LicenseActionDialog.tsx:205-212`
   - MBA ไม่มี UI enroll TOTP (API `/api/admin/security/enroll` เก็บ base32 plaintext ไม่เข้ารหัส AES-256-GCM) · step-up rate limit `login_rate_limits` fail-open และไม่เขียน audit ลง DB
   - `PUT /api/admin/users/[id]` เปลี่ยน password/email/role โดยไม่ bump `password_changed_at` และ `proxy.ts` page guard เช็กแค่ลายเซ็น/`role` ใน JWT
   - Deployed `/api/health` รายงาน `verifyTokenConfigured:false` และ API probe (ไม่ใช่คลิก UI) `POST /api/license/verify` ตอบ HTTP 401 เสมอจนกว่าพี่ฆังจะตั้ง `MBS_LICENSE_VERIFY_TOKEN` บน Vercel
   - Franchise flow ใน root `AGENTS.md` เขียนว่า CORE ไปขอ `license_key` จาก MBA อัตโนมัติ แต่ Core จริงตอบ `410 LICENSE_AUTHORITY_MBA` และใช้ลิงก์ไป MBA (รอเจ้าของตัดสินแยกต่างหาก — **ไม่นำมารวมคำถามในรอบนี้**)

---

## 3. ขอบเขตที่ห้ามทำ (Non-goals & Guardrails ทั้ง 3 Workstream)

1. **ห้ามแตะ `OWNER-QUEUE-PARKED.md`** — คง `PARKED` ทุกข้อ และไม่เสนอให้พี่ฆังสั่งทำงานค้างในไฟล์นี้ (รวมถึง session revoke ขั้นสูง, email verification/reset password ที่จอดไว้) · งาน "เมล์จริง + Google login" ในแผนนี้ทำเฉพาะขอบเขตการยืนยันตัวตนตอนเข้า MBA ของบัญชี `admin`/`superadmin` ไม่ใช่การเปิดงาน email verification/reset password ที่ `PARKED`
2. **Single License Authority = MBA เท่านั้น:** ออก/ต่ออายุ/ระงับ `license_key` ทำใน MBA เท่านั้น · ห้ามแก้ให้ MBA ไปขอ Core ออก license หรือเปิดทาง Core เซ็น/ออก key (Core endpoint เดิมคงตอบ `410 LICENSE_AUTHORITY_MBA`)
3. **คำศัพท์และข้อมูลส่วนบุคคล/รหัส:** `license_key` = สิทธิ์ใช้งาน (MBA ออก) · `link_code` = คีย์ผูกเครือ CORE (CORE ออก) · `shop_code` = รหัสร้านโมดูล (`R+6`) · `company_id` ≠ `shop_code` และ **ห้ามแสดง `company_id` ให้ผู้ใช้เห็น** · ไม่มี `password`, `password_hash`, `totp_secret`, รหัส TOTP 6 หลัก, TOTP secret, bot token, connection string หลุดใน UI/API/alert/audit/เอกสาร
4. **DB และระบบภายนอก:** ห้ามเขียน DDL/DML/SQL ตรงบน Neon โดยไม่มีคำสั่งเจ้าของเฉพาะงาน + TOTP สด (ใช้ครั้งเดียว ห้ามเดา/ลองซ้ำ — รหัสที่แนบมาก่อนหน้านี้หมดอายุแล้วใช้ไม่ได้) · ห้ามแตะ `_prisma_migrations` · ห้าม login Vercel / ตั้ง env Vercel / `git push` / deploy / `git commit` โดยไม่มีคำสั่งเจ้าของ (+ TOTP ตามกฎ) · `MBA_ALERT_*` และ `MBA_GOOGLE_*` ค่าจริงบน Vercel **พี่ฆังตั้งเอง**
5. **MVP ไม่ทำ DDL บน Neon:** ทั้ง Google login ผูกอีเมล, Telegram alert และ System Console ออกแบบให้ทำงานบนตาราง/คอลัมน์ที่มีอยู่แล้ว (`users`, `mba_audit_log`, `subscription_events`, `companies`) โดยไม่เพิ่มตาราง/คอลัมน์ใหม่ หากภายหลังพบความจำเป็นต้อง DDL หรือ GRANT ต้องเสนอแยกขออนุมัติ + TOTP ก่อนเท่านั้น
6. **Next.js 16.4.6 & UX จริง:** ใช้ `proxy.ts` (ห้ามสร้าง `middleware.ts` แทน) · ก่อนเขียน Next APIs/routing/`after` ใด ๆ ต้องอ่าน doc ใน `node_modules/next/dist/docs/` ก่อน (ตรวจแล้วว่า `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/after.md` มีอยู่จริง) · ก่อนแก้ UI ต้องโหลด `mbsuite-ux-skill` และตรวจตามมาตรฐาน (font/touch target ≥ 44px/mobile-first) · หลังแก้โค้ดต้องผ่าน `MODE TEST UX/UI` คลิก/กรอกจริงครบ DoD 4 ข้อจึงจะรายงาน "ผ่าน" ได้ (ไม่อย่างนั้นรายงานเพียง "Dev Complete (รอ UAT)")

---

## 4. แผนงานราย Workstream

### Workstream A — 2FA / การยืนยันตัวตนด้วย "เมล์จริง" และ "ล็อกอินผ่าน Google" (สถานะ `PROCESS`)

**สถานะ:** **`PROCESS` (เป้าหมายใหม่ตามคำตอบข้อ 1 — ยังไม่ลงมือโค้ด)** · คำว่า `PROCESS` ในที่นี้ใช้เป็นสถานะติดตามในเอกสาร/แผนและ badge ภายใน System Console (สำหรับ ADMIN) เท่านั้น **ไม่แสดงคำว่า `PROCESS` ดิบ ๆ ให้ผู้ใช้ทั่วไปบนหน้า login** และ **ไม่บังคับกฎใดในช่วงนี้ที่ทำให้บัญชีทดสอบ `.example.test` ของ UX/UI TEST MODE ล็อกอินไม่ได้**

#### A.1 หลักการออกแบบที่เสนอ (รอพี่ฆังยืนยันรายละเอียดใน §8 ก่อนเริ่มเขียนโค้ด)

1. **ทำ MBA-native Google OAuth 2.0 / OpenID Connect (Authorization Code Flow)** ใน repo MBA เอง:
   - *ทำไมไม่ใช้ Core:* Core เองก็ยังไม่มี Sign-in with Google (`GOOGLE_*` ของ Core เป็น Google Drive API) และการส่งไป Core จะกลับไปสร้างปัญหา "บัญชีที่เปิด 2FA ต้องเข้าสู่ระบบผ่าน Core" ที่พี่ฆังต้องการปิด
   - *ทำไมไม่ต้องลง SDK ใหม่ (แนวทางหลัก):* ใช้ `fetch` ไปยัง Google OIDC endpoints มาตรฐาน + `jose` (`createRemoteJWKSet` + `jwtVerify`) ที่มีอยู่ใน `package.json` แล้ว — ลด supply-chain dependency · อีกทางเลือกถ้าพี่ฆังต้องการให้ใช้ `openid-client`/`next-auth` ต้องเสนอเหตุผลและขออนุมัติเพิ่ม package ก่อน
2. **ไม่ขอ scope เกินจำเป็น:** ขอเฉพาะ `openid email profile` · **ไม่ขอ** Google Drive scope และ **ไม่ขอ** `offline_access` / refresh token (MVP ใช้แค่ยืนยันตัวตนตอน login ไม่ต้องเก็บ Google token ลง DB จึงไม่ต้องเข้ารหัส token ลงคอลัมน์ใหม่)
3. **ผูกบัญชีด้วย verified `email` (MVP ไม่ต้อง DDL บน Neon):**
   - ตรวจ ID token ด้วย `jose.jwtVerify` + Google JWKS ต้องผ่านครบ: ลายเซ็น valid, `aud` เท่ากับ `MBA_GOOGLE_CLIENT_ID` ของ MBA เท่านั้น, `iss` เป็น `https://accounts.google.com` หรือ `accounts.google.com`, `exp` ยังไม่หมดอายุ และ `nonce` ตรงกับ nonce ที่สร้างไว้ใน httpOnly cookie ตอนเริ่ม flow
   - ต้องมี `email` และ **`email_verified === true`** เท่านั้น (ถ้า `email_verified` เป็น `false` ปฏิเสธทันที — กันการผูกอีเมลที่ผู้ใช้ Google ยังไม่ได้ยืนยัน)
   - นำ `email.toLowerCase()` ไปค้น `public.users` ด้วย `WHERE LOWER(email) = LOWER($1) LIMIT 2`:
     - ถ้าเจอมากกว่า 1 แถว (กรณี case-variant collision ในอนาคต แม้วันนี้ 60 แถวไม่ซ้ำ) → **fail-closed ปฏิเสธ login** ไม่เลือกแถวแรกแบบสุ่ม
     - ถ้าไม่พบแถว → **ปฏิเสธ login** (ไม่ auto-provision user ใหม่จาก Google บน MBA เพราะเป็นแผงควบคุม License ระดับระบบ ไม่ใช่เว็บสาธารณะ — กันใครก็ได้สมัครเข้ามา)
     - ต้องมี `role` (lowercase) เป็น `admin` หรือ `superadmin` เท่านั้น (ตรงกับ `proxy.ts` ที่ดัก `isPrivileged` และสอดคล้องกับการที่ MBA เป็นหน้าจอผู้ดูแล) และ `String(status).toLowerCase() === 'active'` — หากไม่ตรงให้แสดงข้อความกลาง ๆ ไม่เปิดเผยข้อมูลบัญชีเกินจำเป็น
     - ถ้าผ่านทั้งหมด → ออก session เดิมของ MBA ด้วย `createSessionToken({ id, email, name, role })` และ `setSessionCookie` (`httpOnly`, `sameSite: 'lax'`, `secure` บน prod) แล้ว redirect ไป `/admin` โดยใช้ `NextResponse.redirect` จาก request URL (`url.origin` ของ MBA เอง ไม่รับ `redirect`/`next` URL ภายนอก → กัน open redirect)

#### A.2 Routes, Env และความปลอดภัยของ OAuth Flow

- **ไฟล์/route ใหม่ที่จะสร้างเมื่อได้รับอนุญาตแก้โค้ด (ยังไม่สร้างในรอบนี้):**
  - `app/api/auth/google/route.ts` — `GET` (หรือ `POST` จากปุ่มฝั่ง client; แนะนำ `GET` แบบลิงก์/ปุ่ม `<a>` ไป `/api/auth/google` เพื่อให้เป็น top-level navigation ที่ `sameSite: 'lax'` ส่ง cookie ได้ปกติ):
    - มี rate limit เฉพาะ route (เช่น 20 ครั้ง/นาที/IP ผ่าน `login_rate_limits` หรือ in-memory fallback + log เมื่อ DB ล่ม — ห้ามพึ่ง general rate limit ของ proxy เพราะ `/api/auth/` เป็น public path)
    - สุ่ม `state` (≥ 128 bit CSPRNG), `nonce` (CSPRNG) และ `code_verifier`/`code_challenge` ด้วย **PKCE S256** (Google รองรับ PKCE)
    - เก็บ `state`, `nonce`, `code_verifier` ไว้ใน httpOnly cookie เฉพาะของ flow (เช่น `mba_google_oauth_state`, `httpOnly: true`, `secure` บน prod, `sameSite: 'lax'`, `path: '/'`, `maxAge: 600` วินาที) — ห้ามเก็บไว้ใน localStorage/sessionStorage
    - Redirect ไป `https://accounts.google.com/o/oauth2/v2/auth` พร้อม `client_id`, `redirect_uri` (อ่านจาก `MBA_GOOGLE_REDIRECT_URI`), `response_type=code`, `scope=openid email profile`, `state`, `nonce`, `code_challenge`, `code_challenge_method=S256`, `prompt=select_account` (ให้ผู้ใช้เลือก/ยืนยันบัญชี Google ได้ชัดเจน ไม่เด้งเข้าบัญชีเดิมเงียบ ๆ)
  - `app/api/auth/google/callback/route.ts` — `GET` (Google redirect กลับมาด้วย `code` และ `state`):
    - มี rate limit เฉพาะ route · ตรวจ `error` จาก query ก่อน (ผู้ใช้กด Cancel/ยกเลิก → redirect กลับ `/` พร้อม query หรือ fragment ข้อความภาษาไทยที่เข้าใจง่าย เช่น `?login_error=google_cancelled` แล้วหน้า login map เป็นข้อความไทย ห้ามโชว์ `error_description` ดิบจาก query บนหน้าจอเพราะเสี่ยง reflection/XSS)
    - ตรวจ `state` ที่ส่งมาต้องตรงกับใน httpOnly cookie ด้วยการเทียบแบบ constant-time (`timingSafeEqual`) · ขาด cookie หรือไม่ตรง → ล้าง state cookie แล้วปฏิเสธกลับหน้า login
    - แลก `code` ที่ `https://oauth2.googleapis.com/token` ด้วย server `fetch` (timeout `AbortSignal.timeout(5000)`, method `POST`, `application/x-www-form-urlencoded`: `code`, `client_id`, `client_secret`, `redirect_uri` ตรงกับตอนขอทุกตัวอักษร, `grant_type=authorization_code`, `code_verifier` จาก cookie) — **ทำฝั่ง server เท่านั้น ไม่ส่ง `client_secret` ไป browser**
    - ตรวจ ID token ตาม A.1 (signature/JWKS/`aud`/`iss`/`exp`/`nonce` + `email_verified` + จับคู่ `users` role/status) · ห้ามเขียน Google access token / refresh token / ID token ดิบลง log หรือ `mba_audit_log`
    - สำเร็จ → **ลบ state cookie ทิ้งทันที** (ใช้ครั้งเดียว กัน replay), ออก `session-token` ด้วย `createSessionToken` + `setSessionCookie`, redirect `/admin` (307/303)
    - ล้มเหลว → ลบ state cookie, redirect กลับ `/` พร้อม error code ภายใน (`google_email_mismatch`, `google_not_allowed`, `google_invalid_state`, `google_exchange_failed`) ให้หน้า login แปลเป็นข้อความไทยที่เข้าใจง่ายและไปต่อได้ (ปุ่มลองใหม่/ใช้วิธีอื่นที่อนุญาต)
  - `lib/google-oauth.ts` — helper ฝั่ง server ล้วน (`import 'server-only'` หรือแยกใน `lib/server/` ไม่ถูก import โดย client component เด็ดขาด): สร้าง URL, แลก token, ตรวจ ID token ด้วย `jose` + JWKS cache (`createRemoteJWKSet` ของ `jose` มี cache ในตัว) · ห้าม log `code`, `access_token`, `id_token`
- **Env keys ที่เสนอใช้สำหรับ Google login ของ MBA (ฝั่ง server เท่านั้น ห้ามขึ้นต้น `NEXT_PUBLIC_`):**
  - `MBA_GOOGLE_CLIENT_ID`
  - `MBA_GOOGLE_CLIENT_SECRET`
  - `MBA_GOOGLE_REDIRECT_URI` — ต้องเป็น URL แบบเต็มของ callback ของ MBA เอง เช่น `https://micro-business-admin.vercel.app/api/auth/google/callback` (production) และตอน local ทดสอบต้องเป็น `http://localhost:3000/api/auth/google/callback` (หรือ port local ที่ตกลงกัน เช่น `3105` ซึ่งต้องรัน `npm run dev -- -p 3105` และลงทะเบียน URI นั้นใน Google Cloud Console ด้วย)
  - *เหตุผลที่ต้องใช้ชื่อใหม่ `MBA_GOOGLE_*`:* ใน local `.env` ของ MBA ปัจจุบัน `GOOGLE_REDIRECT_URI` ชี้ไปที่ `https://micro-business-suite.vercel.app/api/google-drive/callback` ของ Google Drive ฝั่ง Core — หากใช้ key เดิมจะสลับ redirect ไป Core และปะปนกับ Drive OAuth · การใช้ `MBA_GOOGLE_*` แยก key ชัดเจนและไม่ชน env ของ Drive
  - *งานที่ต้องให้พี่ฆังทำเองนอก repo (AI ทำแทนไม่ได้ตามกฎ):*
    1. ใน **Google Cloud Console** สร้าง OAuth 2.0 Client ID แบบ **Web application** เฉพาะสำหรับ MBA sign-in (แนะนำแยก client ใหม่ ไม่ใช้ client ของ Drive; ถ้าพี่ฆังเลือกใช้ client เดิมต้องอนุญาติเพิ่ม Authorized Redirect URI ของ MBA โดยไม่ลบของ Drive) และตั้ง Authorized JavaScript origins (origin ของ MBA) / Authorized redirect URIs ให้ตรงเป๊ะทั้ง local และ production · ตรวจ OAuth consent screen (External/Internal และสถานะ Publishing หากใช้เมล์นอก test users) ให้บัญชีเมล์จริงที่จะใช้ login ผ่านได้
    2. ตั้ง `MBA_GOOGLE_CLIENT_ID`, `MBA_GOOGLE_CLIENT_SECRET`, `MBA_GOOGLE_REDIRECT_URI` บน **Vercel** โปรเจกต์ MBA เอง (ค่าจริงพี่ฆังตั้งเอง ห้ามวางในแชตหรือไฟล์ `.md`) — AI จะตรวจได้เพียงผ่านพฤติกรรมจริงบนหน้าเว็บหลัง deploy เท่านั้น

#### A.3 การเตรียมบัญชีเมล์จริง (Pre-binding Account Email) — เลือก 1 วิธีพร้อมคำสั่งอนุมัติ

เพื่อให้ Google login หาบัญชีใน `public.users` เจอ ต้องมีแถว `users` ที่ `email` ตรงกับอีเมล Google จริงของพี่ฆังและมี `role` `admin`/`superadmin` + `status` active · **การเขียน/แก้ข้อมูลในตาราง `users` ถือเป็นการเขียน DB** ต้องมีคำสั่งอนุมัติของพี่ฆังเสมอ:

| วิธี | ทำอย่างไร (ผ่าน flow แอป ไม่ใช้ SQL ตรง) | เงื่อนไข/ข้อควรรู้ |
|---|---|---|
| **A-Email-1 (แนะนำถ้าจะใช้บัญชี superadmin เดิม): แก้ `email` แถวเดิม** เช่น `id=1` (`admin@mbsuite.app` ถ้ายืนยันว่าเป็น Gmail/Workspace จริงของพี่ฆัง) หรือแถว `superadmin` ที่พี่ฆังระบุ | ล็อกอินเป็น `superadmin` → หน้า `/admin/users` → กดแก้ไข (`/admin/users/[id]/edit`) → กรอกอีเมลจริง → บันทึก (เรียก `PUT /api/admin/users/[id]` ซึ่งมี guard `users.update`, เช็กอีเมลซ้ำ 409, บังคับ `removesLastActiveSuperadmin`) | ไม่ต้อง SQL ตรง แต่ยังเป็นการเขียน DB ผ่านแอป จึงต้องมีคำสั่งอนุมัติของพี่ฆังก่อนดำเนินการ · ผลพลอยได้: session เดิมที่ถืออีเมลเก่าหมดผลกับ `requirePermission` ทันที (`loadAuthUser` เทียบ `id` + `email`) · ต้องระวังเคส `password_changed_at` วินาทีเดียวกันตอน login ใหม่ (§2.1) · การเปลี่ยน email แถวนี้กระทบ Core/โมดูลอื่นที่อ้างถึงอีเมลเดิมด้วยเพราะแชร์ `public.users` — ต้องแจ้งพี่ฆังให้รับทราบก่อนกดบันทึก |
| **A-Email-2: สร้าง user ใหม่ด้วยเมล์จริง** | ล็อกอินเป็น `superadmin` → `/admin/users/create` → กรอกอีเมล Google จริง, role `admin` หรือ `superadmin`, status `Active`/`active`, รหัสผ่านชั่วคราวที่พี่ฆังกรอกเอง (ไม่ส่งรหัสในแชต) | คงบัญชี `admin@mbsuite.app` / U01 เดิมไว้ไม่กระทบผู้ที่ใช้บัญชีเดิม · ใช้ flow UI ของแอป ไม่ต้อง SQL ตรง (ต้องมีคำสั่งอนุมัติเช่นกัน) |
| **A-Email-3: SQL UPDATE/INSERT ตรงบน Neon** | รัน SQL ผ่าน connection ที่ได้รับอนุมัติเฉพาะคำสั่งและอีเมลนั้น | **ต้องขอรหัส TOTP ใหม่ สด ๆ ณ เวลารันจริง** (รหัสที่แนบมาก่อนหน้าหมดอายุแล้ว ใช้ไม่ได้) + ตรวจซ้ำด้วย SELECT จริงและทำ dev mirror ให้สอดคล้องตามกฎ — ไม่แนะนำเมื่อ A-Email-1/2 ทำผ่าน UI ได้ |

- **U01 (`superadmin@exa.example.test`) และบัญชี `.example.test` อื่น:** คงไว้เป็นบัญชีทดสอบตาม `TEST-DATA-MASTER.md` · **ไม่แนะนำ enroll TOTP บน U01 โดยพลการ** ระหว่างที่ยังไม่ตัดสินความสัมพันธ์ของ TOTP step-up กับ Google login และยังมี `v1:` blocker เฉพาะทาง TOTP

#### A.4 หน้า Login UI (`app/page.tsx`) และ UX Copy ที่เสนอเมื่อลงมือโค้ด

- **เพิ่มปุ่มหลัก "เข้าสู่ระบบด้วย Google"** (ลิงก์/ฟอร์มไป `/api/auth/google`):
  - สไตล์ตาม `mbsuite-ux-skill`: ปุ่มสูง ≥ 44px, ฟอนต์ตามมาตรฐานโปรเจกต์, ไม่ใช้ emoji แทนไอคอน (ใช้ SVG โลโก้ Google แบบ inline ที่ไม่โหลด script ภายนอกเพื่อไม่ชน CSP), focus ring ชัดเจนใช้ keyboard ได้ (`Tab`/`Enter`/`Space`), contrast ≥ WCAG 2.2 AA, responsive ไม่ล้นที่ 320px/360px และเรียงสวยที่ 768px/1280px
- **ปรับข้อความเดิมที่ผิด (`app/page.tsx:115-116`):**
  - บรรทัด 115 เดิม `ใช้บัญชีผู้ใช้งาน MBSuite Core (role admin หรือ superadmin) เท่านั้น` → ปรับเป็นภาษาไทยที่ไม่ต้องให้ผู้ใช้เข้าใจคำว่า role ดิบ เช่น: **"สำหรับผู้ดูแลระบบที่ได้รับสิทธิ์เท่านั้น"**
  - บรรทัด 116 เดิม `บัญชีที่เปิด 2FA ต้องเข้าสู่ระบบผ่าน Core` → **ลบข้อความและลิงก์ส่งไป Core นี้ทิ้ง** (ขัด backend เดิมและขัดทิศ Google login ของ MBA) แล้วแทนด้วยข้อความที่บอกวิธีใช้งานจริง เช่น:
    - ขณะเปิด password ช่วงเปลี่ยนผ่าน: `"เข้าสู่ระบบด้วยบัญชี Google ที่ผูกกับอีเมลผู้ดูแล หรือใช้อีเมลและรหัสผ่านตามที่ได้รับมอบหมาย"`
    - เมื่อถึงเป้าหมายปลายทาง (ถ้าพี่ฆังเลือกปิด password login): `"เข้าสู่ระบบด้วยบัญชี Google ที่ผูกกับอีเมลผู้ดูแลของคุณเท่านั้น"`
- **ข้อความแสดงผลเมื่อ Google login ล้มเหลว (Unhappy Path — ต้องผ่าน DoD UX Copy):**

| สถานการณ์ | ข้อความบนหน้าจอ (ภาษาไทยเข้าใจง่าย ไม่มีรหัส HTTP/JSON/`company_id`/ศัพท์เทคนิค) | ทางไปต่อของผู้ใช้ |
|---|---|---|
| ผู้ใช้กดยกเลิกบนหน้า Google (`error=access_denied`) | `"คุณยกเลิกการเข้าสู่ระบบด้วย Google กรุณาลองใหม่อีกครั้ง"` | กดปุ่ม Google อีกครั้งได้ทันที |
| อีเมล Google ไม่ตรงกับบัญชีผู้ดูแลในระบบ | `"อีเมลนี้ยังไม่ได้ผูกกับบัญชีผู้ดูแลระบบ กรุณาตรวจสอบบัญชี Google ที่เลือก หรือติดต่อผู้ดูแลระบบสูงสุด"` | กลับมาเลือกบัญชี Google อื่นหรือใช้ช่องทางสำรองที่เปิดไว้ |
| บัญชีถูกระงับ (`status` ไม่ใช่ active) หรือ role ไม่ใช่ผู้ดูแล | `"บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานหรือถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ"` | ติดต่อผู้ดูแล (ไม่เปิดเผยรายละเอียดภายในเกินจำเป็น) |
| `state` ไม่ตรง/หมดอายุ หรือเปิด callback ซ้ำจาก URL เดิม | `"เซสชันการเข้าสู่ระบบหมดอายุหรือไม่ถูกต้อง กรุณาเริ่มเข้าสู่ระบบใหม่อีกครั้ง"` | กดเข้าสู่ระบบด้วย Google ใหม่ (ไม่ค้างจอ) |
| Google หรือเครือข่ายตอบช้า/ล่ม หรือแลก code ไม่สำเร็จ | `"ระบบยืนยันตัวตนกับ Google ไม่สำเร็จในขณะนี้ กรุณาลองใหม่อีกครั้ง"` | ปุ่ม retry ใช้งานได้ และไม่เคยค้าง loading ตลอดกาล (ต้องมี timeout + state ปลดปุ่มเมื่อ error) |
| กดปุ่มซ้ำรัว ๆ จนโดน rate limit | `"มีการลองเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่"` | รอตามเวลาที่กำหนดแล้วลองใหม่ได้ |
| ยังไม่ได้ตั้งค่า env Google บน server (`MBA_GOOGLE_*` ขาด) | ฝั่ง server ตอบกลับหน้า login ด้วยสถานะพร้อมใช้งาน/ไม่พร้อมใช้งาน (boolean) หรือแสดง `"การเข้าสู่ระบบด้วย Google ยังไม่พร้อมใช้งานในขณะนี้ กรุณาใช้ช่องทางสำรอง"` (ห้ามโชว์ชื่อ env key หรือ `process.env` บนจอ) | ใช้ช่องทาง password ช่วงเปลี่ยนผ่านได้ถ้ายังเปิดอยู่ |

#### A.5 ความสัมพันธ์ระหว่าง Google login กับ (ก) Password login และ (ข) TOTP step-up ของ License Action — จุดที่ต้องให้พี่ฆังตัดสิน

> คำว่า **"ทำ 2FA เลย โดยจะใช้ เมล์จริง และล็อกอินผ่าน GOOGLE"** มีได้ 2 ความหมายเชิงสถาปัตยกรรมที่กระทบการออกแบบและ `v1:` blocker ต่างกันมาก แผนนี้จึง **ไม่เดาแทนพี่ฆัง** แต่เขียนทางเลือกชัดเจนไว้ให้เลือกใน §8 คำถามข้อ 2:

- **ตีความ 1 — Google login เป็น "ชั้นยืนยันตัวตนหลักที่แทนรหัสผ่าน" (Single sign-on ของ Google ที่มีการป้องกันบัญชี Google อยู่แล้ว เช่น 2SV ฝั่ง Google):**
  - บัญชี `admin`/`superadmin` เข้า MBA ผ่านปุ่ม Google → ได้ session `admin`/`superadmin` ทันที · ถ้าปิด password login สำหรับ admin สาธารณะ (หรือจำกัดเฉพาะ local dev) ต้องออกแบบ break-glass สำหรับกรณี Google OAuth ล่ม/ตั้งค่าผิด (เช่น ช่อง password login ที่ซ่อน/เปิดด้วย server env flag `MBA_ENABLE_PASSWORD_LOGIN` ที่พี่ฆังตั้งเอง — ไม่ใช่ backdoor ในโค้ด เป็น feature flag ที่ตั้งจาก env และทุกการใช้งานถูกบันทึก)
  - **TOTP step-up ของ license action (issue/renew/revoke):** ถ้ายังเก็บไว้ จะยังมีปัญหา (1) ต้องแก้ cross-app `v1:` `decryptSecret` + `encryptSecret` ใน MBA (2) ต้องมี UI enroll/recovery หรือช่องทางผูก TOTP ที่ชัดเจน (3) ต้องแก้ UX Copy `STEPUP_REQUIRED`/`humanizeLicenseError` ก่อน มิฉะนั้นบัญชีเมล์จริงจะล็อกตัวเองจากการออก/ต่อ/ระงับ license ได้ · ถ้าเลิกใช้ TOTP step-up ให้เปลี่ยนไปใช้ **ยืนยันตัวตนซ้ำด้วย Google (re-auth / `prompt=login` หรือ Google re-consent ก่อน license action ที่เสี่ยงสูง)** ต้องออกแบบ step-up token แยกเพิ่มเติม (ขอบเขตใหญ่กว่า MVP login)
- **ตีความ 2 — Google login + TOTP step-up ทำงานร่วมกัน (Google คุมการเข้าแอป, TOTP คุม action ออก/ต่อ/ระงับ license):**
  - ต้องทำ **ทั้ง** Workstream A (Google login) **และ** ชุดแก้ TOTP step-up เดิม: (1) เพิ่ม `decryptSecret`/`encryptSecret` AES-256-GCM `v1:` ใน MBA ให้ใช้ chain `MBS_2FA_ENCRYPTION_KEY || GOOGLE_TOKEN_ENCRYPTION_KEY || NEXTAUTH_SECRET || AUTH_SECRET` ตรง Core (ตรวจแล้วว่า local key ตรงกัน แต่ต้องให้พี่ฆังยืนยัน/ตั้ง key ให้ตรงกันบน Vercel ด้วย) (2) แก้ `enroll` ของ MBA ไม่ให้เก็บ plaintext และห้าม `begin` เขียนทับ secret ที่ยืนยันแล้วโดยไม่ผ่าน step-up (3) เตรียม UI สำหรับผูก/ยืนยัน TOTP ที่เข้าถึงได้จากบัญชีผู้ดูแลใน MBA (หรือยืนยันนโยบายให้ใช้ Core enroll แล้ว MBA อ่าน `v1:` ได้) (4) แก้ UX Copy ใน `lib/license-display.ts` และ `LicenseActionDialog.tsx` ให้แยก "ยังไม่ได้ยืนยันรหัส 6 หลัก" / "รหัสไม่ถูกต้อง" / "ลองบ่อยเกินไป" / "สิทธิ์ไม่เพียงพอจริง" ถูกต้อง ลบคำเทคนิค `401`/`403`/`LICENSE_SALT` ฯลฯ และแก้ `<label>` ซ้อน `<label>` (5) ไม่ให้ guard `requireStepUpIfEnrolled` ข้ามแบบไร้เงื่อนไขเมื่อบังคับจริง แต่ในช่วง `PROCESS` ต้องยังไม่บังคับกับบัญชีที่ยังไม่ได้เตรียมให้ล็อกเอาต์
- **Password login ของบัญชี UX/UI TEST MODE ระหว่าง `PROCESS`:** เสนอคง `/api/auth/login` เดิมไว้ **เฉพาะช่วงพัฒนา/ทดสอบ** (อาจครอบด้วย server flag `MBA_ENABLE_PASSWORD_LOGIN` ที่ default เปิดใน non-production และให้พี่ฆังเป็นผู้ตัดสินค่าบน production) เพื่อไม่ให้ `MODE TEST UX/UI` ที่ใช้บัญชี `.example.test` ล็อกอินไม่ได้ — **ขอพี่ฆังยืนยันว่าช่วงเปลี่ยนผ่านนี้ยังคง password login ไว้หรือไม่ และต้องการปิดเมื่อใด**

#### A.6 เกณฑ์ปลดสถานะ `PROCESS` ของข้อ 1 (Exit Criteria ฉบับใหม่ — แทนเกณฑ์ 8 ข้อเดิมที่เน้น enroll U01)

ต้องผ่าน **ครบทุกข้อ** และได้รับคำยืนยันจากพี่ฆังเท่านั้น จึงจะเปลี่ยนสถานะจาก `PROCESS` เป็นเสร็จสมบูรณ์ได้:

1. **บัญชีเมล์จริงผูกครบและถูกสิทธิ์:** มีอย่างน้อย 1 บัญชี `superadmin` และบัญชี `admin` ที่ได้รับอนุมัติจากพี่ฆัง ผูกกับอีเมล Google จริง (`email_verified=true`) ผ่าน flow ที่อนุมัติแล้ว และตรวจด้วย SELECT ยืนยันไม่มีอีเมลซ้ำ (`LOWER(email)`) · บัญชีที่ไม่ได้อยู่ใน `users` หรือไม่ใช่ `admin`/`superadmin` หรือถูกระงับ (`status` ไม่ใช่ active) **ล็อกอินด้วย Google ไม่ผ่าน**
2. **Google OAuth บน Deployed ทำงานจริงด้วย env ที่พี่ฆังตั้งเอง:** `MBA_GOOGLE_CLIENT_ID`, `MBA_GOOGLE_CLIENT_SECRET`, `MBA_GOOGLE_REDIRECT_URI` ตั้งบน Vercel ครบและ redirect URI ตรงกับที่ลงทะเบียนใน Google Cloud Console (ตรวจจากการคลิกจริงบน `https://micro-business-admin.vercel.app` ไม่ใช่แค่ local) · ใช้ env ชื่อ `MBA_GOOGLE_*` ไม่ชน `GOOGLE_REDIRECT_URI` ของ Drive · ไม่มี `client_secret` หรือ Google token หลุดไปฝั่ง browser (ตรวจ bundle/response/network headers)
3. **Session และ Logout สอดคล้องกัน:** หลัง Google login ได้ cookie `session-token` แบบ `httpOnly` (`secure` บน prod, `sameSite=lax`) เปิด `/admin` และ API `/api/admin/*` ได้ตาม role · กด Logout (`POST /api/auth/logout`) แล้วกลับมาใช้ session เดิมไม่ได้บน API และกลับเข้า `/` ได้ตามปกติ · กรณีเปลี่ยน `password_changed_at` แล้ว login ใหม่ทันที (วินาทีเดียวกัน) ต้องไม่เกิด "เพิ่ง login แล้วโดนเตะออก" หรือ "token เก่าใช้ต่อได้" (ต้องมี unit test คุมเงื่อนไขเวลาให้ชัดเจน)
4. **ความสัมพันธ์กับ password และ TOTP step-up เป็นไปตามที่พี่ฆังตัดสิน:** ถ้าปิด password login บน production แล้วต้องมีช่องทาง break-glass ที่ปลอดภัยและทดสอบแล้ว · ถ้ายังใช้ TOTP step-up สำหรับ license action ต้องปิด `v1:` `decryptSecret`/`encryptSecret` + การเข้ารหัส `totp_secret` ตอน enroll + UX Copy `STEPUP_REQUIRED`/`humanizeLicenseError`/`<label>` ซ้อน และทดสอบ step-up จริงบนบัญชีที่ enroll แล้วไม่ล็อกตัวเอง (ถ้าเลือกให้ Google login แทน TOTP step-up ต้องมีคำสั่งชัดเจนจากพี่ฆังว่าไม่บังคับ `requireStepUpIfEnrolled` แบบ TOTP อีกต่อไป และเอกสารนโยบาย 4.1 ต้องถูกอัปเดตตามนั้นในคราวเดียวกัน — ห้ามเหลือนโยบายบอกบังคับ TOTP แต่โค้ดถอดออกเงียบ ๆ)
5. **Rate limit & Anti-abuse ทำงานจริง:** `/api/auth/google` และ `/api/auth/google/callback` มี rate limit ของตัวเอง (ไม่ใช่แค่พึ่ง `login_rate_limits` fail-open แบบเงียบ ๆ — ต้องมี log/alert เมื่อ rate-limit store ล่ม), ใช้ PKCE + state + nonce ครบ, state cookie ใช้ครั้งเดียวและถูกลบหลัง callback, เปิด callback ซ้ำด้วย URL เดิมไม่ผ่าน
6. **ผ่าน UAT `MODE TEST UX/UI` ครบ DoD 4 ข้อบนหน้าเว็บจริง (คลิก/กรอกจริง):**
   - **Happy Path จบ flow:** ผู้ดูแล (`superadmin` และ `admin` ที่ผูกเมล์จริงแล้ว) กด "เข้าสู่ระบบด้วย Google" → เลือกบัญชี Google จริง → กลับเข้า `/admin` สำเร็จ → ทำงานหลัก (เช่น เปิดหน้า licenses / System Console ตามสิทธิ์) → กด Logout กลับหน้า login สำเร็จ
   - **Unhappy Path อย่างน้อย 2 เคส (ทำได้จริงบนหน้าจอ):** (ก) กดยกเลิกที่หน้า Google consent → กลับมาหน้า login พร้อมข้อความเข้าใจง่าย กดใหม่ได้ (ข) ใช้บัญชี Google อีกอีเมลที่ไม่ได้ผูกกับระบบ → แสดงข้อความ "อีเมลนี้ยังไม่ได้ผูกกับบัญชีผู้ดูแลระบบ" ไม่เข้า `/admin` (ค) เปิดลิงก์ callback เดิมซ้ำ → แจ้งเซสชันหมดอายุ/ไม่ถูกต้องและให้เริ่มใหม่ได้ ไม่ค้างจอ
   - **UX Copy ผ่าน:** ไม่มี `PROCESS` ดิบ, `company_id`, `JSON`, `401`, `403`, `outbox`, `SQL`, stack trace หรือชื่อ env key บนหน้าจอ และไม่มีข้อความให้ "เข้าสู่ระบบผ่าน Core" หรือสับสน `license_key` กับ `link_code`
   - **Screenshot ก่อน–หลัง:** เก็บภาพหน้าจอจริงก่อนกด Google, หน้าจอ Google, หลังเข้า `/admin` สำเร็จ และภาพ Unhappy Path อย่างน้อย 2 เคส เก็บที่ `screenshots/` หรือ `Developer-Team/dev-queue/qa-YYYY-MM-DD/evidence/` ระบุ path ในรายงาน
   - **Responsive & Accessibility:** ตรวจที่ความกว้าง `360px` และ `768px` ตาม `AGENTS.md` (และตรวจเพิ่ม `320px`, `390px`, `1280px` ตามแนว `mbsuite-ux-skill`) ไม่มี scroll แนวนอน, ปุ่ม touch target ≥ 44px, ใช้ keyboard `Tab`/`Enter` และ focus visible ได้
7. **Anti-Drift ครบในรอบเดียวกัน:** อัปเดต `POLICY-IMPROVEMENT-PLAN.md`, `GAP-REPORT-POLICY-v1.0-2026-12-25.md`, `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md` และเอกสารแม่ที่เกี่ยวข้องตามสถานะจริง พร้อมวันที่ `YYYY-MM-DD`, commit hash ของ local commit (หรือ `ยังไม่ commit — working tree` พร้อม base HEAD หากยังไม่ได้รับอนุญาต commit), รายชื่อไฟล์ที่แก้จริง และมี **คำยืนยันจากพี่ฆัง** ว่า "ทดสอบทุกอย่างหมดแล้ว" จึงปลด `PROCESS`

---

### Workstream B — ระบบแจ้งเตือน/เฝ้าระวังผ่าน **Telegram Bot เดียว** (อนุมัติช่องทางและการเก็บ secret แล้ว)

**สถานะ:** ช่องทาง **Telegram Bot ได้รับอนุมัติจากพี่ฆังแล้ว** และ **การเก็บ secret ใน env ฝั่ง server (`MBA_ALERT_*`) ได้รับยืนยันแล้ว** (ไม่เก็บลง DB ไม่ต้อง DDL MVP ค่าจริงพี่ฆังตั้งเอง) · **ตัวโค้ดยังไม่ได้เขียน** เพราะคำสั่งปัจจุบันคือ "เขียนแผนไว้ก่อนแก้ไข" — รอคำสั่งพี่ฆังให้เริ่มแก้โค้ด

#### B.1 รูปแบบการส่งและ Env (ล็อกตามที่อนุมัติ — ไม่ใช้ LINE/Discord)

- **ปลายทางเดียวของ MVP:** `POST https://api.telegram.org/bot<TOKEN>/sendMessage` ด้วย server `fetch` (`Content-Type: application/json` หรือ form-urlencoded โดยทั่วไป JSON สะดวกกว่า) ส่ง body `{ chat_id, text, disable_web_page_preview: true }` — **ไม่ต้องลง SDK เพิ่มใน `package.json`** และ **ไม่ต้องแก้ CSP `connect-src`** เพราะ request ออกจากฝั่ง server ไม่ใช่ browser
- **ชื่อ env keys (เขียนเฉพาะชื่อ ห้ามพิมพ์ค่าลงไฟล์/แชต/หน้าจอ และห้ามใช้ prefix `NEXT_PUBLIC_`):**
  - `MBA_ALERT_PROVIDER` = ค่าเริ่มต้นแนะนำ `"telegram"` (ถ้าไม่ตั้งค่านี้ ให้ระบบถือว่าเปิดใช้เมื่อมี token+chat_id ครบ หรือกำหนดให้ต้องตั้ง `telegram` ชัดเจน — แนวทางที่ปลอดภัยที่สุดคือ **ถ้าไม่ได้ตั้ง `MBA_ALERT_PROVIDER=telegram` ให้ระบบแจ้งเตือนอยู่ในสถานะ "ยังไม่เปิดใช้งาน" และแสดงใน System Console ว่าต้องตั้งค่าอะไร โดยไม่ส่งจริงจนกว่าจะตั้งครบ** เพื่อกันการยิงออกโดยไม่ตั้งใจ)
  - `MBA_ALERT_TELEGRAM_BOT_TOKEN` — token จาก BotFather (secret ฝั่ง server เท่านั้น)
  - `MBA_ALERT_TELEGRAM_CHAT_ID` — ID ของผู้ใช้/กลุ่ม/ห้องที่รับแจ้งเตือน (อาจเป็นค่าติดลบสำหรับ group/supergroup — validate เป็น string ที่ขึ้นต้นด้วยเลขหรือ `-` ตามรูปแบบ Telegram ไม่ใช่ URL อิสระ) · **ข้อควรทราบ:** สำหรับแชตส่วนตัวผู้รับต้องกด Start bot ก่อน และสำหรับกลุ่มต้องเชิญ bot เข้ากลุ่มก่อน มิฉะนั้น Telegram จะตอบ error 403/400
  - ทางเลือก (ไม่บังคับ): `MBA_ALERT_MIN_SEVERITY` (`critical` | `warning` | `info` — ค่าเริ่มต้นแนะนำ `warning` หรือ `critical` ตามที่เห็นควร) และ `MBA_ALERT_COOLDOWN_SEC` (ค่าเริ่มต้นเช่น `300` วินาที = 5 นาที ต่อเหตุการณ์ที่ fingerprint ซ้ำกัน)
  - **ไม่มี** `MBA_ALERT_LINE_*` หรือ `MBA_ALERT_DISCORD_*` และไม่สร้าง adapter ของ LINE/Discord ใน MVP
- **การเตรียมฝั่งพี่ฆัง (ทำเอง ไม่ต้องส่ง token ให้ AI):** สร้าง bot ผ่าน `@BotFather` บน Telegram → นำ token ไปตั้ง `MBA_ALERT_TELEGRAM_BOT_TOKEN` บน Vercel ของ MBA → เปิดหาบ bot แล้วกด Start (หรือเชิญเข้ากลุ่มแจ้งเตือน) → หา `chat_id` ของปลายทาง (พี่ฆังดูได้จากการเรียก `getUpdates` เองในเครื่องของพี่ฆัง โดยไม่ต้องส่ง token มาให้ AI) → ตั้ง `MBA_ALERT_TELEGRAM_CHAT_ID` และ `MBA_ALERT_PROVIDER=telegram` บน Vercel → redeploy เมื่อพร้อม

#### B.2 โครงสร้างโค้ดที่เสนอ (เมื่อได้รับอนุญาตแก้โค้ด)

- **`lib/alerts/index.ts` (ฝั่ง server เท่านั้น):** ฟังก์ชันหลัก `sendAlert(input: { severity: 'critical' | 'warning' | 'info'; title: string; body: string; dedupeKey: string; actor?: string })` → คืนผลลัพธ์ `{ sent: boolean; skippedReason?: 'disabled' | 'not_configured' | 'cooldown' | 'below_min_severity'; error?: string }` (error message ต้องผ่าน `redactSecrets` ก่อนคืนเสมอ)
- **`lib/alerts/telegram.ts`:** รับผิดชอบยิง `https://api.telegram.org/bot<TOKEN>/sendMessage` เท่านั้น:
  - **SSRF guard แบบ hardcode host:** base URL ต้องเป็น literal `https://api.telegram.org` ในโค้ด **ห้ามรับ base URL หรือ host จาก env หรือ input ผู้ใช้** (ป้องกันคนแก้ env ชั่วคราวแล้วให้ส่ง token ไปโดเมนอื่น หรือทำ SSRF) — token ใส่อยู่ใน URL path ของ request ฝั่ง server เท่านั้น **ดังนั้นห้าม `console.error(url)` หรือ log error ที่มี full URL ของ Telegram เพราะจะหลุด token** (ต้อง log เฉพาะ `error.message` ที่ sanitize แล้ว โดยตัด substring ตรง token ออกเสมอ — สำคัญมาก: Node `fetch`/`TypeError` บางครั้งแนบ URL หรือ cause ที่มี token ได้ ต้องเขียน `sanitizeTelegramError(err, token)` แทนที่ token ด้วย `[REDACTED]` ทุกครั้ง)
  - `AbortSignal.timeout(4000)` (timeout 4 วินาที — ไม่ให้ request หลักค้าง)
  - Retry จำกัดสูงสุด 1 ครั้งเฉพาะ network timeout หรือ HTTP 5xx (และ HTTP 429 ให้อ่าน `parameters.retry_after` แล้วใส่ cooldown แทนการยิงซ้ำทันที)
  - ตรวจ HTTP status 2xx **และ** parse JSON body ของ Telegram ต้องมี `ok === true` (Telegram คืน `{"ok":false,"error_code":...,"description":...}` เมื่อ chat_id ผิดหรือ bot ถูกบล็อก แม้บางกรณี HTTP 4xx — ต้องเช็ก `ok` จริง) · เก็บเฉพาะ `error_code` กับ `description` ที่ผ่าน redact แล้ว ไม่เก็บ response body ดิบทั้งก้อน
- **กลไก Non-blocking และกัน Spam (สำคัญสำหรับ production serverless บน Vercel):**
  - **ใช้ `after()` จาก `next/server`** สำหรับส่ง alert ที่เกิดจาก request handler (Next `16.4.6` มี `after` stable — ตรวจพบ `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/after.md` แล้ว และตอน implement จะอ่าน doc นี้ซ้ำเพื่อยึด lifecycle ของ Next 16.4.6 โดยตรง เช่น `after` ต้องรันได้แม้ response ถูกส่งกลับแล้ว และห้ามเรียก `after` ใน context ที่ไม่มี request scope) · งานที่ไม่ได้อยู่ใน request scope (ถ้ามี) ต้อง `await` แบบ race timeout หรือจำกัดเวลาชัดเจน ไม่ fire-and-forget ลอย ๆ จน serverless ปิดก่อนส่งเสร็จ
  - **Dedup / Cooldown:** เก็บ key `dedupeKey` เช่น `alert:license:verify-disabled` หรือ `alert:audit-failed:revoke:<ref>` ลง in-memory `Map` ใน process พร้อม `lastSentAt` (และตั้ง max size ของ Map กัน memory leak เช่นลบ key เก่าสุดเมื่อเกิน 1,000 entries) · **ข้อจำกัดที่ต้องระบุตรง ๆ:** in-memory cooldown บน Vercel serverless มีผลเฉพาะภายใน warm instance เดียว — ถ้าเกิดหลาย instance พร้อมกัน alert อาจซ้ำได้บ้าง ซึ่งยอมรับได้ใน MVP เพราะไม่ต้อง DDL สร้างตารางใหม่ (ถ้าต้องการ cooldown แบบ global ต้องใช้ Postgres table — ต้องขออนุมัติ DDL + TOTP แยก ซึ่ง MVP นี้ตัดออก)
  - **Fail-open ต่อ business flow:** การส่ง Telegram ล้มเหลว/timeout/ยังไม่ตั้งค่า **ต้องไม่ทำให้ login, issue, renew, revoke หรือ health check หลักล้มเหลว** เด็ดขาด (catch error ภายใน `sendAlert` เสมอ ไม่โยน exception ออกนอก `sendAlert`)
  - **Redact & UX Copy ภายในข้อความแจ้งเตือน:**
    - ผ่าน `redactSecrets(text)` ก่อนส่งเสมอ: ลบ/แทนที่ pattern ที่คล้าย bot token (`\d+:[A-Za-z0-9_-]{20,}`), `password`, `password_hash`, `totp_secret`, JWT (`eyJ...`), connection string (`postgres(ql)?://[^\s]+`) และ **ห้ามใส่ `license_key` เต็ม** (ถ้าจำเป็นต้องอ้างถึง license ให้ใช้ชื่อร้าน + `shop_code` รูปแบบ `R+6` หรือ mask เหลือเฉพาะส่วนท้ายที่ไม่เปิดเผย secret ทั้งหมด)
    - ใช้ชื่อร้าน/ชื่อผู้ใช้ + `shop_code` (`R+6`) แทน `company_id` · จำกัดความยาว `text` ไม่เกิน ~3,500 ตัวอักษร (เผื่อ limit 4,096 ของ Telegram กันส่งไม่ผ่าน HTTP 400 เมื่อ stack/message ยาวเกิน) และตัดข้อความจาก `error.message` ที่ไม่ได้ sanitize ดิบ ๆ
    - ใช้ plain text เป็นค่าเริ่มต้น (ไม่ใส่ `parse_mode` หรือถ้าใช้ `HTML` ต้อง escape `<`, `>`, `&` ทุกตัวเพื่อไม่ให้ parse error หรือ injection — **แนวทาง MVP: ไม่ส่ง `parse_mode` เลย ใช้ plain text ล้วน** ปลอดภัยที่สุด)

#### B.3 เหตุการณ์ที่จะส่ง Telegram Alert ใน MVP (ผูกกับสิ่งที่มีอยู่จริงในโค้ด)

| ระดับ | เหตุการณ์ | จุดต่อในโค้ดเมื่อ implement | ตัวอย่างเนื้อหา (ปลอด secret, ไม่มี `company_id`) |
|---|---|---|---|
| **Critical (P1)** | **Audit ของ `revokeLicense` ล้มเหลวหลังระงับ license สำเร็จแล้ว** (เคสนอก transaction ตาม R4-16 — ถ้าพี่ฆังไม่อยากย้ายเข้า tx นี่คือตัวช่วยไม่ให้เหตุการณ์นี้ "เงียบหาย" ตามที่โค้ด R4-16 กังวลเรื่อง audit ล้มเหลวแต่ไม่ได้ห้ามแจ้งเตือน) | `lib/license-service.ts` ใน `catch` ของ `insertEvent` ของ `revokeLicense` (`:268-295`) | `ระงับสิทธิ์ใช้งานสำเร็จ แต่บันทึกประวัติล้มเหลว — ร้าน: <ชื่อร้าน> (รหัสร้าน Rxxxxxx) กรุณาตรวจสอบประวัติใน System Console` (plain text ภาษาไทยชัดเจน ไม่ใส่ emoji หรือ `parse_mode`) |
| **Critical (P1)** | **DB หลักหรือ health สำคัญผิดปกติ** ที่ตรวจพบจากจุดเช็กของระบบ/Console (จำกัดความถี่ด้วย cooldown) | `lib/alerts` เรียกจาก health check ภายใน (`lib/db.ts` query ล้มเหลวซ้ำ หรือ scheduled check ถ้ามี) | `"ฐานข้อมูลหลักเชื่อมต่อไม่ได้ชั่วคราว กรุณาตรวจสอบ"` |
| **Critical (P1)** | **Online license verify ไม่พร้อมใช้งานเชิง config ที่ตรวจพบได้** (`verifyTokenConfigured === false` จาก `lib/env.ts` — ตอนนี้บน deployed เป็นค่านี้อยู่ ควรแจ้งครั้งเดียวเมื่อส่ง test/health check ไม่ใช่ยิงทุก request) | จุด health check / System Console (ไม่ยิงใน hot path ของ `/api/license/verify` ทุกครั้ง) | `"ช่องทางตรวจสอบสิทธิ์ใช้งานออนไลน์ยังตั้งค่าไม่ครบ โมดูลอาจต้องใช้การตรวจแบบออฟไลน์ชั่วคราว"` |
| **Warning (P2)** | **Login / Step-up ผิดปกติซ้ำ ๆ** จนชน rate limit (`login_rate_limits`) หรือ step-up fail ถี่ผิดปกติ หรือ rate-limit store ล่มจน fail-open | `app/api/auth/login/route.ts` (เฉพาะกรณีติด 429 ซ้ำเกิน threshold หรือ rate-limit query throw), `app/api/admin/security/step-up/route.ts` | `"ตรวจพบการพยายามเข้าสู่ระบบไม่สำเร็จซ้ำหลายครั้ง กรุณาตรวจสอบความปลอดภัย"` (ไม่ใส่รหัสผ่าน/รหัส TOTP ที่กรอกมา) |
| **Warning (P2)** | **Google login ผิดปกติ** เช่น callback `state` ไม่ตรงซ้ำหลายครั้ง หรือแลก token กับ Google ล้มเหลวต่อเนื่อง (ระดับระบบ ไม่ใช่ผู้ใช้กด cancel ครั้งเดียว) | `app/api/auth/google/callback/route.ts` (เมื่อ implement Workstream A) | `"การเชื่อมต่อเข้าสู่ระบบ Google ล้มเหลวหลายครั้งติดต่อกัน กรุณาตรวจสอบการตั้งค่า"` |
| **Info (P3)** | **Test alert จาก System Console** (ให้พี่ฆัง/ superadmin ทดสอบว่า Telegram เชื่อมต่อได้จริง) | `POST /api/admin/console/alerts/test` (Workstream C) | `"ทดสอบการแจ้งเตือน MBA สำเร็จ — ส่งโดยผู้ดูแลระบบ <ชื่อ/อีเมลผู้กด>"` (ระบุเฉพาะ `superadmin` เท่านั้นที่กดได้) |
| **รอการยืนยันก่อนผูก (ไม่ใส่ใน scope อัตโนมัติ)** | **Franchise Push Sync ล้มเหลวจากสาขา** | ยังไม่มี endpoint/จุดรับ Push production ในโค้ด MBA `401b2e6` (ตรวจ §2.4) — เมื่อมีงาน implement รับ Push ที่ได้รับอนุมัติ จึงจะเชื่อม `sendAlert` เข้าจุด error ของ Push handler ได้ · **ห้าม**เอา `sync-docker-from-neon.sh` (dev mirror) มาใช้แทนการแจ้งเตือน production | — |

- **รูปแบบตัวอย่างข้อความในตารางด้านบนเป็น "แม่แบบเนื้อหา"** — ตอน implement ใช้ข้อความ plain text ภาษาไทยชัดเจน ไม่ใส่ `parse_mode` และใส่ `shop_code` เฉพาะเมื่อดึงจากตาราง `mbs_*_shops.code` ได้จริงผ่าน allowlist `MODULE_SHOP_TABLES` ใน `lib/shop-codes.ts` (ตาราง `companies` **ไม่มี**คอลัมน์ `shop_code` — ตรวจ SELECT `information_schema` แล้ว 2026-12-30; ต้อง map ผ่าน helper ใน `lib/shop-codes.ts` เท่านั้น และถ้าหารหัสร้านไม่พบให้แสดงเฉพาะ `companies.name` **ห้าม fallback ไปแสดง `company_id`**)
- **ความปลอดภัยเพิ่มเติมตอน log error ของฐานข้อมูลใน `lib/license-service.ts`:** ปัจจุบัน `catch (auditError)` ของ `revokeLicense` ทำ `console.error(..., auditError)` ซึ่ง error ของ `pg` บางชนิดอาจมี `detail` แนบค่าข้อมูลที่ล้มเหลว (เช่น ค่าคอลัมน์ใน constraint) อาจเผลอพา `previousKey` ไปด้วย → เมื่อ implement alert ต้องเปลี่ยนเป็น log เฉพาะ `error.code` (รหัส SQLSTATE เช่น `23505` สำหรับ log ภายใน server เท่านั้น ไม่ส่งเข้า Telegram ในฐานะ UX copy) และ `error.message` ที่ผ่าน `redactSecrets()` และแทนที่ `previousKey` ด้วย `[REDACTED]` ชัดเจน ไม่ส่ง `previousKey` เข้า Telegram หรือ `mba_audit_log` เด็ดขาด

---

### Workstream C — System Console ของระบบ (อนุมัติ **ตัวเลือก 1** แล้ว)

**สถานะ:** สิทธิ์การเข้าถึงได้รับอนุมัติตาม **ตัวเลือก 1** แล้ว → **ดู System Console ได้เฉพาะ `admin` และ `superadmin` · action / ส่ง test alert เฉพาะ `superadmin` (`superadminOnly: true`)** · ยังไม่มีโค้ดใน repo `401b2e6` (ไม่มี `app/admin/console` หรือ `/api/admin/console/*`) และรอคำสั่งพี่ฆังให้เริ่มเขียนโค้ด

#### C.1 Route, เมนู และการตั้งสิทธิ์ (ตรงกับ `proxy.ts`, `hasPermission`, `requirePermission` จริง)

- **หน้าเว็บ:** `app/admin/console/page.tsx` → URL `/admin/console`
  - เพิ่มเมนูใน `components/admin/Sidebar.tsx` (ชื่อเมนู **"System Console"** หรือ **"คอนโซลระบบ"** — แนะนำใช้ชื่อภาษาไทยชัดเจน เช่น `"ตรวจสอบระบบ"` พร้อมคำอธิบาย ไม่ใช้ศัพท์เทคนิคเกินจำเป็นบนหน้าจอ แต่ URL คือ `/admin/console` ตามเดิม) และลิงก์ทางลัดจาก `app/admin/page.tsx` แสดงเฉพาะ role `admin`/`superadmin` (อ่านจาก session/server component หรือ `/api/admin/permissions/me` ที่มีอยู่ — ซ่อนเมนูเป็นเพียง UX การป้องกันจริงอยู่ที่ server ทั้ง `proxy.ts` และ `requirePermission`)
  - **ไม่เพิ่ม** `/admin/console` หรือ `/api/admin/console` เข้า `isPublicPath` ใน `proxy.ts` เด็ดขาด → ได้ guard JWT + role `admin`/`superadmin` ของ `proxy.ts` ทุก request
- **Slug ใน `PERMISSION_CATALOG` (`lib/mbs-permissions.ts`):** ต้องเพิ่มทั้ง 2 รายการใน array `PERMISSION_CATALOG` ฝั่งโค้ด (เพราะ `hasPermission` เช็ก `if (!descriptor) return false` ก่อน `isPrivileged` bypass — ไม่เพิ่มแม้ `superadmin` ก็ไม่ผ่าน):
  ```ts
  { slug: 'system.console.read', module: 'system', action: 'read', label: 'ดูข้อมูลสถานะและบันทึกระบบ' },
  { slug: 'system.console.manage', module: 'system', action: 'manage', label: 'ทดสอบการแจ้งเตือนและดำเนินการระบบ', superadminOnly: true },
  ```
  - `action: 'read'` → map เป็น `can_read`, `action: 'manage'` → map เป็น `can_manage` (`ACTION_COLUMN` รองรับทั้งสองค่าใน `mbs-permissions.ts:65-72` — ตรวจแล้ว)
  - สำหรับ `system.console.read`: ไม่ใส่ `superadminOnly` ใน descriptor → `admin` และ `superadmin` ผ่าน `isPrivileged(user)` ทันทีโดย **ไม่ต้อง INSERT ลง `group_permissions`** และ role อื่นถูก `proxy.ts` ตอบ 403 อยู่แล้ว
  - สำหรับ `system.console.manage`: ใส่ `superadminOnly: true` ใน descriptor **และ** ส่ง option `{ superadminOnly: true }` ให้ `requirePermission` อีกชั้น → ตรวจ `isSuperadmin` จาก `auth.user` ที่ `loadAuthUser` อ่าน `role` สดจาก DB (ไม่ใช่แค่ role ใน JWT) ปลอดภัยกว่ากรณี token เก่ามี role เกินจริง
  - **ไม่ต้องแตะ `POST/PUT /api/admin/permissions` (คงตอบ `501 RBAC_WRITE_PAUSED` ตามเดิม)** ไม่ DDL ไม่ GRANT ใหม่บน Neon

#### C.2 API Endpoints ของ System Console

| Method & Path | Guard ฝั่ง server | ข้อมูลที่คืน / หน้าที่ |
|---|---|---|
| `GET /api/admin/console/overview` | `requirePermission(request, 'system.console.read')` (`admin` + `superadmin` ดูได้) | สถานะ DB จริง (`SELECT 1` + latency ms + `SELECT current_user` แสดงเฉพาะชื่อ DB role เช่น `neondb_owner` พร้อมคำเตือนภาษาไทยถ้าใช้ role ระดับ owner แทน role อ่านอย่างเดียว — ห้ามคืน connection string/host/password), readiness แบบ **boolean** เท่านั้น (`dbConfigured`, `shopRoDbConfigured`, `verifyTokenConfigured`, `sessionSecretConfigured` — แปลงเป็นป้ายภาษาไทยบน UI ไม่โชว์ชื่อ env key), `alert` (`provider: 'telegram'` คงที่, `configured: boolean` เช็กจาก `MBA_ALERT_PROVIDER` + `MBA_ALERT_TELEGRAM_BOT_TOKEN` + `MBA_ALERT_TELEGRAM_CHAT_ID` present ไม่คืนค่าจริง), `rollout` (`twoFactorPolicy: 'PROCESS'`, `googleLoginEnvReady: boolean`, `passwordLoginEnabled: boolean`), ตัวเลข aggregate (`activeLicenses`, `revokedLicenses`, `totpEnabledUsers`) — **ไม่มี `company_id` ไม่มี `license_key`** |
| `GET /api/admin/console/audit?limit=50&source=all` | `requirePermission(request, 'system.console.read')` | อ่าน audit แบบ read-only ด้วย zod validate query (`limit` integer 1–100 default 50, `source` enum `'all' \| 'license' \| 'system'` ผ่าน allowlist ห้ามเอา input ไปต่อ SQL) · อ่านจาก 2 แหล่งที่มีอยู่แล้วตามหัวข้อ C.3 ด้านล่าง · timeout query จำกัด (`statement_timeout` ระดับ session/transaction หรือ client timeout สั้น) |
| `POST /api/admin/console/alerts/test` | `requirePermission(request, 'system.console.manage', { superadminOnly: true })` + `requireStepUpIfEnrolled(request, auth.user)` (ข้ามอัตโนมัติเมื่อ `!totpEnabled`; ต้องแก้ UX Copy กรณี `STEPUP_REQUIRED` ให้ถูกต้องเมื่อมีบัญชีเปิด TOTP จริง) | Body ผ่าน zod: `{ confirmed: z.literal(true), note?: z.string().max(120) }` · ผ่าน CSRF Origin check อัตโนมัติของ `requirePermission` (ห้ามตั้ง `allowMissingOrigin: true`) · มี **server-side rate limit เฉพาะ endpoint**: เช่น สูงสุด 3 ครั้ง/10 นาทีต่อ `user.id` และมี global cooldown ร่วมกันขั้นต่ำ 30 วินาทีต่อทุก test alert (กัน superadmin หลายคน/หลายแท็บกดซ้ำจนชน Telegram 429 — เก็บใน `login_rate_limits` แบบ best-effort ที่มี logging เมื่อ DB ล่ม และเสริม in-memory guard ใน process) · เรียก `sendAlert` ของ Telegram (Workstream B) · ส่งผลลัพธ์กลับเป็นภาษาไทย: สำเร็จ = `"ส่งข้อความทดสอบไปยัง Telegram เรียบร้อยแล้ว"`, ยังไม่ตั้ง env = `"ยังไม่ได้ตั้งค่าการแจ้งเตือน กรุณาให้ผู้ดูแลระบบสูงสุดตรวจสอบการตั้งค่าของเซิร์ฟเวอร์"` (ห้ามบอกชื่อ env key บนจอ), Telegram ปฏิเสธ (เช่น bot ถูกบล็อก/chat_id ไม่ถูก) = `"ส่งข้อความไปยัง Telegram ไม่สำเร็จ กรุณาตรวจสอบว่าได้เริ่มต้นการใช้งานกับ Bot หรือเชิญ Bot เข้ากลุ่มแล้ว"` (ผ่าน `redactSecrets` และห้ามคืน URL ที่มี token) |

- **ห้ามมีใน System Console (MVP และอนาคตถ้าไม่ได้รับอนุมัติพิเศษ):** SQL editor / รัน query อิสระจากผู้ใช้ / shell command / ปุ่มแก้ env หรือ secret จากหน้าจอ / ปุ่มสั่ง deploy หรือ `git push` / ปุ่ม revoke หรือ issue license จากหน้า Console โดยตรง (license action ยังต้องทำผ่าน flow license เดิมที่มี `confirmed_by_human` + guard + step-up ครบ) / การแตะตาราง `ai_alerts`

#### C.3 แหล่งข้อมูล Audit บนหน้า Console — ระวังหลุด `license_key` (สำคัญมาก ตรวจจาก SELECT `information_schema` 2026-12-30)

- **คอลัมน์จริงของ `subscription_events`:** `id`, `company_id`, `action`, `license_type`, **`license_key` (`text`)**, `expires_at`, `max_users`, `amount`, `notes`, **`payload` (`jsonb`)**, `created_by`, `created_at`
  - `subscription_events` เก็บ **`license_key`** อยู่จริง (และ `insertEvent` ของ revoke บันทึก `licenseKey: previousKey` ลงคอลัมน์นี้ด้วย) ⇒ **ห้ามใช้ `SELECT *` จาก `subscription_events`** และ **ห้าม SELECT `license_key` หรือ `payload` ออกมาเลย** (แม้แต่ mask ฝั่ง JS ก็ไม่ปลอดภัยเท่าไม่ดึงออกจาก DB — ให้ไม่ SELECT คอลัมน์เหล่านั้นใน SQL)
  - SELECT เฉพาะคอลัมน์ปลอดภัย เช่น `e.id, e.action, e.license_type, e.expires_at, e.max_users, e.amount, e.created_at` ร่วมกับ `JOIN companies c ON c.id = e.company_id` แล้วเลือกแสดงเฉพาะ `c.name` (ชื่อร้าน/บริษัท) และ `shop_code` ที่ resolve จาก `lib/shop-codes.ts` — **ห้ามส่ง `company_id` หรือ `c.license_key` กลับไปใน JSON response** (`notes` เป็นข้อความกรอกเองให้แสดงเฉพาะหลังผ่าน `redactSecrets` และตัดความยาว หรือไม่แสดงใน MVP เพื่อความปลอดภัย)
- **`mba_audit_log`:** SELECT เฉพาะ `id, actor, action, target, status, details, created_at` แล้วส่ง `details` (ซึ่งเป็น `text`) ผ่าน `redactSecrets` + ตัดความยาวไม่เกิน 500 ตัวอักษร ก่อนส่งออก API และ render ด้วย React text ปกติ (`{row.details}`) **ห้ามใช้ `dangerouslySetInnerHTML`** ทุกจุด (ไม่ว่าข้อมูลจะมาจาก `details` หรือ `notes`) — โดยเฉพาะ `target` ของ `mba_audit_log` ถ้าในอนาคตมีคนใส่ `company_id` ไว้ ให้แสดงเฉพาะ label ที่ปลอดภัยและกรอง pattern ตัวเลขอ้างอิงภายในที่ไม่ใช่ `shop_code` ออก (ใน MVP เมื่อแอปเป็นคนเขียนเอง ให้ใส่ `shop_code` หรือชื่อร้านใน `target` เลยเพื่อไม่ให้มี `company_id` หลุด)
- **การแสดงผลรวม:** ใช้รูปแบบ timeline/list ที่ responsive บนมือถือ (บน `360px` ใช้การ์ดแนวตั้งแสดง เวลา / เหตุการณ์ / ผู้ทำรายการ / สถานะ / ร้านหรือรหัสร้าน แทนตารางกว้างที่ต้องเลื่อนแนวนอน หรือมี horizontal scroll แบบมี label ชัดเจนตาม `responsive-table` guideline — แนะนำ card layout บนจอเล็กและ table บน `≥768px`), แยก badge สถานะ `done`/`sent` = "สำเร็จ", `failed` = "ไม่สำเร็จ", สถานะ `PROCESS` = "อยู่ระหว่างพัฒนาและทดสอบ" พร้อม tooltip/คำอธิบายภาษาไทย (คำว่า `PROCESS` ถ้าจะแสดงในส่วนข้อมูลเทคนิคของผู้ดูแลระบบให้แสดงควบคู่กับคำอธิบายภาษาไทยเสมอ ไม่ใช่คำเดียวลอย ๆ และห้ามแสดงบนหน้า login ของผู้ใช้ทั่วไป)

#### C.4 ส่วนประกอบบนหน้าจอ System Console (ต้องโหลด `mbsuite-ux-skill` ก่อนเขียน UI)

1. **แถบหัวข้อและป้ายสถานะรวม:** ชื่อ "ตรวจสอบระบบ (System Console)" + เวลาที่อัปเดตล่าสุด (รูปแบบไทย ชัดเจน ไม่มี `Z`/ISO ดิบ) + ปุ่ม "รีเฟรชสถานะ" (มี `loading` state และกันกดซ้ำระหว่างโหลด) · badge ใหญ่ชัดเจน 3 กลุ่ม: **ฐานข้อมูล**, **ช่องทางตรวจสอบสิทธิ์ออนไลน์**, **การแจ้งเตือน Telegram** (สถานะ: "พร้อมใช้งาน" / "ต้องตรวจสอบ" / "ยังไม่ได้ตั้งค่า" — ใช้สีร่วมกับข้อความและไอคอน ไม่พึ่งสีอย่างเดียวตาม WCAG 2.2 AA)
2. **คำเตือนที่ต้องแสดงเด่นชัดเมื่อเข้าเงื่อนไข (ไม่ใช่ซ่อนใน tooltip):**
   - หาก `verifyTokenConfigured === false`: แสดง banner เตือนว่า `"ช่องทางตรวจสอบสิทธิ์ใช้งานออนไลน์ยังไม่พร้อม โมดูลอื่นที่ตรวจสอบแบบออนไลน์อาจใช้ไม่ได้จนกว่าจะตั้งค่าให้ครบ"` (ตอนนี้เป็นสถานะจริงบน deployed — ไม่พิมพ์ชื่อ `MBS_LICENSE_VERIFY_TOKEN` บนหน้าจอ ให้แนะนำช่องทางติดต่อผู้ดูแลระบบสูงสุดเพื่อตั้งค่า)
   - หาก DB role เป็น `neondb_owner`: แสดง `"การเชื่อมต่อฐานข้อมูลกำลังใช้สิทธิ์เจ้าของฐานข้อมูล (ไม่ใช่สิทธิ์อ่านอย่างเดียว)"` (ชื่อ role ทางเทคนิคแสดงได้ในรายละเอียดสำหรับผู้ดูแล เพราะไม่ใช่ password/secret ตามกฎ — หรือซ่อนเฉพาะในส่วนรายละเอียดของ `superadmin` เพื่อให้เรียบร้อยยิ่งขึ้น: แนวทางนี้ปลอดภัยและข้อมูลไม่ขาด)
   - ป้ายสถานะการยืนยันตัวตน 2FA / Google: แสดง `"สถานะนโยบาย 2FA / ล็อกอิน Google: อยู่ระหว่างการพัฒนาและทดสอบ (PROCESS)"` สำหรับ `admin`/`superadmin` พร้อมคำอธิบายว่า `"ระหว่างนี้ยังไม่บังคับการล็อกอินแบบใหม่จนกว่าการทดสอบจะเสร็จสมบูรณ์"` และแสดงจำนวนผู้ใช้ที่เปิดใช้ยืนยันสองขั้นตอนเป็นตัวเลข aggregate เท่านั้น (เช่น `"เปิดใช้แล้ว 0 จาก 60 บัญชี"`) ไม่แสดงรายชื่อ `totp_secret` หรือข้อมูลลับใด ๆ
3. **ส่วนสถานะการแจ้งเตือน Telegram และปุ่ม "ส่งข้อความทดสอบ":**
   - แสดงสถานะ `"ตั้งค่าการแจ้งเตือนแล้ว"` หรือ `"ยังไม่ได้ตั้งค่าการแจ้งเตือน (ต้องตั้งค่าที่ฝั่งเซิร์ฟเวอร์)"` — **ไม่มีช่องกรอก bot token หรือ chat_id บนหน้าเว็บ** (สอดคล้องกับการยืนยันของพี่ฆังว่าเก็บใน env ฝั่ง server ไม่เก็บลง DB)
   - สำหรับ **`admin` (ไม่ใช่ `superadmin`):** ปุ่ม "ส่งข้อความทดสอบ" **disabled พร้อมข้อความอธิบายกำกับ** `"เฉพาะผู้ดูแลระบบสูงสุด (Super Admin) เท่านั้นที่ส่งการแจ้งเตือนทดสอบได้"` (ไม่ใช่ปุ่มหายไปเฉย ๆ ทำให้งง และต้องมี guard ซ้ำที่ server API อยู่แล้ว — แม้ `admin` ยิง API ตรงด้วยเครื่องมืออื่นก็ต้องได้รับปฏิเสธ)
   - สำหรับ **`superadmin`:** ปุ่มเปิดกล่องยืนยัน (ใช้ `<dialog>` หรือ pattern modal ที่ focus trap / `Escape` ปิดได้ / คืน focus ให้ปุ่มเดิม ตาม accessibility ที่ถูกต้อง — อ่าน modern-web-guidance เรื่อง dialog ก่อน implement) ภายในมี checkbox **"ฉันต้องการส่งข้อความทดสอบไปยัง Telegram ที่ตั้งค่าไว้"** และช่องหมายเหตุสั้น (ไม่บังคับ สูงสุด 120 ตัวอักษร) · ปุ่ม "ยืนยันส่งข้อความ" กดได้เฉพาะเมื่อติ๊ก checkbox และไม่ได้อยู่ระหว่างส่ง (`disabled` ระหว่าง submit กัน double-submit) · แสดงผลลัพธ์เป็น `role="status"` / `role="alert"` ตามความเหมาะสม (สำเร็จ/ล้มเหลว ข้อความไทยชัดเจน) และอัปเดตเวลา "ทดสอบล่าสุด" บนหน้าจอ
4. **บันทึกเหตุการณ์ล่าสุด (Audit Viewer):** ตัวกรองแหล่งข้อมูล ("ทั้งหมด" / "สิทธิ์ใช้งาน (License)" / "ระบบและการแจ้งเตือน") + ตัวเลือกจำนวนแถว (`25`/`50`/`100`) + Empty state ชัดเจนเมื่อไม่มีข้อมูล (`"ยังไม่มีบันทึกเหตุการณ์ในช่วงที่เลือก"`) + Error state ที่กด "ลองโหลดอีกครั้ง" ได้เมื่อโหลดไม่สำเร็จ (ไม่ค้างหน้าจอขาว/loading ตลอดกาล) · ทุกค่าที่มาจากผู้ใช้/DB ถูก render เป็น text ล้วนและผ่าน `redactSecrets`

---

## 5. ขอบเขต P1 แยกตามระดับการอนุมัติ — อนุมัติแล้วเท่านั้นที่ถือว่าอนุมัติ

### 5.1 ✅ อนุมัติแล้วจากคำตอบพี่ฆังข้อ 2, 3, 4 (ถือเป็นขอบเขตที่ตัดสินแล้ว — รอเพียงคำสั่งเริ่มแก้โค้ด)

1. **ช่องทางแจ้งเตือน = Telegram Bot ช่องทางเดียว** (คำตอบข้อ 2)
2. **การเก็บ secret ของการแจ้งเตือน = env ฝั่ง server ชื่อขึ้นต้น `MBA_ALERT_*`** (คำตอบข้อ 4: `MBA_ALERT_PROVIDER=telegram`, `MBA_ALERT_TELEGRAM_BOT_TOKEN`, `MBA_ALERT_TELEGRAM_CHAT_ID` + optional `MBA_ALERT_MIN_SEVERITY`/`MBA_ALERT_COOLDOWN_SEC`) — **ไม่เก็บ token ลง DB ไม่ต้อง DDL บน Neon และค่าจริงบน Vercel พี่ฆังตั้งเอง**
3. **สิทธิ์ System Console = ตัวเลือก 1** (คำตอบข้อ 3: อ่าน `admin`+`superadmin`; action / ส่ง test alert `superadmin` เท่านั้น ผ่าน `superadminOnly: true`)
4. **ทิศทางปิดประเด็นข้อ 1 = 2FA/ยืนยันตัวตนด้วยเมล์จริง + ล็อกอินผ่าน Google** (คำตอบข้อ 1 — รายละเอียดการผูกบัญชี/รูปแบบ step-up ที่เหลืออยู่ใน §8)

### 5.2 ⏳ ยังไม่ได้รับการยืนยันในคำตอบ 4 ข้อ — แยกไว้รอพี่ฆังตอบ ห้ามลงมือเหมือนอนุมัติแล้ว

คำตอบข้อ 4 ของพี่ฆังระบุข้อความ `"P1: ยืนยันเก็บ token/webhook ใน env ฝั่ง server (MBA_ALERT_*) (แนะนำ — ไม่เก็บลง DB ไม่ต้อง DDL บน Neon ค่าจริงพี่ฆังตั้งเอง)"` ซึ่งยืนยัน **เฉพาะการเก็บ secret ใน env** ส่วนคำถาม P1 เดิมที่เคยถามรวมไว้มีอีก 2 ประเด็นที่ **ยังไม่ได้รับคำตอบยืนยัน**:

1. **ประเด็น ก — ให้โค้ดแอปเขียนลงตาราง `mba_audit_log` หรือไม่ (ใน MVP ไม่ต้อง DDL เพราะใช้คอลัมน์เดิม):**
   - *ข้อเท็จจริง:* ตาราง `mba_audit_log` มีอยู่แล้ว แต่แอป MBA ยังไม่เคยเขียนตารางนี้ (มีเพียง 6 แถวจาก `mba-agent`/`sync-docker-from-neon`) · คอลัมน์ที่ใช้ได้คือ `actor`, `action`, `target`, `status` (default `'done'`), `details` (text) — **ห้ามส่ง `id`** (identity) · ไม่มี DB function `log_audit` · ต้องตรวจสิทธิ์ `INSERT` ของ DB role จริงบน Vercel (ถ้าขาดต้องขออนุมัติ GRANT + TOTP แยก)
   - *ข้อเสนอของแผน (ถ้าได้รับอนุมัติ):* เขียนแบบ **best-effort, non-blocking** ผ่าน `after()` (หรือหลัง transaction หลักสำเร็จแล้วโดย catch ข้อผิดพลาดของ audit ไว้ไม่ให้กระทบผลลัพธ์หลัก — ยกเว้น flow ใดที่นโยบายกำหนดให้ atomic ซึ่งจะระบุแยก) สำหรับเหตุการณ์สำคัญ: ส่ง alert (`action='alert.dispatch'`, `actor` = `'mba-system-alert'` หรือ `email` ของ superadmin ที่กด test alert, `target='telegram'`, `status='sent'|'failed'`, `details`= ข้อความสั้น sanitize แล้ว), Google login สำเร็จ/ล้มเหลว (`actor`=อีเมลหรือ `unknown`, `action='auth.google_login'` ฯลฯ — ไม่บันทึก token/code), และ test alert จาก Console
   - *ผลกระทบหากพี่ฆังไม่อนุมัติให้แอปเขียน `mba_audit_log` ตอนนี้:* ระบบ Telegram alert และ System Console ยังทำงานได้ครบตามตัวเลือก 1 — ส่วน "ประวัติการแจ้งเตือนทดสอบล่าสุด" บนหน้า Console สามารถแสดงผลจาก response ล่าสุดของรอบการกดในหน้านั้นและสถานะ env แทน โดยหน้า Audit Viewer ยังคงอ่าน `subscription_events` (คอลัมน์ปลอดภัย) + 6 แถวเดิมของ `mba_audit_log` แบบ read-only ได้ ไม่เกิดงานค้างและไม่ต้อง DDL
2. **ประเด็น ข — `revokeLicense` (`lib/license-service.ts:268-295`): ย้าย audit เข้า transaction เดียว หรือคงนอก transaction แล้วเพิ่ม Telegram alert เมื่อ audit ล้มเหลว:**
   - *ข้อเท็จจริงจากโค้ด R4-16 (comment ใน `lib/license-service.ts`):* เดิมผู้พัฒนา**ตั้งใจ**แยก `insertEvent` ออกจาก `UPDATE companies` เพราะ `UPDATE companies` ระงับสิทธิ์สำเร็จแล้ว ถ้า `INSERT event` พังแล้ว throw ออกไป route จะตอบ error → **ผู้ดูแลจะคิดว่าระงับไม่สำเร็จแล้วกดระงับซ้ำ** ทั้งที่ร้านถูกระงับไปแล้วจริง
   - *เหตุผลที่แผนนี้ไม่เสนอย้ายเข้า transaction เดียวโดยพลการ:* การย้ายเข้า `withTransaction` เดียว (เช่น `applyLicenseMutation` แบบ issue/renew) จะทำให้ถ้า audit insert ล้มเหลว **การระงับ license ทั้งก้อนถูก rollback ด้วย** ซึ่งขัดเจตนา R4-16 โดยตรง (และยังไม่ได้รับอนุมัติให้เปลี่ยน semantic นี้)
   - *ทางเลือกที่แผนนี้แนะนำ (ขออนุมัติ):* **คง `revokeLicense` ไว้นอก transaction เดียวตาม R4-16** (ผลการระงับยังสำเร็จตามเดิม) แล้วใน `catch (auditError)` ให้: (1) ส่ง **Telegram alert ระดับ Critical ผ่าน `sendAlert`** (ไม่บล็อก response ด้วย `after()` หรือส่ง non-blocking ที่มี timeout) แจ้งว่า "ระงับสิทธิ์ใช้งานสำเร็จ แต่บันทึกประวัติล้มเหลว กรุณาตรวจสอบ" ระบุชื่อร้าน/`shop_code` (ไม่ใส่ `company_id` หรือ `license_key`) และ (2) sanitize log ใน server (`console.error` เฉพาะ `error.code` และ message ที่แทนที่ `previousKey` แล้ว) · ทางเลือกนี้แก้จุดอ่อน "audit หายแล้วไม่มีใครรู้" โดยไม่เปลี่ยนพฤติกรรมธุรกิจของ R4-16 — **รอพี่ฆังอนุมัติก่อนถึงจะแก้โค้ดจุดนี้**

---

## 6. ลำดับ Phase การลงมือ (เมื่อพี่ฆังสั่งเริ่มแก้โค้ด — ยังไม่เริ่มในรอบนี้)

> ทุก Phase ที่แก้โค้ดอยู่ใน repo `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin` เท่านั้น และต้องสลับ `MODE` ชัดเจนตาม `AGENTS.md` (`MODE DEV CODE + LOGIC` ตอนแก้โค้ด → สลับ `MODE TEST UX/UI` ตอนคลิกทดสอบจริง) ห้ามแก้โค้ดแอประหว่างอยู่ใน `MODE TEST UX/UI` · **ไม่มีการ `git commit`/`git push`/deploy/Vercel env โดยไม่มีคำสั่งพี่ฆัง (+ TOTP ตามกฎ)** — ถ้ายังไม่ได้รับอนุญาต commit ให้บันทึกในเอกสารเป็น `ยังไม่ commit — working tree` พร้อม base HEAD จริง

| Phase | ขอบเขต | เงื่อนไขเริ่ม | ผลลัพธ์และประตูปลด Phase |
|---|---|---|---|
| **P0 — แผนและเอกสารอ้างอิง** (ทำแล้วในรอบนี้) | เขียนแผนนี้ + ซิงก์หมายเหตุสถานะใน `POLICY-IMPROVEMENT-PLAN.md`, `GAP-REPORT-POLICY-v1.0-2026-12-25.md`, `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md`, `MBA-POLICY-CONTROL.md` ตามคำตอบ 4 ข้อ | คำสั่ง `"เขียนแผนไว้ก่อนแก้ไข"` + คำตอบ 4 ข้อของพี่ฆัง | เอกสาร 5 ไฟล์ตรงคำตอบ 4 ข้อ ไฟล์ snapshot อื่นยังพักตาม §1.3 ระบุ `ยังไม่ commit — working tree` ไม่แก้โค้ดแอป |
| **P1 — Workstream B (Telegram Bot) + Workstream C (System Console ตัวเลือก 1)** **(แนะนำให้พี่ฆังอนุมัติเริ่มก่อน)** | เหตุผล: **อนุมัติครบทั้งช่องทาง การเก็บ env `MBA_ALERT_*` และสิทธิ์ตัวเลือก 1** · ไม่ต้อง DDL บน Neon · ไม่ต้องรอ Google Cloud OAuth setup<br>ไฟล์ที่จะแตะ (โดยประมาณ): `lib/alerts/telegram.ts`, `lib/alerts/index.ts`, `lib/security/redact.ts` (หรือ helper redact กลาง), `lib/mbs-permissions.ts` (เพิ่ม 2 slug), `app/api/admin/console/overview/route.ts`, `app/api/admin/console/audit/route.ts`, `app/api/admin/console/alerts/test/route.ts`, `app/admin/console/page.tsx`, `components/admin/Sidebar.tsx`, `app/admin/page.tsx` + เพิ่ม audit/revoke hook **เฉพาะส่วนที่พี่ฆังอนุมัติใน §5.2** | 1. คำสั่งพี่ฆังให้เริ่มแก้โค้ด Phase P1<br>2. คำตอบยืนยัน §5.2 ข้อ (ก) และ (ข) (หากยังไม่ตอบ ข้อ ข ให้เว้นการแก้ `lib/license-service.ts` ไว้ก่อน และข้อ ก ให้ไม่เขียน `mba_audit_log` จากแอปจนกว่าจะยืนยัน)<br>3. โหลด `mbsuite-ux-skill` ก่อนเขียน UI | `typecheck`, `lint`, unit tests, `build` ผ่าน → **"Dev Complete (รอ UAT)"** · ทดสอบ UI จริง local กับ `admin` และ `superadmin` ได้ทันที · ส่วนส่ง Telegram จริงสำเร็จบน deployed ต้องรอ **พี่ฆังตั้ง `MBA_ALERT_*` บน Vercel และ deploy** (ค่าจริงพี่ฆังตั้งเอง) |
| **P2 — Workstream A ส่วน Google Login + ผูกบัญชีเมล์จริง + การจัดการ password ช่วงเปลี่ยนผ่าน** | สร้าง `app/api/auth/google/route.ts`, `app/api/auth/google/callback/route.ts`, `lib/google-oauth.ts` (OIDC + PKCE + state/nonce + `jose` JWKS verify + `email_verified` + `users` role/status match + rate limit เฉพาะ route + ออก `createSessionToken`/`setSessionCookie` เดิม) · ปรับ `app/page.tsx` เพิ่มปุ่ม Google + UX Copy ใหม่ (ลบข้อความส่งไป Core) · เตรียมบัญชีเมล์จริงด้วยวิธี A-Email ที่อนุมัติ · แก้ UX Copy step-up / `humanizeLicenseError` และ `v1:` **เฉพาะกรณีพี่ฆังเลือกให้ TOTP step-up ยังใช้งานร่วมด้วย** (ตีความ 2 ใน A.5) | 1. พี่ฆังตอบคำถาม §8 ข้อ 1, 2, 3 (อีเมลจริง/วิธีผูก, password ช่วงเปลี่ยนผ่าน + TOTP แทนหรือเสริม, OAuth client/redirect URI)<br>2. พี่ฆังสร้าง OAuth Client ใน Google Cloud Console และตั้ง `MBA_GOOGLE_*` บน local สำหรับทดสอบ (ส่งค่าผ่านช่องทางปลอดภัยหรือพี่ฆังใส่ `.env` เอง — ไม่พิมพ์ในแชต) และตั้งบน Vercel เมื่อจะ UAT deployed<br>3. ถ้าต้องเขียน/แก้ `users` ใน DB ผ่าน UI หรือ SQL ต้องมีคำสั่งอนุมัติเฉพาะงาน (+ TOTP สดใหม่หากทำ SQL ตรง) | ผ่าน Dev checks + คลิกทดสอบ Google login จริง local และบน deployed (หลังพี่ฆัง deploy + ตั้ง env) ครบ Happy Path และ Unhappy Path ≥ 2 เคส · ยังไม่ปลด `PROCESS` จนกว่าจะผ่านเกณฑ์ A.6 ครบ |
| **P3 — UAT รวมและปลดสถานะ `PROCESS`** | สลับ `MODE TEST UX/UI` ทดสอบครบทั้ง 3 Workstream ด้วยบัญชี/flow จริง ครบ DoD 4 ข้อ (§7) + Anti-Drift อัปเดตเอกสารต้นทางและเอกสาร snapshot ที่พักไว้ (เมื่อได้รับอนุญาตเกลา) | ได้รับอนุญาตให้ deploy/ตั้ง env ครบ และทำรายการทดสอบบนสภาพแวดล้อมเป้าหมายจริงแล้ว | รายงานผลพร้อม screenshot ก่อน–หลังและ path หลักฐาน → **พี่ฆังเป็นผู้ยืนยันเท่านั้นว่า "ทดสอบทุกอย่างหมดแล้ว"** จึงเปลี่ยนสถานะจาก `PROCESS` เป็นเสร็จสมบูรณ์ในทุกเอกสาร |

---

## 7. Definition of Done (DoD) สำหรับการลงมือในอนาคต (รอบนี้ยังไม่เข้าข่าย — ไม่มีการรายงาน "ผ่าน")

### 7.1 เกณฑ์ฝั่ง Dev (ทำใน `MODE DEV CODE + LOGIC` — ผ่านแล้วรายงานได้เพียง **"Dev Complete (รอ UAT)"**)

- รัน `npm run typecheck`, `npm run lint`, `npm test` และ `npm run build` ใน `00-PRODUCTS/Micro-Business-Admin` ผ่าน
- มี unit/integration tests ครอบคลุมจุดเสี่ยง (ตาม `tests/` เดิมของ repo):
  - **Google OAuth:** ปฏิเสธเมื่อ `aud` ผิด, `iss` ผิด, token หมดอายุ, `nonce` ไม่ตรง, `state` ไม่ตรง/ใช้ซ้ำ, `email_verified=false`, อีเมลไม่พบใน `users`, `role` ไม่ใช่ `admin`/`superadmin`, `status` ไม่ใช่ active (รวมทั้ง `'Active'` ที่ควรผ่านตาม normalize lowercase), พบอีเมลซ้ำแบบ case-insensitive >1 แถว → ปฏิเสธ, ไม่เชื่อ redirect URL ภายนอก
  - **RBAC Console:** `admin` ผ่าน `system.console.read` แต่ **ไม่ผ่าน** `system.console.manage` (ทั้งเมื่อ descriptor มี `superadminOnly` และเมื่อส่ง `{ superadminOnly: true }`), `superadmin` ผ่านทั้งคู่, role อื่นไม่ผ่าน, slug ต้องมีใน `PERMISSION_CATALOG` (`BY_SLUG.get` ไม่เป็น `undefined`)
  - **Audit query safety:** ผลลัพธ์ของ `/api/admin/console/audit` ไม่มี key `license_key`, `company_id`, `payload` และไม่มีค่าที่ match รูปแบบ `license_key`/token/secret · `details` ที่ใส่ `<script>` ถูก render เป็น text ไม่ execute
  - **Telegram alert:** ไม่โยน exception เมื่อ fetch reject/timeout/HTTP 400/401/403/429/500 (business logic เดิมต้องสำเร็จเสมอ), ไม่ส่งเมื่อ `MBA_ALERT_PROVIDER` ไม่ใช่ `telegram` หรือขาด env, URL ปลายทางเป็น `https://api.telegram.org` เท่านั้น, ข้อความที่ส่งและ log error ไม่มี `MBA_ALERT_TELEGRAM_BOT_TOKEN` หลุดแม้ error message จะมี URL เต็มแนบมา, cooldown/dedup ทำงาน
- อัปเดตเอกสารต้นทางในรอบเดียวกันตาม Anti-Drift DoD: วันที่ `YYYY-MM-DD`, commit hash ของ local commit (ถ้าได้รับอนุญาตให้ commit) หรือ `ยังไม่ commit — working tree` + base HEAD จริง (ห้ามเดา hash), รายชื่อไฟล์ที่แก้จริงทั้งโค้ดและเอกสาร

### 7.2 เกณฑ์ UAT ผู้ใช้จริงใน `MODE TEST UX/UI` (ต้องครบ 4 ข้อทุกข้อจึงจะรายงาน **"ผ่าน"** ได้)

1. **Happy Path จบ flow จริง (ระบุบทบาท ขั้นตอนคลิก/กรอก และผลบนจอ):**
   - **A (เมล์จริง + Google):** `superadmin` เมล์จริง กด "เข้าสู่ระบบด้วย Google" → เลือกบัญชี Google จริง → เข้า `/admin` สำเร็จ → (ถ้ามี TOTP step-up คู่ด้วย ต้องทำ license action ด้วย TOTP ถูกสำเร็จด้วย) → Logout สำเร็จ · ทำซ้ำด้วย `admin` เมล์จริง
   - **B (Telegram alert):** `superadmin` เข้า Console กดส่ง test alert แล้ว **ข้อความเข้า Telegram จริงที่มือถือ/กลุ่มของพี่ฆัง** (ยืนยันด้วยภาพหน้าจอผลลัพธ์ในระบบและภาพ/ข้อมูลยืนยันจากฝั่ง Telegram ของพี่ฆังโดยไม่ต้องเปิดเผย token) · เหตุการณ์ alert อัตโนมัติ (เช่น จำลอง audit fail ในสภาพทดสอบที่ได้รับอนุมัติ หรือตรวจจาก unit/integration test + เงื่อนไขจริง) ส่งถึง Telegram โดย flow หลักไม่ล้ม
   - **C (System Console ตัวเลือก 1):** `superadmin` เปิด `/admin/console` จากเมนู → เห็นสถานะ DB/ช่องทาง verify/Telegram ครบเป็นภาษาไทย → เห็นรายการ audit ที่ไม่มี `license_key`/`company_id` → ส่ง test alert สำเร็จ · และ `admin` เปิด `/admin/console` จากเมนู → ดูข้อมูลทุกส่วนได้ แต่เห็นคำอธิบายว่าปุ่มทดสอบเฉพาะ `superadmin`
2. **Unhappy Path อย่างน้อย 2 เคสต่อ Workstream (ทำจริงบนหน้าจอ ไม่ใช่แค่ยิง API — ถ้ายิง API เสริมต้องระบุว่าเป็น "API probe (ไม่ใช่คลิก UI)"):**
   - **A:** (1) กด Cancel หน้า Google → กลับมาหน้า login ข้อความเข้าใจง่าย ไม่ค้าง กดใหม่ได้ (2) Google account อีกอีเมลที่ไม่ได้ผูกใน `users` → ไม่เข้าระบบ แสดงข้อความ "อีเมลนี้ยังไม่ได้ผูกกับบัญชีผู้ดูแลระบบ" (3) เปิด URL callback เดิมซ้ำ → แจ้งเซสชันหมดอายุ/ไม่ถูกต้อง เริ่มใหม่ได้ (4) ถ้ายังมี TOTP step-up: ลืมกรอกรหัส 6 หลัก → ต้องขึ้น `"กรุณากรอกรหัสยืนยัน 6 หลักเพื่อดำเนินการต่อ"` ไม่ใช่ `"สิทธิ์ไม่เพียงพอ (403)"` และรหัสผิด/429 มีข้อความแยกกันชัดเจน
   - **B:** (1) ยังไม่ตั้ง `MBA_ALERT_*` (ทดสอบบน local โดยไม่แตะ Vercel ของพี่ฆัง) → กด test alert ใน Console ระบบแสดงข้อความ `"ยังไม่ได้ตั้งค่าการแจ้งเตือน..."` และงานอื่นในระบบทำงานต่อปกติไม่พัง (2) ตั้งค่าทดสอบที่ชี้ไปยัง chat ที่ bot ยังไม่ได้รับเชิญ/ยังไม่กด Start (ทดสอบในสภาพแวดล้อม local ที่อนุญาต) → แสดงข้อความแนะนำให้เริ่มใช้งาน bot หรือเชิญ bot เข้ากลุ่ม ไม่มี token หรือ URL `bot<token>` โชว์บนจอหรือ console network response
   - **C:** (1) ล็อกอินด้วยบัญชี `admin` (ไม่ใช่ `superadmin`) → ปุ่มทดสอบถูกล็อกพร้อมคำอธิบาย และถ้า `admin` กดยิง POST ผ่านเครื่องมือ/API probe (ระบุชัดว่าเป็น API probe) ต้องได้รับปฏิเสธจาก `superadminOnly` (2) `superadmin` กดปุ่มยืนยันโดยยังไม่ติ๊ก checkbox → ปุ่มไม่ทำงาน/มีข้อความแนะนำ (3) กดส่ง test alert ซ้ำรัว → โดน rate limit พร้อมข้อความไทย `"ส่งการแจ้งเตือนทดสอบบ่อยเกินไป กรุณารอสักครู่"` (4) เปิด filter ที่ไม่มีข้อมูล/ขัดข้องชั่วคราว → มี Empty state หรือ Error state พร้อมปุ่มลองใหม่ ไม่ค้างจอ
3. **UX Copy ผ่าน (ตรวจทุกข้อความที่ปรากฏใน flow ข้างต้น):**
   - ไม่มี `company_id`, `JSON`, `401`, `403`, `outbox`, `SQL`, `STEPUP_REQUIRED`, `TOTP_NOT_ENROLLED`, `PROCESS` ลอย ๆ บนหน้า login, stack trace, ชื่อ env key (`MBA_ALERT_*`, `MBS_LICENSE_VERIFY_TOKEN`, `LICENSE_SALT`, `MBS_CORE_URL` ฯลฯ) หรือ `<label>` ซ้อน `<label>` ในฟอร์มที่เกี่ยวข้อง
   - ไม่สับสน `license_key` (สิทธิ์ใช้งาน MBA ออก) กับ `link_code` (คีย์ผูกเครือ CORE ออก) และ `shop_code` (`R+6`) · ไม่มีคำแนะนำให้ "เข้าสู่ระบบผ่าน Core" เพื่อใช้ MBA เมื่อ Google login เป็นทางหลัก
4. **Screenshot ก่อน–หลังและ Responsive/Accessibility จริง:**
   - เก็บภาพหน้าจอจริงก่อนและหลังการทำรายการสำคัญ (หน้า login ก่อนเข้า/หลังเข้าสำเร็จ, กล่องยืนยัน test alert ก่อนกด/หลังส่งสำเร็จและตอน error, หน้า Console ของ `admin` เทียบ `superadmin`) ไว้ที่ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/screenshots/` หรือ `Developer-Team/dev-queue/qa-YYYY-MM-DD/evidence/` พร้อมระบุ path ในรายงาน (ต้องมั่นใจว่าใน screenshot ไม่มี secret/token/password เต็ม — ถ้ามีให้ตัด/เบลอส่วน secret ก่อนเก็บ)
   - ตรวจหน้า login และ `/admin/console` ที่ `360px` และ `768px` (บังคับตาม `AGENTS.md`) รวมถึงตรวจเพิ่ม `320px`, `390px` และ `1280px` ตาม `mbsuite-ux-skill` ไม่มี scroll แนวนอน, ปุ่มสูง ≥ 44px, focus ด้วย keyboard มองเห็นได้ และ modal ใช้ `Escape` ปิดได้

---

## 8. คำถามยืนยันที่ยังเหลือ (เฉพาะสิ่งที่พี่ฆังยังไม่ได้ตอบ — ไม่ถามซ้ำ 4 ข้อที่อนุมัติแล้ว)

> สิ่งที่**ไม่ต้องถามซ้ำ**เพราะพี่ฆังตอบแล้ว: ใช้ Telegram Bot (ไม่ใช่ LINE/Discord) · เก็บ token/chat_id ใน env `MBA_ALERT_*` ฝั่ง server ไม่ลง DB ไม่ DDL และค่าจริงพี่ฆังตั้งเอง · System Console ใช้ตัวเลือก 1 (ดู `admin`+`superadmin`, action/test alert `superadminOnly: true`) · ทิศข้อ 1 คือเมล์จริง + ล็อกอินผ่าน Google

ขอพี่ฆังยืนยัน **5 จุดที่ยังค้าง** ด้านล่างนี้ก่อนหรือพร้อมกับคำสั่งเริ่มแก้โค้ด (ตอบแบบเลขข้อสั้น ๆ ได้ เช่น `"1 = ..., 2 = ..., ..."`):

1. **บัญชีเมล์จริงที่จะใช้และวิธีผูกเข้า `users`:**
   - ใช้ **`admin@mbsuite.app`** (`id=1`, `superadmin` ที่มีอยู่ใน Neon) เลยไหม — โดยเฉพาะขอให้ยืนยันว่าอีเมลนี้เป็น **Gmail / Google Workspace จริงที่พี่ฆังล็อกอิน Google ได้** หรือไม่ (ตอนนี้ AI ยืนยันไม่ได้ว่าเป็น Google account จริง) · ถ้าไม่ใช่ ขอให้ระบุ **อีเมล Gmail/Google Workspace จริง** ที่พี่ฆังจะใช้กดปุ่ม Google login (ระบุเฉพาะที่อยู่อีเมลได้ **ห้ามส่งรหัสผ่านหรือ TOTP secret ในแชต**)
   - เลือกวิธีผูก: **A-Email-1** แก้ `email` แถวเดิมผ่านหน้า `/admin/users/[id]/edit` (แนะนำ ถ้าใช้บัญชีเดิม — ขอทราบว่าอนุญาตให้แก้ `email` ของแถวใด และรับทราบว่าจะกระทบการ login ด้วยอีเมลเดิมของ Core/โมดูลที่แชร์ `users` ตารางเดียวกัน), **A-Email-2** สร้าง user ใหม่ผ่าน `/admin/users/create` (พี่ฆังกรอกรหัสผ่านเริ่มต้นเองบนหน้าจอ), หรือ **A-Email-3** SQL ตรง (ต้องขอ TOTP ใหม่สด ๆ ตอนจะรันจริง)
2. **รูปแบบการทำงานร่วมกันของ Google login, password login และ TOTP step-up (และเงื่อนไขออกจาก `PROCESS`):**
   - **ช่วงเปลี่ยนผ่าน (`PROCESS`):** ยังเปิดให้ล็อกอินด้วย `email + password` เดิมสำหรับบัญชีทดสอบ `.example.test` (UX/UI TEST MODE) อยู่ไหม? (แนะนำ: เปิดชั่วคราวผ่าน server flag เช่น `MBA_ENABLE_PASSWORD_LOGIN` จนกว่าจะ UAT Google login ผ่าน แล้วค่อยปิดบน production ตามคำสั่งพี่ฆัง)
   - **Google login กับ TOTP step-up ของ action ออก/ต่อ/ระงับ license:** เลือกแบบไหน —
     - **แบบ 1 (Google login แทนการเข้าระบบแบบเดิม และยังคง TOTP step-up เฉพาะ license action สำหรับบัญชีที่เปิด TOTP):** ต้องแก้ cross-app `v1:` (`decryptSecret`/`encryptSecret`) + เข้ารหัส `totp_secret` ใน MBA + UX Copy step-up ด้วย และต้องยืนยันว่า key ฝั่ง Vercel ของ MBA กับ Core ใช้ค่าเดียวกัน (หรือจะให้ **ถอด/เลิกบังคับ TOTP step-up แบบเดิม** แล้วใช้ Google login เป็นชั้นยืนยันหลัก? ถ้าจะเลิก TOTP step-up ขอให้ระบุชัดเพราะเกี่ยวกับนโยบายข้อ 4.1 และ Phase 4 design ที่อนุมัติไว้เมื่อ 2026-12-25)
     - **แบบ 2 (ใช้ Google login เป็นชั้นยืนยันหลักของการเข้า MBA และใช้ "ยืนยัน Google อีกครั้ง (re-auth)" แทน TOTP ตอน license action ที่สำคัญ):** ขอให้ระบุว่าต้องการแบบนี้เพื่อจะได้เพิ่มขอบเขต OAuth re-auth/step-up token ใหม่เข้าไปในแผน
   - **เกณฑ์ปลด `PROCESS`:** เห็นด้วยกับ Exit Criteria 7 ข้อใน **A.6** ไหม หรือมีเงื่อนไขเพิ่มเติมที่พี่ฆังต้องการให้ผ่านก่อนถือว่า "ทดสอบทุกอย่างหมดแล้ว"?
3. **Google Cloud OAuth Client สำหรับ MBA:**
   - พี่ฆังเห็นด้วยให้สร้าง **OAuth 2.0 Web Client ใหม่เฉพาะสำหรับ MBA Sign-in** ใน Google Cloud Console แล้วตั้งค่า `MBA_GOOGLE_CLIENT_ID`, `MBA_GOOGLE_CLIENT_SECRET`, `MBA_GOOGLE_REDIRECT_URI` เองบน Vercel (และ local `.env` สำหรับทดสอบ) ไหม? (**แนะนำแบบนี้** เพราะ `GOOGLE_CLIENT_ID`/`GOOGLE_REDIRECT_URI` เดิมเป็นของ Google Drive ของ Core และ `GOOGLE_REDIRECT_URI` ชี้ไป `https://micro-business-suite.vercel.app/api/google-drive/callback`)
   - หรือพี่ฆังต้องการใช้ OAuth Client เดิมที่มีอยู่ โดยจะไปเพิ่ม Authorized Redirect URI ของ MBA ใน Google Cloud Console เอง? · และขอให้ยืนยัน redirect URI ฝั่ง production คือ `https://micro-business-admin.vercel.app/api/auth/google/callback` ใช่หรือไม่ และตอนทดสอบ local จะใช้ `http://localhost:3000/...` หรือ port `3105` (`npm run dev -- -p 3105`)
4. **ขอบเขต P1 ที่ยังไม่ได้รับยืนยันในคำตอบข้อ 4 (§5.2):**
   - **ข้อ (ก):** อนุมัติให้แอปเขียนเหตุการณ์สำคัญ (เช่น `alert.dispatch`, test alert, Google login success/fail) ลงตารางเดิม `mba_audit_log` แบบ best-effort non-blocking (ใช้คอลัมน์เดิม `actor`/`action`/`target`/`status`/`details`, **ไม่ DDL**, ไม่ส่ง `id`, ผ่าน `redactSecrets`, และตรวจสิทธิ์ `INSERT` ของ DB role บน Vercelก่อน — ถ้าขาดสิทธิ์จะรายงานกลับมาขอ GRANT แยกต่างหาก) หรือยังไม่ให้เขียน `mba_audit_log` ในรอบแรก?
   - **ข้อ (ข):** สำหรับ `revokeLicense` — อนุมัติแนวทาง **"คง audit ไว้นอก transaction ตาม R4-16 เพื่อไม่ให้การระงับที่สำเร็จแล้วกลายเป็น error แล้วผู้ดูแลกดซ้ำ แต่เพิ่มการส่ง Telegram alert ทันทีเมื่อ `insertEvent` ล้มเหลว"** ไหม (แนะนำ) หรือพี่ฆังต้องการให้ย้ายเข้า transaction เดียวจริง ๆ (ซึ่งจะทำให้ audit ล้มเหลวแล้ว revoke ไม่สำเร็จ/rollback ด้วย) หรือยังไม่ต้องแตะ `revokeLicense` ในรอบนี้?
5. **คำสั่งเริ่มลงมือแก้โค้ดและขอบเขตรอบแรก:**
   - อนุญาตให้เริ่มเขียนโค้ด **Phase P1 (Workstream B Telegram Bot + Workstream C System Console ตัวเลือก 1)** ก่อนเลยไหม? (แนะนำให้เริ่มคู่นี้ก่อนเพราะอนุมัติครบและไม่ต้องรอ Google Cloud setup/DDL)
   - ส่วน **Phase P2 (Google login ตาม Workstream A)** ให้เริ่มเขียนโค้ดโครง OAuth ไปพร้อมกันเลย (แม้ยังรอ env/บัญชีเมล์จริงสำหรับ UAT จริง) หรือรอจนกว่าจะยืนยันข้อ 1–3 ครบก่อน?
   - ย้ำเรื่องขั้นตอนระบบภายนอกและ DB: งานเขียนโค้ดในรอบที่ได้รับอนุมัติจะ **ไม่ `git commit`/`git push`/deploy/ตั้ง Vercel env และไม่เขียน SQL ตรงบน Neon** หากยังไม่มีคำสั่งเฉพาะจากพี่ฆัง — หากขั้นตอนไหนต้องเขียน DB ด้วย SQL ตรง หรือ push/deploy จริง จะหยุดขอ **คำสั่งพร้อมรหัส TOTP ใหม่ สด ๆ ณ เวลานั้น** (รหัส TOTP ที่แนบมาในข้อความก่อนหน้าหมดอายุแล้ว ใช้ซ้ำไม่ได้)

---

## 9. สรุป Anti-Drift และรายชื่อไฟล์ที่แก้จริงในรอบนี้ (2026-12-30)

- **วันที่แก้:** `2026-12-30`
- **สถานะ git:**
  - Root repo `/home/employee1/Workspace/employee1/MBSuite` base HEAD `eff233e` — **ทุกไฟล์ที่แก้ยังไม่ commit — working tree** (`git commit` ยังไม่ได้รับอนุญาตในรอบนี้)
  - โค้ด MBA (`00-PRODUCTS/Micro-Business-Admin`) HEAD `401b2e6` — **working tree สะอาด ไม่ได้แก้ไฟล์ใดเลย**
  - โค้ด Core (`00-PRODUCTS/Micro-Business-Suite`) HEAD `55abc46` — **working tree สะอาด ไม่ได้แก้ไฟล์ใดเลย**
- **ไฟล์ที่แก้/เขียนใหม่ในรอบอัปเดตตามคำตอบ 4 ข้อนี้ (5 ไฟล์ อยู่ภายใต้ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/`):**
  1. `PLANS/2026-12-30-2fa-process-alerting-system-console-plan.md` (ไฟล์นี้ — เขียนใหม่ตามคำตอบ 4 ข้อ)
  2. `POLICY-IMPROVEMENT-PLAN.md` (ปรับ Phase 5 แถว 5.1/5.2/5.3, bullet สรุปสถานะ `PROCESS` และ Anti-Drift metadata)
  3. `GAP-REPORT-POLICY-v1.0-2026-12-25.md` (ปรับหมายเหตุ `PROCESS` ท้าย bullet 2FA ใน §3 และหัวข้อ §4.1)
  4. `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md` (ปรับ banner `⏸️ สถานะ PROCESS` ด้านบน และ checklist ข้อ enroll U01)
  5. `MBA-POLICY-CONTROL.md` (ปรับเฉพาะบล็อก `คำสั่งเจ้าของเพิ่มเติม 2026-12-30` โดยคงบล็อกรายชื่อไฟล์ของรอบตรวจซ้ำเดิมไว้ตามความจริง)
- **ไฟล์ที่ไม่ได้แตะเนื้อหาค้างในรอบนี้ (คงพักตามเดิม — ดูรายละเอียดใน §1.3):** `AUDIT-CONTEXT.md`, `PLANS/2026-12-27-db01-db02-isolation-fix-plan.md`, `Micro-Business-Admin-SITEMAP.md` (§11), `Micro-Business-Admin-SECURITY-REVIEW.md` (จุดอ้างเก่าที่เหลือ), `LICENSE-TEST-MANUAL.md` (เนื้ออื่น) — ไฟล์เหล่านี้อาจมี `M` ใน `git status` จากการแก้ไปในรอบก่อนหน้าของวันเดียวกัน ไม่ใช่แก้ใหม่ในรอบนี้
- **`OWNER-QUEUE-PARKED.md`:** ไม่ได้แก้ในรอบนี้ และเนื้อหาคงสถานะ `PARKED` ตามเดิม (ไม่มีการเสนอให้พี่ฆังสั่งทำงานในไฟล์นี้)
- **`REPORTS/`:** ไม่ได้ลบ ย้าย หรือแก้ไฟล์ใดในรอบนี้ (คง 4 ไฟล์เดิมไว้ตามหลักไม่ทำลายหลักฐาน)
- **การทดสอบ:** รอบนี้ใช้การอ่านโค้ด, อ่าน doc Next 16.4.6 ใน `node_modules/next/dist/docs/`, SELECT Neon แบบ `read-only` เท่านั้น และเทียบ SHA-256 hash ของ key ใน local env โดยไม่พิมพ์ค่า secret · **ไม่ได้คลิก UI ไม่ได้เขียน DB ไม่ได้ใช้รหัส TOTP ไม่ได้แตะ Vercel และไม่มีการรายงาน "ผ่าน UAT"**

## 10. Implementation status (2026-12-30, รอบ implement ตามคำอนุมัติ P1+P2)

- **วันที่ implement:** `2026-12-30`
- **Mode งาน:** เริ่ม `MODE DEV CODE + LOGIC` (แก้โค้ด + ตรวจ typecheck/lint/test/build) → สลับ `MODE TEST UX/UI` (เปิดหน้าเว็บจริงด้วย browser tool, คลิก/กรอกจริง, API probe ที่ระบุชัดว่าเป็น probe) · พบข้อจำกัด env (Google/Telegram ยังไม่ตั้งค่า) จึงรายงานแบบแยกส่วนตามข้อเท็จจริง
- **สถานะ:** `Dev Complete (รอ UAT/env จริงบางส่วน)` — ไม่รายงาน "ผ่าน" ทั้งระบบ

### สิ่งที่ implement แล้ว (ตรวจจากโค้ด + diff)

- **P1 Telegram/Alert:** เพิ่ม `lib/alerts/` (`redact.ts`, `telegram.ts`, `index.ts`) ยิง literal `https://api.telegram.org/bot<TOKEN>/sendMessage` (ห้ามรับ base URL), `AbortSignal.timeout(4000)`, retry ≤1 เฉพาะ network/5xx, ตรวจ `body.ok===true`, cooldown/dedup in-memory + max entries, redact token/JWT/DB URL/secret fields, `sendAlert` fail-open (ไม่ throw) · `revokeLicense` คงนอก transaction ตาม R4-16 แต่เพิ่ม Telegram Critical alert แบบ non-blocking + log เฉพาะ `error.code` และ message ที่ redact
- **P1 System Console (ตัวเลือก 1):** เพิ่ม `system.console.read` / `system.console.manage (superadminOnly)` ใน `PERMISSION_CATALOG` + routes `GET /api/admin/console/overview`, `GET /api/admin/console/audit`, `POST /api/admin/console/alerts/test` (superadmin + Google step-up + rate limit) · หน้า `/admin/console` client component พร้อม badge สถานะ, readiness boolean-only, banner owner role/verify token warning, test-alert dialog (disabled สำหรับ admin role ใน UI ตาม permission me), audit viewer (filter/limit/card+table) · เพิ่มเมนู sidebar + การ์ด dashboard
- **P2 Google OAuth โครงจริง:** เพิ่ม `lib/google-oauth.ts` (OIDC auth URL + PKCE S256 + state/nonce cookie + token exchange + `jose` JWKS `jwtVerify` + `email_verified` + returnTo allowlist `/admin*`) และ routes `GET /api/auth/google`, `GET /api/auth/google/callback`, `GET /api/auth/google/status` · callback fail-closed: state mismatch/หมดอายุ/ขาด cookie, email ไม่ verified, ไม่พบ/ซ้ำ user, role/status ไม่ผ่าน, แลก token ไม่สำเร็จ → redirect `/?login_error=<code>` และลบ cookie ทุกกรณี
- **P2 Google แทน TOTP step-up (ตามคำสั่งพี่ฆัง):** เพิ่ม `authMethod`/`googleAuthAt` ใน JWT claims (`lib/jwt.ts`) · `login` ตั้ง `authMethod:'password'` · เพิ่ม `requireGoogleStepUp` (window 10 นาที) ใน `lib/api-auth.ts` และใช้แทน `requireStepUpIfEnrolled` บน license issue/renew/revoke routes · `LicenseActionDialog`/issue page เปลี่ยนจากช่อง TOTP เป็นปุ่มลิงก์ "ยืนยันตัวตนด้วย Google" + returnTo กลับหน้าปัจจุบัน · `humanizeLicenseError` รองรับ `GOOGLE_STEPUP_REQUIRED` และซ่อนรหัส HTTP/ชื่อ env ดิบ
- **UX/Login:** หน้า `/` เพิ่มปุ่ม "เข้าสู่ระบบด้วย Google" (inline SVG, ไม่เรียก script ภายนอก), ข้อความ error ไทยจาก `login_error` allowlist, ลบข้อความ "เข้าสู่ระบบผ่าน Core" และ "role admin หรือ superadmin", คง password login ชั่วคราว (สำหรับบัญชีทดสอบ) · คงภาพพื้นหลัง `login-bg.jpg`

### ผลตรวจ Dev (2026-12-30)

- `npm run typecheck` (`tsc --noEmit`) ผ่าน
- `npm run lint` ผ่าน
- `npm test` ผ่าน (`75` tests, `75` pass, `0` fail) — เพิ่ม `tests/google-oauth-console.test.mts`, `tests/telegram-alert.test.mts`
- `npm run build` ผ่าน (Next.js 16.4.6 Turbopack) — routes ใหม่ปรากฏใน build output (`/admin/console`, `/api/admin/console/*`, `/api/auth/google*`)

### ผลตรวจ UX/UI จริง (MODE TEST UX/UI, 2026-12-30)

- **Environment:** local dev `http://localhost:3105` (`npm run dev -- -p 3105`), ไม่แตะ `.env`/Vercel/DB
- **Happy Path (คลิกจริง):** เปิดหน้า `/` → เห็นปุ่ม Google + ฟอร์ม password + ข้อความไทยใหม่ (ไม่มี "เข้าสู่ระบบผ่าน Core") → กดเข้าสู่ระบบด้วยบัญชี U01 จาก `TEST-DATA-MASTER.md` → เข้า `/admin` สำเร็จ → เปิดเมนู "ตรวจสอบระบบ" → หน้า Console แสดงสถานะ DB/Telegram/2FA/สถิติ/audit viewer ได้ → กด "ส่งข้อความทดสอบ" เปิด dialog → Logout กลับหน้า login
- **Unhappy Path (คลิกจริง ≥2):** (1) กด "เข้าสู่ระบบด้วย Google" ขณะ `MBA_GOOGLE_*` ไม่ได้ตั้ง → redirect กลับหน้า login พร้อมข้อความไทย "การเข้าสู่ระบบด้วย Google ยังไม่พร้อมใช้งานในขณะนี้..." (ไม่โชว์ชื่อ env key) (2) เปิด dialog ส่งทดสอบแล้วปุ่ม "ยืนยันส่งข้อความทดสอบ" disabled จนกว่าจะติ๊ก checkbox; เมื่อติ๊กแล้วยืนยันด้วย session password → ระบบแสดงข้อความไทย "ต้องยืนยันตัวตนด้วย Google ก่อนทำรายการนี้" (ไม่โชว์รหัสดิบ) (3) callback probe (`/api/auth/google/callback?code=fake&state=fake`) redirect ไป `/?login_error=google_not_configured` (API probe ไม่ใช่คลิก UI) (4) API probe ไม่ล็อกอิน `GET /api/admin/console/overview` และ `POST /api/admin/console/alerts/test` ได้ `401 Unauthorized` (API probe ไม่ใช่คลิก UI)
- **UX Copy check (จากหน้าจอจริง/DOM snapshot):** ไม่พบ "เข้าสู่ระบบผ่าน Core", ไม่พบ `role admin หรือ superadmin`, ไม่พบชื่อ env key/`401`/`403`/JSON/stack trace บนหน้า login/console/dialog ใน flow ที่ทดสอบ; ข้อความ error เป็นภาษาไทย
- **Screenshot ก่อน–หลัง (หลักฐาน):** `screenshots/2026-12-30-google-console/01-login-page.png`, `02-login-google-not-configured.png`, `03-dashboard-after-login.png`, `04-console-overview.png`, `05-console-test-alert-dialog-disabled.png`, `06-console-test-alert-google-stepup-required.png`
- **ข้อจำกัดที่ยังไม่ผ่าน UAT จริง (ต้องรายงานตรง):** (1) ยังไม่ได้ทดสอบ Google OAuth round-trip จริงกับ Google (`MBA_GOOGLE_CLIENT_ID/SECRET/REDIRECT_URI` ยังไม่ตั้ง) (2) ยังไม่ได้ทดสอบส่ง Telegram จริงเข้าห้อง (`MBA_ALERT_PROVIDER/TELEGRAM_BOT_TOKEN/CHAT_ID` ยังไม่ตั้ง) (3) ไม่ได้ทดสอบ Google step-up บน license issue/renew/revoke แบบ end-to-end เพราะต้องมี Google session จริง (4) ไม่ได้ทดสอบ responsive 320/360/390/768/1280px ด้วย browser viewport control ในรอบนี้ครบทุกจุด (ตรวจพบ overflow ไม่มีที่ viewport ~920px) (5) ไม่ได้ทดสอบ flow `admin` ธรรมดาบนหน้า Console แบบคลิกจริงด้วยบัญชี admin แยก (ตรวจสิทธิ์ด้วย unit test + server guard แล้ว) — จึง **ห้ามรายงานว่า "ผ่าน" ทั้งระบบ**

### คำตอบที่อนุมัติแล้วและผลที่สะท้อนในโค้ด

- ข้อ 1: ใช้ `admin@mbsuite.app` (`id=1`) เป็นบัญชี Google Workspace จริงของพี่ฆัง — โค้ดรองรับการจับคู่ email lowercase กับ `public.users` เดิม (ไม่ต้องแก้ DB/ไม่สร้าง user ใหม่)
- ข้อ 2: Google login แทน TOTP step-up เดิมบน license actions — เปลี่ยน guard เป็น `requireGoogleStepUp` แล้ว; password login ยังเปิดชั่วคราวสำหรับ flow ทดสอบ/เปลี่ยนผ่าน
- ข้อ 3: ใช้ `MBA_GOOGLE_*` env ใหม่ (ไม่แตะ `.env`/Vercel; callback fallback ตาม request origin และรองรับ redirect URI ที่ตั้ง)
- ข้อ 4(ข): คง `revokeLicense` audit นอก transaction ตาม R4-16 แต่ส่ง Telegram alert เมื่อ audit ล้มเหลว — ทำแล้ว
- ข้อ 4(ก): ยังไม่ให้แอปเขียน `mba_audit_log` — **ยังไม่ทำ** (Console อ่านอย่างเดียว)
- ข้อ 5: เริ่ม P1 + P2 พร้อมกัน — ทำแล้ว

### Drift Report (Code vs Doc) หลัง implement รอบนี้

- แก้แล้วในโค้ด: หน้า login ไม่ส่งผู้ใช้ไป Core; เพิ่ม Google login route/ปุ่ม; เพิ่ม Console + Telegram alert โครงจริง; license actions ใช้ Google step-up guard แทน TOTP guard; `humanizeLicenseError` รองรับ `GOOGLE_STEPUP_REQUIRED`
- ยัง drift/คงค้าง: เอกสาร policy 4.1/Phase 4 บางจุดยังเล่ารูปแบบ TOTP เป็นหลัก (ต้องอัปเดตให้ตรงคำสั่งพี่ฆัง), ไฟล์ snapshot ที่พักไว้ (§1.3) ยังไม่เกลา, `MBS_LICENSE_VERIFY_TOKEN` บน deployed ยังไม่ถูกตั้ง, `MBA_GOOGLE_*`/`MBA_ALERT_*` ยังไม่ตั้ง, Google round-trip/Telegram จริงยังไม่ UAT, `console alert test` ถูกบล็อกโดย Google step-up เมื่อยังไม่มี Google session (สอดคล้องนโยบายแต่ต้องทดสอบหลังตั้ง Google env)

### ไฟล์ที่แก้จริงในรอบ implement นี้ (code + tests + docs)

- **MBA code (working tree, ยังไม่ commit, base `401b2e6`):** `app/admin/licenses/issue/page.tsx`, `app/admin/page.tsx`, `app/api/admin/licenses/[id]/renew/route.ts`, `app/api/admin/licenses/[id]/revoke/route.ts`, `app/api/admin/licenses/route.ts`, `app/api/auth/login/route.ts`, `app/page.tsx`, `components/admin/Sidebar.tsx`, `components/license/LicenseActionDialog.tsx`, `lib/api-auth.ts`, `lib/jwt.ts`, `lib/license-display.ts`, `lib/license-service.ts`, `lib/mbs-permissions.ts`, `lib/shop-codes.ts`, `app/admin/console/page.tsx` (new), `app/api/admin/console/overview/route.ts` (new), `app/api/admin/console/audit/route.ts` (new), `app/api/admin/console/alerts/test/route.ts` (new), `app/api/auth/google/route.ts` (new), `app/api/auth/google/callback/route.ts` (new), `app/api/auth/google/status/route.ts` (new), `lib/alerts/index.ts` (new), `lib/alerts/redact.ts` (new), `lib/alerts/telegram.ts` (new), `lib/google-oauth.ts` (new), `tests/google-oauth-console.test.mts` (new), `tests/telegram-alert.test.mts` (new)
- **Audit docs (root working tree, base `eff233e`):** `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/PLANS/2026-12-30-2fa-process-alerting-system-console-plan.md` (+ ไฟล์รายงานสถานะที่อัปเดตในรอบเดียวกันถ้ามี)

### UAT เพิ่มเติม (2026-12-30 รอบต่อเนื่อง หลังตั้งค่า Google/Telegram จริง local)

- **Google OAuth round-trip จริง (local 3105, คลิกจริง):** logout → กด "เข้าสู่ระบบด้วย Google" → Google account chooser → เลือก `employee.testuser.001@gmail.com` (บัญชีทดสอบที่พี่ฆังสร้าง/ผูกในระบบ) → callback สำเร็จ เข้า `/admin` ได้ · หลักฐาน `screenshots/2026-12-30-google-console/07-google-login-success-dashboard.png`, `08-console-after-google-login.png` · ข้อสังเกต: ครั้งแรกเคยเจอ `google_not_configured` (env ยังไม่พร้อม) และ `google_invalid_state` ช่วง reload env; หลังตั้งค่า/เลือกบัญชีถูกต้องผ่านจริง
- **System Console + Telegram จริง:** Console แสดง "การเข้าสู่ระบบด้วย Google: พร้อมใช้งาน" / Telegram "ตั้งค่าแล้ว" หลังตั้ง env; กดส่งข้อความทดสอบ (ติ๊กยืนยัน + Google session สด) → UI แสดง "ส่งข้อความทดสอบไปยัง Telegram เรียบร้อยแล้ว" (ไม่ใช่ probe แต่เป็นการกดจริง) · หลักฐาน `09-console-test-alert-dialog-filled.png`, `10-console-test-alert-success.png`
- **License Renew + Google step-up จริง (end-to-end):** เปิด `/admin/licenses` → Renew LIC-TEST-09 (id 33) → dialog แสดงบล็อก "ยืนยันตัวตนด้วย Google" (ไม่มีช่อง TOTP) → ยืนยันรายการ → สำเร็จ HTTP 200 (API response `status=success`, `action=RENEW`, `expires_at=2027-03-30T23:59:59.999+07:00`) · หลักฐาน `11-licenses-before-renew.png`, `12-renew-dialog-google-stepup.png`, `13-renew-dialog-fixed-before-confirm.png`, `14-licenses-after-renew-success.png` · (ไม่บันทึกค่า license key ในเอกสารนี้)
- **Defect ที่พบระหว่าง UAT และแก้แล้ว (MODE DEV CODE + LOGIC → ทดสอบซ้ำ):**
  1. `components/license/LicenseActionDialog.tsx` ส่ง `expires` เป็น ISO datetime (`YYYY-MM-DDT23:59:59.999+07:00`) แต่ `CoreRenewLicenseSchema` รับเฉพาะ `YYYY-MM-DD` → API 400 `Invalid renewal payload / expires: Use YYYY-MM-DD format` (ผ่าน step-up แล้วแต่ payload ผิด) · แก้ให้ส่ง `YYYY-MM-DD` และให้ server `buildExpiryIso` แปลง end-of-day ไทยเอง
  2. `lib/license-display.ts` แปลง 403 ทับข้อความ Google step-up ไทย เป็น "คุณไม่มีสิทธิ์ทำรายการนี้..." ทำให้ผู้ใช้สับสนเมื่อ step-up window หมดอายุ · แก้ให้คงข้อความยืนยันตัวตนด้วย Google
- **Recovery path ที่ทดสอบจริง:** เมื่อ Google step-up window (10 นาที) หมดอายุ ระบบบล็อก renew ด้วย `GOOGLE_STEPUP_REQUIRED` (ถูกต้อง) → กดลิงก์ "ยืนยันตัวตนด้วย Google" ใน dialog → Google chooser → กลับหน้า licenses → เปิด renew ใหม่ แล้วยืนยันสำเร็จ
- **ยังไม่ครบ/ยังไม่ผ่านทั้งหมด:** ไม่ได้ทดสอบ revoke/issue end-to-end ทุกกรณี, ไม่ได้ทดสอบ responsive 320/360/390/768/1280px ด้วย viewport จริงครบทุกรายการ, ไม่ได้ทดสอบ role `admin` (ไม่ใช่ superadmin) แบบคลิกจริงบน Console, ไม่ได้ยืนยัน Telegram message ในห้องปลายทางด้วยตา (เห็นแค่ผลสำเร็จจากระบบ), ยังไม่ deploy/Vercel/prod
- **ไฟล์แก้เพิ่มจาก UAT รอบนี้:** `components/license/LicenseActionDialog.tsx`, `lib/license-display.ts` (bugfix จาก UAT) + screenshots `07-14` ใน `screenshots/2026-12-30-google-console/`
- **UX copy fix (Console card):** การ์ด "การยืนยันตัวตนแบบ 2 ขั้นตอน / เปิดใช้แล้ว 0 จาก 61 บัญชี" ทำให้สับสนหลังเปลี่ยนเป็น Google step-up ตามคำสั่งเจ้าของ → ปรับเป็น "การยืนยันตัวตนสำหรับรายการสำคัญ" อธิบายว่าใช้ Google step-up สำหรับ license actions (PROCESS, ยังไม่บังคับ), Google login พร้อม/ไม่พร้อม, password ยังเปิดชั่วคราว, และระบุ TOTP เดิมเป็นกลไกเก่า (ตัวเลขเดิม) · หลักฐาน `15-console-stepup-card-updated.png` · ไฟล์: `app/admin/console/page.tsx`
