# MCP System Transformation Plan

## 1. Current State Assessment

### 1.1 สิ่งที่มีอยู่แล้ว
- ✅ Next.js 8 repos (Admin + 6 modules + Core)
- ✅ Core มี `lib/reports.ts`, `lib/tax.ts`, `lib/pricing.ts`, `lib/journaling.ts` — pure logic พร้อม reuse
- ✅ Admin มี `/api/admin/*` และ bridge `/api/bridge/admin-license`
- ✅ Module ใช้ cookie session, Admin ใช้ JWT session-token
- ✅ ทุก app share same Neon DB (แต่ schema แยก)

### 1.2 สิ่งที่ยังขาด
- ❌ MCP handler (`mcp-handler@2.x`) — ยังไม่มีใน workspace
- ❌ Zod schemas สำหรับ MCP tools (ปัจจุบันใช้ใน server actions เบื้องต้น)
- ❌ MCP route (`/api/mcp/route.ts`) — ยังไม่มี endpoint
- ❌ `actions/mcp-actions.ts` — reuse layer ยังไม่มี
- ❌ Auth wrapper สำหรับ MCP (`withMcpAuth`)

### 1.3 ปัญหาเชิงโครงสร้าง
| ปัญหา | ผลกระทบ |
|-------|---------|
| Logic กระจัดกระจายใน route handlers | AI ต้องคำนวณเอง — ใช้โควต้าสูง + ผิดพลาดได้ |
| Auth ต่างกันระหว่าง apps | MCP tools ต้องเขียน guard หลายแบบ — maintenance burden |
| ไม่มี cross-module orchestration | ต้องเรียกหลาย APIs — latency + complexity |
| Pure lib ยังไม่มี HTTP route | ไม่สามารถ expose ผ่าน MCP ได้ |

---

## 2. System Transformation Plan

### 2.1 หลักการเปลี่ยนแปลง

| หลักการ | รายละเอียด | ตัวอย่าง |
|---------|-----------|---------|
| **Single Source of Truth (SSoT)** | Logic อยู่ใน `lib/mcp-core/` ไม่ซ้ำ | `getCurrentMonthPL()` → ใช้ใน reports API + MCP + web UI |
| **Auth Abstraction** | สร้าง `lib/auth/mcp-auth.ts` ที่ handle ทั้ง session-token/cookie | `withMcpAuth("admin")` หรือ `withMcpAuth("fnb")` |
| **Stateless MCP Endpoint** | ไม่มี session state ที่ server — ใช้ JWT/cookie ที่ส่งมา | `/api/mcp/route.ts` ไม่เก็บ state |
| **Reusable Actions** | `actions/mcp-actions.ts` คือ bridge ระหว่าง MCP tools และ web UI | ทั้งสองใช้ function เดียวกัน |

### 2.2 Architecture ใหม่

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           /api/mcp/route.ts (MCP Handler)                    │
│  ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────┐   │
│  │   roll_dice          │  │   createShop         │  │   getP&L         │   │
│  │   (pure logic)       │  │   (uses admin bridge)│  │   (uses lib/)    │   │
│  └──────────────────────┘  └──────────────────────┘  └──────────────────┘   │
│           ↓                        ↓                          ↓              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                    lib/mcp-core/                                        │ │
│  │  ├─ schemas/                  ├─ utils/                        ├─ auth/ │ │
│  │  │   ├─ roll_dice.ts         │   ├─ pricing.ts               │   └─    │ │
│  │  │   ├─ shop.ts              │   ├─ reports.ts               │        │ │
│  │  │   └─ ...                  │   ├─ tax.ts                   │        │ │
│  │  │                           │   └─ ...                      │        │ │
│  │  └─ actions.ts               │                               │        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│           ↓                        ↓                          ↓              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │              actions/mcp-actions.ts (reuse for web UI)                 │ │
│  │  - import logic จาก lib/mcp-core                                        │ │
│  │  - handle session (cookie/JWT)                                         │ │
│  │  - apply permission guards                                             │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.3 File Structure ใหม่

```
BMSuite/
├── app/
│   └── api/
│       ├── mcp/
│       │   └── route.ts              # MCP handler entry point
│       ├── admin/                    # เดิม — ไม่เปลี่ยน
│       ├── bridge/                   # เดิม — ไม่เปลี่ยน
│       └── ...
├── lib/
│   └── mcp-core/                     # ใหม่ — core logic, schemas, auth
│       ├── schemas/                  # Zod schemas
│       │   ├── roll_dice.ts
│       │   ├── shop.ts
│       │   └─ ...
│       ├── utils/                    # pure functions (reuse)
│       │   ├── pricing.ts
│       │   ├── reports.ts
│       │   ├── tax.ts
│       │   └─ ...
│       ├── auth/                     # auth wrapper for MCP
│       │   └─ mcp-auth.ts
│       └─ actions.ts                # server actions (reuse)
├── actions/
│   └─ mcp-actions.ts                # ใหม่ — server actions สำหรับ web UI
├── packages/                         # ถ้าตัดสินใจใช้ monorepo (Phase 2)
│   ├── mcp-core/
│   └─ mcp-modules/
└─ ...
```

### 2.4 Implementation Tasks (รายละเอียดที่สุด)

#### Phase 0 — Foundation Setup (3-4 ชั่วโมง)

| Task | File | คำอธิบาย |
|------|------|---------|
| 1. Install deps | `package.json` | `mcp-handler@2.x`, `@modelcontextprotocol/server@2`, `zod@4` |
| 2. Create MCP route | `app/api/mcp/route.ts` | `createMcpHandler` + `registerTool("roll_dice")` |
| 3. Create core structure | `lib/mcp-core/schemas/roll_dice.ts` | Zod input/output schemas |
| 4. Create pure logic | `lib/mcp-core/utils/roll_dice.ts` | `rollDice()` pure function |
| 5. Create server actions | `actions/mcp-actions.ts` | Reuse `rollDice()` + session logic |
| 6. Test end-to-end | CLI + MCP client | `mcp-remote test` |

#### Phase 1 — Admin Tools (6-8 ชั่วโมง)

| Task | File | คำอธิบาย |
|------|------|---------|
| 1. Shop CRUD | `lib/mcp-core/schemas/shop.ts` + `utils/shop.ts` | `createShop`, `getShopById`, `updateShop`, `deleteShop` |
| 2. User CRUD | `lib/mcp-core/schemas/user.ts` + `utils/user.ts` | สำหรับ Admin |
| 3. Permission CRUD | `lib/mcp-core/schemas/permission.ts` | ผูกกับ user/group |
| 4. License bridge | `lib/mcp-core/utils/license.ts` | ใช้ `/api/bridge/admin-license` |
| 5. Auth guard | `lib/mcp-core/auth/mcp-auth.ts` | `withMcpAuth("admin")` สำหรับ Admin tools |

#### Phase 2 — Core Tools (8-10 ชั่วโมง)

| Task | File | คำอธิบาย |
|------|------|---------|
| 1. Company info | `lib/mcp-core/schemas/company.ts` + `utils/company.ts` | Get/update company profile |
| 2. CRM members | `lib/mcp-core/schemas/crm.ts` | CRUD สำหรับ members |
| 3. P&L helper | `lib/mcp-core/utils/reports.ts` | `getCurrentMonthPL()`, `getPLByDateRange()` |
| 4. Tax profile | `lib/mcp-core/utils/tax.ts` | `resolveTaxProfile()` — ใช้ schema เดิม |
| 5. FX rate | `lib/mcp-core/utils/fx.ts` | `getFXRate()` — ถ้ามี |
| 6. Reconciliation | `lib/mcp-core/schemas/reconciliation.ts` | สำหรับ `/api/accounting/reconciliation` |

#### Phase 3 — Module Tools (12-15 ชั่วโมง)

| Module | Tools | Auth Pattern |
|-------|-------|-------------|
| **FNB** | categories, customers, pricing, expenses, daily reports | `cookie session` + `withMcpAuth("fnb")` |
| **Hotel** | rooms, bookings | `cookie session` + `withMcpAuth("hotel")` |
| **Pharmacy** | prescriptions, stock-batches, payments | `cookie session` + `withMcpAuth("pharmacy")` |
| **Rental** | contracts, rents, maintenance | `cookie session` + `withMcpAuth("rental")` |
| **Retail** | stock, stock-movements, payments | `cookie session` + `withMcpAuth("retail")` |
| **Service** | bookings, reminders, service-contracts | `cookie session` + `withMcpAuth("service")` |

#### Phase 4 — Cross-Module Orchestration (4-6 ชั่วโมง)

| Task | ตัวอย่าง Tools | คำอธิบาย |
|------|--------------|---------|
| 1. P&L + Reconciliation | `getConsolidatedPL()` | รวมข้อมูลจาก Core + ทุก module |
| 2. Pricing + Tax | `calculateTotalWithTax()` | คำนวณราคา + VAT + service charge |
| 3. Cross-module sync | `syncCustomerToCRM()` | สำหรับ FNB/Retail → Core CRM |

#### Phase 5 — Auth/Permission Integration (4-6 ชั่วโมง)

| Task | รายละเอียด |
|------|-----------|
| 1. Proxy whitelist | เพิ่ม `/api/mcp/*` ใน proxy.ts ของแต่ละ app |
| 2. Permission guard | `requireMcpPermission("admin:shops:create")` — reuse เดิม |
| 3. Confirmation flag | เพิ่ม `{ confirm: boolean }` ใน destructive actions |

#### Phase 6 — Documentation & Testing (4-6 ชั่วโมง)

| Task | รายละเอียด |
|------|-----------|
| 1. README update | อธิบาย auth pattern, available tools, how to test |
| 2. Web UI test | สร้างหน้า `/test/mcp` ใช้ server actions |
| 3. MCP client test | ทดสอบกับ `mcp-remote`, Claude Desktop |

---

## 3. Impact Analysis

### 3.1 ผลดีเชิงกลยุทธ์

| ด้าน | ผลดี |
|------|-------|
| **Efficiency** | ลด friction 90% — มนุษย์บอก "เพิ่มลูกค้าชื่อ X" แทนการกรอกฟอร์มทุกช่อง |
| **Accuracy** | ใช้ pure logic เดิม — ไม่มีผิดพลาดจากการคำนวณด้วยมือ |
| **Cost** | ลดโควต้า AI — ไม่ต้องให้ LLM คำนวณ P&L, pricing, tax |
| **Consistency** | ทุก API/Tool ใช้ logic เดียวกัน — ไม่มีความไม่สอดคล้อง |
| **Scalability** | เพิ่ม module ใหม่โดยวาง `schemas/` + `utils/` เท่านั้น |

### 3.2 ผลดีเชิงเทคนิค

| ด้าน | ผลดี |
|------|-------|
| **Architecture** | Clean separation: schemas (validation) + utils (logic) + actions (HTTP) |
| **Maintenance** | Logic เดียว — เปลี่ยน一处ที่ `lib/mcp-core/` ทั้งระบบอัปเดต |
| **Testing** | Pure functions → unit test ง่าย + deterministic |
| **Security** | Reuse permission guards เดิม — ไม่เพิ่มช่องโหว่ใหม่ |

### 3.3 ความเสี่ยงที่ต้องจัดการ

| ความเสี่ยง | วิธีจัดการ | ความน่าจะเป็น |
|-----------|-----------|---------------|
| Logic ซับซ้อนเกินไป | เริ่มจาก simple tools (roll_dice, shop CRUD) ก่อน | ต่ำ |
| Auth ต่างกันมาก | ใช้ wrapper `withMcpAuth()` ที่ handle แต่ละ app | ปานกลาง |
| Destructive actions | เพิ่ม confirmation flag — AI ต้อง explicit "ยืนยัน" | ต่ำ (controls แล้ว) |
| Cross-module data issue | ใช้ bridge API — ไม่เข้า DB โดยตรง | ต่ำ |

---

## 4. Expected Outcomes

### 4.1 สำหรับผู้ใช้ (End Users)

| ปัญหาเดิม | หลัง MCP |
|-----------|---------|
| กรอกฟอร์มทุกช่องด้วยมือ | พิมพ์ "เพิ่มลูกค้าชื่อ X, 电话 081-XXXX, email xxx" → AI ทำให้ |
| คำนวณ P&L ด้วยมือ | "ดู P&L เดือนนี้" → AI ดึงข้อมูล + คำนวณให้ |
| เชื่อมข้อมูลหลายแอป | "ดูยอดขาย FNB + สต๊อก Pharmacy เดือนนี้" → AI รวมให้ |

### 4.2 สำหรับทีมพัฒนา

| ปัญหาเดิม | หลัง MCP |
|-----------|---------|
| เขียน calculation ซ้ำในหลายแอป | เขียนที่เดียว — `lib/mcp-core/` |
| ต้องเรียกหลาย APIs | เรียก tool เดียวที่ orchestrate หลาย service |
| Test ยาก (API + logic รวมกัน) | Pure functions → unit test ง่าย |

### 4.3 สำหรับ AI Agents (Claude, etc.)

| ความสามารถใหม่ | ตัวอย่าง |
|--------------|---------|
| **Direct DB access ผ่าน tools** | ไม่ต้อง `curl` API เอง |
| **Deterministic calculations** | คำนวณ P&L, tax, pricing ได้แม่นยำ |
| **Cross-app orchestration** | สร้าง report ที่รวมข้อมูล 3 modules |

---

## 5. Execution Plan

### 5.1 ลำดับงานที่แนะนำ

1. **Week 1**
   - Day 1-2: Phase 0 (setup + roll_dice POC)
   - Day 3-4: Phase 1 (Admin tools: shop, user, permission)
   - Day 5: Auth guard + proxy whitelist

2. **Week 2**
   - Day 1-2: Phase 2 (Core tools: company, CRM, P&L, tax)
   - Day 3-4: Phase 3 (Module tools: FNB, Hotel, Pharmacy)
   - Day 5: Test + docs

3. **Week 3**
   - Day 1-2: Phase 3 (Retail, Service tools)
   - Day 3: Phase 4 (Cross-module orchestration)
   - Day 4-5: Phase 5-6 (Permission, testing, docs)

### 5.2 Success Criteria

| Phase | ตัวชี้วัด |
|-------|---------|
| Phase 1 | สร้างร้านได้ผ่าน MCP client |
| Phase 2 | ดู P&L เดือนนี้ได้ผ่าน MCP client |
| Phase 3 | ทุก module มี 2 tools ทำงาน |
| Phase 6 | README อัปเดต + ทุก tool ผ่าน web UI + MCP client test |
