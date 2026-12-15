# แผนสร้าง MBS MCP Server (MBA MCP)

## 1. ภาพรวม / Objective

- **เป้าหมาย:** expose พื้นที่ทำงานของ MBS (Micro-Business-Admin, Micro-Business-Suite/Core, 6 modules: FNB, Hotel, Pharmacy, Rental, Retail, Service) เป็น **MCP tools** บน Next.js ผ่าน `mcp-handler` 2.x (Streamable HTTP)
- **รูปแบบ:** stateless HTTP endpoint (ไม่ต้อง server แยก online) — mount handler ที่ route เดียว เช่น `app/api/mcp/route.ts`
- **ตัวอย่างการใช้งาน:** มนุษย์หรือ AI client บอกเป้าหมาย natural language ("เพิ่ม customer ชื่อ X") แล้ว AI เรียก tool ผลลัพธ์โดยตรง แทนการกรอกข้อมูล/คำนวณเอง

## 2. สิ่งที่ต้องทำ (Work items)

**Phase 0 — ตั้งสภาพแวดล้อม (ถ้าเป็นงานใหม่)**
- ติดตั้ง deps: `mcp-handler@^2.3.0`, `@modelcontextprotocol/server@^2`, `zod@^4` (≥4.2.0)
- สร้างโครงสร้างตาม pattern ของ skill `mcp-server-skills`:
  - `app/api/mcp/route.ts` — แค่ wiring `createMcpHandler` + `registerTool`
  - `lib/*` — Zod schemas + pure logic (single source of truth)
  - `actions/mcp-actions.ts` — "use server" server actions reuse logic เดียวกัน (ใช้ทดสอบด้วย web UI)

**Phase 1 — base server (Roll Dice pattern)**
- Tool ตัวอย่าง (`roll_dice`) จาก skill เพื่อ validate การ wire ก่อน

**Phase 2 — expose Micro-Business-Admin** (`app/api/admin/*`, `/api/auth/*`)
- shops, users, permissions (CRUD)
- licenses: issue / verify / renew / revoke (เขียนผ่าน Core bridge `/api/bridge/admin-license`)

**Phase 3 — expose Core (Micro-Business-Suite)**
- company, CRM members, support threads, google-drive connect/disconnect
- computation: P&L helper (`lib/reports.ts` → `getCurrentMonthPL`), accounting/reconciliation (`/api/accounting/reconciliation`), sales analytics (`/api/reports/sales-analytics`), fx-rate (`/api/fx-rate`), tax profile resolution (`lib/tax.ts` → `resolveTaxProfile`)

**Phase 4 — expose modules**
- FNB: categories, users, customers, expenses; pricing/charge math (`lib/pricing.ts`: subtotal, vatAmount, serviceCharge, total; mode exclusive/inclusive) + daily/monthly reports (ใช้ COGS `getPaidCostUsage`)
- Hotel: rooms, bookings
- Pharmacy: prescriptions, stock-batches, payments/batch
- Rental: contracts, rents, maintenance
- Retail: stock, stock movements, payments/batch
- Service: bookings, reminders, service-contracts

**Phase 5 — auth/permission integration**
- reuse การตรวจสอบฝั่ง route เดิมของแต่ละ app (`proxy.ts` + `requirePermission()`, JWT/cookie session ต่างกัน ต้อง handle)
- destructive actions (revoke/delete/renew) ต้องมี confirmation

**Phase 6 — docs + verification**
- อัปเดต README/docs ให้ตรงกับโค้ด (DoD)
- ทดสอบ: ผ่าน web UI (server actions) และผ่าน MCP client (Claude Desktop / mcp-remote / LM Studio)

## 3. ข้อจำกัด (Limitations)

- ยังไม่มี MCP code ใน workspace (ค้นหาแล้ว: ไม่พบ `mcp-handler` ใน workspace BMSuite)
- 8 repo ที่เป็น Next.js (Micro-Business-Admin, Micro-Business-Suite, Micro-Business-FNB, Micro-Business-Hotel, Micro-Business-Pharmacy, Micro-Business-Rental, Micro-Business-Retail, Micro-Business-Service) + Micro-Business-Contracts (ไม่ใช่ Next) + MBSuite.Dev (แยก)
- Auth ต่างกันระหว่าง apps: Core ใช้ `session-token` (JWT), module ใช่ cookie `session`; micro-admin มี `proxy.ts` + `requirePermission()`; MCP tool ต้อง reuse guard ของแต่ละ app (หรือใช้ bearer token ผ่าน `withMcpAuth`)
- micro-admin license write ต้องผ่าน Core bridge (`/api/bridge/admin-license`, token `MBS_ADMIN_LICENSE_TOKEN`) ไม่ใช้ DB โดยตรง
- Cross-module: ทุกแอปใช้ Neon DB เดียว แต่ schema ต่าง (`users/groups` Core-owned vs `mbs_<module>_*`); cross-module ผ่าน bridge API (`/api/bridge/sync`, `/api/bridge/link`)
- ข้อมูลบางอยู่ใน pure lib แต่ยังไม่มี HTTP route (เช่น `lib/cash-flow.ts` — skeleton จริง; บาง pure functions ของ Core/FNB)
- `/api/ai/accounting` เป็น AI free-form (LLM ที่ inject กฎจาก docs) ไม่ใช่ tool deterministic
- Pharmacy มี uncommitted changes หลายไฟล์ (ห้ะไม่แตะ)
- Deploy บน Vercel ต้องผ่าน TOTP ด้านล่าง (งานมีผลภายนอกถาวร)

## 4. การปรับปรุงตัวระบบที่ต้องทำ (Required system improvements)

- **แยก logic เป็น pure functions + Zod schemas** — reuse จาก `lib/reports.ts` (P&L), `lib/tax.ts` (`resolveTaxProfile`), `lib/pricing.ts` (FNB pricing), journal/COA (`lib/journaling.ts`) ฯลฯ ไม่ให้ AI เขียน calculation ใหม่
- **Server actions reuse logic เดียวกัน** (`actions/mcp-actions.ts`) ให้ web UI และ MCP tool ตอบสม่ำเสมอ
- **อาจต้องสร้าง `packages/mcp-core`** (และ `packages/mcp-modules`) ตามแผน Monorepo ที่ transcript บอกไว้ ("ถ้าระบบมี Monorepo อยู่แล้วจะวาง packages/mcp-core/ และ packages/mcp-modules/")
- **proxy.ts** ของแอปต้อง whitelist path ของ MCP route (ถ้า route ใหม่)
- **อัปเดตเอกสาร** (README/docs) ให้ตรงกับโค้ดที่สร้าง

## 5. ผลกระทบ (Impact)

- ลด friction ของการกรอกข้อมูลเอง (human-in-the-middle ที่ย่อม) — มนุษย์บอกเป้าหมาย ไม่ต้องกรอกฟอร์มทุกช่อง
- ลดโควต้าการใช้งาน AI ในเครือน (ถ้าใช้ local runtime) — tool deterministic ไม่ต้อง LLM คำนวณ
- ขยายความสามารถ cross-app orchestration (P&L + reconciliation + pricing รวมใน tool)
- ความเสี่ยง: การ expose mutation tools ต้องมี confirmation (destructive actions)

## 6. Open items / ต้องตัดสิน

- scope: เริ่มจาก Micro-Business-Admin หรือ Core หรือทั้ง ๆ?
- จะใช้ `packages/mcp-core` (Monorepo) หรือวาง MCP route ในแอปเดียว?
- จะ reuse session/auth ของแต่ละ app หรือสร้าง unified MCP auth?
