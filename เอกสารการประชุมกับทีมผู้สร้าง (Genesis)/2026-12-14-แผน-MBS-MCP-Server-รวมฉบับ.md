# แผนรวม: MBS MCP Server (รวมฉบับสำหรับสั่งงาน)

> **สถานะเอกสาร:** ปิดประชุมทีม (ฌอน/อัล/Kiro/ธาร) แล้ว — พี่ฆังยืนยันมติ Phase 0 แล้ว (2026-12-14); **พร้อมออก task card / ลงมือ Step 0.2 ตามมติ**  
> **วันที่รวม:** 2026-12-14  
> **อัปเดตล่าสุด:** 2026-12-14 (บันทึกมติประชุม + ปรับแผนให้สอดคล้อง)  
> **ผู้รวม/อัปเดต:** ฌอน (อ้างอิง 2 เอกสารต้นทาง + discovery + discuss.md)  
> **อ้างอิงมติประชุม:** `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/discuss.md`

## 0) แหล่งอ้างอิงที่รวม

เอกสารนี้รวมและปรับให้สอดคล้องกันจาก:

1. `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/2026-12-14-แผน-MBS-MCP-Server.md` (Kiro, 76 บรรทัด) — **กรอบข้อเท็จจริง/ข้อจำกัดจริงของระบบ + open items**
2. `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/MCP-system-transformation-plan.md` (277 บรรทัด) — **โครงสร้างลงมือทำ/phase/risk/success criteria**

หลักการรวม: **ยึดข้อเท็จจริงและข้อจำกัดของ Kiro เป็นฐาน** แล้วนำโครงสร้างลงมือเป็นขั้นของแผนยาวมาใส่ โดยแก้จุดที่เสี่ยงชนสถาปัตยกรรม multi-app และเติมเกณฑ์ความปลอดภัย/DoD ให้สั่งงานได้จริง

---

## 1) เป้าหมาย (Objective)

- สร้าง **MBS MCP Server** เพื่อ expose ความสามารถของ MBS เป็น **MCP tools** (Streamable HTTP, stateless) บน Next.js ผ่าน `mcp-handler` 2.x
- ให้มนุษย์/AI client สั่งงานด้วยภาษาเป้าหมาย (เช่น “เพิ่มลูกค้า…” “ดู P&L เดือนนี้…”) แล้วระบบเรียก tool ที่ deterministic ได้ โดย **ไม่ให้ LLM คำนวณเอง**
- ใช้ logic เดิมที่มีอยู่แล้วเป็นแหล่งความจริงเดียว (SSoT) เพื่อลดการเขียนซ้ำ ลดความผิดพลาด และลดโควต้า AI

### ผลลัพธ์ที่ต้องได้เมื่อจบแผนนี้ (Definition of Outcome)

- มี MCP endpoint ที่ใช้งานได้อย่างน้อย 1 แอป (POC) และขยายตาม phase ที่อนุมัติ
- Tool ทุกตัวมี Zod schema ชัดเจน, มี auth/permission guard ที่ถูกต้อง, และทดสอบซ้ำได้
- Mutation/destructive tools มี confirmation + audit trail ตามที่กำหนด
- เอกสาร (README/docs/.env.example ที่เกี่ยวข้อง) อัปเดตตรงกับโค้ดจริง (DoD)

---

## 2) ข้อเท็จจริงและข้อจำกัดของระบบ (ต้องยึดเป็นฐาน)

> ข้อเท็จจริงนี้อ้างอิงจากแผน Kiro และการตรวจไฟล์แผนใน workspace; จุดที่ยังไม่ยืนยันต้องตรวจโค้ดจริงก่อนลงมือ phase นั้น

### 2.1 โครงสร้างระบบ (multi-app)

- BMSuite มี Next.js **8 repos/apps**: `Micro-Business-Admin`, `Micro-Business-Suite` (Core), `Micro-Business-FNB`, `Micro-Business-Hotel`, `Micro-Business-Pharmacy`, `Micro-Business-Rental`, `Micro-Business-Retail`, `Micro-Business-Service`
- `Micro-Business-Contracts` **ไม่ใช่ Next.js** (ไม่ mount MCP route แบบเดียวกันได้ตรง ๆ)
- `MBSuite.Dev` เป็นส่วนแยก (ต้องพิจารณา scope แยก)
- ทุกแอปใช้ Neon DB เดียว แต่ **schema แยก** (`users/groups` เป็น Core-owned; โมดูลใช้ `mbs_<module>_*`) และ cross-module ทำผ่าน bridge API (`/api/bridge/sync`, `/api/bridge/link`) — **ห้ามเข้า DB ข้ามโมดูลตรง ๆ โดยไม่ผ่านสัญญาที่กำหนด**

### 2.2 Auth / Permission ที่ต่างกัน (ความเสี่ยงสูง)

- **Core (`Micro-Business-Suite`)**: ใช้ `session-token` (JWT)
- **Modules**: ใช้ cookie `session` (แต่ละโมดูล)
- **Micro-Business-Admin**: มี `proxy.ts` + `requirePermission()` และ license write ต้องผ่าน **Core bridge** `/api/bridge/admin-license` พร้อม token `MBS_ADMIN_LICENSE_TOKEN` (**ไม่เขียน DB โดยตรง**)
- MCP tools ต้อง reuse guard ของแต่ละ app (หรือทำ wrapper กลางที่ map ไป guard จริง) — ห้ามสร้างทางลัดที่ข้าม permission เดิม

### 2.3 Logic เดิมที่ควร reuse (SSoT)

- Core: `lib/reports.ts` (เช่น P&L), `lib/tax.ts` (`resolveTaxProfile`), `lib/pricing.ts`, `lib/journaling.ts` และฟังก์ชัน pure ที่เกี่ยวข้อง
- FNB: `lib/pricing.ts` (subtotal/VAT/service charge/total, exclusive/inclusive), daily/monthly reports (ใช้ COGS `getPaidCostUsage`)
- มี pure logic บางส่วนที่ยังไม่มี HTTP route (เช่น `lib/cash-flow.ts` เป็น skeleton ตามแผน Kiro) — ต้องตรวจจริงก่อน expose
- `/api/ai/accounting` เป็น AI free-form (LLM inject กฎ) — **ไม่ใช่ deterministic tool** และไม่ใช่ pattern ที่จะนำมาใช้เป็น MCP tool โดยตรง

### 2.4 ข้อจำกัดปฏิบัติการ/ความปลอดภัย

- ตอนร่างแผน Kiro: ยังไม่พบ `mcp-handler` ใน workspace BMSuite (ต้องตรวจซ้ำก่อนเริ่ม Phase 0)
- **Pharmacy มี uncommitted changes หลายไฟล์** — ห้ามแตะ/ห้ามรวมงาน MCP เข้า worktree ที่ dirty นี้
- การ deploy บน Vercel / งานที่มีผลภายนอกถาวร ต้องผ่าน TOTP และกฎความปลอดภัยของ workspace (ห้าม push/deploy โดยพลการ)
- ห้ามแก้ prod DB/schema/data โดยพลการ; migration/ALTER/DELETE จริงต้องขออนุมัติตามกฎ
- ต้องอัปเดตเอกสารคู่โค้ดทุกครั้ง (DoD)

---

## 3) Decision Gates (ต้องล็อกก่อนลงมือเขียนโค้ด)

> ถ้ายังไม่ล็อกข้อใด ให้ถือว่า “ยังไม่เริ่ม phase ที่เกี่ยวข้อง”

| # | คำถามที่ต้องตัดสิน | ตัวเลือก | สถานะ / มติที่ล็อกแล้ว | ผู้ตัดสิน |
|---|---|---|---|---|
| D1 | เริ่ม POC ที่แอปไหนก่อน | Admin / Core / Module หนึ่งตัว | **ล็อกแล้ว: `Micro-Business-Admin`** | พี่ฆัง |
| D2 | MCP route จะวางที่ไหน | แอปเดียวก่อน / ทุกแอปพร้อมกัน / shared package | **ล็อกแล้ว: แอปเดียวก่อน (`Micro-Business-Admin` POC)** | พี่ฆัง + อัล |
| D3 | กลยุทธ์ auth ของ MCP (Phase 0) | reuse session แต่ละแอป / bearer token กลาง / ผสม | **ล็อกแล้ว (มติประชุม):** ใช้ `session-token` เดิม + `withMcpAuth` wrapper (map ไป guard เดิม); **ไม่เปิด external token** จนกว่าจะจบ POC/กำหนดใหม่; handler ต้องบังคับ authz ชัดเจนเอง (ห้ามพึ่ง proxy อย่างเดียว) | อัล + ฌอน + Kiro + ธาร (รอพี่ฆังยืนยัน) |
| D4 | จะทำ `packages/mcp-core` (monorepo/shared) ไหม | ทำเลย / หลัง POC | **หลัง POC ผ่าน** (ลดความเสี่ยง refactor ใหญ่ก่อนพิสูจน์) | อัล |
| D5 | Scope tool ชุดแรก | read-only / รวม mutation | **ล็อกแล้ว: `roll_dice` + read-only/no side effect เท่านั้น** (mutation ต้องผ่าน phase review) | พี่ฆัง |
| D6 | ใครถือโควต้า/บทบาทช่วงทำ Phase 0 | ตาม AI ที่ติดตั้งจริงบนเครื่อง | **ล็อกแล้ว:** Kiro (Spec) → OpenCode (Discovery) → Cursor (Primary Dev) · Claude Code/Trae (Backup) · ธาร (Security Audit) | พี่ฆัง + อัล |

**กติกา:** D1–D5 มีมติทีมแล้ว; **ก่อนลงมือ Step 0.2 ต้องมีคำยืนยันจากพี่ฆัง** ตามมติใน `discuss.md`

---

## 4) สถาปัตยกรรมเป้าหมาย (ปรับให้ตรง multi-app)

### 4.1 หลักการออกแบบ (บังคับ)

1. **SSoT:** business logic อยู่ที่ pure function เดิม/ใหม่ใน `lib/*` หรือ `lib/mcp-core/*` — ห้ามคำนวณซ้ำใน MCP route/UI
2. **Zod schema เป็นสัญญา:** ทุก tool มี input/output schema ชัดเจน (validate ก่อนทำงาน)
3. **Server actions reuse logic เดียวกัน:** web UI และ MCP tool เรียก logic กลางเดียวกัน
4. **Auth wrapper ไม่ข้าม guard เดิม:** MCP ต้องผ่าน permission/auth ของแอปนั้น
5. **Destructive actions = explicit confirmation:** revoke/delete/renew/เขียนทับ ต้องมี `confirm`/ขั้นยืนยันชัดเจน + audit log
6. **Stateless MCP endpoint:** ไม่เก็บ session state ฝั่ง MCP เอง; ใช้ credential/context ที่ระบบเดิมรองรับ
7. **Phase 0 proxy/auth (มติประชุม):** ห้าม whitelist `/api/mcp/*` เป็น `isPublicPath()`; คง `proxy.ts` เดิม; ใช้ `session-token` เดิม + `withMcpAuth` wrapper; ใช้ rate limit proxy เดิมไปก่อน; คง TOTP rule เดิม (`totp_enabled` ต้องผ่าน Core login)
8. **Package manager (มติประชุม):** Admin ใช้ `pnpm` เท่านั้น (`pnpm add ...` อัปเดต `pnpm-lock.yaml`) ห้าม `npm install` และห้าม Dev ตัดสิน lockfile เอง

### 4.2 โครงสร้างภายใน “แอปที่เลือกทำ POC” (แนะนำ)

> ปรับจากแผนยาวให้เป็น pattern ต่อ 1 แอป (ไม่ใช่ root เดียวของทั้ง 8 repo)

```text
<app-root>/
├── app/
│   └── api/
│       └── mcp/
│           └── route.ts              # wiring: createMcpHandler + registerTool
├── lib/
│   └── mcp-core/                     # core logic สำหรับ MCP ในแอปนี้
│       ├── schemas/                  # Zod input/output
│       ├── utils/                    # pure functions / adapters ไป lib เดิม
│       └── auth/                     # wrapper map ไป guard จริงของแอป
├── actions/
│   └── mcp-actions.ts                # "use server" reuse logic เดียวกัน (web UI/test)
└── docs/ (หรือ README ที่เกี่ยวข้อง)  # อัปเดตวิธีใช้/ข้อจำกัด/ทดสอบ
```

**หมายเหตุ:** ถ้าภายหลังตัดสินทำ shared package (D4) ค่อยย้ายส่วนซ้ำไป `packages/mcp-core` หลัง POC ผ่าน

### 4.3 Auth mapping (ต้องระบุใน spec ก่อนเขียน)

| แอป/โดเมน | Auth จริง | MCP ต้องทำอย่างไร |
|---|---|---|
| Micro-Business-Suite (Core) | JWT `session-token` | wrapper อ่าน/ตรวจ session-token ตาม guard เดิม |
| Micro-Business-Admin | proxy + `requirePermission()` + license bridge token | ห้ามเขียน DB ตรง; license ผ่าน `/api/bridge/admin-license` เท่านั้น |
| Modules (FNB/Hotel/Pharmacy/Rental/Retail/Service) | cookie `session` | wrapper ต่อ guard เดิมของโมดูลนั้น |

> รายละเอียด endpoint/guard จริงต้องยืนยันจากโค้ดแอปเป้าหมายใน Phase 0.1 ก่อนลงมือ

---

## 5) แผนงานแบบขั้นตอน (Step-by-step)

## Phase 0 — Discovery & POC Setup (เริ่มที่แอปเดียวตาม D1)

**เป้าหมาย:** พิสูจน์ว่า MCP route ต่อเข้ากับแอปเป้าหมายได้จริง โดยไม่แตะ production behavior เดิม

### Step 0.1 — ตรวจข้อเท็จจริงก่อนแตะโค้ด (read-only)
- [x] ยืนยันแอปเป้าหมาย (D1) และอ่าน `AGENTS.md`/`README.md`/`package.json`/auth guard/proxy ของแอปนั้น
- [x] ตรวจว่าแอปเป้าหมายมี deps MCP อยู่แล้วหรือไม่ (`mcp-handler`, `@modelcontextprotocol/server`, `zod`) และเวอร์ชันที่ใช้จริง
- [x] ยืนยัน pattern auth จริงของแอปเป้าหมายจากโค้ด (ไม่เดา)
- [x] ยืนยันว่า Pharmacy worktree ไม่ถูกแตะ (ขอบเขตรอบนี้ไม่แตะ Pharmacy; ตรวจ read-only ไม่พบ dirty output ณ เวลา discovery)
- [x] บันทึกผล discovery ใน task report (ไฟล์/บรรทัด/ข้อเท็จจริง)

**ผลส่งมอบ:** `Developer-Team/reports/DISCOVERY-MCP-P0-Admin.md` (ทำแล้ว)

### Step 0.1A — ประชุมล็อกข้อเสี่ยงก่อนลงมือ (ทำแล้ว)
- [x] บันทึกข้อค้นพบ/คอมเมนต์ ฌอน+ธาร+Kiro+อัล และมติปิดประชุม
- [x] ล็อก package manager (`pnpm` only), proxy behavior (ไม่ public whitelist `/api/mcp`), auth pattern (session-token + `withMcpAuth`), rate limit (ใช้ proxy เดิม Phase 0), TOTP rule (คงเดิม)
- [x] **พี่ฆังยืนยันมติ Phase 0 แล้ว (2026-12-14)** — ปลดล็อก Step 0.2 ภายใต้เงื่อนไขมติ

**ผลส่งมอบ:** `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/discuss.md` (ปิดประชุมแล้ว)

### Step 0.2 — ติดตั้ง/เตรียม dependency (เฉพาะแอปเป้าหมาย)
- [ ] เพิ่ม deps ที่จำเป็น (ตรวจเวอร์ชันล่าสุดที่เข้ากันกับ Next.js/Node ของแอปก่อนติดตั้งจริง): `mcp-handler`, `@modelcontextprotocol/server`, `zod` (zod มีอยู่แล้ว — ตรวจความเข้ากันก่อน)
- [ ] ใช้ **`pnpm add ...`** ใน `00-PRODUCTS/Micro-Business-Admin` เท่านั้น และอัปเดต `pnpm-lock.yaml` ที่เกี่ยวข้อง
- [ ] **ห้าม `npm install`** / ห้ามแก้ `package-lock.json` โดยพลการ / ห้ามแตะ apps อื่น
- [ ] บันทึกเวอร์ชันที่ติดตั้งจริง + คำสั่งที่ใช้ ในรายงาน

**เกณฑ์ผ่าน:** install สำเร็จ, typecheck ของแอปเป้าหมายยังผ่าน (หรือมีรายการ error ที่ระบุชัดว่าไม่เกี่ยวข้องเดิม)

### Step 0.3 — สร้าง POC tool `roll_dice` (no side effects)
- [ ] สร้าง `app/api/mcp/route.ts` (wiring เท่านั้น) — endpoint อยู่ใต้ `/api/mcp` (non-public, ไม่ whitelist public ใน proxy)
- [ ] สร้าง `lib/mcp-core/schemas/roll_dice.ts` (Zod schema)
- [ ] สร้าง `lib/mcp-core/utils/roll_dice.ts` (pure function)
- [ ] สร้าง `lib/mcp-core/auth/*` wrapper (`withMcpAuth`/adapter) เพื่อ map ไป guard เดิม (session-token + permission/TOTP/active checks) โดยไม่สร้างทางลัด
- [ ] (ถ้าจำเป็น) สร้าง `actions/mcp-actions.ts` เพื่อ reuse logic ฝั่ง web UI/test
- [ ] register tool `roll_dice` ผ่าน handler

**เกณฑ์ผ่าน:** เรียก tool ได้ผล deterministic; ไม่มีการแตะ DB; ไม่มี side effects; handler มี guard ชัดเจน (ไม่พึ่ง proxy อย่างเดียว)

### Step 0.4 — ตรวจรับ POC
- [ ] ทดสอบผ่าน MCP client (เช่น `mcp-remote`/client ที่ทีมใช้) และ/หรือหน้า test ภายในที่ไม่แตะ prod
- [ ] ทดสอบเคส auth ขั้นต่ำ: มี session-token ถูกต้องผ่าน, ไม่มี session ถูกปฏิเสธ (401/ตาม guard), session ไม่ถูกต้อง/หมดอายุถูกปฏิเสธ, บัญชี `totp_enabled` ถูกปฏิเสธตามกติกาเดิม
- [ ] บันทึกคำสั่งทดสอบ + ผลลัพธ์ + ข้อจำกัด (รวม lockfile ที่เปลี่ยน/ไม่เปลี่ยน)
- [ ] อัปเดต README/docs ของแอปเป้าหมาย (วิธีรัน/ทดสอบ MCP POC)

**Exit criteria ของ Phase 0:** POC `roll_dice` ใช้งานได้ในแอปเป้าหมาย 1 แอป, guard ทำงานถูกต้องตามมติ, มี docs, มีรายงานตรวจรับ

---

## Phase 1 — Admin Tools (เฉพาะเมื่อ D1 เลือก Admin หรืออนุมัติขยายไป Admin)

**เป้าหมาย:** expose งาน admin ที่ปลอดภัยและคุมสิทธิ์ได้ โดยเริ่มจาก read/query ก่อน

### Step 1.1 — Spec & auth mapping (Kiro/ฌอน/อัล)
- [ ] ระบุรายชื่อ tools ที่ทำในรอบนี้ (แนะนำเริ่ม read-only): `list/get shop`, `list/get user`, `list/get permission`
- [ ] ระบุ guard ที่ต้องใช้ต่อ tool (`proxy.ts`/`requirePermission()`/JWT)
- [ ] ระบุ tools ที่เป็น destructive (`create/update/delete/revoke/renew`) และกำหนด confirmation schema

### Step 1.2 — Read-only Admin tools
- [ ] สร้าง schemas/utils/actions แบบ SSoT
- [ ] register tools แบบ read-only ก่อน
- [ ] ทดสอบ permission: ผู้ไม่มีสิทธิ์ต้องถูกปฏิเสธ

### Step 1.3 — Mutation Admin tools (หลังรีวิว)
- [ ] เพิ่ม `create/update` เฉพาะที่อนุมัติ
- [ ] license actions ต้องผ่าน `/api/bridge/admin-license` เท่านั้น (ห้าม DB ตรง)
- [ ] เพิ่ม `confirm` สำหรับ destructive actions และ audit log

### Step 1.4 — ตรวจรับ Phase 1
- [ ] ธารรีวิว security/permission/standard (read-only review)
- [ ] ฌอนตรวจความครบของ task/report/docs
- [ ] อัลตรวจรอบสุดท้ายตาม flow

**Exit criteria:** tool ที่อนุมัติทำงานได้, guard ถูกต้อง, destructive มี confirmation, docs อัปเดต

---

## Phase 2 — Core Tools (`Micro-Business-Suite`)

**เป้าหมาย:** expose Core capabilities ที่เป็น deterministic และมีคุณค่าต่อการใช้งานสูง

### Step 2.1 — Read-only / deterministic tools ชุดแรก
- [ ] `get_company_profile` / ข้อมูลบริษัท (read-only)
- [ ] `get_current_month_pl` / P&L helper โดย reuse `lib/reports.ts`
- [ ] `resolve_tax_profile` โดย reuse `lib/tax.ts`
- [ ] FX rate / sales analytics / reconciliation (เฉพาะตัวที่ตรวจแล้วว่า deterministic และมี logic/route รองรับจริง)

### Step 2.2 — CRM / support (แบ่งรอบ)
- [ ] อ่าน schema/guard จริงของ CRM members, support threads ก่อน
- [ ] เริ่ม read-only แล้วค่อย mutation ที่อนุมัติ

### Step 2.3 — ตรวจรับ Phase 2
- [ ] เทียบผล tool กับ logic เดิม (same input => same output)
- [ ] ทดสอบ auth (JWT session-token) ผ่าน guard เดิม
- [ ] อัปเดต docs

**Exit criteria:** P&L/tax/pricing ที่เลือกใช้ reuse logic เดิมจริง, ผลตรง, auth ถูกต้อง

---

## Phase 3 — Module Tools (ทำทีละโมดูล ไม่พร้อมกันทั้ง 6)

**เป้าหมาย:** ขยาย pattern ที่ผ่าน POC ไปยังโมดูล โดยคุมความเสี่ยงรายโมดูล

### ลำดับแนะนำ (ปรับได้ตาม D1/D6)
1. FNB (มี pricing/report logic ชัด)
2. Retail หรือ Hotel (read/query ก่อน)
3. Rental / Service
4. Pharmacy **ไว้หลังสุด** และต้องรอเคลียร์ uncommitted changes + มีแผนแยกชัด

### Step 3.x (template ต่อ 1 โมดูล)
- [ ] Discovery: auth guard/cookie session, routes, lib ที่ reuse ได้, schema DB ที่เกี่ยวข้อง
- [ ] เลือก 1–2 read-only tools ก่อน (เช่น list/get/report)
- [ ] เพิ่ม Zod schemas + utils adapters + action reuse
- [ ] Register tools และทดสอบ
- [ ] เฉพาะ mutation ที่อนุมัติ: เพิ่ม confirmation + audit log
- [ ] อัปเดต README/docs ของโมดูลนั้น

**Exit criteria ต่อโมดูล:** มีอย่างน้อย 1–2 tools ที่ผ่านทดสอบจริง + docs + ไม่มีการหลุด guard

---

## Phase 4 — Cross-Module Orchestration (หลังมี tool พื้นฐานพอ)

**เป้าหมาย:** รวม capability ข้ามโดเมนแบบคุมได้

ตัวอย่าง (ทำเฉพาะที่ logic พร้อม):
- [ ] `get_consolidated_pl` (รวมข้อมูลจาก Core + โมดูลที่รองรับ) — ต้องนิยามแหล่งข้อมูล/สิทธิ์ชัด
- [ ] `calculate_total_with_tax` (pricing + tax profile)
- [ ] `sync_customer_to_crm` (ต้องผ่าน bridge/API contract ที่กำหนด)

**กติกา:** cross-module ต้องใช้ bridge/API contract ที่อนุมัติ; ห้าม query ข้าม schema แบบลัดโดยไม่ออกแบบสิทธิ์

---

## Phase 5 — Hardening (Auth/Permission/Proxy/Observability)

- [ ] พิจารณาปรับ `proxy.ts` เฉพาะเท่าที่จำเป็นสำหรับ MCP path โดย **ไม่ทำให้ `/api/mcp/*` เป็น public path กว้าง ๆ** และไม่หลุด rate-limit/auth guard (ต้องมีรีวิวความเสี่ยงก่อน)
- [ ] รวมรูปแบบ permission guard (`requireMcpPermission` หรือ adapter ภายในแอป) ให้ตรวจสอบซ้ำได้
- [ ] บังคับ confirmation schema สำหรับ destructive actions
- [ ] เพิ่ม audit log (ใครเรียก tool ไหน, input สำคัญที่ไม่ใช่ secret, ผลสำเร็จ/ล้มเหลว, timestamp)
- [ ] rate limit / abuse guard (ตามที่ระบบรองรับ)

---

## Phase 6 — Documentation, Verification, Handoff

- [ ] อัปเดต README/docs ของทุกแอปที่มี MCP: endpoint, auth, tool list, ตัวอย่างเรียก, ข้อจำกัด, วิธีทดสอบ
- [ ] อัปเดต `.env.example` ถ้ามี env ใหม่ (ห้ามใส่ secret จริง)
- [ ] ทดสอบ 2 ทาง: web UI/server action path + MCP client path
- [ ] ทำรายงานผลตรวจรับต่อ phase (ไฟล์ใน `Developer-Team/reports/` หรือ path ที่ทีมตกลง)
- [ ] ฌอน+อัลรีวิวก่อนส่งพี่ฆังอนุมัติขั้นต่อไป

---

## 6) รูปแบบ Task Card / การสั่งงาน (ให้เข้ากับ flow ทีม 2 ชุด)

ทุก phase ต้องแตกเป็น task card เล็กที่ทำจบในรอบเดียวได้ (ไม่ปนหลายแอปถ้าไม่จำเป็น)

**Template ขั้นต่ำของ task card:**
- เป้าหมาย / ไม่อยู่ใน scope
- ไฟล์ที่อนุญาตให้แตะ
- ขั้นตอนทำ
- คำสั่งตรวจ (`typecheck`/`lint`/`test` ที่เกี่ยวข้อง)
- DoD (รวมอัปเดต docs)
- หลักฐานที่ต้องส่ง (commit hash local, ไฟล์ที่เปลี่ยน, ผลทดสอบ)
- หากโควต้าใกล้หมด: ส่ง **Handoff Packet 3 บรรทัด** (commit ล่าสุด / งานที่เหลือ / คำสั่งตรวจรับ)

**บทบาทและกรอบการทำงาน (ล็อกตาม AI ที่ติดตั้งจริงบนเครื่อง):**

| บทบาท | AI / เครื่องมือ | กรอบการทำงาน (ทำได้ / ห้ามทำ) |
|---|---|---|
| **1. Spec & Task Card** | **Kiro** (`kiro 1.6.42` / `kiro-cli 2.16.2`) | เขียน spec, requirements/design/tasks และแตก Task Card Phase 0 (`Micro-Business-Admin`) — *ห้ามเขียนโค้ดข้าม scope ของ task card* |
| **2. ตรวจแผน & Final Gate** | **ฌอน + อัล** | รีวิว task card ก่อนสั่ง Dev และตรวจรับผลลัพธ์ท้าย phase — *อัลสงวนโควต้าไว้คุม Final Gate* |
| **3. Discovery (Step 0.1)** | **OpenCode** (`opencode v2.5.1`) | อ่านโค้ด `Micro-Business-Admin` (`package.json`, `proxy.ts`, auth guard) แบบ read-only เพื่อสรุป `path:line` ลง `reports/DISCOVERY-MCP-P0-Admin.md` — *ห้ามแก้โค้ด* |
| **4. Primary Dev (Step 0.2–0.4)** | **Cursor** (`cursor 3.33.38`) | ติดตั้ง deps (`mcp-handler`, `@modelcontextprotocol/server`, `zod`), สร้าง `app/api/mcp/route.ts`, `lib/mcp-core/*`, `roll_dice` และทดสอบเฉพาะใน `Micro-Business-Admin` — *ห้ามแตะแอปอื่น, ห้ามแก้ DB/prod, ห้าม push/deploy* |
| **5. Backup Dev** | **Claude Code** (`claude 2.1.308`) / **Trae** (`trae 1.107.1`) | รับไม้ต่อจาก Cursor ทันทีผ่าน Handoff Packet 3 บรรทัดเมื่อโควต้าหมด (Claude Code เน้น CLI/API; Trae เน้น UI/test) — *ต้องทำตาม task card เดิมเท่านั้น* |
| **6. Security Audit** | **ธาร** (Read-only) | ตรวจสิทธิ์, `proxy.ts`, `requirePermission()`, และยืนยันว่าไม่มีการข้าม guard หรือเขียน DB ตรง — *ห้ามแก้โค้ดเอง ให้ส่งผลตรวจกลับ* |

---

## 7) แผนทดสอบและเกณฑ์ตรวจรับ (Verification)

### 7.1 ระดับทดสอบต่อ tool

| ระดับ | ต้องทำ | ผ่านเมื่อ |
|---|---|---|
| Schema | validate input/output ด้วย Zod | input ผิดถูก reject ชัดเจน |
| Unit/logic | ทดสอบ pure function กับเคสหลัก | ผลตรงกับ logic เดิม |
| AuthZ/AuthN | ทดสอบผู้มีสิทธิ์/ไม่มีสิทธิ์ | ไม่มีสิทธิ์ถูกปฏิเสธเสมอ |
| Integration | เรียกผ่าน server action และ MCP client | ผลลัพธ์สอดคล้องกัน |
| Safety | destructive action ต้อง confirm | ไม่มี confirm = ไม่ทำงาน |

### 7.2 Success Criteria (ปรับจากแผนยาวให้วัดได้จริง)

- **Phase 0:** `roll_dice` ทำงานผ่าน MCP client ในแอปเป้าหมาย + docs ครบ
- **Phase 1 (ถ้าทำ):** อ่านข้อมูล admin ได้ตามสิทธิ์; mutation ที่อนุมัติทำงานผ่าน bridge/guard ถูกต้อง
- **Phase 2:** `get_current_month_pl`/`resolve_tax_profile` ให้ผลตรงกับฟังก์ชันเดิม
- **Phase 3:** แต่ละโมดูลที่ทำมี ≥1–2 tools ใช้งานได้จริงและผ่าน guard
- **Phase 5:** destructive tools ทุกตัวมี confirmation + audit log
- **Phase 6:** README/docs/.env.example ตรงกับโค้ดจริง และมีหลักฐานทดสอบ

---

## 8) ความเสี่ยงและการควบคุม

| ความเสี่ยง | ผลกระทบ | การควบคุม |
|---|---|---|
| ผิด boundary multi-app (วาง route/logic ผิดที่) | งานต้องรื้อ/แตะหลาย repo เกินจำเป็น | ล็อก D1-D2 ก่อน; POC 1 แอปก่อน |
| Auth/permission หลุด | เข้าถึง/แก้ข้อมูลโดยไม่ควร | reuse guard เดิม, wrapper กลาง, review โดยธาร, ทดสอบ no-permission |
| Destructive tool ทำงานโดยไม่ตั้งใจ | ข้อมูลเสีย/สิทธิ์เพี้ยน/license ผิด | confirmation บังคับ + audit log + แยก phase mutation |
| License/admin เขียน DB ตรง | ทำลาย invariants ของระบบ | บังคับผ่าน `/api/bridge/admin-license` เท่านั้น |
| Logic MCP ไม่ตรงกับ web UI | ตัวเลข/ผลลัพธ์ไม่ตรงกัน | SSoT + reuse pure functions + เทียบผลกับฟังก์ชันเดิม |
| แตะ Pharmacy worktree ที่ dirty | ปนงาน/ความเสี่ยง regression | ห้ามแตะจนกว่าจะเคลียร์และมี task card แยก |
| โควต้าหมดกลางทาง | งานค้าง/บริบทหาย | ทำ task เล็ก, ส่ง Handoff Packet 3 บรรทัด, ใช้ชุด 1↔2 |
| Drift เอกสาร | ทีมทำงานผิดจากโค้ดจริง | DoD บังคับอัปเดต docs ทุก phase |

---

## 9) ผลกระทบและคุณค่าที่คาดว่าจะได้

### 9.1 ผลกระทบเชิงบวก
- ลด friction การทำงานซ้ำ (กรอกฟอร์ม/คัดลอกข้อมูล/คำนวณมือ)
- เพิ่มความถูกต้องของผลลัพธ์ เพราะใช้ logic เดิมแบบ deterministic
- ลดการใช้ LLM กับงานคำนวณ/lookup ที่เครื่องมือทำได้ตรงกว่า
- วางฐานสำหรับ orchestration ข้ามโดเมนในอนาคต (เมื่อ phase พื้นฐานนิ่ง)

### 9.2 ผลกระทบเชิงต้นทุน/การดำเนินงาน
- มีงานเพิ่มช่วงแรก (discovery, schema, auth mapping, tests, docs)
- ต้องใช้วินัยรีวิวความปลอดภัย โดยเฉพาะ admin/license/mutation
- ถ้าขยายหลายแอปพร้อมกันจะกินโควต้าและเพิ่มความเสี่ยง merge/drift สูง

### 9.3 สิ่งที่ “ยังไม่ควรอ้าง” จนกว่าจะพิสูจน์
- ตัวเลขลดเวลา/ลดโควต้าแบบเปอร์เซ็นต์ตายตัว (เช่น 90%) — ให้วัดจาก POC จริง
- การรองรับทุกโมดูลครบในรอบเดียว — ต้องทำทีละโมดูลตาม exit criteria

---

## 10) สิ่งที่ไม่ทำในรอบนี้ (Out of Scope / ห้ามทำ)

- ไม่ทำ MCP พร้อมกันทั้ง 8 apps โดยไม่มี POC ผ่าน
- ไม่เขียน license/admin ลง DB ตรง
- ไม่ข้าม permission guard เดิม
- ไม่ให้ LLM คำนวณแทน pure logic ที่มีอยู่
- ไม่แตะ `Micro-Business-Pharmacy` ที่มี uncommitted changes
- ไม่ deploy / ไม่ push / ไม่แก้ prod DB / ไม่ login Vercel โดยพลการ
- ไม่ refactor ใหญ่เกิน scope ของ task card

---

## 11) Checklist เริ่มงานรอบถัดไป (Ready-to-Start)

1. [x] พี่ฆัง + อัลล็อก D1 (`Micro-Business-Admin`), D5 (`read-only + roll_dice`), D6 (บทบาท AI บนเครื่อง)
2. [ ] Kiro แปลง Phase 0 (`Micro-Business-Admin`) เป็น task card + spec สั้น (ไฟล์/guard/DoD ชัด)
3. [ ] ฌอน + อัลรีวิว task card Phase 0
4. [ ] OpenCode ทำ Step 0.1 Discovery (`reports/DISCOVERY-MCP-P0-Admin.md`)
5. [ ] Cursor ทำ Step 0.2–0.4 POC `roll_dice` ใน `Micro-Business-Admin` (มี Claude Code / Trae เป็น Backup)
6. [ ] ธารรีวิว security เฉพาะจุดที่แตะ auth / `proxy.ts`
7. [ ] สรุปผล POC + ตัดสินขยาย Phase 1/2

---

## 12) สถานะการตัดสินใจจากพี่ฆัง (ล็อกแล้ว)

1. **แอปเริ่มต้น POC (D1):** `Micro-Business-Admin`
2. **Scope รอบแรก (D5):** `read-only tools + roll_dice` เท่านั้น
3. **ผู้ลงมือ Phase 0 (D6):** Kiro (Spec) → OpenCode (Discovery) → Cursor (Implement POC) · Backup: Claude Code / Trae · Audit: ธาร

> ล็อกครบทั้ง 3 ข้อแล้ว สามารถสั่ง Kiro แตก Task Card Phase 0 ได้ทันทีครับ