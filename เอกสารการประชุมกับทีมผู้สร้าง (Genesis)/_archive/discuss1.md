# DISCUSS — MCP Phase 0.1 Discovery (Admin) ก่อนประชุม

- วันที่: 2026-12-14
- ผู้บันทึก: ฌอน (read-only discovery)
- ผู้ร่วมประชุม/คอมเมนต์: ฌอน, ธาร, Kiro, อัล
- อ้างอิงแผน: `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/2026-12-14-แผน-MBS-MCP-Server-รวมฉบับ.md`
- อ้างอิงรายงานเต็ม: `Developer-Team/reports/DISCOVERY-MCP-P0-Admin.md`
- ขอบเขตที่ทำแล้ว: อ่านอย่างเดียวใน `00-PRODUCTS/Micro-Business-Admin` (ไม่แก้โค้ด/ไม่ติดตั้ง deps/ไม่แตะ DB/prod/ไม่ push/ไม่ deploy)

## ข้อค้นพบสำคัญ (ข้อเท็จจริง)

### 1) สถานะ MCP ใน Admin ตอนนี้
- ยังไม่มี MCP endpoint: ไม่พบ `app/api/mcp/*`
- ยังไม่มีโครง MCP: ไม่พบ `lib/mcp-core/*`, ไม่พบ `actions/mcp-actions.ts`
- `package.json` มี `zod@^4.6.7`, `next@16.4.6`, `jose@6.2.15`, `bcryptjs`, `pg`
- แต่ **ยังไม่มี** `mcp-handler` และ `@modelcontextprotocol/server`
- พบ lockfile ทั้ง `pnpm-lock.yaml` และ `package-lock.json` (README แนะนำ `pnpm`) — ต้องล็อก package manager ก่อน Step 0.2

### 2) Auth/Guard จริงของ Admin (ต้องไม่ข้าม)
- `proxy.ts` (Next 16 guard รอบนอก): ตรวจ JWT cookie `session-token` ด้วย `verifySessionToken()`
- Public paths ที่อนุญาตมี `/`, `/login`, `/api/auth/*`, `/api/login`, `/api/logout`, `/api/health`, `/api/license/verify` (กรณีพิเศษ) และ static assets
- **ยังไม่ whitelist `/api/mcp/*`** และ `isAdminPath()` ครอบเฉพาะ `/admin*` และ `/api/admin/*`
- ผลกระทบข้อเท็จจริง: ถ้าเพิ่ม `/api/mcp/route.ts` โดยไม่ออกแบบเพิ่ม client ที่ไม่มี session MBA จะถูก proxy ตัด 401 ก่อนถึง handler
- `proxy.ts` มี rate limit in-memory 120 req/60s/IP และใส่ security headers (`no-store` ฯลฯ)

### 3) รูปแบบสิทธิ์ที่ handler ใช้จริง
- Route admin ใช้ `requirePermission(request, "<slug>")` (เช่น shops.read/create/update/delete, users.*, licenses.*)
- `requirePermission()` ทำ: อ่าน session claims → ตรวจ CSRF Origin สำหรับ mutation (non-GET/HEAD/OPTIONS) → โหลด user สดจาก DB (`id+email`) → ปฏิเสธถ้าไม่ active → ปฏิเสธบัญชี `totp_enabled` (`TOTP_REQUIRES_CORE_LOGIN`) → ตรวจสิทธิ์ผ่าน `hasPermission()`
- สิทธิ์อ้างอิง Core tables (`users/groups/user_groups/group_permissions`) ไม่ใช่ตาราง permission แยกของ Admin
- `superadmin/admin` bypass สิทธิ์ทั่วไป; `superadminOnly` ยังบังคับจริง (เช่น `licenses.issue_audit`)

### 4) Auth runtime details ที่กระทบ MCP design
- Cookie session: `session-token`, httpOnly, sameSite=lax, secure ใน production, อายุ 1 วัน
- JWT HS256 (`jose`) ใช้ `NEXTAUTH_SECRET` หรือ `AUTH_SECRET` (ไม่มี fallback; prod ต้องยาว >= 32)
- Login (`/api/auth/login`) ใช้ Zod + bcrypt + rate limit 10 attempts/60s/IP; ข้อความ error เดียวกันลด user enumeration
- Logout เคลียร์ cookie session

### 5) ความเสี่ยง/จุดที่ต้องตัดสินในการประชุม
- MCP client แบบภายนอก (Claude Desktop/mcp-remote ฯลฯ) ปกติจะไม่ถือ browser session + Origin แบบเดียวกับหน้าเว็บ Admin → ชน proxy/CSRF design ปัจจุบัน
- ต้องตกลง pattern สำหรับ POC: จะใช้ session เดิมอย่างไร, จะ whitelist `/api/mcp` แบบใด, และจะรักษา guard เดิม (`requirePermission`/permission slug) อย่างไรโดยไม่สร้างทางลัด
- D1/D5 ล็อกแล้วว่าเริ่มที่ Admin และเริ่ม read-only + `roll_dice` แต่ยังต้องเคาะรายละเอียด auth/path ก่อนลงมือ Step 0.2/0.3
- License/mutation tools ห้ามเริ่มก่อนกำหนด confirmation + guard ชัด (Phase ถัดไป)

### 6) Safety check
- ตรวจ `00-PRODUCTS/Micro-Business-Pharmacy` แบบ read-only (`git status --short`) ไม่พบ output ณ เวลาตรวจ
- รอบนี้ไม่ได้แตะ Pharmacy และไม่ได้แตะระบบภายนอก/DB/prod

## สถานะ
- Step 0.1: **เสร็จ (discovery/read-only)**
- Step 0.2+: **ยังไม่เริ่ม** (รอประชุม/ล็อกแนวทาง auth+proxy สำหรับ MCP)

## ความคิดเห็นด้านความปลอดภัย โดยธาร

ตรวจทานแบบ read-only กับ `proxy.ts`, `lib/api-auth.ts`, `lib/mbs-permissions.ts`, `package.json` และ license routes/service ของ `Micro-Business-Admin` เมื่อ 2026-12-14

### ข้อเท็จจริงที่ตรวจยืนยัน
- ขณะตรวจยังไม่มี `/api/mcp/*`; มี `zod` แต่ไม่พบ `mcp-handler` หรือ `@modelcontextprotocol/server` ใน `package.json` และมี lockfile ทั้ง `pnpm-lock.yaml` กับ `package-lock.json` (README แนะนำ `pnpm`)
- `proxy.ts` ไม่จัด `/api/mcp/*` เป็น public path หรือ admin path ขณะนี้ หากเพิ่ม route โดยไม่ยกเว้น proxy คำขอที่ไม่มี `session-token` จะถูกตอบ `401`; path ที่ไม่ public ยังผ่าน rate limit แบบ in-memory ต่อ process ก่อนถึง handler
- หากยกเว้น `/api/mcp/*` เป็น public path คำขอจะข้ามทั้ง session check และ rate limit ใน proxy จึงต้องมี auth และ rate limit ที่ handler หรือชั้นที่เหมาะสม ไม่ควรถือว่า proxy ยังคุ้มครองให้อัตโนมัติ
- `requirePermission()` ตรวจ session cookie, โหลดสถานะผู้ใช้ล่าสุด, ปฏิเสธผู้ใช้ที่ไม่ active หรือเปิด TOTP และตรวจ permission slug; สำหรับ HTTP method ที่ไม่ใช่ `GET/HEAD/OPTIONS` ยังตรวจ `Origin` ให้ตรง host ด้วย แต่ MCP route ต้องเรียก guard นี้เองอย่างชัดเจน เพราะ proxy ไม่จัด route นี้เป็น admin path
- `admin`/`superadmin` ผ่าน permission ทั่วไปได้โดยไม่ต้องมี slug เฉพาะ; tools ที่เข้าถึงหรือเปลี่ยนข้อมูลอ่อนไหวจึงต้องกำหนดขอบเขตสิทธิ์และข้อมูลที่คืนอย่างชัดเจน
- พบข้อมูลไม่ตรงกันเรื่อง license: แผน MCP ระบุให้เขียนผ่าน Core bridge แต่โค้ดปัจจุบันใน `app/api/admin/licenses/route.ts` เรียก `issueLicense()` และ `lib/license-service.ts` ออก key พร้อมเขียน `companies`/`subscription_events` ผ่าน DB โดยตรงจาก MBA สอดคล้องกับนโยบาย MBA-authority ใน `AGENTS.md` ประเด็นนี้ไม่กระทบ POC read-only แต่ควรแก้/ยืนยันเอกสารก่อนออกแบบ license tools

### ความเห็นและข้อเสนอแนะ
1. D3 ล็อกหลักการ reuse guard เดิมและมี wrapper แล้ว แต่ก่อนเปิด endpoint ให้ MCP client ควรระบุให้ชัดว่า client ยืนยันตัวตนแบบใด, map เป็นผู้ใช้/สิทธิ์ใด และ proxy จะคงการป้องกันอย่างไร อย่าเปิด public whitelist แบบกว้าง และอย่าใช้ `Origin` เป็นหลักฐานยืนยันตัวตน
2. เริ่ม POC ด้วย `roll_dice` แบบไม่มี side effect ตาม D5 ได้ แต่ควรทดสอบกรณีไม่มี/หมดอายุ session และถูกปฏิเสธก่อนถือว่าพร้อมใช้งาน; หากออกแบบให้ไม่ใช้ session ต้องมี auth ของ MCP และตรวจสิทธิ์ฝั่ง server ก่อนเรียกทุก tool
3. Read-only ไม่ได้แปลว่าความเสี่ยงต่ำเสมอ: จำกัดข้อมูลที่ส่งกลับ, กำหนด pagination/ขนาดผลลัพธ์ และไม่ส่ง secret หรือข้อมูลเกินจำเป็นไปยัง MCP client
4. rate limit ปัจจุบันเป็น in-memory ต่อ process และอาศัย IP จาก request headers จึงไม่ควรนับเป็นการป้องกันแบบกระจายตัวหรือเป็นการคุมสิทธิ์; เมื่อตั้งค่า proxy exception ให้ระบุ rate limit สำหรับ MCP แยกให้ชัด
5. ก่อนเพิ่ม mutation ใน phase ถัดไป ให้มี permission ต่อ tool, human confirmation, audit ที่ระบุผู้ใช้/tool/ผลการทำงาน และทดสอบการเรียกซ้ำหรือ replay; confirmation ไม่ใช้แทน authentication หรือ authorization

**ข้อสรุป:** คงขอบเขต POC เป็น `roll_dice` และ read-only ตามที่อนุมัติไว้ ยังไม่ควรเปิด MCP ให้ client ภายนอกจนกว่าจะระบุ auth, proxy behavior และ rate limit พร้อมทดสอบ guard ครบถ้วน

---

## Kiro Analysis — 2026-12-14

### ข้อเท็จจริงที่ยืนยันแล้ว (ไม่เดา)

| ข้อ | หลักฐาน |
|-----|----------|
| **F1** | ยังไม่มี MCP endpoint (`app/api/mcp/*`) ใน Micro-Business-Admin |
| **F2** | ไม่มี `mcp-handler` และ `@modelcontextprotocol/server` ใน `package.json` |
| **F3** | มี `zod@^4.6.7` อยู่แล้ว — ใช้ได้ทันที |
| **F4** | `proxy.ts` ยังไม่ whitelist `/api/mcp/*` — คำขอจะถูก 401 ก่อนถึง handler (ไม่มี session-token) |
| **F5** | `proxy.ts` มี rate limit in-memory 120 req/60s/IP |
| **F6** | `requirePermission()` ตรวจ Origin CSRF สำหรับ mutation (non-GET/HEAD/OPTIONS) |
| **F7** | Admin route ใช้ `session-token` cookie (JWT HS256), ไม่ใช่ cookie ชื่ออื่น |
| **F8** | `totp_enabled=true` ถูกปฏิเสธทันทีด้วย `TOTP_REQUIRES_CORE_LOGIN` |
| **F9** | `superadmin/admin` bypass สิทธิ์ทั่วไป; `superadminOnly` ยังบังคับจริง |
| **F10** | มี `pnpm-lock.yaml` และ `package-lock.json` พร้อมกัน — ต้องล็อก package manager |

---

### ความคิดเห็นโดย Kiro

| ประเด็น | ข้อคิดเห็น | คำอธิบาย |
|---------|------------|----------|
| **A1: Auth Pattern** | **ต้องเพิ่ม wrapper `withMcpAuth` ที่ map ไป `requirePermission()` เดิม** | MCP client ไม่มี browser session — ต้องใช้ approach ที่ชัดเจน (เช่น header token แยก หรือ session-token ที่ client จัดการเอง) |
| **A2: Proxy Whitelist** | **ไม่ควร whitelist `/api/mcp/*` เป็น public path** | ถ้า whitelist จะข้ามทั้ง session check และ rate limit → ต้องมี guard ชัดเจนใน handler |
| **A3: rate limit** | **ต้องระบุ MCP-specific rate limit แยก** | In-memory ต่อ process ไม่พอสำหรับ production — หรือใช้ Redis/external store |
| **A4: TOTP** | **MCP client ที่ไม่ผ่าน Core TOTP flow จะถูกปฏิเสธเสมอ** | ต้องตกลงว่าจะให้ client 登录 ผ่าน Core ก่อน (เพื่อได้ session-token) หรือมี flow แยก |
| **A5: `roll_dice` POC** | **ทำได้ทันทีถ้า: (1) ใช้ session-token ที่ client จัดการ, (2) whitelist `/api/mcp` เป็น `isPublicPath()` แบบชั่วคราว** | POC ต้อง test "ไม่มี session" กับ "หมดอายุ" ก่อนถือว่าพร้อม |
| **A6: Read-only ≠ ปลอดภัยต่ำ** | **จำกัด output size, pagination, ไม่ส่ง secret** | แม้ read-only แต่อาจเปิด exposure ถ้าส่งข้อมูลมากเกินไป |
| **A7: License Logic** | **เอกสารแผน vs โค้ดจริงไม่ตรง: แผนเขียนว่าต้องผ่าน Core bridge แต่โค้ดเขียน DB โดยตรงจาก MBA** | ไม่กระทบ POC `roll_dice` แต่ต้องยืนยันก่อนทำ license tools |

---

### คำแนะนำก่อน Step 0.2–0.4

| ลำดับ | งาน | ผู้ตัดสิน |
|-------|------|----------|
| **1** | ล็อก package manager (`pnpm` หรือ `npm`) — แก้ `package-lock.yaml` ให้สอดคล้อง | Cursor |
| **2** | ระบุ auth pattern สำหรับ MCP: session-token (client จัดการ), API key แยก, หรือ wrapper ของ proxy | พี่ฆัง + อัล |
| **3** | ตัดสินใจ whitelist `/api/mcp/*` ใน `proxy.ts`: เป็น public path หรือ admin path | พี่ฆัง + อัล |
| **4** | ตกลง rate limit สำหรับ MCP: แยกจาก proxy หรือรวม? | พี่ฆัง + อัล |
| **5** | ตกลง TOTP policy: client ต้อง登录 ผ่าน Core ก่อน หรือมี flow แยก | พี่ฆัง + อัล |

**หมายเหตุ:** ถ้าไม่ยืนยันข้อ 2–5 ก่อนเริ่ม Step 0.2, Cursor อาจลงมือผิดทางและต้องรื้อใหม่ — **ไม่ควรเดา**

---

## คอมเมนท์ โดย อัล

ภาพรวมอัล **เห็นด้วยกับข้อเท็จจริง F1–F10 และข้อวิเคราะห์ A1–A4, A6–A7** ของ Kiro และธารครับ แต่มี **2 จุดที่ไม่เห็นด้วย** และขอเสนอให้ปรับก่อนสั่ง Cursor ลงมือ:

1. **ไม่เห็นด้วยกับ Kiro ข้อ A5 ที่เสนอให้ whitelist `/api/mcp` เป็น `isPublicPath()` แบบชั่วคราว:**
   - ขัดกับข้อ **A2** ที่ Kiro เองเพิ่งเตือนว่า *"ไม่ควร whitelist `/api/mcp/*` เป็น public path"* เพราะจะข้ามทั้ง session check และ rate limit ใน `proxy.ts`
   - **ข้อเสนอของอัล:** ไม่ต้องเปิด `isPublicPath()` แม้ชั่วคราวครับ ให้คง `proxy.ts` เดิมไว้แล้วทดสอบ POC `roll_dice` ผ่าน `session-token` ตามปกติ (จะได้ทดสอบทั้งเคสมี session, ไม่มี session 401, และ session หมดอายุไปในตัว)

2. **ไม่เห็นด้วยกับตารางคำแนะนำข้อ 1 ที่ให้ Cursor เป็นคนตัดสิน/แก้ `package-lock.yaml`:**
   - ไม่ควรให้ Dev เป็นคนตัดสินใจเรื่อง lockfile เอง และไฟล์จริงใน repo คือ `package-lock.json` คู่กับ `pnpm-lock.yaml` (ตาม README แนะนำ `pnpm`)
   - **ข้อเสนอของอัล:** ล็อกให้ใช้ **`pnpm`** เท่านั้น (`pnpm add ...` เพื่ออัปเดต `pnpm-lock.yaml`) และห้ามรัน `npm install`

### สรุปคำตอบ 4 ข้อ (ข้อ 2–5 ในตาราง Kiro) เพื่อปลดล็อก Step 0.2–0.4 ทันที:
- **Auth Pattern (ข้อ 2):** POC ใช้ `session-token` เดิม + `withMcpAuth` wrapper (ยังไม่เปิด external token จนกว่าจะจบ POC)
- **Proxy Whitelist (ข้อ 3):** **ไม่ whitelist** `/api/mcp/*` เป็น public path ใน Phase 0
- **Rate Limit (ข้อ 4):** ใช้ rate limit ของ `proxy.ts` ไปก่อนใน Phase 0 (และแยก rate limit เฉพาะ MCP ก่อนเปิดให้ external client ใน Phase 5)
- **TOTP Policy (ข้อ 5):** คงกติกาเดิมของ `requirePermission()` (บัญชี `totp_enabled=true` ต้องผ่าน Core login ก่อน)

ถ้าพี่ฆังอนุมัติตามนี้ อัลถือว่าข้อ 1–5 ล็อกครบ สามารถออก Task Card Phase 0 ให้ Cursor ลงมือได้เลยครับ

---

## Comment โดย ฌอน (หลังอ่านคอมเมนต์เพิ่มของธาร + Kiro)

อ้างอิงข้อเท็จจริงจาก `discuss.md` + รายงาน `Developer-Team/reports/DISCOVERY-MCP-P0-Admin.md` (ไม่เดา)

### สิ่งที่คอมเมนต์ใหม่ยืนยันตรงกัน (ข้อเท็จจริง)
- **ธาร** ยืนยัน: ยังไม่มี `/api/mcp/*`; มี `zod` แต่ยังไม่มี `mcp-handler`/`@modelcontextprotocol/server`; มี lockfile 2 แบบ; `proxy.ts` ยังไม่จัด `/api/mcp/*` เป็น public/admin path และ rate limit in-memory ผูก path ที่ไม่ public; `requirePermission()` ตรวจ session, โหลด user สด, บล็อก inactive/TOTP, ตรวจ permission slug, และตรวจ Origin เฉพาะ non-GET/HEAD/OPTIONS; `admin/superadmin` bypass ทั่วไป.
- **Kiro** ยืนยัน F1–F10 ตรงกับ discovery เดิม (ไม่มี MCP route/deps, มี zod, proxy ยังไม่ whitelist `/api/mcp`, มี rate limit, มี CSRF Origin check, ใช้ `session-token` JWT HS256, TOTP ถูกบล็อก, role bypass, lockfile ซ้ำ).
- ทั้งธารและ Kiro ชี้ตรงกันว่า: POC ควรคง **`roll_dice` + read-only/no side effect** และ **ยังไม่ควรเปิด MCP client ภายนอก** จนกว่าจะล็อก auth/proxy/rate-limit/การทดสอบ guard.

### ความเห็นโดย ฌอน
1. **เห็นด้วยกับข้อสรุปความปลอดภัยของธารเป็นหลัก**: ห้าม whitelist `/api/mcp/*` แบบ public กว้าง ๆ; ถ้า path ถูกยกเว้นจาก proxy ต้องมี auth + rate limit ชัดที่ handler/ชั้นที่เหมาะสม เพราะจะหลุดการคุมของ proxy เดิม.
2. **เห็นด้วยกับ checklist ของ Kiro ที่ต้องล็อกก่อน Step 0.2** (package manager, auth pattern, proxy behavior, MCP rate limit, TOTP policy) เพราะเป็นจุดที่แตะโค้ด/behavior จริงโดยตรง.
3. **จุดที่ต้องเคาะให้ชัด (มีความตึงกันในข้อความ):** Kiro A5 กล่าวถึงการ whitelist ชั่วคราวเพื่อ POC แต่ Kiro A2 และธารเตือนว่าไม่ควรเปิด public กว้าง/หลุด guard — ดังนั้นก่อนลงมือควรนิยามให้ชัดว่า “whitelist เฉพาะกรณีใด” และ guard ไหนรับผิดชอบแทน (ไม่ใช่เปิดสาธารณะลอย ๆ).
4. **ประเด็น license mismatch ที่ธารชี้สำคัญต่อ phase ถัดไป แต่ไม่บล็อก `roll_dice` POC**: แผนบางส่วนระบุ bridge แต่โค้ด/AGENTS ปัจจุบันของ Admin ระบุทิศ MBA authority/เขียนฝั่ง Admin service โดยตรง (ตามที่ธารตรวจยืนยัน) — ต้อง reconcile เอกสารก่อนทำ license tools.
5. **ข้อเสี่ยงปฏิบัติที่ผมยังย้ำ:** `requirePermission()` พึ่ง browser cookie + Origin สำหรับ mutation; MCP client ภายนอกไม่ได้ทำงานเหมือน browser โดยธรรมชาติ จึงห้าม reuse แบบผิวเผิน ต้องออกแบบ transport/auth mapping ให้ชัดก่อน.

### สรุปสั้น (สำหรับปิดประชุม)
- **เห็นพ้อง:** ทำต่อได้เฉพาะ POC แคบ (`roll_dice`, no side effect/read-only) หลังล็อก auth+proxy+rate-limit+TOTP+package manager
- **ยังไม่ควรทำ:** เปิด `/api/mcp` public กว้าง ๆ, เริ่ม mutation/license tools, หรือเริ่ม Step 0.2 โดยยังไม่ล็อกข้อ 2–5 ของ Kiro/ข้อเตือนของธาร

---

## Comment โดย ฌอน (ต่อข้อเสนอของอัล — ปิดการประชุม)

ยึดข้อเท็จจริงจาก `discuss.md` + `Developer-Team/reports/DISCOVERY-MCP-P0-Admin.md`

- **เห็นด้วยกับอัลข้อ 1 (ไม่ whitelist `/api/mcp` เป็น `isPublicPath()` แม้ชั่วคราว).** ตรงกับข้อเท็จจริง: `isPublicPath()` ใน `proxy.ts` จะข้าม session check ของ proxy; และธาร/Kiro ระบุแล้วว่าถ้าเปิด public จะหลุดการคุม proxy/rate-limit ไปที่ handler. วิธีอัล (คง proxy เดิม) ยังทดสอบเคส no-session/expired ได้จริงเพราะ non-public path ยังถูก proxy ตรวจ JWT.
- **ข้อเท็จจริงที่ต้องใส่ใน task ให้ชัด:** proxy ปัจจุบันบังคับ role `admin/superadmin` เฉพาะ `isAdminPath()` (`/admin*`, `/api/admin/*`) เท่านั้น ส่วน non-public path อื่นที่ไม่ใช่ admin path (รวม `/api/mcp` ถ้าไม่ถูกจัดเป็น admin path) จะผ่าน proxy ได้ถ้ามี session-token ที่ verify ผ่าน แต่ **ไม่ได้ถูกบังคับ admin-role ที่ proxy**. ดังนั้น guard/permission ต้องอยู่ที่ handler/wrapper (`withMcpAuth`/การ map ไป `requirePermission()` หรือเทียบเท่า) ห้ามพึ่ง proxy อย่างเดียว.
- **เห็นด้วยกับอัลข้อ 2 (ล็อก `pnpm`, ห้ามให้ Cursor ตัดสิน lockfile).** ข้อเท็จจริง: มี `pnpm-lock.yaml` + `package-lock.json` คู่กัน และ README แนะนำ `pnpm`.
- **เห็นด้วยข้อ 2–5 ของอัลเป็นกรอบ Phase 0**: session-token เดิม + `withMcpAuth` wrapper; ไม่ whitelist public; ใช้ rate limit proxy เดิมไปก่อน; คง TOTP rule เดิมของ `requirePermission()`.
- **ข้อเท็จจริงประกอบสำหรับลง task:** `requirePermission()` ปัจจุบันตรวจ CSRF Origin สำหรับ method ที่ไม่ใช่ GET/HEAD/OPTIONS และบล็อกบัญชี `totp_enabled` (`TOTP_REQUIRES_CORE_LOGIN`) — ดังนั้น MCP handler/wrapper และเคสทดสอบ POC ต้องออกแบบ/เลือกเคสให้สอดคล้องกับข้อจำกัดนี้ ไม่ใช่ข้าม guard.
- **สรุป:** เห็นพ้องกับมติอัลเพื่อปลดล็อก Phase 0 (แคบ: `roll_dice` no-side-effect/read-only) โดยถือว่า “ไม่ public whitelist + guard ที่ handler ชัดเจน + pnpm only” เป็นเงื่อนไขบังคับ.

---

## มติปิดการประชุม (2026-12-14)

**สถานะประชุม:** ปิดประชุม (ทีม AI มีข้อสรุปตรงกัน)  
**เงื่อนไขก่อนลงมือ Step 0.2:** พี่ฆังยืนยันมติแล้วเมื่อ 2026-12-14 (ข้อความ: "ยืนยันครับ") — **ปลดล็อก Step 0.2 ตามมติด้านล่าง**

### มติที่ล็อก (Phase 0)

| หัวข้อ | มติ | เหตุผลอ้างอิงข้อเท็จจริง |
|---|---|---|
| ขอบเขต POC | `Micro-Business-Admin` เท่านั้น, `roll_dice` + read-only/no side effect (D1/D5) | ลดความเสี่ยง auth/DB/license |
| Package manager | **`pnpm` เท่านั้น** (`pnpm add ...` อัปเดต `pnpm-lock.yaml`) ห้าม `npm install` ห้าม Dev ตัดสิน lockfile เอง | repo มี `pnpm-lock.yaml` + `package-lock.json`; README แนะนำ pnpm |
| Proxy `/api/mcp` | **ไม่ whitelist `/api/mcp/*` เป็น `isPublicPath()`** แม้ชั่วคราว; คง `proxy.ts` เดิม | public path จะข้าม session check + rate limit ของ proxy |
| Auth pattern | POC ใช้ `session-token` เดิม + `withMcpAuth` wrapper (map ไป guard เดิม); ไม่เปิด external token จนกว่าจะจบ POC/กำหนดใหม่ | guard เดิมผูก cookie JWT + DB permission + TOTP rule |
| Rate limit | Phase 0 ใช้ rate limit เดิมของ `proxy.ts` ไปก่อน; แยก MCP-specific rate limit ก่อนเปิด external client (Phase 5) | rate limit ปัจจุบัน in-memory ต่อ process |
| TOTP | คงกติกาเดิม: บัญชี `totp_enabled=true` ถูกปฏิเสธ (`TOTP_REQUIRES_CORE_LOGIN`) | `requirePermission()` บังคับอยู่แล้ว |
| Guard responsibility | Handler/wrapper MCP ต้องบังคับ authz ชัดเจนเอง; ห้ามพึ่ง proxy อย่างเดียว (proxy ไม่บังคับ admin-role สำหรับ path นอก `isAdminPath()`) | `isAdminPath()` ครอบแค่ `/admin*`, `/api/admin/*` |
| Mutation/license tools | ยังไม่ทำใน Phase 0; ก่อน Phase ต่อไปต้อง reconcile mismatch เอกสาร/โค้ดเรื่อง license authority | ธารตรวจพบความไม่ตรงแผน bridge vs โค้ด/AGENTS MBA authority |

### งานถัดไปหลังพี่ฆังยืนยัน
1. Kiro ออก Task Card Phase 0 (Admin, `roll_dice` read-only) ให้สอดคล้องมตินี้
2. ฌอน/อัลรีวิว task card
3. Cursor ลงมือ Step 0.2–0.4 ภายใต้ task card (pnpm only, ไม่แตะ repo อื่น, ไม่ push/deploy)
4. ธารรีวิว security หลังมี handler/wrapper จริง
5. อัปเดต docs/รายงานตาม DoD

**ปิดประชุม:** ใช่ (บันทึกมติครบแล้ว + พี่ฆังยืนยันแล้ว 2026-12-14)
