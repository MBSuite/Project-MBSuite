# MCP-P0-POC-ADMIN-ROLLDICE — Implementation Report (Step 0.2–0.4)

- วันที่: 2026-12-14
- ผู้ทำ: ฌอน (OpenCode)
- ขอบเขต: `00-PRODUCTS/Micro-Business-Admin` เท่านั้น (ไม่แตะ Pharmacy / แอปอื่น / prod DB / push / deploy / Vercel)
- Task card: `Developer-Team/tasks/MCP-P0-POC-ADMIN-ROLLDICE.md`
- Implementation notes ละเอียด: `00-PRODUCTS/Micro-Business-Admin/.agents/pipeline/2026-12-14_15-55-39/04-implementation.md`

## 1) ผลลัพธ์

endpoint MCP POC (`POST /api/mcp` + tool `roll_dice`) implement เสร็จและตรวจได้ตาม scope:

- `app/api/mcp/route.ts` — ต่อ `createMcpHandler()` (mcp-handler 2.5.0) เข้ากับ HTTP, เปิดเฉพาะ POST
- `lib/mcp-core/auth/withMcpAuth.ts` — เรียก `requirePermission(request, 'roll_dice.read', { allowMissingOrigin: true })` (ไม่ bypass 2FA / 401 / 403)
- `lib/mcp-core/tools/roll_dice.ts`, `lib/mcp-core/schemas/roll_dice.ts`, `lib/mcp-core/utils/roll_dice.ts`
- `tests/mcp-roll-dice.test.mts` — 8 เคส
- `README.md` — section "MCP POC" (วิธีทดสอบ curl / mcp-remote + ข้อจำกัด)

## 2) ไฟล์ที่เปลี่ยน (local commits `c7cfbb7`, `7e03453`, `0b35786`, `f2979eb` ใน repo `Micro-Business-Admin`; ยังไม่ push)

เพิ่ม:
- `00-PRODUCTS/Micro-Business-Admin/app/api/mcp/route.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/mcp-core/auth/withMcpAuth.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/mcp-core/tools/roll_dice.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/mcp-core/schemas/roll_dice.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/mcp-core/utils/roll_dice.ts`
- `00-PRODUCTS/Micro-Business-Admin/tests/mcp-roll-dice.test.mts`
- `00-PRODUCTS/Micro-Business-Admin/lib/mcp-core/schemas/mcp_request.ts`
- `00-PRODUCTS/Micro-Business-Admin/.agents/pipeline/2026-12-14_15-55-39/04-implementation.md`

แก้:
- `00-PRODUCTS/Micro-Business-Admin/lib/api-auth.ts` — เพิ่ม `allowMissingOrigin` (default ปิด; `Origin` ผิด host ยัง 403)
- `00-PRODUCTS/Micro-Business-Admin/lib/mbs-permissions.ts` — เพิ่ม `roll_dice.read` (module `mcp`)
- `00-PRODUCTS/Micro-Business-Admin/components/license/LicenseTable.tsx` — ปิด lint error เดิม (`react-hooks/purity`)
- `00-PRODUCTS/Micro-Business-Admin/components/admin/Sidebar.tsx` + `app/admin/layout.tsx` — `<Suspense>` รอบ Sidebar ให้ prerender ผ่าน
- `00-PRODUCTS/Micro-Business-Admin/README.md` — section "MCP POC"

ค้างจากขั้นก่อนหน้า (ไม่ได้แก้ในรอบนี้): `package.json`, `pnpm-lock.yaml` (deps `mcp-handler@^2.5.0`, `@modelcontextprotocol/server@^2.5.0` ถูกเพิ่มไว้แล้ว)

## 3) เบี่ยงจาก task card (ต้องรับทราบ)

1. **แตะ `lib/api-auth.ts` และ `lib/mbs-permissions.ts`** ซึ่งไม่อยู่ใน allowed-files แบบตรงตัว
   - จำเป็น: `requirePermission()` ปฏิเสธ POST ที่ไม่มี `Origin` ทุกกรณี (MCP client ไม่ส่ง) และ `hasPermission()` ปฏิเสธ slug ที่ไม่มีใน catalog ก่อนถึง privileged bypass
   - ความปลอดภัย: เป็นการเพิ่ม option ที่ **default ปิด** + เพิ่มสิทธิ์ใหม่แบบอ่านอย่างเดียว; test เดิม `CSRF: mutation ที่มี session แต่ไม่มี Origin → 403` ยังผ่าน
2. **ไม่แตะ `proxy.ts`** ตามมติ — `/api/mcp` จึงยังถูกตรวจ `session-token` ที่ proxy (ยืนยันด้วย test)
3. **ไม่สร้าง `actions/mcp-actions.ts`** — task card ระบุว่า "ถ้าจำเป็น"; ยังไม่มี UI ที่ reuse logic นี้

## 4) ผลคำสั่งตรวจ

| คำสั่ง | ผล |
| --- | --- |
| `pnpm typecheck` | ผ่าน |
| `pnpm test` | ผ่าน 37/37 (`tests/mcp-roll-dice.test.mts` ผ่าน 8/8) |
| `eslint` เฉพาะไฟล์ที่แตะ | ผ่าน 0 error |
| `pnpm lint` (ทั้งโปรเจกต์) | ผ่านแล้ว (ปิด error เดิม `components/license/LicenseTable.tsx` — `react-hooks/purity`) |
| `pnpm build` | ผ่านแล้ว (`BUILD_EXIT=0`) — ปิด error เดิม prerender `/admin/licenses/[id]` ด้วย `<Suspense>` รอบ `Sidebar` (`app/admin/layout.tsx` + `components/admin/Sidebar.tsx`) |

## 5) Auth/TOTP/CSRF — หลักฐาน (test + ยิงจริงบน dev server)

ยิงจริง 2026-12-14 ด้วยบัญชี admin ใน DB (dev server `pnpm dev`):

| เคส | ผลจริง |
| --- | --- |
| `initialize` ด้วย cookie ถูกต้อง | 200 + `serverInfo: mbs-admin-mcp@0.1.0` (SSE) |
| `tools/list` | 200 + `roll_dice` พร้อม input/output JSON Schema |
| `tools/call roll_dice` (2 ครั้ง) | 200 + `structuredContent {value:4}` / `{value:6}` |
| ไม่มี cookie | 401 `Unauthorized` (proxy) |
| `Origin` ผิด host | 403 `CSRF_ORIGIN_MISMATCH` |
| เรียก tool ที่ไม่มี | JSON-RPC `-32602 Tool nope not found` |

เชิงโค้ด/เทสต์:

- ไม่มี session → 401 (test + ยิงจริง)
- `totp_enabled=true` → 403 `TOTP_REQUIRES_CORE_LOGIN` (มาจาก `requirePermission()` ตัวเดิม ไม่ได้เขียนใหม่ — ยังไม่มีบัญชี totp ใน dev DB ให้ยิงทดสอบตรง)
- handler บังคับสิทธิ์เองด้วย `roll_dice.read` → role อื่นได้ 403 (proxy ไม่ได้บังคับ admin-role นอก `isAdminPath()`, ตามความเสี่ยงที่การ์ดระบุ)
- `/api/mcp` ไม่ถูก whitelist → proxy ตอบ 401 (test + ยิงจริง)

## 6) งานที่ยังค้าง / ต้องตัดสินใจ

- ยิงทดสอบเคส "บัญชี `totp_enabled=true`" ตรง ๆ — dev DB ยังไม่มีบัญชีที่เปิด 2FA (พฤติกรรมนี้มาจาก `requirePermission()` ตัวเดิม จึงไม่ถูกแก้)
- ตัดสินใจว่าจะให้ user ทั่วไปเรียกได้หรือไม่: ตอนนี้ได้เฉพาะ `admin`/`superadmin` เพราะ Core ยังไม่มี `group_permissions` ของ module `mcp`
- ~~`pnpm lint` / `pnpm build` ต้องมีคนปิด error เดิมของโปรเจกต์~~ → **ปิดแล้ว 2026-12-14** (`LicenseTable.tsx` + `Sidebar` Suspense) — DoD ผ่านครบ
- commits local (ยังไม่ push): `c7cfbb7` (feat(mcp): Phase 0 MCP POC) → `7e03453` (fix(mcp): envelope validation + review fixes) → `0b35786` (fix(ui): Sidebar Suspense for build prerender)


## 7) Review (self-review — Flint 2026-12-14)

> หมาย: ผลเป็น **self-review ของ Flint** ไม่ใช่ approval ของ Antigravity (อัล) / Copilot (ธาร) ซึ่งยังรอ confirmation จากฝ่ายตรวจจริง

ผ่าน (ไม่มี blocker):

- `proxy.ts`: `/api/mcp` ไม่ถูก whitelist (isPublicPath); ยังถูกเฝ้าช็อป session-token + rate limit
- `app/api/mcp/route.ts`: export `POST` เท่านั้น (GET/SSE ปิด); envelope (JSON-RPC 2.0 / notification / batch) ถูก validate ก่อน dispatch ด้วย `request.clone()` + `mcpRequestBodySchema`
- `lib/mcp-core/auth/withMcpAuth.ts`: `requirePermission(request, 'roll_dice.read', { allowMissingOrigin: true })`; TOTP rule เดิม preserved (`totp_enabled` → 403 `TOTP_REQUIRES_CORE_LOGIN`); ไม่มี session → 401; Origin ผิด host → 403 `CSRF_ORIGIN_MISMATCH`
- `lib/api-auth.ts`: `allowMissingOrigin` default ปิด (เฉพาะที่ `withMcpAuth` ส่ง `true`); ตัวเดิม (มี session แต่ไม่มี Origin ใน mutation ของ `/api/admin`) ยัง 403
- `lib/mbs-permissions.ts`: `'roll_dice.read'` อยู่ใน `PERMISSION_CATALOG`; admin/superadmin bypass, user ทั่วไปได้ 403 (Core ยังไม่มี `group_permissions` ของ module `mcp`)
- ผลตรวจที่รันซ้ำ (2026-12-14): `pnpm typecheck` ✓ · `pnpm lint` ✓ · `pnpm test` 37/37 ✓

Gap ที่ยังไม่มี automated test (ไม่ใช่ blocker):

- บัญชี `totp_enabled=true` → 403 `TOTP_REQUIRES_CORE_LOGIN`
- user ที่ไม่มี permission `roll_dice.read` → 403
- body ที่ไม่ใช่ JSON → 400 `MCP_INVALID_JSON`
