# TASK CARD: MCP-P0-POC-ADMIN-ROLLDICE

- วันที่ออกการ์ด: 2026-12-14
- ผู้ออกการ์ด: ฌอน (อิงมติประชุม Genesis)
- ผู้อนุมัติให้เริ่ม: พี่ฆังยืนยันมติ Phase 0 แล้ว (2026-12-14, "ยืนยันครับ")
- สถานะ: **REVIEWED — รีวิวอิสระครบ 2026-12-16 (อัล: ระบบ/guard ผ่าน · ธาร: security read-only ไม่พบประเด็นใน POC `roll_dice`)** · DoD เดิมผ่านครบ `typecheck` / `lint` / `test 37/37` / `build exit 0` → รายงานผล: `Developer-Team/reports/MCP-P0-POC-ADMIN-ROLLDICE.md` (ดูหัวข้อ Independent review ท้ายไฟล์)

## เป้าหมาย
ทำ MCP POC แบบแคบใน `00-PRODUCTS/Micro-Business-Admin` ให้มี `/api/mcp` endpoint + tool `roll_dice` (read-only, no side effect) โดยคง guard เดิมและไม่แตะระบบอื่น

## ไม่อยู่ใน scope (ห้ามทำ)
- ห้ามแตะ app อื่นนอกจาก `00-PRODUCTS/Micro-Business-Admin` (โดยเฉพาะห้ามแตะ `Micro-Business-Pharmacy`)
- ห้ามทำ mutation tools / license tools / DB schema / prod DB / deploy / push / login Vercel
- ห้ามเปิด `/api/mcp/*` เป็น `isPublicPath()` หรือ public กว้าง ๆ
- ห้ามใช้ `npm install` และห้ามตัดสิน lockfile เองนอกมติ
- ห้ามสร้าง auth ใหม่ที่ข้าม guard เดิม; ห้ามเปิด external token ใน POC นี้

## มติ/ข้อบังคับที่ต้องยึด (จาก discuss.md)
- Package manager: **`pnpm` เท่านั้น** (`pnpm add ...`, อัปเดต `pnpm-lock.yaml` ที่เกี่ยวข้อง)
- Auth pattern: `session-token` เดิม + `withMcpAuth` wrapper (map ไป guard เดิม)
- Proxy: คง `proxy.ts` เดิม ไม่ whitelist `/api/mcp/*` เป็น public
- Rate limit: ใช้ rate limit เดิมของ `proxy.ts` ไปก่อน (Phase 0)
- TOTP: คงกติกาเดิม `totp_enabled=true` -> `TOTP_REQUIRES_CORE_LOGIN`
- Guard responsibility: handler/wrapper ต้องบังคับ authz ชัดเจนเอง (ไม่พึ่ง proxy อย่างเดียว; proxy ไม่บังคับ admin-role นอก `isAdminPath()`)

## ไฟล์ที่อนุญาตให้แตะ (เฉพาะเท่าที่จำเป็น)
ภายใต้ `00-PRODUCTS/Micro-Business-Admin/` เท่านั้น:
- `package.json`
- `pnpm-lock.yaml` (เฉพาะที่เกิดจาก `pnpm add ...` ที่จำเป็น)
- `app/api/mcp/route.ts` (ใหม่)
- `lib/mcp-core/**` (ใหม่: schemas/utils/auth/wrapper ที่จำเป็น)
- `actions/mcp-actions.ts` (ใหม่ ถ้าจำเป็นสำหรับ reuse/test)
- `README.md` และ/หรือ docs ที่เกี่ยวข้องกับ MCP POC (อัปเดตให้ตรงโค้ด)
- `.env.example` **เฉพาะเมื่อมี env ใหม่จริง** (ห้ามใส่ secret จริง)

> ถ้าจำเป็นต้องแตะ `proxy.ts` ให้หยุดและขอรีวิวก่อน (default มติ = ไม่แตะ)

## ขั้นตอนทำ (Step 0.2-0.4)
1. **Step 0.2 (deps)**
   - ตรวจเวอร์ชันที่เข้ากันกับ Next/Node ของ Admin แล้วติดตั้ง: `mcp-handler`, `@modelcontextprotocol/server` (ตรวจ `zod` เดิมก่อน ไม่ downgrade โดยไม่จำเป็น)
   - ใช้ `pnpm add ...` ใน `00-PRODUCTS/Micro-Business-Admin`
   - บันทึกคำสั่ง/เวอร์ชันจริง
2. **Step 0.3 (POC)**
   - สร้าง `app/api/mcp/route.ts` (wiring `createMcpHandler` + register tool)
   - สร้าง `lib/mcp-core/schemas/roll_dice.ts` และ `lib/mcp-core/utils/roll_dice.ts` (pure deterministic)
   - สร้าง `lib/mcp-core/auth/*` wrapper (`withMcpAuth`/adapter) เพื่อ map ไป guard เดิม (session-token/JWT verify path + user active/TOTP/permission checks ตามที่เหมาะสม)
   - register `roll_dice` (no DB, no side effects)
3. **Step 0.4 (verify + docs)**
   - ทดสอบ auth ขั้นต่ำ: มี session ถูกต้องผ่าน, ไม่มี session ถูกปฏิเสธ, session ไม่ถูกต้อง/หมดอายุถูกปฏิเสธ, บัญชี `totp_enabled` ถูกปฏิเสธตามกติกาเดิม
   - ทดสอบ `roll_dice` ผล deterministic
   - อัปเดต README/docs วิธีรัน/ทดสอบ/ข้อจำกัด

## คำสั่งตรวจ (อย่างน้อย)
รันใน `00-PRODUCTS/Micro-Business-Admin`:
- `pnpm typecheck`
- `pnpm lint`
- `pnpm test` (ถ้ามี/เกี่ยวข้อง)
- คำสั่งทดสอบ MCP endpoint/client ที่ใช้จริง (บันทึกในรายงาน)

## DoD
- โค้ด POC ทำงานตาม scope
- guard/authz ไม่หลุด (ตามเคสทดสอบขั้นต่ำ)
- docs/README อัปเดตตรงโค้ด
- ไม่แตะไฟล์นอก scope / ไม่แตะ Pharmacy / ไม่ push/deploy
- มีรายงานผลตรวจรับ

## หลักฐานที่ต้องส่ง
- รายงาน: `Developer-Team/reports/MCP-P0-POC-ADMIN-ROLLDICE.md`
- commit hash local: `c7cfbb7` → `7e03453` → `0b35786` → `f2979eb` (รวมถึง docs README มติ Phase 0) + รายชื่อไฟล์ที่เปลี่ยน
- ผลคำสั่งตรวจ + ผลทดสอบ auth/MCP
- ถ้าโควต้าใกล้หมด: Handoff Packet 3 บรรทัด (commit ล่าสุด / งานที่เหลือ / คำสั่งตรวจรับ)

## หมายเหตุความเสี่ยง (ต้องใส่ในรายงาน)
- proxy ไม่ได้บังคับ admin-role สำหรับ path นอก `isAdminPath()`; ต้องพิสูจน์ว่า handler/wrapper บังคับเอง
- `requirePermission()` ตรวจ Origin สำหรับ non-GET/HEAD/OPTIONS; ระบุผลกระทบต่อ MCP transport ที่เลือกใช้
- lockfile มี `package-lock.json` อยู่ใน repo เดิม แต่ห้ามแตะ (ใช้ pnpm เท่านั้น)

## Review (self-review 2026-12-14 — Flint)

ผลตรวจเอง (ไม่ใช่ approval ของ Antigravity/Copilot) — ผ่าน:
- `proxy.ts`: `/api/mcp` ไม่ถูก whitelist (isPublicPath); ยังถูกเฝ้าช็อป session-token + rate limit
- `app/api/mcp/route.ts`: export `POST` เท่านั้น (GET/SSE ปิด); envelope (JSON-RPC 2.0 / notification / batch) ถูก validate ก่อน dispatch ด้วย `request.clone()` + `mcpRequestBodySchema`
- `lib/mcp-core/auth/withMcpAuth.ts`: `requirePermission(request, 'roll_dice.read', { allowMissingOrigin: true })`; TOTP rule เดิม preserved (`totp_enabled` → 403 `TOTP_REQUIRES_CORE_LOGIN`); ไม่มี session → 401; Origin ผิด host → 403 `CSRF_ORIGIN_MISMATCH`
- `lib/api-auth.ts`: `allowMissingOrigin` default ปิด (เฉพาะที่ `withMcpAuth` ส่ง `true`); ตัวเดิม (มี session แต่ไม่มี Origin ใน mutation ของ `/api/admin`) ยัง 403
- `lib/mbs-permissions.ts`: `'roll_dice.read'` อยู่ใน `PERMISSION_CATALOG`; admin/superadmin bypass, user ทั่วไปได้ 403 (Core ยังไม่มี `group_permissions` ของ module `mcp`)
- ผลตรวจ: `pnpm typecheck` ✓ · `pnpm lint` ✓ · `pnpm test` 37/37 ✓

Gap ที่ยังไม่มี automated test (ไม่ใช่ blocker):
- บัญชี `totp_enabled=true` → 403 `TOTP_REQUIRES_CORE_LOGIN`
- user ที่ไม่มี permission `roll_dice.read` → 403
- body ที่ไม่ใช่ JSON → 400 `MCP_INVALID_JSON`

## Independent review (อัล + ธาร, 2026-12-16) — ปิดรีวิว POC

- **อัล (ระบบ/guard) — ผ่าน:** `app/api/mcp/route.ts` เปิดเฉพาะ `POST` (ปิด GET/SSE), validate JSON-RPC envelope ด้วย `mcpRequestBodySchema` ผ่าน `request.clone()` ก่อน dispatch; `withMcpAuth` ใช้ `requirePermission(..., { allowMissingOrigin: true })` โดยคง `TOTP_REQUIRES_CORE_LOGIN` (401/403) และ `CSRF_ORIGIN_MISMATCH` เมื่อ Origin ผิด host; รันจริง `pnpm typecheck` ✓ · `pnpm test` 58/58 (รวมเคสไม่มี session → 401, Origin ผิด → 403, proxy ไม่ whitelist `/api/mcp` → 401)
- **ธาร (security read-only) — ไม่พบประเด็นใน POC `roll_dice`:** ผลรีวิว security รอบเดียวกันพบ 1 ข้อ 🟠 HIGH แต่อยู่ใน Phase 1.3 mutation tools (การตั้ง role `admin`) ไม่ใช่ POC นี้ — ดู `reports/MCP-P1.3-MUTATION-ADMIN-TOOLS.md` §8 (แก้แล้วใน `cc94e2a` รอรีเทสยืนยัน)
- **สถานะการ์ด: REVIEWED/POC ปิดรีวิวอิสระแล้ว** — โค้ด POC อยู่ใน `origin/main` แล้ว (HEAD ขณะรีวิว `53c43b4`); Gap automated test ด้านบนยังคงเป็นเรื่องเสริม ไม่ใช่ blocker ของ POC
