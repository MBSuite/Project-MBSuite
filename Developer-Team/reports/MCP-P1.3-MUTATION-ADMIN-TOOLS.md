# MCP-P1.3-MUTATION-ADMIN-TOOLS — Implementation Report (Phase 1.3, create/update only)

- วันที่: 2026-12-14
- ผู้ทำ: Flint (OpenCode)
- ขอบเขต: `00-PRODUCTS/Micro-Business-Admin` เท่านั้น (ไม่แตะแอปอื่น / prod DB / push / deploy / Vercel)
- อ้างอิง: แผนรวม MCP Section 5 (Phase 1.3), `reports/MCP-P1-ADMIN-TOOLS.md`
- Commit: `a915310` (บน `171fde2`)
- พี่ฆังสั่งให้ลุยต่อ 2026-12-14 ("โอเคลุยต่อเลยครับ")

## 1) Tools ที่เพิ่ม (mutation แบบแคบ)

| tool | permission | input (SSoT) | output | guard |
| --- | --- | --- | --- | --- |
| `create_shop` | `shops.create` | `CreateShopSchema` (lib/types) | `{ shop }` | slug ซ้ำ → `isError` |
| `update_shop` | `shops.update` | `{ id }` + `UpdateShopSchema` (strict) | `{ shop }` | id ไม่มี → `isError` |
| `create_user` | `users.create` | `CreateUserSchema` | `{ user }` | superadmin สร้าง superadmin ได้เฉพาะ superadmin; email ซ้ำ/company/group ไม่มี → `isError` |
| `update_user` | `users.update` | `{ id }` + `UpdateUserSchema` (strict) | `{ user }` | target superadmin เฉพาะ superadmin; ให้สิทธิ์ superadmin เฉพาะ superadmin; ห้ามปิดบัญชีตัวเอง; email ซ้ำ → `isError` |

- ทุก tool ใช้ logic เดียวกับ route เดิม (`app/api/admin/{shops,users}`) — SQL เดียวกัน, guard เดียวกัน, `hashPassword()` เดียวกัน
- `withMcpAuth` ตรวจ permission ต่อ tool ผ่าน `TOOL_PERMISSIONS` แล้วเก็บ `AuthUser` ใน AsyncLocalStorage (`request-context.ts`) ให้ handler ใช้ทำ guard + `created_by`/`updated_by`
- error ที่คาดไว้ (404/409/guard) คืน `isError: true` ไม่ throw

## 2) สิ่งที่ยังไม่ทำ (ตั้งใจ) และเหตุผล

- **delete/revoke และ license mutation ผ่าน MCP** — แผนกำหนดว่า destructive ต้องมี `confirm` + audit log ก่อน; Admin ยังไม่มีตาราง audit log ของตัวเอง และ license writes มี license authority/route แยก (`lib/license-service.ts`, `/api/bridge/admin-license`) ที่ต้องรีวิว security เพิ่มก่อนเปิดให้ MCP
- ไม่แตะ `proxy.ts`, lockfile, หรือไฟล์นอกขอบเขต

## 3) ไฟล์ที่สร้าง/แก้ (commit `a915310`)

เพิ่ม:
- `lib/mcp-core/tools/admin_mutation_tools.ts`
- `lib/mcp-core/auth/request-context.ts`

แก้:
- `lib/mcp-core/auth/withMcpAuth.ts` (run next ใน request context)
- `lib/mcp-core/auth/tool-permissions.ts` (map 4 tools ใหม่)
- `lib/mcp-core/schemas/admin_shops.ts`, `lib/mcp-core/schemas/admin_users.ts` (mutation schemas)
- `lib/mcp-core/utils/admin_users.ts` (pure guards)
- `app/api/mcp/route.ts` (register mutation tools)
- `tests/mcp-admin-tools.test.mts` (+6 เคส)
- `README.md`

## 4) ผลคำสั่งตรวจ

| คำสั่ง | ผล |
| --- | --- |
| `pnpm typecheck` | ผ่าน |
| `pnpm lint` | ผ่าน |
| `pnpm test` | ผ่าน **56/56** |
| `pnpm build` | ผ่าน (BUILD_EXIT=0) |

## 5) E2E บน disposable DB (127.0.0.1:54329, `mbs_admin_e2e`)

| # | เคส (admin) | ผลจริง |
| --- | --- | --- |
| 14 | `create_shop` (slug `e2e-new-shop`) | 200 — `{ shop: #11 }` |
| 15 | `update_shop id=11` (phone, status=suspended) | 200 — ค่าใหม่ถูกบันทึก |
| 16 | `update_shop id=9999` | `isError` "Not found: shop does not exist" |
| 17 | `create_user` (`e2e.user@test.local`) | 200 — `{ user: #11 }` |
| 18 | `create_user` role=superadmin โดย admin | `isError` "Forbidden: Only a superadmin can create a superadmin" |
| 19 | `update_user id=11` (แก้ชื่อ) | 200 — DB มีชื่อใหม่จริง |
| 20 | `update_user id=1` (ปิดบัญชีตัวเอง) | `isError` "Forbidden: Cannot deactivate your own account" |
| 21 | user ไม่มี `shops.create` → `create_shop` | **403** (HTTP, จาก requirePermission) |

## 6) ข้อจำกัด / งานต่อ

- ยังไม่มี confirm + audit log → ยังไม่ทำ destructive tools
- license mutation ผ่าน MCP ต้องมี task card + รีวิว security แยก
- E2E เป็นหลักฐานจาก DEV บน disposable DB เท่านั้น — ควรมีรีวิวอิสระ (Antigravity/Copilot) ก่อนปิดงาน

## 7) การตรวจรับ (ฌอน, 2026-12-14)

> พี่ฆังสั่งให้ฌอนตรวจแทน (2026-12-14, "ฌอน ตรวจเลย") — เป็น self-acceptance โดยทีมเดียวกัน
> ไม่ใช่การรีวิวอิสระ; ถ้าจะ push/prod ยังแนะนำให้ Antigravity/Copilot ตรวจเพิ่ม

| รายการตรวจ | ผล |
| --- | --- |
| Commit `a915310` แตะเฉพาะไฟล์ในขอบเขต (README / `app/api/mcp` / `lib/mcp-core` / tests) | ผ่าน — ไม่มี `proxy.ts`, lockfile, แอปอื่น |
| Working tree สะอาด (ไม่มีไฟล์ค้าง) | ผ่าน |
| `pnpm typecheck` | ผ่าน |
| `pnpm test` | ผ่าน 56/56 |
| `pnpm lint` (รันก่อนหน้า ไม่มีโค้ดเปลี่ยนหลัง) | ผ่าน |
| `pnpm build` (รันก่อนหน้า ไม่มีโค้ดเปลี่ยนหลัง) | ผ่าน exit 0 |
| Guard ตาม route เดิม (superadmin escalation, self-deactivation, duplicate email/slug) | ผ่านจากการอ่านโค้ด + E2E |
| Mutation ไม่แตะ license/DB ตรงนอกเหนือ route เดิม | ผ่าน — ไม่มี license mutation ในรอบนี้ |
| Destructive actions ยังปิด (ไม่มี confirm/audit log) | ถูกต้องตามที่ประกาศ |

**สรุป: ACCEPTED (ตามคำสั่งพี่ฆัง)** — งานพร้อมสำหรับการรีวิวอิสระก่อน push/deploy

## 8) รีวิวรอบสอง (อัล + ธาร, 2026-12-16) — พบ 🟠 HIGH และแก้แล้ว

- **อัล (ระบบ/guard):** ผ่านเบื้องต้น — `request-context.ts` ใช้ `AsyncLocalStorage` ส่ง `AuthUser` เข้า handler (throw ถ้าเรียกนอก context), pure guards ใน `admin_users.ts`, ไม่มี delete/revoke/license mutation; ณ เวลาตรวจรัน `typecheck`+`test` ผ่านชุด 58/58 · ยังไม่ได้รัน live E2E HTTP รอบใหม่หลัง `a915310` (อิง DEV E2E เดิม)
- **ธาร (security read-only):** พบ **🟠 HIGH 1 ข้อ (confidence สูง)** — ผู้ใช้ที่มีเพียง `users.create`/`users.update` (ไม่ใช่ superadmin) ตั้งบทบาท `admin` ผ่าน MCP ได้ เพราะ guard เดิมกันเฉพาะการให้ role `superadmin` เท่านั้น (`admin_mutation_tools.ts` เดิม) → ยกระดับเป็นผู้ดูแลเต็มสิทธิ์ (role `admin` bypass สิทธิ์ทุก slug ยกเว้น superadminOnly ใน `mbs-permissions.ts`); ข้อแนะนำ: **หยุด push/deploy จนกว่าแก้และรีวิวซ้ำ** · หมายเหตุสำคัญ: ช่องโหว่นี้อยู่บน `origin/main` แล้ว ณ เวลารีวิว (HEAD `53c43b4`)
- **แก้แล้ว — commit `cc94e2a` (2026-12-16 01:51, local ahead origin 1 ยังไม่ push):** จำกัดการสร้าง/ให้ role `admin|superadmin` เฉพาะ actor ที่เป็น superadmin (policy option 2, เทียบแบบ case-insensitive) ครบทั้ง MCP guards (`validateCreateUserRole`/`validateUpdateUserGuards`) และ REST routes (`POST /api/admin/users`, `PUT /api/admin/users/[id]`); ขยายเทสต์เคส grant `admin` โดย non-superadmin ใน `tests/mcp-admin-tools.test.mts`
- **ตรวจซ้ำโดยฌอน (16/12, DEV evidence):** grep ยืนยันไม่มี surface สร้าง/แก้ user อื่นหลงเหลือ (มีเฉพาะ MCP tools + REST users routes); รัน `pnpm typecheck` ✓ · `pnpm lint` ✓ · `pnpm test` **58/58 PASS** ที่ HEAD `cc94e2a`
- **สถานะ: CLOSED (2026-12-16)** — (1) ธารรีเทส security review: ไม่พบช่องโหว่เพิ่มและยืนยันว่าการแก้ปิด role escalation ครบ MCP+REST · อัล: ผ่าน (ACCEPTED) · (2) live E2E HTTP บน disposable DB หลัง fix: **9/9 ผ่าน** (admin ถูกปฏิเสธ create/update role admin ทาง REST+MCP · mixed-case ถูกปฏิเสธ · superadmin create/update ได้ตามนโยบาย; ลบ DB และหยุด server หลังทดสอบแล้ว) · (3) gates ตรวจซ้ำโดย SubQ Savant 2026-12-16 ที่ HEAD `cc94e2a`: `typecheck` ✓ `lint` ✓ `test` 58/58 ✓ · **เหลือ push `cc94e2a` + deploy (พี่ฆังทำเอง ต้องผ่าน TOTP) และตรวจ deployed ตรง HEAD หลัง deploy**
- **ข้อสังเกต P2 (อัล):** ควรเพิ่ม integration test แบบถาวรสำหรับ mixed-case role และ handler wiring (ตอนนี้ E2E เป็น script ชั่วคราว) — ไม่ใช่ช่องโหว่
- **ข้อสังเกตถัดไป (ยังไม่ตัดสินนโยบาย):** การกำหนด `group_id` ผ่าน create/update ยังอิงสิทธิ์ `users.create/update` เดิม — หากกลุ่มเป้าหมายมีสิทธิ์กว้าง อาจเป็นช่องยกระดับอีกรูปแบบ ควรรอพี่ฆังเคาะ policy ก่อนขยาย guard (รอบนี้แก้เฉพาะ role ตามที่รีวิวทัก)
