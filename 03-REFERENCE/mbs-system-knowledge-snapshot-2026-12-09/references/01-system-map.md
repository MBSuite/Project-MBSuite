# 01 — System Map (ตรวจ 2026-11-21)

## Base path

```
/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/
```

## Repos ทั้งหมดที่เกี่ยวข้อง

| Repo | ประเภท | Stack | `proxy.ts` | DB | ตัวตน | หมายเหตุ |
|---|---|---|---|---|---|---|
| **Micro-Business-Suite** | Core (Accounting Hub) | Next `^16.4.5`, jose `^6.2.15`, bcryptjs | ✅ | **เขียน+อ่าน `companies` เจ้าเดียว** | `session-token` | `/api/admin/customers/[id]/license` = license issuance กลาง (superadmin) |
| **Micro-Business-Contracts** | `@mbs/contracts` package | ไม่ใช่ Next | ➖ | ไม่มี | ไม่มี | contracts/docs/examples/tests เท่านั้น |
| **Micro-Business-FNB** | module ร้านอาหาร | Next `16.4.6` | ✅ | `mbs_fnb_*` (Prisma) | `session` + `SESSION_SECRET` | QR/KOT/bill merge; delivery ถูก block (external API) |
| **Micro-Business-Hotel** | module โรงแรม | Next `16.4.6` | ✅ | `mbs_hotel_*` | `session` | rooms/bookings/housekeeping |
| **Micro-Business-Pharmacy** | module ร้านยา | Next `16.4.6` | ✅ | `mbs_pharmacy_*` | `session` | **มี uncommitted changes หลายไฟล์ → ห้ามแตะ** |
| **Micro-Business-Rental** | module เช่า | Next `16.4.6` | ✅ | `mbs_rental_*` | `session` | assets/contracts/rents/maintenance |
| **Micro-Business-Retail** | module POS | Next `16.4.6` | ✅ | `mbs_retail_*` | `session` | checkout/stock/promotions |
| **Micro-Business-Service** | module บริการ | Next `16.4.6` | ✅ | `mbs_service_*` | `session` | **OpenCode ทำทั้ง UI+backend** (ไม่มี Kiro แล้ว 2026-11-21) |
| **Micro-Business-Admin** | เป้าหมายงานปัจจุบัน | Next `16.4.6`, ไม่มี jose, ไม่มี test | ❌ ยังเป็น `middleware.ts` | ยัง local-only | base64 ปลอม | ต้อง hardening ตาม plan |
| **MBSuite.Dev** (repo อื่น) | เว็บเอกสาร/โบชัว | React+Vite | ➖ | ไม่มี | ➖ | **อยู่แยก** `../MBSuite.Dev` ห้ามย้าย/ซ้อนเข้า Core |

## Deployed URLs (จาก Core AGENTS.md:74-77)

- Core (production app): `https://micro-business-suite.vercel.app/`
- MBSuite.Dev (docs/marketing): `https://mb-suite-dev-pi.vercel.app/`

## Database

- **Shared Neon**: production endpoint `ep-delicate-base-b31rx7ol`, region `ap-southeast-1`, DB `neondb`, user `neondb_owner`
- ทุกแอปใช้ DB ชุดเดียวกัน แต่ **เข้าถึงเฉพาะตาราง prefix ของตัวเอง**; เชื่อมกันด้วย API/Bridge เท่านั้น
- Core-owned shared tables (ห้าม module/micro-admin แตะ): `users`, `groups`, `user_groups`, `group_permissions`, `companies`, `subscription_events`, `company_settings`, `company_module_settings`, `activity_log`, ฯลฯ
- Module tables: `mbs_<module>_*` owned by `mbs_<module>_migrator`, app role `mbs_<module>_app`

## Owner-designated sample companies (ใช้ทดสอบได้ ไม่ต้องถามซ้ำ)

| id | name |
|---|---|
| 1 | `Your Company` |
| 2 | `innovation` |
| 3 | `บริษัท ทดสอบ จำกัด` |

⚠️ ไม่ใช่ production mapping ของ module; **ห้ามเขียน test data ลง retained/live DB** → ใช้ disposable isolated DB

## ความสัมพันธ์ระหว่าง repo (รัศมีกระทบ)

```
        [Browser]  (แต่ละแอป session ของตัวเอง — ไม่มี SSO)
             │
   ┌─────────┼──────────┬──────────┬──────────┬──────────┐
 Core      FNB       Hotel     Pharmacy   Rental    Retail   Service
   │          └──────────┴──────────┴──────────┴──────────┘
   │                  authenticated Bridge API (order.paid)
   │                  /api/bridge/sync  +  /api/bridge/link/*
   ▼
 Shared Neon DB (companies = license gate ของทุก module)

 micro-admin  ──(plan)──► อ่าน users/groups/companies แบบ read-only
                          License write ระงับ (501) — ไม่แตะ Core
```

## ผล study ที่ลดความเสี่ยงงาน micro-admin (ยืนยันแล้ว)

1. micro-admin เป็น **repo เดียว** ที่ยังใช้ `middleware.ts` → เปลี่ยนเป็น `proxy.ts` กระทบ 8 repo = 0
2. ไม่มี repo ไหน import micro-admin หรือเรียก `/api/bridge/licenses/*` → ลบ/ปิด bridge-client ปลอดภัย (มีแค่ doc cross-reference 4 จุด)
3. ไม่มี symlink / pnpm workspace ข้าม repo → build แยกกันสิ้นเชิง
4. 6 module ใช้ cookie `session`, Core ใช้ `session-token` → micro-admin ใช้ `session-token` ตาม Core ไม่ทับกัน
5. ไม่มี module ไหนอ่าน/เขียน `companies` ตรง ๆ → การระงับ license write ทำให้ไม่มีใครกระทบ

## Uncommitted work ของพี่ฆัง (ห้ามแตะ ห้าม stash/commit)

- Core: `docs/BACKLOG.md`, `lib/license-packages.ts`, `lib/license.ts`
- Pharmacy: หลายไฟล์ (`.env.example`, `.github/workflows/ci.yml`, `AGENTS.md`, `AUDIT.md`, `README.md`, `app/api/...` ฯลฯ)

## Cross-reference เอกสารที่ต้องระวัง

Core อ้าง PRD ของ micro-admin 4 จุด:
- `docs/LICENSE_STANDARD.md:9`
- `docs/BACKLOG.md:15`
- `docs/AI_BRIEF-license-standard.md:18`
- `scripts/bootstrap-init-db.mjs:29`

→ ห้ามเปลี่ยนความหมาย PRD ที่ Core อ้าง โดยไม่แจ้งพี่ฆัง + ประสานแก้ Core docs (ต้องอนุมัติแตะ repo ที่ 9)
