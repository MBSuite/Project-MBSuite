# MBSuite — เอกสารส่งมอบสำหรับทีมผู้สร้าง (Genesis) (ฉบับละเอียดสำหรับ NotebookLM)

> จัดทำ: 2026-12-15  
> อัปเดตล่าสุด: 2026-12-15 (อัปเดตจากการคุย + ทดสอบวันนี้ สำหรับรีวิว 16/12/2569 และคุย Genesis 17/12/2569)  
> ผู้จัดทำ: ฌอน (อ้างอิงไฟล์ใน workspace จริง)  
> วัตถุประสงค์: ส่งให้ทีม Genesis/NotebookLM ใช้ทำเอกสารต่อ โดยรวมข้อมูล 4 หัวข้อที่ร้องขอ  
> ขอบเขตข้อมูล: อ้างอิงจาก source/docs/artifacts ใน `/home/neon13/workspace/services/next/MBSuite` ณ วันที่จัดทำ  
> **ข้อจำกัดสำคัญ:** เอกสารนี้ **ไม่เปิดเผยค่า secret** (รหัสผ่าน, token, key, connection string จริง, license key จริง) และ **ไม่ใช่ผลตรวจ production สด** เว้นแต่ระบุว่าเป็นหลักฐานที่มีอยู่เดิมใน repo

---

## 0) สรุปผู้บริหาร (Executive Summary)

MBSuite เป็นชุดซอฟต์แวร์ธุรกิจขนาดเล็ก/SME แบบหลายโมดูล (7 ระบบธุรกิจ + Core กลาง + ชั้นสนับสนุน) ที่ออกแบบให้ **โมดูลทำงานแยกได้ (standalone)** แต่สามารถเชื่อมกับ Core เพื่อรวมบัญชี/รายงานผ่าน Bridge API ได้. จุดเด่นเชิงสถาปัตยกรรมคือการแยก ownership ของฐานข้อมูลด้วย prefix ตารางต่อโมดูล, การใช้ Bridge แบบ authenticated/idempotent, และการย้ายอำนาจออก/ต่ออายุ license ไปที่ MBA (Admin) โดย Core/โมดูลทำหน้าที่ตรวจสอบ/consume เท่านั้น.

ข้อมูลในไฟล์นี้ครอบ 4 หัวข้อที่ทีม Genesis ขอ:
1. แผนผังระบบ (System Map)
2. โครงสร้างฐานข้อมูล (Database Schema)
3. รายละเอียดการตั้งค่าสภาพแวดล้อมระบบ (Environment Settings) — เฉพาะชื่อ/หน้าที่ตัวแปร ไม่เปิดค่า
4. รายงานผลการทดสอบระบบ (Verification Report) — แยกหลักฐาน local/mock/deployed-preflight และข้อจำกัด

---

## 1) แผนผังระบบ (System Map)

### 1.1 ขอบเขตระบบ (Inventory)

| กลุ่ม | โปรเจกต์ (โฟลเดอร์) | บทบาท | Stack/เวอร์ชัน (จาก package.json/manifest) | หมายเหตุ |
|---|---|---|---|---|
| Core | `00-PRODUCTS/Micro-Business-Suite` | ศูนย์กลางบัญชี/รายงาน/ผู้ใช้/องค์กร/การตั้งค่า/ตรวจ license gate | Next `^16.4.5`, React `^19.3.1`, TS `^5.9.3` | เป็น hub; ไม่ใช่ runtime dependency ของโมดูล standalone |
| โมดูล F&B | `00-PRODUCTS/Micro-Business-FNB` | ร้านอาหาร/เครื่องดื่ม (POS/ออเดอร์/ครัว/โต๊ะ/สูตร/สต็อกส่วนผสม ฯลฯ) | Next `16.4.6`, React `19.3.1`, Prisma `7.10.1`, TS (typescript6 6.0.2) | standalone + bridge sync |
| โมดูล Hotel | `00-PRODUCTS/Micro-Business-Hotel` | โรงแรม (ห้อง/จอง/housekeeping) | Next `16.4.6`, Prisma `7.10.1` | standalone + bridge sync |
| โมดูล Pharmacy | `00-PRODUCTS/Micro-Business-Pharmacy` | ร้านยา (ขาย/ใบสั่งยา/ล็อต/ผู้ป่วย/อุณหภูมิ ฯลฯ) | Next `16.4.6`, Prisma `7.10.1`, TS `6.0.3` | มี flow เฉพาะโดเมนยา; มี test account env ตัวอย่างใน .env.example |
| โมดูล Rental | `00-PRODUCTS/Micro-Business-Rental` | ให้เช่า (ทรัพย์สิน/สัญญา/งวดเช่า/ซ่อมบำรุง) | Next `16.4.6`, Prisma `7.10.1` | มี audit log การเช่า |
| โมดูล Retail | `00-PRODUCTS/Micro-Business-Retail` | POS/ค้าปลีก (ขาย/สต็อก/โปรโมชัน/ใบเสร็จ) | Next `16.4.6`, Prisma `7.10.1` | มี receipt sequence/stock movement |
| โมดูล Service | `00-PRODUCTS/Micro-Business-Service` | บริการ (booking/service contract) | Next `16.4.6`, Prisma `7.10.1`, TS `^6.0.3` | bridge outbox schema มี แต่ producer ฝั่ง service ยังไม่ครบตาม contracts README |
| Admin/License Authority | `00-PRODUCTS/Micro-Business-Admin` | MBA ศูนย์ควบคุมภายใน/ยืนยัน-ออก-ต่ออายุ license | Next `16.4.6`, React `19.3.0`, TS `^5` | ไม่ได้ขาย; authority เดียวเรื่อง license |
| Contracts | `00-PRODUCTS/Micro-Business-Contracts` | สัญญากลาง Bridge/License/Events + examples + validate script | `@mbs/contracts@0.3.0` (Node package) | source of truth สำหรับ payload/response schema |
| Docs/Marketing site | `00-PRODUCTS/MBSuite.Dev` | เว็บเอกสาร/โบชัว/โปรโมชัน | Vite + React `^19.3.1`, TS `~7.0.2` | แยกจาก Next apps; ไม่ deploy เป็นส่วนเดียวกับ Core |

**อ้างอิง:** `MBSuite/MANIFEST.md`, `MBSuite/README.md`, `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/01-system-map.md`, `package.json` แต่ละโปรเจกต์

### 1.2 แผนผังความสัมพันธ์ (Logical System Map)

```text
                           ┌───────────────────────────┐
                           │        Browser/User        │
                           └─────────────┬─────────────┘
                                         │ (คนละ session ต่อแอป)
      ┌──────────────┬──────────────┬────┴────┬──────────────┬──────────────┬──────────────┐
      │              │              │         │              │              │              │
┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐ ┌─▼──────────┐ ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐
│   Core    │  │    FNB    │  │   Hotel   │ │  Pharmacy  │ │  Rental   │ │  Retail   │ │  Service  │
│ Suite     │  │  module   │  │  module   │ │  module    │ │  module   │ │  module   │ │  module   │
│ session-  │  │ session   │  │ session   │ │ session    │ │ session   │ │ session   │ │ session   │
│ token     │  │           │  │           │ │            │ │           │ │           │ │           │
└─────┬─────┘  └─────┬─────┘  └─────┬─────┘ └─────┬──────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘
      │              └──────────────┴─────────────┴──────────────┴─────────────┴─────────────┘
      │                                      Authenticated Bridge API (REST)
      │                                      /api/bridge/sync + /api/bridge/link/*
      │                                      event: order.paid (หลัก) / payment.received (รองรับฝั่ง Core)
      ▼
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Shared Neon PostgreSQL (เดียวกัน) แต่แยก ownership ด้วย table prefix/roles                  │
│ Core-owned: users, groups, companies, subscription_events, ...                               │
│ Module-owned: mbs_fnb_*, mbs_hotel_*, mbs_pharmacy_*, mbs_rental_*, mbs_retail_*, mbs_service_* │
└──────────────────────────────────────────────────────────────────────────────────────────────┘

      ┌───────────────────────────┐
      │  Micro-Business-Admin    │  (License Authority / internal admin)
      │  ออก/ต่อ/ระงับ/verify key │
      └─────────────┬─────────────┘
                    │ verify/license control API (ตามสัญญา/การเชื่อมระบบ)
                    └────────────► Core + Modules (consume/verify only; ไม่ออก key เอง)

      ┌───────────────────────────┐
      │       MBSuite.Dev         │  (Docs/Marketing website, แยก deployment)
      └───────────────────────────┘
```

### 1.3 Boundary/กฎสถาปัตยกรรมที่ต้องรักษา

- **Standalone-first:** โมดูลขาย/ใช้งานโดเมนตัวเองได้โดยไม่ต้องพึ่ง Core runtime.
- **No cross-database access:** โมดูลห้ามอ่าน/เขียน DB ของกันและกันหรือของ Core โดยตรง; ใช้ Bridge API เท่านั้น.
- **Tenant safety:** ทุก query ของโมดูลต้อง scope ด้วย `company_id` จาก session (ไม่ใช้ env เป็น scope request).
- **Idempotency:** Bridge sync ต้องรองรับ retry/duplicate safely; key ต้อง unique ต่อ `(company_id, idempotency_key)`.
- **License authority:** MBA เป็นผู้ออก/ต่ออายุ/ระงับ license เพียงผู้เดียว (N1). Core/โมดูล verify/consume เท่านั้น.
- **No SSO ข้ามแอป:** แต่ละแอปมี session/auth ของตัวเอง (Core cookie name ต่างจากโมดูล).
- **Secrets/config:** ไม่ hardcode secret; production ต้อง fail-fast เมื่อ config สำคัญขาด.

**อ้างอิง:** `Micro-Business-Suite/AGENTS.md`, `Micro-Business-Suite/docs/LICENSE_STANDARD.md`, `03-REFERENCE/.../references/01-system-map.md`, `06-guardrails.md`, `Micro-Business-Contracts/README.md`

### 1.4 URL/Deployment ที่ระบุในเอกสาร (ต้องยืนยันสถานะจริงก่อนใช้งานเชิงธุรกิจ)

| ระบบ | URL ในเอกสาร | สถานะการยืนยัน |
|---|---|---|
| Core (production app) | `https://micro-business-suite.vercel.app/` | ระบุใน `Micro-Business-Suite/AGENTS.md` และ reference; ไม่ได้ตรวจ live ในรอบนี้ |
| MBSuite.Dev (docs/marketing) | `https://mbsuite.vercel.app/` | โดเมนปัจจุบัน (เปลี่ยนจาก `mb-suite-dev-pi.vercel.app` 2026-12-23) — ระบุใน `Micro-Business-Suite/AGENTS.md`; ไม่ได้ตรวจ live ในรอบนี้ |
| โมดูล/MB Admin | ไม่ได้ fix URL ไว้ใน canonical เดียวกัน | ต้องตรวจจาก owner/Vercel dashboard/env จริง |

---

## 2) โครงสร้างฐานข้อมูล (Database Schema)

### 2.1 ภาพรวมฐานข้อมูล

| รายการ | รายละเอียด |
|---|---|
| DB engine | PostgreSQL (Neon serverless ตาม reference/MODULE runbook) |
| รูปแบบ | Shared database เดียว, แยก schema ownership ด้วย table prefix + DB roles |
| DB name (อ้างอิง reference) | `neondb` |
| Region (อ้างอิง reference) | `ap-southeast-1` |
| Production endpoint (อ้างอิง reference) | `ep-delicate-base-b31rx7ol` (**ห้ามใช้เป็นเป้าหมาย test/migration โดยพลการ**) |
| Multi-tenant key | `company_id` (scoped ใน query ฝั่งแอป) |
| แหล่งความจริง schema | โค้ดจริง + migration/prisma schema + `information_schema` ของ DB เป้าหมาย; `scripts/backup.sql` เป็น snapshot เก่า (ใช้เป็นแนวทางเท่านั้น) |

**ข้อเตือนจาก canonical reference:** เคยพบ discrepancy ระหว่าง `backup.sql` กับ schema live (เช่น role/status case, composite unique ของ `group_permissions`, columns ใน `companies`) จึงต้องตรวจ `information_schema`/constraints ก่อนลงมือเปลี่ยน schema จริงเสมอ.

### 2.2 Ownership / Role / Migration Contract

| ประเด็น | กติกา |
|---|---|
| Prefix ตารางโมดูล | `mbs_<module>_*` |
| Migrator role | `mbs_<module>_migrator` เป็น owner ของตารางโมดูล |
| App runtime role | `mbs_<module>_app` (สิทธิ์ DML ตามที่ grant) |
| DDL execution | ต้องรัน DDL ในฐานะ migrator (`SET LOCAL ROLE mbs_<module>_migrator`) ห้ามรันเป็น DB owner โดยไม่จำเป็น |
| GRANT | ตารางใหม่ต้อง `GRANT SELECT,INSERT,UPDATE,DELETE` ให้ app role และ `GRANT USAGE,SELECT ON SEQUENCE` |
| Migration failure | หยุดทันที, เก็บ error/partial DDL, รายงาน owner; **ห้าม** `prisma migrate resolve` เอง |
| Prod safety | migration/data change บน Production ต้อง backup + owner approval ทุกครั้ง |

**อ้างอิง:** `03-REFERENCE/.../references/05-database.md`, `Micro-Business-Suite/docs/MODULE_MIGRATION_RUNBOOK.md`, `Micro-Business-Suite/AGENTS.md`

### 2.3 ตาราง Core/Shared (แนวคิดและรายการสำคัญ)

#### ตารางที่ Core เป็นเจ้าของ (ห้ามโมดูลแตะตรง)
- Identity/RBAC: `users`, `groups`, `user_groups`, `group_permissions`, `activity_log`
- Tenant/License: `companies`, `subscription_events`, `company_settings`, `company_module_settings`
- Accounting/Business core: `chart_of_accounts`, `journal_entries`, `expenses`, `invoices`, `contacts`, `items` และตารางบัญชี/ธุรกิจอื่นของ Core (ดู migrations/scripts)

#### โครงสร้างสำคัญที่ canonical ระบุ (ต้อง verify live ก่อนเปลี่ยน)

**`users` (แนวทางจาก reference)**
- ฟิลด์หลัก: `id, email, password, name, role, status, company_id, group_id, created_at`
- หมายเหตุ: role/status ต้อง lowercase ตามมาตรฐาน (`superadmin|admin|user`, `active|pending|inactive`); มีฟิลด์เพิ่มด้านความปลอดภัยเช่น `password_changed_at`, `totp_*` (ต้องตรวจ live)

**`companies` (license gate กลาง)**
- ฟิลด์หลักที่เกี่ยว license: `license_key, plan_type, max_users, subscription_status, expiry_date, trial_end, last_renewed_at, price_amount, price_currency, notes, is_audit`
- ใช้เป็นแหล่ง gate สำหรับโมดูลผ่าน Core/กลไกที่กำหนด

**`subscription_events`**
- บันทึกเหตุการณ์ ISSUE/RENEW/SUSPEND/RESUME/NOTE และ payload ที่เกี่ยวข้อง (รวม `is_audit` ใน payload ตามมาตรฐาน)

**RBAC**
- `group_permissions` ควรมี unique composite `(group_id, module)` (ห้ามแยก unique เดี่ยวแบบผิด)
- สิทธิ์ superadmin ยึด `users.role='superadmin'` เป็นหลัก ไม่ใช่แค่การอยู่ group

### 2.4 Schema ของโมดูล (จาก Prisma schema จริง)

> หมายเหตุ: ด้านล่างคือ “รายการ model” ที่อ่านได้จาก `prisma/schema.prisma` ของแต่ละโมดูล ณ วันที่จัดทำ เพื่อให้เห็นโดเมนและความครอบคลุมข้อมูล; รายละเอียด field/index/constraint เต็มอยู่ในไฟล์ schema ของแต่ละโมดูล.

| โมดูล | Models (จาก `grep "^model "` ใน `prisma/schema.prisma`) |
|---|---|
| FNB | `Shop, User, Category, Product, Table, Order, OrderItem, Payment, StoreSetting, Customer, Ingredient, Recipe, RecipeItem, BridgeSyncEvent, IngredientUsage, Expense, DailyClose` |
| Hotel | `Shop, User, Category, Product, Table, Order, OrderItem, Payment, StoreSetting, Room, Booking, Housekeeping, BridgeSyncEvent` |
| Pharmacy | `Shop, User, Category, Product, Order, OrderItem, Payment, StoreSetting, Prescription, PrescriptionItem, StockBatch, StockMovement, StockNotifyLog, LabelTemplate, Patient, PatientAllergy, TemperatureLog, BridgeSyncEvent` |
| Rental | `Shop, User, Category, Product, Table, Order, OrderItem, Payment, StoreSetting, Asset, Contract, Rent, RentAuditLog, Maintenance, BridgeSyncEvent` |
| Retail | `Shop, User, Category, Product, Order, ReceiptSequence, OrderItem, Payment, StockMovement, StoreSetting, Promotion, BridgeSyncEvent` |
| Service | `Shop, User, Category, Product, StoreSetting, Booking, ServiceContract, BridgeSyncEvent, LoginRateLimit` |

**ข้อสังเกต schema ระดับสถาปัตยกรรม:**
- ทุกโมดูลมี `Shop/User/.../BridgeSyncEvent` สะท้อน pattern เดียวกัน: ข้อมูลโดเมน + tenant/shop + outbox/sync state สำหรับ Bridge.
- โมดูลมีความต่างตามโดเมน (เช่น Pharmacy มี prescription/stock batch/temperature log, Rental มี contract/rent audit, FNB มี recipe/ingredient/daily close).
- Core ไม่มี Prisma schema ในโฟลเดอร์ `prisma/` แต่มี `scripts/` และ `migrations/` จำนวนมาก (SQL-first) สำหรับ schema กลาง.

### 2.5 Core Migrations / Scripts (หลักฐานโครงสร้าง)

- Core migrations directory: `00-PRODUCTS/Micro-Business-Suite/migrations/` (มี migration SQL จำนวนมาก เช่น companies, bridge sync log/tenant scope, module links, company settings, integration, RBAC/license-related ฯลฯ)
- Core scripts directory: `00-PRODUCTS/Micro-Business-Suite/scripts/` (เช่น `bootstrap-init-db.mjs`, `backup-prod.mjs`, `smoke-test-bridge.mjs`, `guard-no-license-signing.mjs`, `verify-knowledge-sync.mjs`)
- หมายเหตุ: รายการเต็มดูจากโฟลเดอร์จริง; เอกสารนี้สรุปเพื่อ handoff ไม่ใช่การแทนที่ migration history.

### 2.6 ข้อเท็จจริง/ความเสี่ยงด้าน DB ที่ต้องแจ้งทีม Genesis

- `backup.sql` ไม่ใช่ schema live ที่เชื่อถือได้ 100% (มี discrepancy ที่บันทึกไว้) — ต้อง verify ด้วย `information_schema` และ constraint จริงก่อนเปลี่ยน.
- Production DB เป็นสภาพแวดล้อมเสี่ยงสูง: ห้ามรัน test data/write/migration โดยไม่มี approval + backup + แผน rollback.
- งานทดสอบที่เขียนข้อมูลต้องใช้ disposable DB เท่านั้น (local Docker/Neon test branch ที่อนุมัติ) ห้ามชี้ไป Neon production.
- ข้อมูล company sample ที่ owner ระบุ (id 1/2/3 ใน reference) ใช้เป็นตัวอ้างอิงทดสอบเท่านั้น ไม่ใช่หลักฐาน mapping production ของโมดูล.

---

## 3) รายละเอียดการตั้งค่าสภาพแวดล้อมระบบ (Environment Settings)

> **นโยบายความปลอดภัย:** ส่วนนี้แสดงเฉพาะ “ชื่อตัวแปร” และ “หน้าที่/ข้อควรระวัง” จาก `.env.example` และเอกสาร canonical. **ไม่แสดงค่า secret จริง**. ค่าจริงอยู่ใน `.env/.env.local` ที่เครื่อง/secret manager และมีสำรอง local ตาม `05-SECRETS/LOCATIONS.md` (ห้าม commit/แชร์).

### 3.1 กติกากลางด้าน Environment

- ห้าม commit `.env*` จริง (มีแต่ `.env.example` ใน git ได้).
- Production ต้องมี secret สำคัญครบและแข็งแรง (เช่น `LICENSE_SALT`, `SESSION_SECRET/NEXTAUTH_SECRET/AUTH_SECRET` ตามบริบทระบบ) และควร fail-fast เมื่อ config หาย.
- แยก URL สำหรับ runtime (pooled) กับ migration (direct/unpooled) โดยเฉพาะ Neon; ต้องตรวจว่า URL ชี้ environment ที่ถูกต้องก่อนรันคำสั่ง write.
- `MBS_COMPANY_ID` ใน env ใช้สำหรับ seed/bootstrap บางกรณีเท่านั้น **ห้ามใช้เป็น tenant scope ของ request runtime**.
- ห้าม AI login Vercel หรืออ่าน/คัดลอกค่า env จริงเพื่อส่งต่อ; owner ตรวจ Dashboard เอง.

### 3.2 ตาราง Environment Variables (รายโปรเจกต์)

#### A. Core — `Micro-Business-Suite/.env.example`

| ตัวแปร | กลุ่ม | หน้าที่/หมายเหตุ |
|---|---|---|
| `PRODUCT_MODE` | app mode | กำหนดโหมดผลิตภัณฑ์/behavior ระดับระบบ |
| `DATABASE_URL`, `POSTGRES_URL_UNPOOLED`, `DATABASE_URL_UNPOOLED`, `PROD_UNPOOLED_URL`, `POSTGRES_URL` | database | connection strings (runtime/migration/prod unpooled); ต้องแยกใช้ให้ถูกและไม่ hardcode |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_TOKEN_ENCRYPTION_KEY`, `NEXT_PUBLIC_GOOGLE_API_KEY` | Google integration | OAuth/API/เข้ารหัส token สำหรับฟีเจอร์ Google |
| `GMAIL_FROM`, `GMAIL_APP_PASSWORD` | email | ส่งอีเมลผ่าน Gmail/App Password |
| `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `AUTH_SECRET`, `SESSION_MAX_AGE` | auth/session | ตั้งค่า auth/session ของ Core |
| `MBS_2FA_ENCRYPTION_KEY` | security/2FA | key สำหรับเข้ารหัสข้อมูล 2FA |
| `GEMINI_API_KEY` | AI integration | key สำหรับฟีเจอร์ AI (Gemini) |
| `CRON_ENABLED`, `RECURRING_SECRET` | jobs/automation | เปิด cron และ secret สำหรับเรียก recurring jobs |
| `MIGRATE_ENDPOINT_ENABLED`, `SYSTEM_AUDIT_ENABLED` | ops flags | feature flags สำหรับ endpoint migrate/audit (ต้องควบคุมเข้ม) |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_NAME`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_ROLE` | bootstrap seed | ใช้ seed admin เริ่มต้น (เฉพาะ flow ที่ตั้งใจ) |
| `LICENSE_SALT`, `LICENSE_PUBLIC_KEY`, `MBS_LICENSE_KEY` | license | verify/consume license; Core ไม่ใช่ผู้เซ็น key ตามมาตรฐาน N1 |
| `MBS_BRIDGE_TOKEN`, `MBS_BRIDGE_TOKEN_MAP`, `MBS_ADMIN_LICENSE_TOKEN`, `MBS_HUB_URL`, `MBS_COMPANY_ID` | bridge/license integration | การเชื่อม bridge/admin license/hub และค่า company id สำหรับบริบทที่กำหนด (sync ต้องมี per-company credential หรือ tenant mapping; ไม่ใช้ค่า company id จาก request เพื่อเลือก tenant) |
| `BACKUP_ENCRYPTION_KEY` | backup | เข้ารหัส backup |
| `MBS_REGISTRATION_ALLOWED_ORIGINS`, `MBS_RUN_REGISTRATION_INTEGRATION` | registration/test | CORS/allowlist และ flag integration test registration |
| `SUPPORT_PRODUCT_KEY`, `SUPPORT_PRODUCT_NAME`, `DISCORD_WEBHOOK_URL`, `LINE_CHANNEL_ID`, `LINE_CHANNEL_SECRET`, `LINE_CHANNEL_ACCESS_TOKEN`, `SUPPORT_TOKEN_ENCRYPTION_KEY` | support/integration | ช่องทาง support (Discord/LINE) และการเข้ารหัส token |

#### B. Admin — `Micro-Business-Admin/.env.example`

| ตัวแปร | หน้าที่/หมายเหตุ |
|---|---|
| `POSTGRES_URL`, `DATABASE_URL` | DB connection ของ MBA |
| `NEXTAUTH_SECRET`, `AUTH_SECRET` | auth/session secret |
| `LICENSE_SALT`, `LICENSE_PRIVATE_KEY`, `LICENSE_PUBLIC_KEY` | วัสดุ cryptographic สำหรับระบบ license (MBA เป็น authority ฝั่งออก/ต่ออายุตามนโยบาย) |
| `MBS_CORE_URL` | URL อ้างอิง Core; โปรดระวัง log/startup เคย fail เมื่อใช้ non-https ใน production |
| `MBS_ADMIN_LICENSE_TOKEN`, `MBS_LICENSE_VERIFY_TOKEN` | token สำหรับช่องทาง license admin/verify |

#### C. โมดูลธุรกิจ ( pattern ร่วม + เฉพาะโดเมน)

| โมดูล | ตัวแปร (จาก `.env.example`) | หน้าที่หลัก |
|---|---|---|
| FNB | `SESSION_SECRET, DATABASE_URL, MBS_COMPANY_ID, MBS_SHOP_NAME, NEXT_PUBLIC_APP_URL, MBS_HUB_URL, MBS_BRIDGE_TOKEN, BLOB_READ_WRITE_TOKEN, SUPPORT_PRODUCT_NAME, DISCORD_WEBHOOK_URL` | auth/session, DB, tenant/shop context, bridge, storage blob, support |
| Hotel | `SESSION_SECRET, DATABASE_URL, MBS_COMPANY_ID, MBS_SHOP_NAME, NEXT_PUBLIC_APP_URL, MBS_HUB_URL, MBS_BRIDGE_TOKEN, SUPPORT_PRODUCT_KEY, SUPPORT_PRODUCT_NAME, DISCORD_WEBHOOK_URL` | auth/session, DB, bridge, support |
| Pharmacy | `SESSION_SECRET, DATABASE_URL, MBS_COMPANY_ID, MBS_SHOP_NAME, MBS_HUB_URL, MBS_BRIDGE_TOKEN, MBA_LICENSE_VERIFY_URL, MBS_LICENSE_VERIFY_TOKEN, SUPPORT_PRODUCT_KEY, SUPPORT_PRODUCT_NAME, DISCORD_WEBHOOK_URL, TEST_SHOP_CODE, TEST_SHOP_NAME, TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD, TEST_PHARMACIST_EMAIL, TEST_PHARMACIST_PASSWORD, TEST_CASHIER_EMAIL, TEST_CASHIER_PASSWORD` | auth/session, DB, bridge, license verify กับ MBA, support, **test credentials placeholders** (ใช้ทดสอบเท่านั้น ห้ามใช้ prod) |
| Rental | `SESSION_SECRET, MBS_COMPANY_ID, MBS_SHOP_NAME, DATABASE_URL, DIRECT_URL, NEXT_PUBLIC_APP_URL, MBS_HUB_URL, MBS_BRIDGE_TOKEN, BLOB_READ_WRITE_TOKEN, SUPPORT_PRODUCT_KEY, SUPPORT_PRODUCT_NAME, DISCORD_WEBHOOK_URL, ADMIN_EMAIL, ADMIN_PASSWORD` | auth/session, DB runtime/direct, bridge, storage, support, test/bootstrap creds |
| Retail | `SESSION_SECRET, NEXT_PUBLIC_APP_URL, DATABASE_URL, MBS_COMPANY_ID, MBS_HUB_URL, MBS_BRIDGE_TOKEN, SUPPORT_PRODUCT_KEY, SUPPORT_PRODUCT_NAME, DISCORD_WEBHOOK_URL, MBA_LICENSE_VERIFY_URL, MBS_LICENSE_VERIFY_TOKEN` | auth/session, DB, bridge, license verify กับ MBA, support |
| Service | `SESSION_SECRET, DATABASE_URL, MBS_COMPANY_ID, MBS_SHOP_NAME, EXAMPLE_USERNAME, EXAMPLE_PASSWORD, EXAMPLE_SHOP_CODE, MBS_HUB_URL, MBS_BRIDGE_TOKEN, SUPPORT_PRODUCT_KEY, SUPPORT_PRODUCT_NAME, DISCORD_WEBHOOK_URL` | auth/session, DB, bridge, support, example/test login fields |

### 3.3 Environment Topology (แนะนำสำหรับส่งมอบ)

| Environment | วัตถุประสงค์ | DB/URL policy | หมายเหตุ |
|---|---|---|---|
| Local dev | พัฒนา/ทดสอบเร็ว | ใช้ local/disposable DB หรือ branch ที่อนุมัติ; ห้ามชี้ prod | เปิดเฉพาะ flag ที่จำเป็น |
| Disposable test (Docker/Neon test branch) | integration/regression/forced-state | reset ได้, แยกจากข้อมูลจริง | ใช้กับ harness G0-4 ได้ |
| Staging/Preview (ถ้ามี) | ทดสอบ pre-prod | URL/secret แยกจาก prod; ห้าม reuse prod secret | ต้องตรวจจาก owner ก่อนอ้างว่าเป็น staging จริง |
| Production | งานจริงลูกค้า | DB/secret จริง, backup ก่อน migration, approval required | ห้าม AI deploy/login vercel/แก้ env/prod DB โดยพลการ |

### 3.4 Checklist การตั้งค่า (ไม่เปิดค่า)

- [ ] ทุกโปรเจกต์มี `.env.example` และค่า secret จริงอยู่เฉพาะ `.env/.env.local` หรือ secret manager
- [ ] `LICENSE_SALT` และ session/auth secrets ตั้งครบตามระบบที่ใช้งาน
- [ ] `MBS_HUB_URL` / `MBA_LICENSE_VERIFY_URL` / `MBS_CORE_URL` ชี้ environment ถูกต้อง (HTTPS ใน prod)
- [ ] Bridge tokens (`MBS_BRIDGE_TOKEN`, `MBS_ADMIN_LICENSE_TOKEN`, `MBS_LICENSE_VERIFY_TOKEN`) แยกตามบทบาทและหมุนเมื่อส่งมอบ
- [ ] DB URL แยก runtime/migration และไม่ชี้ผิดไป production ตอนทดสอบ
- [ ] ค่า test accounts ใน `.env.example` ใช้ได้เฉพาะ test/disposable env
- [ ] มีแผน rotate secrets หลัง handover

---

## 4) รายงานผลการทดสอบระบบ (Verification Report)

> รายงานนี้รวบรวม “หลักฐานที่มีอยู่ใน workspace” + “ขอบเขตที่ตรวจได้จากเอกสาร” ณ 2026-12-15. ไม่ใช่การยืนยันว่า production พร้อมทุกเคสโดยไม่มีข้อยกเว้น.

### 4.1 สรุปสถานะตรวจสอบ

| หมวด | สถานะ | หลักฐาน | ระดับความเชื่อมั่น |
|---|---|---|---|
| Contract schema validation (`@mbs/contracts`) | PASS (log เดิม 2026-12-04 + **รันสดซ้ำ 2026-12-15 = 22/0**) | `04-ARTIFACTS/logs-2026-12/contracts-validate.log` + Evidence Log วันนี้ | สูง (สำหรับ contract examples) |
| Local regression harness G0-4 (disposable DB) | PASS 62/62 (ตาม README 2026-12-13) | `Developer-Team/dev-queue/g0-4/README.md` | สูง (สำหรับเคสที่ครอบใน harness) |
| Local forced-state Playwright (บางกรณี/หลายโมดูล) | PASS บางชุด + มี evidence ภาพ/สคริปต์ | `Developer-Team/dev-queue/g0-4/*evidence*.png`, `run-case.py`, `playwright.*.mjs` | กลาง-สูง (ขึ้นกับเคส) |
| Deployed pre-flight sweep (อ่านอย่างเดียว) | ผ่านบางส่วน/มีข้อจำกัดบัญชีเดโม | `Developer-Team/dev-queue/g0-4/README.md` + `deployed-sweep.mjs` | กลาง (ไม่ใช่ E2E เต็ม) |
| Admin tests (local) | **PASS สด 2026-12-15 = 58/58** (`tsx --test tests/*.mts`) | Evidence Log วันนี้ | กลาง-สูง (ตามขอบเขต test ของ Admin repo) |
| Admin/MBSuite.Dev build + typecheck/lint สด (local) | **PASS (2026-12-15)** | Evidence Log วันนี้ | กลาง-สูง (local buildable) |
| 6 โมดูล typecheck+lint สด (local) | **PASS (0 errors; มี warnings บาง repo)** | Evidence Log วันนี้ | กลาง (ยังไม่รัน build/test runtime) |
| Core typecheck+lint สด (local) | **PASS typecheck / lint 0 errors (331 warnings)** | Evidence Log วันนี้ | กลาง (warning debt สูง; ไม่ได้รัน build/test ชุด DB) |
| Production DB/live schema verification | ไม่ได้รัน (ต้องอนุมัติ/ระวังสิทธิ์) | อ้างอิง playbook เท่านั้น | ไม่มีการยืนยันสด |

### 4.2 หลักฐานทดสอบที่มีอยู่ (Detailed Evidence)

#### 4.2.1 Contracts Validation
- คำสั่งที่ log ระบุ: `npm run validate` ใน `@mbs/contracts`
- ผล: `ผ่าน 22 / ล้มเหลว 0`
- ครอบคลุมตัวอย่าง: license verify request/response, link code/claim/revoke/status, order.paid, payment.received, tenant.updated (บางส่วน skip ตามสัญญา v1), และ invalid cases ที่ต้องไม่ผ่าน
- ไฟล์หลักฐาน: `04-ARTIFACTS/logs-2026-12/contracts-validate.log`
- ข้อจำกัด: เป็นการ validate ตัวอย่าง schema/contract ไม่ได้พิสูจน์ว่า runtime production ทุกแอป deploy ตรง schema เดียวกันทั้งหมด

#### 4.2.2 G0-4 Local Regression Harness (Disposable DB)
- สภาพแวดล้อม: local-only, disposable Postgres `postgres:16-alpine` ที่ `127.0.0.1:54329` (ไม่ใช่ prod)
- ผลที่รายงาน: `run-regressions.mjs` ผ่าน **62/62** (2026-12-13)
- เคสที่ README ระบุว่าครอบคลุม:
  - signup role
  - FNB order visibility
  - Retail checkout transaction/fallback
  - category-required validation
  - G0-3 read-only proxy/rbac
  - Rental modal friction
  - Core quota guard
  - Thai `license_read_only` message
- Smoke เพิ่มเติม: 6 โมดูล (FNB/Retail/Hotel/Rental/Service/Pharmacy) boot `pnpm dev` + `GET /login` = 200 (local sequential)
- ไฟล์หลักฐาน: `Developer-Team/dev-queue/g0-4/README.md`, `run-regressions.mjs`, `docker-compose.yml`

#### 4.2.3 Forced-State / Playwright Evidence (Local)
- มีสคริปต์: `playwright.smoke.mjs`, `playwright.forced-state.mjs`, `run-case.py`, `deployed-sweep.mjs`, `mock-mba.mjs`
- มีภาพหลักฐาน (ตัวอย่างชื่อไฟล์):
  - Core: `evidence-g03-core-quota-full.png`, `evidence-g03-core-expired-seat-block.png`, `evidence-g03-core-expired-gate-block.png`, `evidence-g03-core-quota-upgrade-ok.png`
  - FNB: `evidence-g03-fnb-quota-full.png`, `evidence-g03-fnb-readonly-users.png`, `evidence-g03-fnb-readonly-expired.png`, `evidence-g03-fnb-expired-label-readonly-rerun.png`
  - Retail/Hotel/Pharmacy/Service/Rental: evidence quota/read-only/expired-label หลายเคส
  - Rental F-01 load-failure: before/after hotfix screenshots
- สถานะตาม README: มีทั้งเคส PASS และบางเคสยัง `~` (partial) เช่น full click E2E ครบทุก flow ยังไม่จบ, load-failure automation ยังไม่ครบทุกแบบ
- ข้อจำกัด: forced-state ใช้ mock MBA/disposable DB เพื่อจำลองสถานะ license/quota จึงไม่เท่ากับการพิสูจน์ integration จริงกับ production MBA/Core ทุกกรณี

#### 4.2.4 Admin MCP P1.3 (Local Implementation Report)
- รายงาน: `Developer-Team/reports/MCP-P1.3-MUTATION-ADMIN-TOOLS.md`
- ขอบเขต: เฉพาะ `Micro-Business-Admin`
- ผลที่รายงานในเอกสาร: `typecheck/lint/test 56/56/build ผ่าน` + E2E บน disposable DB (`mbs_admin_e2e`, 127.0.0.1:54329)
- ข้อจำกัด: เป็นรายงานงานย่อยของ Admin/MCP ไม่ได้ครอบคลุมระบบ MBSuite ทั้งหมด

#### 4.2.5 Deployed Pre-flight Sweep (Read-only)
- สคริปต์: `Developer-Team/dev-queue/g0-4/deployed-sweep.mjs`
- ผลตาม README: login/root 200 หลายระบบ, ตรวจลิงก์/console error บางส่วนผ่าน; แต่บางระบบ (Core/Hotel) login ไม่ได้ด้วยบัญชีที่มีบันทึกไว้ในไฟล์ทดสอบ (ไม่ใช่หลักฐานว่าระบบพัง อาจเป็นเรื่อง credential/test account)
- ข้อจำกัด: ไม่ใช่ UAT เต็มรูปแบบ ไม่ใช่ load/security/DR test

### 4.3 สิ่งที่ “ยังไม่ยืนยัน” (Known Gaps / Not Verified)

- ไม่ได้รัน build/test สด “ครบทุกโปรเจกต์” ในรอบนี้; วันนี้รันสดแล้ว: Contracts validate+test, Admin test/typecheck/lint/build, MBSuite.Dev lint/build, Core typecheck/lint, 6 โมดูล typecheck/lint (ดู Evidence Log) แต่ยังไม่ได้รัน build โมดูล 6 ตัว, ไม่ได้รัน Core tests ชุดที่แตะ DB, ไม่ได้รัน E2E
- ไม่ได้ตรวจ production DB schema live ด้วย `information_schema` ในรอบนี้
- ไม่ได้ตรวจ Vercel env/config จริง, production logs จริง, หรือสถานะ deploy ล่าสุดของทุกแอป
- ไม่ได้ทำ end-to-end จริงข้ามระบบครบวงจร (สมัคร -> ได้ license จาก MBA -> โมดูล verify -> ใช้งาน -> bridge sync เข้า Core -> รายงานบัญชี) บน production
- ไม่ได้พิสูจน์คำกล่าวอ้าง “Offline สมบูรณ์ 7 ระบบ” ด้วย acceptance test จริง (sync conflict/idempotency/recovery หลังเน็ตกลับมา)
- หลักฐานบางส่วนเป็น artifact เก่า/คละช่วงเวลา ต้องดู timestamp และบริบทของแต่ละไฟล์
- โมดูล 6 ตัว (FNB/Hotel/Pharmacy/Rental/Retail/Service) ยังไม่มีสคริปต์ `test` รวมใน `package.json` (มี `test:tenant` บางส่วน) — ยืนยันจากการตรวจ 2026-12-15
- ยังไม่ได้ทำ dependency license audit แบบเต็ม (transitive + legal review) และยังไม่ครบเรื่อง asset/font/icon rights
- ยังไม่ได้ล็อกขอบเขตดีล (ทรัพย์สินที่โอน/ราคา walk-away/support/warranty) — เป็น owner decision

### 4.4 ความเสี่ยงเชิงคุณภาพที่ควรแจ้งก่อนประชุม

| ความเสี่ยง | ผลกระทบ | หลักฐาน/ที่มา | แนวทางลดความเสี่ยง |
|---|---|---|---|
| ราคาเว็บไม่ตรง billing จริง (โดยเฉพาะ Core) | ข้อพิพาทลูกค้า/ความน่าเชื่อถือ | โน้ต `จากพี่ฆังถึงฌอน.md` | ทำให้ checkout/billing ตรงราคาหรือบังคับ confirm กับทีมก่อนชำระทุกช่องทาง |
| Schema doc drift (`backup.sql` ไม่ใช่ live truth) | migration/โค้ดพังจากสมมติฐานผิด | `03-REFERENCE/.../05-database.md` | ตรวจ `information_schema` + constraints ก่อนแตะ schema เสมอ |
| บางระบบ deploy/login sweep ไม่ครบเพราะ credential ไม่พร้อม | ไม่รู้สถานะใช้งานจริงครบทุกระบบ | g0-4 README | จัด test accounts/owner-confirmed demo credentials แยกชุด preflight |
| Service bridge producer ยังไม่ครบ (ตาม contracts README) | integration กับ Core ไม่ครบเท่าช่องทางขาย | `Micro-Business-Contracts/README.md` | ระบุชัดในสัญญาว่าโมดูลไหนส่ง event อะไรได้จริง |
| Log/build artifact คละกัน (มีไฟล์ build.log ไม่ใช่ MBSuite) | ตีความหลักฐานผิด | `04-ARTIFACTS/logs-2026-12/build.log` | ทำ index หลักฐานพร้อม timestamp/โปรเจกต์/คำสั่งที่รัน |

### 4.5 Verification Playbook (ขั้นตอนตรวจมาตรฐานเมื่อได้รับอนุมัติ)

> ใช้เมื่อทีมต้องการทำ verification report รอบใหม่แบบเป็นทางการ (อ่าน/ทดสอบแบบปลอดภัยก่อน)

1. **Baseline repo state:** `git status`, `git log -1` ทุก repo ที่เกี่ยวข้อง (ไม่แตะ working changes ของคนอื่น)
2. **Schema live verify (read-only):** ตรวจ `information_schema.columns/constraints/tables` เทียบกับ migration/prisma/backup snapshot
3. **Contract verify:** รัน `@mbs/contracts` validate
4. **Per-app quality gates (local):** typecheck/lint/build/test ตามคำสั่งของแต่ละ repo
5. **Integration on disposable DB only:** reset/seed เฉพาะ local docker หรือ Neon test branch ที่อนุมัติ; ห้ามชี้ prod
6. **Bridge/license flow tests:** สมัคร/ออก key (MBA) / verify / consume / revoke / expired / quota / read-only
7. **Deployed read-only preflight:** ตรวจหน้า login, health, route สำคัญ, console errors, role-based access (โดยไม่แก้ข้อมูล)
8. **Evidence pack:** เก็บ log, screenshot, command, timestamp, commit hash, environment target
9. **Anti-drift:** อัปเดต docs ให้ตรงผลจริง และระบุสิ่งที่ยังไม่ตรวจ

### 4.6 อัปเดตวันนี้ (2026-12-15) — Discussion + Testing + Data Room

> เป้าหมายวันนี้: ปิดช่องว่าง “พร้อมขาย” ให้มากที่สุดแบบปลอดภัย (ไม่แตะ prod/ไม่ push/ไม่ deploy/ไม่เปิด secret) เพื่อรีวิว 16/12/2569 และคุย Genesis 17/12/2569

#### 4.6.1 สรุปผลคุย/ความเห็นวันนี้ (จาก `discuss.md`)

ข้อสรุปร่วมจาก ฌอน + อัล + ChatGPT + ธาร:
- **ราคาขาย IP:** ใช้เป็นกรอบเจรจาได้ แต่ยังไม่ใช่มูลค่าประเมินทางการ (ไม่มีรายได้/ฐานลูกค้าพิสูจน์). ต้องล็อกขอบเขตโอน, walk-away price, และเงื่อนไขลดราคา.
- **Billing/Pricing:** ราคาหน้าเว็บกับ checkout/billing จริงยังเสี่ยงไม่ตรง (โดยเฉพาะ Core) ต้องเลือกทางเดียว: ทำให้ตรง หรือปิด self-serve แล้วใช้ใบเสนอราคา/ยืนยันก่อนชำระทุกจุด.
- **Offline:** ลูกค้าใช้งานแบบติดตั้งที่สาขาได้จริงในเชิง deployment แต่ “รับรอง offline ครบทุกกรณี” ยังไม่มี acceptance evidence. โครงสร้างที่ตรวจพบยังเป็น cloud-first (Neon + BridgeSyncEvent) ต้องพิสูจน์ local DB/queue + sync ไม่ซ้ำ/ไม่ชน + recovery + ข้อยกเว้นออนไลน์. ระหว่างนี้พูดว่า “On-Premise ติดตั้งที่สาขาได้; offline/ความทนทานตอนเน็ตตัดอยู่ระหว่างทดสอบรับรอง”.
- **License authority/MCP:** ต้องเปิดเผยสถานะจริง (อัปเดตตรวจโค้ด 16/12: โค้ดทั้ง 6 โมดูลเรียก MBA verify ผ่าน `MBA_LICENSE_VERIFY_URL` แล้ว ไม่มี local fallback authority — เหลือยืนยัน env/runtime บน deployed ต่อโมดูล แทนคำกล่าวเดิมว่า "FNB ค้างย้าย"; MCP เป็นความสามารถฝั่ง Admin ภายใน ระดับเครื่องมือที่เปิดใช้ ไม่ใช่ MCP สำหรับลูกค้าทั่วไปแบบพร้อมขายเต็มรูปแบบ).
- **Verification/Evidence:** ต้องแยก `LOCAL/MOCK` / `DEPLOYED READ-ONLY` / `PRODUCTION VERIFIED` / `NO EVIDENCE` พร้อมวันที่ คำสั่ง commit/hash และสภาพแวดล้อม. ห้ามยกผล local ไปเป็น production.
- **Legal/Security/Handover:** ต้องมี DoD ส่งมอบ, dependency/asset/license/IP ownership review, security handover + rotate secrets หลังโอน, และขอบเขต support/defect liability.

#### 4.6.2 สิ่งที่ทำเพิ่มวันนี้ (ปลอดภัย)

ไฟล์ใหม่ที่สร้างในโฟลเดอร์ Genesis:
- `GENESIS-READINESS-CHECKLIST.md` — checklist ปิดช่องว่าง P0/P1/P2 + DoD
- `DATA-ROOM-INDEX.md` — ดัชนี data room / วิธีอ่าน / ป้ายความเชื่อถือ
- `EVIDENCE-PLAN-AND-LOG.md` — แผนเก็บหลักฐาน + log ผลรันวันนี้
- `DEPENDENCY-LICENSE-INVENTORY.md` — inventory dependency/license metadata (ไม่ใช่ legal opinion)
- `OFFLINE-PILOT-ACCEPTANCE-TEST.md` — แบบทดสอบรับรอง offline pilot (ยังไม่ผ่าน)
- `DEAL-SCOPE-TERM-SHEET-TEMPLATE.md` — แบบร่างขอบเขตดีล/สิทธิ์โอน/ราคา/walk-away/support
- `OWNER-DECISION-SHEET-2026-12-15.md` — **ร่างตัดสินใจ P0 ในฐานะตัวแทนพี่ฆัง (รอพี่ฆังอนุมัติ)**
- `GENESIS-DATA-ROOM-PACKAGE-CHECKLIST.md` — checklist ว่าชุดไหนส่งได้/ห้ามส่งอะไร

#### 4.6.3 การทดสอบ/ตรวจสอบที่รันสดวันนี้ (2026-12-15, local)

| เวลาโดยประมาณ | ระบบ | คำสั่ง | ผล | ระดับ | หมายเหตุ |
|---|---|---|---|---|---|
| วันนี้ | `Micro-Business-Contracts` | `npm run validate` / `npm test` | PASS 22/0 | LOCAL/MOCK | ตรวจ schema/examples; ไม่ใช่ production runtime |
| วันนี้ | `Micro-Business-Admin` | `pnpm test` | PASS 58/58 (fail 0) | LOCAL/MOCK | `node --import tsx --test tests/*.mts` |
| วันนี้ | `Micro-Business-Admin` | `pnpm typecheck && pnpm lint && pnpm build` | PASS | LOCAL/MOCK | Next build สำเร็จ |
| วันนี้ | `MBSuite.Dev` | `pnpm lint && pnpm build` | PASS | LOCAL/MOCK | Vite build สำเร็จ |
| วันนี้ | 6 โมดูล (FNB/Hotel/Pharmacy/Rental/Retail/Service) | `pnpm typecheck && pnpm lint` (รายโมดูล) | PASS (0 errors; มี warnings บาง repo) | LOCAL/MOCK | ยังไม่รัน build โมดูล |
| วันนี้ | `Micro-Business-Suite` (Core) | `pnpm typecheck && pnpm lint` | PASS typecheck / lint 0 errors, 331 warnings | LOCAL/MOCK | warning debt สูง; ยังไม่รัน build/test DB |

**ไม่ได้รันวันนี้ (ยังค้าง) — แก้ไขรายการนี้ 16/12:** build โมดูล 6 ตัว และ Core tests ชุด DB-safe รันสดแล้ว 15/12 ช่วงเย็น (ดู 4.7.2) จึงตัดออกจากรายการค้าง; DB schema ตรวจแบบ read-only แล้ว 15/12 (SELECT `information_schema`/`pg_enum` บน DB ที่พี่ฆังอนุมัติให้ตรวจ — ไม่ใช่ staging แยก/full parity); ที่ยังค้างจริงคือ E2E ข้ามระบบบน disposable/staging, offline pilot จริง, และ read-only preflight ที่ login ได้ครบด้วย credential ยืนยัน

#### 4.6.4 Snapshot สถานะ repo (อ้างอิง 2026-12-15)

| Repo | HEAD สั้น (ตรวจ 16/12/2569) | Working tree ตอนตรวจ | หมายเหตุ |
|---|---|---|---|
| Micro-Business-Suite | `097af8b` (2026-12-15) | สะอาด; HEAD อยู่ใน `origin/main` | commit ค่ำ 15/12 (payments admin-only + inactive session) |
| Micro-Business-Admin | `53c43b4` (2026-12-15) | สะอาด; HEAD อยู่ใน `origin/main` | รวม MCP P0/P1/P1.3 + แก้ค่ำ 15/12 |
| Micro-Business-Contracts | `390ef13` (2026-12-15) | สะอาด; HEAD อยู่ใน `origin/master` |  |
| MBSuite.Dev | `63b5013` (2026-12-04) | 🔴 dirty 7 ไฟล์ (งานราคาเว็บ: Pricing/i18n/README/price.md) | **ราคาเว็บชุดใหม่ (490/390/290/690, bundle 2,390) ยังไม่ commit** — HEAD ยังเป็นราคาเก่า |
| Micro-Business-FNB | `a73ddbc` (2026-12-15) | สะอาด; HEAD อยู่ใน `origin/master` |  |
| Micro-Business-Hotel | `4997e88` (2026-12-15) | สะอาด; HEAD อยู่ใน `origin/master` |  |
| Micro-Business-Pharmacy | `6181f7f` (2026-12-15) | สะอาด; HEAD อยู่ใน `origin/master` |  |
| Micro-Business-Rental | `7eff834` (2026-12-15) | สะอาด; HEAD อยู่ใน `origin/master` | รวม migration rent_audit_log |
| Micro-Business-Retail | `d038643` (2026-12-13) | สะอาด; HEAD อยู่ใน `origin/master` |  |
| Micro-Business-Service | `b8936f1` (2026-12-13) | สะอาด; HEAD อยู่ใน `origin/master` |  |

> Snapshot นี้เพื่อ traceability ของ evidence เท่านั้น ไม่ใช่การรับรองว่า working tree พร้อม release. (ตารางเดิม ณ 15/12 ถูกแทนที่ด้วยตารางนี้จากการตรวจ `git status`/`branch -r --contains HEAD` 16/12 — สถานะ "12/14: local ยังไม่ push" ในเอกสารรอบก่อน **superseded แล้ว**สำหรับ 9 repo)

#### 4.6.5 คำแนะนำในฐานะตัวแทนพี่ฆัง (สำหรับคุย 17/12/2569)

1. **ล็อกเป้าหมายดีลเดียวก่อนคุย:** ตามทิศทางล่าสุดของพี่ฆัง (15/12, ดู “อัปเดตปฏิบัติการ” ท้าย 4.7) คือ **ไม่ขาย IP ซื้อขาด** — ขายแบบธุรกิจ (รวมทุกโมดูล+MBA รับ subscription ต่อ) หรือขายเฉพาะโมดูล โดยแยก option เสริมเรื่องต่อยอด/support; ข้อความเดิมในข้อนี้ที่แนะนำขาย IP ซื้อขาด **superseded แล้ว** และตารางราคา IP buyout ใน `OWNER-DECISION-SHEET` D3 ห้ามยกไปเสนอจนกว่าแพ็กเกจ/ราคา 2M จะเคาะตรงกัน.
2. **ขายตามความจริงที่พิสูจน์ได้:** ขาย “ระบบ 7 โมดูล + Core + Admin + Contracts + Docs + source ที่มีหลักฐาน local บางส่วน” แต่ยังไม่ขาย “offline สมบูรณ์ 7 ระบบ / production-proven เต็มรูปแบบ”.
3. **นำ Data Room เข้าประชุม:** ใช้ `DATA-ROOM-INDEX.md` เป็นหน้าเปิด และ `EVIDENCE-PLAN-AND-LOG.md` เป็นหลักฐานสด/ค้าง.
4. **ล็อก walk-away price + scope transfer:** ใช้ `DEAL-SCOPE-TERM-SHEET-TEMPLATE.md` ให้จบก่อนคุยราคา.
5. **ปิดความเสี่ยงก่อนรับเงิน/โอนสิทธิ์:** billing message ให้ตรง, offline pilot อย่างน้อย 1 โมดูล, secret rotation plan, dependency/IP rights review, disclosure defect ที่รู้แล้ว.

**อ้างอิง:** `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/08-verification-playbook.md`, `06-guardrails.md`

### 4.7 อัปเดตเพิ่ม (2026-12-15 ช่วงเย็น) — offline checker + test สด + audit ราคา

ตามที่พี่ฆังสั่งให้ "ทำต่อ" และให้มีวิธีตรวจตอนเน็ตตัด ผมทำเพิ่มใน Genesis folder เท่านั้น **ไม่แตะโค้ดสินค้า / ไม่แตะ prod / ไม่ push / ไม่ deploy / ไม่ login Vercel**

#### 4.7.1 Python checker สำหรับใช้ offline (ตามที่พี่ฆังขอ)
- ไฟล์: `offline_readiness_check.py` (stdlib ล้วน ไม่ต้อง install อะไรเพิ่ม)
- วิธีใช้/คำสั่ง/วิธีอ่าน log เมื่อเน็ตกลับ: **`OFFLINE-CHECK-README.md`**
- คำสั่งหลัก:
  ```bash
  cd /home/neon13/workspace/services/next/MBSuite
  python3 "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py" --run-safe-commands
  ```
- ผลเขียนลงที่ `offline-check-logs/offline-check-YYYYMMDD-HHMMSS.md` + `.json`; พอออนไลน์ผมอ่านไฟล์นั้นแล้วสรุปเข้า `EVIDENCE-PLAN-AND-LOG.md`
- **ขอบเขต:** สคริปต์ตรวจโครงสร้าง/commit/script/test/build ในเครื่องเท่านั้น — **ไม่ได้พิสูจน์ว่าร้านทำงานต่อได้ตอนเน็ตตัด** (เรื่องนั้นคือ `OFFLINE-PILOT-ACCEPTANCE-TEST.md` ที่ยังไม่มีผลทดสอบ)

#### 4.7.2 ผลรันสดเพิ่ม (ทั้งหมด `LOCAL/MOCK`)
| รายการ | ผล | หลักฐาน |
|---|---|---|
| Offline script `--run-safe-commands` (รันโดยพี่ฆัง 20:32) | **21/21 คำสั่ง PASS, 0 FAIL** (10 repo) | `offline-check-logs/offline-check-20261215-203211.md/.json` |
| Offline script `--run-safe-commands --run-builds` (รันโดยพี่ฆัง 20:33, ล่าสุด) | **21/21 คำสั่ง PASS, 0 FAIL; build 9/9 PASS** (Contracts ไม่มีสคริปต์ build จึงไม่ถูกรัน — ปกติ) | `offline-check-logs/offline-check-20261215-203320.md/.json` |
| Core `npm test` (DB-safe; พอร์ต 1) | **84 pass + 53 pass, 0 fail** | `offline-check-logs/core-test-20261215.log` |
| `pnpm build` 10 repo (รันแยกก่อนหน้า) | **9 PASS**; Contracts ไม่มีสคริปต์ build (ปกติ) | `offline-check-logs/builds-20261215.summary` + `build-*.log` |
| ตรวจราคา/บิลลิงด้วยการอ่านโค้ด | พบ B-01..B-05 และจุดแข็ง B-06 | `PRICE-CONSISTENCY-AUDIT.md` |
| รวบ defect/disclosure | 19 รายการ แยก "ยืนยันวันนี้" vs "รายงานเดิม" | `DEFECT-REGISTER.md` |
| Agenda + talk track 1 หน้า | เสร็จ | `GENESIS-MEETING-AGENDA-AND-TALK-TRACK.md` |

#### 4.7.3 สาระสำคัญที่ต้องนำไปคุย 17/12
- **ราคา (อ้างอิงล่าสุด = MBSuite.Dev):** หน้าเว็บ th/en ตรงกัน (Core 490/4900, Retail 390/3900, Rental 290/2900, Pharmacy 390/3900, Hotel 690/6900, F&B 490/4900, Service 290/2900, Bundle 2390/23900) และมีข้อความ "ยืนยันราคาก่อนชำระ" + `PLAN/price.md` ระบุว่าเป็น recommended launch price/manual confirmation **แต่** ตารางราคาใน Admin ยังไม่ตรง/ขัดกันเอง (500 vs 699) และไม่มี self-serve checkout → ต้องเปิดเผย/เขียนข้อยกเว้น (ดู `PRICE-CONSISTENCY-AUDIT.md`)

### อัปเดตปฏิบัติการ (2026-12-15, รอบทำต่อหลังประชุม prep)
- `DEPLOYED READ-ONLY` root check ล่าสุดหลัง push/deploy: 9/9 ตอบสนอง (suite/admin/fnb/hotel/pharmacy/rental/retail/service = 200, mb-suite-dev = 302) — ไม่ใช่ login/flow proof.
- เตรียม `run-deployed-sweep.mjs` สำหรับ deployed login+nav preflight (ไม่พิมพ์ secret) แล้ว แต่ **ยังรันจากเครื่องนี้ไม่ได้** เพราะ env ปัจจุบันเข้า `*.mbssuite.com` ไม่ได้ (curl connection fail/000). นอกจากนี้การ login deployed จริง/สร้าง test data บน deployed ต้องผ่าน TOTP owner-auth + credential ที่ยืนยัน (Core/Hotel ยังเป็นจุดที่ sweep เดิม login ไม่ได้).
- เตรียม `offline_pilot_bot.mjs` สำหรับทดสอบ OFF แบบ browser-offline simulation บน local URL (มี log/screenshot) — ใช้พิสูจน์ failure-mode บางส่วนได้ แต่ไม่แทน offline pilot จริงบนเครื่องสาขา (ต้อง OFF-01..08).
- DB schema read-only verify (SELECT เฉพาะ information_schema/pg_enum): พบตาราง `mbs_*` ครบ, FNB `shop_type/queue_number` มีอยู่, `users.email` มี UNIQUE — ลดความเสี่ยง drift บางจุด แต่ยังไม่ใช่ staging แยก/full migration parity.
- P0 ดีล: พี่ฆังยืนยัน “ไม่ขาย IP ซื้อขาด; อยากขายโมดูล หรือขายแบบธุรกิจรวมทุกโมดูล+MBA และรับ subscription รายเดือน; ต่ำสุด 2M” แต่ยังต้องเคาะ scope/แพ็กเกจที่ราคานี้หมายถึง (รอหลัง 17/12 ตามที่สั่ง).
- **Offline:** ยัง **ไม่มี** acceptance evidence → ห้ามพูด "Offline สมบูรณ์"; ใช้ "On-Premise/Offline บางส่วน อยู่ระหว่างพิสูจน์" ตามที่อัล/ChatGPT/ธารแนะนำ
- **Defect:** S-01/S-02 (cross-company leak, IDOR) เป็นรายงาน audit 2026-12-12 **ยังไม่ได้รันยืนยันซ้ำวันนี้** → พูดตรง ๆ ว่าเป็นประเด็นที่รู้แล้วและอยู่ใน register
- **P0 ทิศทางยืนยันแล้ว แพ็กเกจยังไม่ล็อก (แก้ข้อความเดิม 16/12):** ตามข้อด้านบนและ `OWNER-DECISION-SHEET-2026-12-15.md` (พี่ฆังอนุมัติ 15/12 20:44) ทิศทางคือไม่ขาย IP ซื้อขาด + คำพูด billing/offline ตาม D4–D6; ที่ยังต้องเคาะคือแพ็กเกจที่พื้น 2M หมายถึงและ scope support — ตามคำสั่งพี่ฆังให้เคาะส่วนนี้หลัง 17/12 ห้ามนำตารางราคา IP buyout เก่า (D3) ไปเสนอโดยไม่ยืนยันใหม่

**ข้อจำกัดของ 4.7:** ทุกผลเป็น LOCAL/MOCK — ไม่ใช่ production verification และ ไม่ใช่ offline-product proof; 6 โมดูลยังไม่มีสคริปต์ `test`, ไม่มี E2E ข้ามระบบ, ไม่มี offline pilot; 331 warnings ใน Core lint ยังอยู่

### 4.8 อัปเดตตรวจโค้ดจริง (2026-12-16) — ส่วนที่แก้ข้อความเดิมในเอกสารนี้
- **Git (supersede 4.6.4):** 9 repo HEAD อยู่ใน `origin/main|master` และสะอาด (commit ชุดค่ำ 15/12 21:28–21:29); เหลือ `MBSuite.Dev` dirty 7 ไฟล์งานราคาเว็บ HEAD `63b5013` — **ราคาเว็บชุดใหม่ยังไม่ commit ห้ามอ้างว่า live/deployed**
- **รันซ้ำที่ HEAD ใหม่:** Admin `pnpm test` 58/58 PASS (`53c43b4`), Contracts validate 22/0 PASS (`390ef13`) — ระดับ LOCAL/MOCK
- **Waiter enum:** SELECT read-only `pg_enum` (DB เดียวกับรอบ 15/12) = admin/kitchen/cashier/**waiter** → drift ที่บันทึก 25/11 resolve ระดับ DB แล้ว (โค้ดมี guard ข้าม role ถ้า enum ขาดอยู่เดิม)
- **License authority (supersede ข้อความใน 4.6.1):** โค้ด 6/6 โมดูลใช้ `MBA_LICENSE_VERIFY_URL` ไม่มี local fallback — เหลือยืนยัน env/runtime บน deployed
- **S-01/S-02:** ตรวจโค้ดจุดหลักพบ company scope ครบ (dashboard/invoices/expenses หลัก) แต่พบ `createPayment` ใน Core `app/actions/vouchers.ts` อ่าน/UPDATE invoices ตาม id อย่างเดียวในช่วงที่ตรวจ → ยังต้อง runtime cross-tenant test ห้ามสรุปว่าปิดแล้ว
- **Login preflight:** โค้ด `/login` ทุกแอปที่สุ่มตรวจมี `type=email` ใน HEAD ปัจจุบัน — failure 15/12 น่าจะจาก deployed เก่ากว่า HEAD ค่ำ 15/12 หรือ selector/portal ไม่ตรง ต้อง rerun ด้วย test account ใหม่หลังยืนยัน deployed == HEAD (และผ่าน TOTP)
- **P0:** ทิศทางไม่ขาย IP อนุมัติแล้ว 15/12 20:44 (ดูอัปเดตปฏิบัติการด้านบน); แพ็กเกจ/พื้น 2M รอเคาะหลัง 17/12 ตามคำสั่งพี่ฆัง — ตารางราคา IP ใน `OWNER-DECISION-SHEET` D3 เป็นกรอบเดิมก่อนเปลี่ยนทิศ

---

## 5) ภาคผนวก ก. แหล่งข้อมูลอ้างอิง (Evidence Index)

### เอกสารประชุม/ขอบเขตงาน
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/จากพี่ฆังถึงฌอน.md` — โน้ตราคา IP/แพ็กเกจ/offline/billing
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/discuss.md` — ความเห็นเชิงวิเคราะห์สำหรับประชุม (รวมความเห็นหลายฝ่าย)
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/GENESIS-READINESS-CHECKLIST.md` — checklist ช่องว่างก่อนขาย/ส่งมอบ
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/DATA-ROOM-INDEX.md` — ดัชนี data room
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/EVIDENCE-PLAN-AND-LOG.md` — แผน/บันทึกหลักฐานทดสอบ
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/DEPENDENCY-LICENSE-INVENTORY.md` — inventory dependency/license (metadata)
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/OFFLINE-PILOT-ACCEPTANCE-TEST.md` — เกณฑ์ทดสอบ offline pilot
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/DEAL-SCOPE-TERM-SHEET-TEMPLATE.md` — แบบร่างขอบเขตดีล/Term Sheet
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/OWNER-DECISION-SHEET-2026-12-15.md` — ร่างตัดสินใจ P0 (ตัวแทนพี่ฆัง)
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/GENESIS-DATA-ROOM-PACKAGE-CHECKLIST.md` — checklist แพ็กส่งมอบ
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py` — Python checker ใช้ตอนเน็ตตัด
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/OFFLINE-CHECK-README.md` — คำสั่งรัน/วิธีอ่าน log เมื่อเน็ตกลับ
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline-check-logs/` — ผลรันจริง (.md/.json/test/build logs)
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/PRICE-CONSISTENCY-AUDIT.md` — audit ราคา/บิลลิง (อ่านโค้ด)
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/DEFECT-REGISTER.md` — ทะเบียน defect + การเปิดเผย
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/GENESIS-MEETING-AGENDA-AND-TALK-TRACK.md` — agenda + talk track 17/12

### Canonical / System Knowledge (snapshot)
- `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/01-system-map.md`
- `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/02-canonical-sources.md`
- `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/05-database.md`
- `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/06-guardrails.md`
- `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/08-verification-playbook.md`

### โครงสร้าง/นโยบายระบบ
- `MBSuite/README.md`
- `MBSuite/MANIFEST.md`
- `00-PRODUCTS/Micro-Business-Suite/AGENTS.md`
- `00-PRODUCTS/Micro-Business-Suite/docs/LICENSE_STANDARD.md`
- `00-PRODUCTS/Micro-Business-Suite/docs/MODULE_MIGRATION_RUNBOOK.md` (อ้างอิงใน reference)
- `00-PRODUCTS/Micro-Business-Contracts/README.md`

### Environment / Config (ชื่ออย่างเดียว)
- `00-PRODUCTS/Micro-Business-Admin/.env.example`
- `00-PRODUCTS/Micro-Business-Suite/.env.example`
- `00-PRODUCTS/Micro-Business-FNB/.env.example`
- `00-PRODUCTS/Micro-Business-Hotel/.env.example`
- `00-PRODUCTS/Micro-Business-Pharmacy/.env.example`
- `00-PRODUCTS/Micro-Business-Rental/.env.example`
- `00-PRODUCTS/Micro-Business-Retail/.env.example`
- `00-PRODUCTS/Micro-Business-Service/.env.example`
- `05-SECRETS/README.md`, `05-SECRETS/LOCATIONS.md` (ตำแหน่งสำรอง local — ไม่ใช่ค่า secret)

### Schema / Code Structure
- `00-PRODUCTS/Micro-Business-*/prisma/schema.prisma`
- `00-PRODUCTS/Micro-Business-Suite/migrations/`
- `00-PRODUCTS/Micro-Business-Suite/scripts/`
- `00-PRODUCTS/Micro-Business-Suite/app/api/` (โครงสร้าง endpoint)
- `00-PRODUCTS/Micro-Business-Admin/app/api/`

### Verification Evidence
- `04-ARTIFACTS/logs-2026-12/contracts-validate.log`
- `Developer-Team/dev-queue/g0-4/README.md`
- `Developer-Team/dev-queue/g0-4/run-regressions.mjs`
- `Developer-Team/dev-queue/g0-4/playwright.smoke.mjs`
- `Developer-Team/dev-queue/g0-4/playwright.forced-state.mjs`
- `Developer-Team/dev-queue/g0-4/run-case.py`
- `Developer-Team/dev-queue/g0-4/deployed-sweep.mjs`
- `Developer-Team/dev-queue/g0-4/evidence-*.png`
- `Developer-Team/reports/MCP-P1.3-MUTATION-ADMIN-TOOLS.md`

## 6) ภาคผนวก ข. ข้อมูลที่ตั้งใจไม่ใส่ (เพื่อความปลอดภัย)

- ค่า `.env` จริงทุกระบบ, password, API keys, OAuth secrets, webhook secrets, bridge tokens, license signing keys/salt จริง
- ข้อมูล connection string จริงที่มี credential
- ข้อมูลลูกค้า/ข้อมูลส่วนบุคคลจากฐานข้อมูลจริง
- session transcript/raw DB snapshot ที่อาจมีข้อมูลอ่อนไหว (มีอยู่ใน workspace แต่ไม่คัดลอกเนื้อหามาในเอกสารนี้)

## 7) ภาคผนวก ค. คำถามที่ Genesis ควรถามต่อ (เพื่อปิดดีล/ส่งมอบให้จบ)

1. เป้าหมายดีล: ซื้อขาด IP, ให้ต่อยอด, หรือร่วมลงทุน/ประเมิน?
2. ขอบเขตโอน: เฉพาะ source+docs หรือรวม brand/domain/Vercel/Neon/data/ลูกค้า?
3. ระดับหลักฐานที่ต้องการก่อนปิด: demo local, staging, หรือ production acceptance test?
4. นิยาม “Offline สมบูรณ์” ต่อโมดูล (flow ไหนต้องทำได้ตอนเน็ตหลุด) และเกณฑ์ผ่าน/ไม่ผ่าน
5. แผน handover security: หมุน secret/key ทั้งหมดเมื่อไร, ใครถือสิทธิ์ admin หลังโอน
6. แผน support/bug-fix หลังโอน (ระยะเวลา, SLA, ขอบเขต)
7. สถานะทางกฎหมายของ third-party dependencies/assets/fonts/icons/SDK ที่ใช้ในระบบ
8. ต้องการรายงาน verification รอบใหม่แบบสด (read-only + disposable DB) ก่อนส่งมอบไหม และครอบคลุมระบบใดบ้าง
