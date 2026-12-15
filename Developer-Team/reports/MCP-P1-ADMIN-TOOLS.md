# MCP-P1-ADMIN-TOOLS — Implementation Report (Phase 1 read-only admin tools)

- วันที่: 2026-12-14
- ผู้ทำ: Flint (OpenCode)
- ขอบเขต: `00-PRODUCTS/Micro-Business-Admin` เท่านั้น (ไม่แตะแอปอื่น / prod DB / push / deploy / Vercel)
- อ้างอิง: แผนรวม MCP Section 5 (Phase 1), task card Phase 0 `MCP-P0-POC-ADMIN-ROLLDICE`
- Commit: `350f69b` (feature) + `a538690` (docs fix ของ Phase 0 numbers) บน `f2979eb`
- Repo: `00-PRODUCTS/Micro-Business-Admin` (local, ยังไม่ push)

## 1) Tools ที่เพิ่ม (read-only ทั้งหมด)

| tool | permission | input | output (structuredContent) |
| --- | --- | --- | --- |
| `list_shops` | `shops.read` | `{}` (strict) | `{ shops: Shop[] }` |
| `get_shop` | `shops.read` | `{ id: int > 0 }` | `{ shop: Shop }` / `isError` ถ้าไม่พบ |
| `list_users` | `users.read` | `{}` (strict) | `{ users: User[] }` (company_name + shop_codes) |
| `get_user` | `users.read` | `{ id: int > 0 }` | `{ user: User }` / `isError` ถ้าไม่พบ |
| `list_permissions` | `permissions.read` | `{}` (strict) | `{ permissions: PermissionInfo[] }` จาก `PERMISSION_CATALOG` |

ทุก tool ใช้ `readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false` และ **ไม่มีการเขียน DB**

## 2) การบังคับสิทธิ์

- `lib/mcp-core/auth/tool-permissions.ts` resolve permission จาก `tools/call.params.name` ของ JSON-RPC envelope (อ่านจาก `request.clone()`)
- `withMcpAuth` → `requirePermission(request, <resolved slug>, { allowMissingOrigin: true })` ต่อ request
- คำขอที่ไม่ใช่ `tools/call` (initialize / tools/list / notifications) ใช้ `roll_dice.read` (พฤติกรรม Phase 0 เดิม)
- tool ที่ไม่รู้จัก → `roll_dice.read` (fail-closed ตาม default; handler ยังตอบ -32602 เอง)
- เคส: ไม่มี/หมดอายุ session → 401 · Origin ผิด host → 403 `CSRF_ORIGIN_MISMATCH` · ไม่มีสิทธิ์ → 403 · `totp_enabled=true` → 403 `TOTP_REQUIRES_CORE_LOGIN`

## 3) ไฟล์ที่สร้าง/แก้

เพิ่ม:
- `lib/mcp-core/auth/tool-permissions.ts`
- `lib/mcp-core/schemas/admin_shops.ts`
- `lib/mcp-core/schemas/admin_users.ts`
- `lib/mcp-core/tools/admin_tools.ts`
- `lib/mcp-core/utils/admin_shops.ts`
- `lib/mcp-core/utils/admin_users.ts`
- `tests/mcp-admin-tools.test.mts`

แก้:
- `app/api/mcp/route.ts` (register admin tools + per-tool permission)
- `README.md` (MCP section: tool table + curl ตัวอย่าง)
- `.agents/pipeline/2026-12-14_15-55-39/04-implementation.md` (แก้เลข 37/37 + 8 เคส ให้ตรงผลจริง)

## 4) ผลคำสั่งตรวจ (2026-12-14)

| คำสั่ง | ผล |
| --- | --- |
| `pnpm typecheck` | ผ่าน (exit 0) |
| `pnpm lint` | ผ่าน (exit 0) |
| `pnpm test` | ผ่าน **49/49** (เพิ่ม 12 เคส: parsers, schemas, permission map, resolveRequiredPermission, admin bypass, unknown-slug denial, catalog coverage) |
| `pnpm build` | ผ่าน (BUILD_EXIT=0) |

หมายเหตุ: `tests/mcp-admin-tools.test.mts` ทดสอบ pure functions/schemas และ permission resolution แบบไม่ใช้ DB
(เหมือน pattern เดิมของ tests/security.test.mts) — live E2E ไม่ได้ทำรอบนี้เพราะ `.env` ของ Admin ชี้ Neon ระยะไกล
และข้อห้ามคือห้ามแตะ prod DB; Phase 0 เคยยิง E2E ด้วย dev server ไว้แล้ว

## 5) E2E บน disposable DB (2026-12-14, หลังพี่ฆังอนุมัติให้ตรวจด้วยวิธีอื่น)

สภาพแวดล้อม: container `mbs-integration-pg` (127.0.0.1:54329, postgres:mbs-test-only-local) · DB ใหม่ `mbs_admin_e2e` · dev server `pnpm dev --port 3123` พร้อม `POSTGRES_URL` + `DATABASE_URL` ชี้ disposable DB เท่านั้น · session token ออกด้วย `lib/jwt.ts` ของแอปเอง (secret สุ่มเฉพาะรอบนี้)
Schema/seed: users (admin / user มี group 1 / admin ที่ totp_enabled=true), companies, shops 2 แถว, groups/user_groups/group_permissions

| # | เคส | ผลจริง |
| --- | --- | --- |
| 01 | `initialize` (admin) | 200 |
| 02 | `tools/list` | 200 — 6 tools (roll_dice + 5 ใหม่) พร้อม input/output schema |
| 03 | `list_shops` | 200 — `{shops}` 2 ร้าน |
| 04 | `get_shop id=1` | 200 — `{shop}` ร้าน A |
| 05 | `list_users` | 200 — 3 users พร้อม `company_name` จาก companies |
| 06 | `get_user id=1` | 200 — `{user}` |
| 07 | `list_permissions` | 200 — 17 สิทธิ์จาก `PERMISSION_CATALOG` |
| 08 | `get_shop id=999` | JSON-RPC result `isError:true` — "Shop not found" |
| 09 | `get_shop id=-1` | `isError:true` — input validation error (`id: Too small`) |
| 10 | user ไม่มีสิทธิ์ → `list_shops` | **403** `User lacks shops.read permission` |
| 11 | admin ที่ `totp_enabled=true` | **403** `TOTP_REQUIRES_CORE_LOGIN` |
| 12 | ไม่มี cookie | **401** Unauthorized |
| 13 | `Origin: https://evil.example` | **403** `CSRF_ORIGIN_MISMATCH` |
| 14 | user มี `group_permissions` (module shops, can_read) → `list_shops` | **200** ผ่าน |
| 15 | user เดียวกัน → `list_users` (ไม่มี users.read) | **403** |

หมายเหตุ: `mbs_*_shops` tables ไม่มีใน disposable DB → `findShopCodesForUsers` ข้ามตารางอย่างปลอดภัย (`shop_codes: []`) ตามที่ออกแบบไว้

### เหตุการณ์ที่ต้องบันทึกตรงไปตรงมา

E2E รอบแรก (ก่อนแก้ env) พบว่าคำขออ่าน (SELECT users / group_permissions และหน้า /admin) วิ่งเข้าฐานข้อมูลที่ `.env` ตั้งไว้ (Neon) ไม่ใช่ disposable DB เพราะ `lib/db.ts` ใช้ `POSTGRES_URL` ก่อน `DATABASE_URL` และ `.env` มี `POSTGRES_URL`
- ไม่มีการเขียนข้อมูลใด ๆ: คำขอ MCP ทั้งหมดถูกปฏิเสธ (401) ก่อนถึง tool handler; ที่รันมีแต่ SELECT ของ `loadAuthUser`/`hasPermission` และการ render หน้า /admin
- หยุดเซิร์ฟเวอร์ทันที แล้วรันใหม่โดย override **ทั้ง** `POSTGRES_URL` และ `DATABASE_URL` ให้ชี้ disposable DB ก่อนทดสอบซ้ำทั้งหมด
- บทเรียนสำหรับ Phase ถัดไป: เมื่อ E2E ต้องชี้ DB อื่น ต้อง override `POSTGRES_URL` ด้วย ไม่ใช่แค่ `DATABASE_URL`

## 6) สิ่งที่ยังค้าง / ต้องตัดสินใจ

- Live E2E เคส `mbs_*_shops` shop_codes จริง (ต้องมี module tables ใน disposable DB)
- Mutation tools (create/update/delete/revoke, license ผ่าน `/api/bridge/admin-license`) → Phase 1.3 รออนุมัติ
- user ทั่วไปยังเรียกไม่ได้จนกว่า Core จะมี `group_permissions` ของ module ที่เกี่ยวข้อง (`mcp` สำหรับ roll_dice; shops/users/admin มีอยู่แล้ว) — ต้องตัดสินใจว่าจะเปิดเมื่อใด
- รอ confirmation จาก Antigravity (อัล) / Copilot (ธาร) สำหรับ review (พี่ฆังอนุมัติผลงาน Phase 1 แล้ว 2026-12-14)


## 7) รีวิวอิสระ (2026-12-14) และการแก้ตาม finding

### ผลรีวิว
- **อัล (Antigravity) — ผ่านครบ 5/5 ข้อ:** proxy ไม่ public + rate limit, per-tool permission ครบ, `allowMissingOrigin` default ปิด, tools read-only ไม่เขียน DB, `pnpm typecheck` + `pnpm test` ผ่าน 49/49
- **ธาร (Copilot) — พบ 1 ประเด็น MEDIUM (confidence 9/10):** batch JSON-RPC ตรวจ permission จาก tools/call แรกที่รู้จัก แต่ dispatch ทั้ง batch → user ที่มีแค่ `shops.read` ใส่ `[list_shops, list_users]` แล้วอ่าน users ได้

### การแก้ (DEV, 2026-12-14) — commit `171fde2`
- `resolveRequiredPermissions()` คืน permission ของ **ทุก** message ในชุด (dedupe; tool ไม่รู้จัก/non-tools-call → default `roll_dice.read` แบบ fail-closed)
- `withMcpAuth()` รับ `string | readonly string[]` และต้องผ่าน `requirePermission()` ทุก slug ก่อน dispatch
- tests เพิ่ม: batch ผสมหลาย permission, notification ผสม tools/call, dedupe → `pnpm test` **50/50**

### ผลตรวจหลังแก้บน disposable DB (127.0.0.1:54329)
| เคส | ผล |
| --- | --- |
| user มีเฉพาะ `shops.read` → batch `[list_shops, list_users]` | **403** |
| user เดียวกัน → batch `[list_shops]` | 200 |
| user เดียวกัน → batch `[list_shops, roll_dice]` | **403** |
| admin → batch `[list_shops, list_users]` | 200 |

### สถานะ finding
- MCP-P1-REV-001 (batch permission bypass): **FIXED** — รีเทสโดยธาร 2026-12-14: ยืนยันจากโค้ด `171fde2` ว่าตรวจทุก tools/call ก่อน dispatch + dedupe; ชุดทดสอบเฉพาะ 13/13 ผ่าน
  - ข้อจำกัด: เคส HTTP 403/200 ทั้ง 4 กรณีบน disposable DB ยังเป็นหลักฐาน runtime จาก DEV เท่านั้น (ธารตรวจแบบ static ไม่ได้รัน DB ซ้ำ)
- MCP-P1-REV-002 (ถ้อยคำ "unknown tool fail-closed" กว้างเกินจริง): **CLARIFIED** — ชื่อ tool ที่ไม่รู้จักไม่ได้ถูกปฏิเสธที่ชั้น auth; มันต้องผ่าน default permission `roll_dice.read` ก่อน แล้ว handler ตอบ `-32602 Tool ... not found` เอง (ไม่มี tool ใดถูก execute) ไม่ใช่ช่องโหว่ แต่แก้ถ้อยคำในรายงานให้ตรงพฤติกรรม
