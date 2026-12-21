# AUDIT-CONTEXT.md — Micro-Business-Admin (MBA)

> บริบทสำหรับเริ่ม audit MBA ใหม่ (handoff) · รวบรวมจากกฎโครงการ เอกสาร และโค้ดที่ตรวจจริง 2026-12-21
> รายงานฉบับเต็ม: [Micro-Business-Admin-SECURITY-REVIEW.md](./Micro-Business-Admin-SECURITY-REVIEW.md) · Site map: [Micro-Business-Admin-SITEMAP.md](./Micro-Business-Admin-SITEMAP.md)

## 1. App / ขอบเขต
- **คืออะไร:** ศูนย์ควบคุมภายในของ MBSuite (ใช้เอง ไม่ได้ขาย) — shops, users, permissions, licenses
- **ที่อยู่:** `00-PRODUCTS/Micro-Business-Admin` · Next.js 16.4.6 App Router · TypeScript · Tailwind 4
- **ขอบเขต audit:** ทั้ง app (18 page routes + 18 API routes) · `proxy.ts` · `lib/**` · `next.config.ts`
- **นอกรอบเขต:** Core และ 6 โมดูลร้าน (แตะเฉพาะฐานะเจ้าของตาราง), production config/secrets, dev dependencies
- **ข้อจำกัด:** read-only · ห้ามทดสอบ production/ยิงโจมตี · ห้ามเปิดค่า `.env*`/secret · integration test ต้องเป็น disposable DB

## 2. Trust boundary และ flow
```
browser → proxy.ts (JWT + role admin/superadmin)
        → route handler → requirePermission(slug)
            JWT → loadAuthUser (DB ทุก request) → 2FA guard → CSRF Origin → role/permission
        → pg Pool (Neon, TLS rejectUnauthorized: true)
        → ตาราง Core (read-mostly): users, companies, groups, user_groups, group_permissions, shops, mbs_*_shops
        → license authority: อ่าน/เขียน companies + subscription_events (เซ็นด้วย LICENSE_SALT)
```
- **Public paths:** `/`, `/login`, `/terms`, `/privacy`, `/legal`, `/help`, `/api/auth/*`, `/api/health`, `/api/license/verify` (ต้องมี `x-license-verify-token`)
- **Cookie:** `session-token` · HttpOnly · SameSite=Lax · Secure ใน production · อายุ 1 วัน
- **RBAC:** `superadmin > admin > user` · สิทธิ์จริงจาก `group_permissions` (Core) · `superadminOnly` slug แยก
- **MCP:** `/api/mcp` ตรวจ permission ต่อ tool (`lib/mcp-core/auth/tool-permissions.ts`) และ batch ต้องผ่านทุกตัว

## 3. Entry points
- **Pages:** `/`, `/login`, `/terms`, `/privacy`, `/legal`, `/help`, `/admin`, `/admin/{licenses, licenses/issue, licenses/[id], merchant-lines, permissions, shops, shops/create, shops/[id]/edit, users, users/create, users/[id]/edit}`
- **API:** `/api/admin/{licenses*, merchant-lines, permissions*, shops*, users*}` · `/api/auth/{login,logout}` · `/api/health` · `/api/license/verify` · `/api/mcp`
- **ไฟล์หลัก:** `proxy.ts` · `lib/{jwt,session,api-auth,mbs-permissions,db,password,license-authority,license-service,superadmin-guard}.ts` · `lib/mcp-core/auth/*` · `app/api/auth/login/route.ts`

## 4. สถานะที่ตรวจไว้แล้ว (2026-12-21)
- **Security review:** ไม่พบ Critical/High · Low 3 (rate limit in-memory · JWT เพิกถอนไม่ได้ · CSP unsafe-inline) · Info 4
- **UX findings:** ปิดแล้ว 4/4 · ค้าง S3 1 ข้อ MBA-21-06 (ชื่อบริษัทซ้ำ "บริษัท บริษัท" ใน `/terms` `/privacy`)
- **ข้อมูลหลังรีเซ็ต DB:** companies 1 · users 2 · shops 2 · active license 1
- **บัญชีทดสอบที่ล็อกอินผ่าน:** `admin@mbsuite.app` (superadmin) · `superadmin@exa.example.test` (U01 ใน `TEST-DATA-MASTER.md`) — ไม่บันทึกรหัสผ่าน

## 5. จุดที่ audit รอบใหม่ควรยืนยัน
1. Authorization ทุก handler ไม่พึ่ง proxy · `[id]` routes มี object-level check และไม่ over-post
2. Tenant isolation: query ผูก `company_id` จาก principal (หรือเป็น global admin ที่มีเหตุผลชัด)
3. Session: cookie flags, อายุ, revocation หลัง logout/เปลี่ยน role/รหัสผ่าน
4. RBAC: เทียบ `normalizeRole`/`canAccessAdmin` ของ Core · UI ซ่อน ≠ server บังคับ
5. CSRF/Origin: mutation ทุก route (รวม MCP ที่ `allowMissingOrigin`)
6. Rate/resource limits: login/proxy/license verify
7. License authority: MBA เป็นผู้เซ็น/ตรวจเท่านั้น · Core ไม่มี auto-issue · audit fields ครบ
8. Input/rendering: SQL parameterized, zod validation, output encoding
9. Secrets/logging: ไม่ log token/password · `/api/health` เปิดเผยแค่ boolean
10. Dependencies: `npm audit --omit=dev`

## 6. ข้อจำกัด / ยังยืนยันไม่ได้
- สถานะ deployed (ไม่มี Vercel access) · mobile 360/768 (ไม่มี viewport emulation) · automated a11y scan (`browser.lighthouse` ใช้ไม่ได้ใน OpenCode) · penetration test จริง (ไม่มี scope อนุมัติ)
