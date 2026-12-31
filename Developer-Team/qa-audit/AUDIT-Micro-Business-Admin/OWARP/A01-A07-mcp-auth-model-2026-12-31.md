# A01/A07 — MCP Auth Model Review/Fix Evidence (2026-12-31)

> MODE: DEV CODE + LOGIC (แก้โค้ดเล็กน้อย) + บันทึกหลักฐาน  
> Repo: `00-PRODUCTS/Micro-Business-Admin` (local)  
> ขอบเขต: `/api/mcp` + `lib/mcp-core/auth/*` + `lib/api-auth.ts`

## สิ่งที่ตรวจพบ (Code Inspection)

| ประเด็น | ผลตรวจ | ความเสี่ยง/ข้อสังเกต |
|---|---|---|
| Proxy `/api/mcp` | ไม่อยู่ใน `isAdminPath` แต่ไม่ใช่ public path → proxy ยังบังคับ JWT อยู่; ไม่บังคับ admin-role ที่ proxy layer | ต้องพึ่ง guard ชั้นใน (เหมาะสม ถ้า permission check ครบ) |
| `withMcpAuth` | ใช้ `requirePermission()` เดิมทุก request และวนทุก permission ที่ resolve ได้ | ดี: reuse guard เดิม (JWT, DB user, password_changed_at, permission) |
| `allowMissingOrigin: true` (MCP) | ตั้งใจสำหรับ MCP client ที่ไม่ส่ง Origin; ถ้ามี Origin แต่ไม่ตรง host ยังถูกปฏิเสธ 403 | Residual risk: missing-Origin request ที่มี session cookie ยังผ่าน CSRF layer ได้ (แต่ต้องมี session valid + permission) — ยอมรับได้สำหรับ MCP non-browser model |
| `resolveRequiredPermissions` | unknown tool / parse-fail / non-tools-call fallback = `roll_dice.read` (fail-closed mapping) | พฤติกรรมเดิมตาม test; ไม่เปิดสิทธิ์เกิน tool ที่รู้จัก |
| Method | route export เฉพาะ `POST` | OK |
| Content-Type | เดิมไม่เช็ก content-type ก่อน parse JSON | Hardening opportunity |

## การแก้โค้ด (เล็ก/ไม่ breaking)

- `app/api/mcp/route.ts`: เพิ่ม guard `Content-Type` ต้องเป็น `application/json` (ตอบ `415 MCP_UNSUPPORTED_MEDIA_TYPE`) ก่อน parse JSON-RPC body
  - ลำดับยังคงเดิม: auth (`withMcpAuth`) → validate request → handler
  - ไม่กระทบเคส 401/403 เดิม (auth มาก่อน)

## ไฟล์ที่แก้
- `00-PRODUCTS/Micro-Business-Admin/app/api/mcp/route.ts`
- `00-PRODUCTS/Micro-Business-Admin/tests/mcp-content-type.test.mts`

## Tests (local)
- คำสั่ง: `npx tsx --test tests/mcp-roll-dice.test.mts tests/mcp-admin-tools.test.mts`
- ผล: **PASS 29 / FAIL 0** (2026-12-31)

## Commit
- Local commit: `0635403` (`fix(mcp): harden content-type guard for MCP endpoint`)
- ยังไม่ push/deploy

## สถานะ
- **Dev Complete (รอ UAT/ทดสอบเชิงลึกเพิ่ม)** สำหรับ hardening เล็กนี้
- ยังไม่ปิด L2-1.6 เต็ม: ยังไม่ได้ทดสอบ MCP client จริง/negative cases เพิ่มเติมบน deployed/local UI flow ที่เกี่ยวข้อง

## Residual Risk / งานต่อ
- [ ] พิจารณา hardening เพิ่มสำหรับ missing-Origin MCP auth model (เช่น dedicated MCP token/binding) — ต้องออกแบบ ไม่ใช่แก้มั่ว
- [ ] ทดสอบ MCP endpoint ด้วย session จริง + tool call ที่ไม่มี permission
- [ ] ตรวจว่า `/api/mcp` ควรอยู่ใน admin-path policy ของ proxy หรือไม่ (design decision)
