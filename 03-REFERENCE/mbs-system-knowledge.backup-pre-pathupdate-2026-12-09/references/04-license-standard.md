# 04 — License Standard v1 (Authoritative)

> แหล่งความจริง: `.../Micro-Business-Suite/docs/LICENSE_STANDARD.md` (อัปเดต 2026-11-21)
> ประกาศ **Authoritative — ห้ามตีความใหม่**; ขัดคำสั่งอื่น → **หยุดแล้วถามพี่ฆัง** (§0.2)

## Non-negotiables N1–N10

| # | กฎ |
|---|---|
| N1 | Logic ออก/verify license อยู่ที่ **Core เท่านั้น** (`lib/license.ts`) — module/micro-admin **ห้าม copy** |
| N2 | ทุก module ที่สมัครตรงต้องได้ **subscription license ทันที** — ไม่มี license = ขายไม่ได้ |
| N3 | `AUDIT` เป็น license **ประเภทแยก** — ห้ามใช้ `TRIAL`/`PROFESSIONAL` แทน |
| N4 | `AUDIT` ออกได้เฉพาะ **superadmin**; ตั้ง `companies.is_audit = true`; บันทึก `subscription_events` |
| N5 | `mode = subscription` ต้องมี `expires_at`; `mode = perpetual` ห้ามมี subscription key |
| N6 | ออก/ต่ออายุ → `trial_end = NULL`, `last_renewed_at = NOW()` เสมอ |
| N7 | ใช้ **Bridge API แบบ authenticated** — **ห้าม cross-database**, ห้ามใช้ `MBS_COMPANY_ID` scope request |
| N8 | Bridge ล้มเหลว **ห้ามบล็อก registration** → outbox/retry + แสดงสถานะใน UI |
| N9 | Production ต้องมี `LICENSE_SALT` / `SESSION_SECRET` ≥ 32 หรือ **fail fast** — ห้าม fallback/hardcode |
| N10 | AI ทำได้แค่ local commit — **ห้าม push/deploy/login Vercel/แก้ prod DB** |

## Key format (ห้ามเปลี่ยน)

```
MBS.<base64url(payload)>.<base64url(HMAC-SHA256(payloadB64, LICENSE_SALT))>
```

- verify แบบ offline ด้วย `LICENSE_SALT`; เปรียบเทียบด้วย `timingSafeEqual`
- `product = "micro-business-suite"` เสมอ
- Implementation เดียว: `Micro-Business-Suite/lib/license.ts`
  exports: `createLicenseKey`, `parseLicenseKey`, `validateLicensePayload`, `verifyLicenseKey`, `verifyConfiguredLicense`, `requireActiveLicense`, `isLicenseValid`, `nowIso`, `getSigningSalt`
- **ห้ามเขียน algorithm ใหม่ใน micro-admin**

### Payload (required ยกเว้น `expires_at`)

`product`, `mode`, `license_type`, `licensee`, `company`, `issued_at`, `max_users`, `max_transactions_per_month`, `allowed_features`
+ `expires_at` **บังคับเมื่อ subscription**

## Tier matrix (ห้ามเพิ่ม/ลดเอง — src `lib/license-packages.ts`)

| Tier | users | tx/เดือน | หมายเหตุ |
|---|---|---|---|
| `TRIAL` | 1 | 30 | 30 วัน (`trialEndFromNow()`) **ห้ามออก key** — เป็นสถานะสมัครเอง |
| `STANDARD` | 3 | 500 | **default สำหรับสมัครตรงทุก module** |
| `PROFESSIONAL` | 5 | 2000 | |
| `ENTERPRISE` | 20 | 10000 | |
| `AUDIT` | 5 | 2000 | PROFESSIONAL features + `audit_mode`; subscription เสมอ; `is_audit=true`; **ห้ามได้** `multi_company`/`api_access`/`custom_branding` |

## ที่อยู่ข้อมูล (`LICENSE_STANDARD.md` §4 — ต้อง verify live)

- `companies`: `license_key`, `plan_type`, `max_users`, `subscription_status`, `expiry_date`, `trial_end`, `last_renewed_at`, `price_amount`, `price_currency`, `notes`, **`is_audit`**
- `subscription_events`: ทุก `ISSUE/RENEW/SUSPEND/RESUME/NOTE` บันทึก `license_type`, `license_key`, `expires_at`, `payload` (JSONB — ใส่ `is_audit` ในนี้)
- Migration: `migrations/mbs_core_add_audit_license.sql` (ลงทะเบียนใน `scripts/bootstrap-init-db.mjs` แล้ว)

⚠️ `scripts/backup.sql` (snapshot เก่า) มีแค่ `id, name, plan_type, max_users, subscription_status, expiry_date, created_at, updated_at` และ **ไม่มี** `subscription_events` → คอลัมน์/ตารางข้างบนมาจาก migration ภายหลัง **ต้องเช็ค `information_schema` ก่อนใช้งานจริง**

## Endpoint ที่มีจริงใน Core (grep 2026-11-21)

| Endpoint | วิธี auth | ใช้ทำอะไร |
|---|---|---|
| `POST/GET /api/admin/customers/[id]/license` | **session superadmin** | ออก key ใหม่/ต่ออายุ — license issuance กลาง |
| `POST/GET /api/bridge/sync` | `MBS_BRIDGE_TOKEN` Bearer **หรือ** session | finance event sync (idempotent per `(company_id, idempotency_key)`) |
| `/api/bridge/link/claim\|code\|list\|revoke\|status` | service credential | core-link (module ↔ company) |

**ไม่มี** `/api/bridge/licenses/issue|renew|revoke|verify` — micro-admin เรียกอยู่เป็นเพียง code ผิด (Bridge client เก่าที่ไม่มีปลายทาง)

## module checklist (`LICENSE_STANDARD.md` §5)

- อ่าน standard ก่อนแตะโค้ด
- ถอด license enforcement ของ module ออก ใช้ Core แหล่งเดียว (เก็บแค่ env `MBS_LICENSE_KEY` placeholder)
- registration → ออก `STANDARD`/subscription ผ่าน Bridge แบบ async/outbox (ไม่ block)
- UI แสดงสถานะ + วันหมดอายุ + badge `AUDIT`
- `.env.example` มีแค่ placeholder
- migration ใช้ prefix `mbs_<module>_<what>`
- อัปเดต README/MAINTENANCE/AGENTS ให้ตรงโค้ด + รัน typecheck/lint/build

## ตรวจความสอดคล้อง (รันจริง ห้ามเดา — §7)

```bash
grep -rn "LICENSE_STANDARD.md" .../Micro-Business-*/AGENTS.md .../Micro-Business-*/README.md
grep -rln "createLicenseKey\|verifyLicenseKey\|LICENSE_PACKAGES" \
  .../Micro-Business-*/lib --include='*.ts' | grep -v Micro-Business-Suite
# ผลที่คาด: บรรทัดแรกเจอ pointer ทุก repo; บรรทัดที่สอง ไม่มีผลลัพธ์
```

## 🚨 §8.2 PRODUCT_MODE blocker (MISSING — ต้องพี่ฆังตัดสิน)

- `.env.local` = `perpetual`; `verifyLicenseKey()` **ปฏิเสธ subscription key ทันที** เมื่อ `PRODUCT_MODE=perpetual`
- ถ้า Vercel production เป็น `perpetual` → subscription license ที่ออกให้ลูกค้าสมัครตรง **verify ไม่ผ่าน** → เป้าหมายหลักของ standard ล้มเหลว
- **ห้าม AI เดาหรือเปลี่ยนเอง** → พี่ฆังตรวจ Dashboard เอง แล้วตัดสิน (เปลี่ยนเป็น subscription หรือแก้กฎ verify)
- ไม่บล็อกงานรอบนี้เพราะ **License write ถูกระงับ**

## §8.3 audit_mode

- `KNOWN_FEATURES` derive จาก `LICENSE_PACKAGES` → ได้ `audit_mode` อัตโนมัติ
- `PROTECTED_FEATURES` (`lib/license-check.ts`) เป็น hardcode map แยก → ต้องเพิ่มเองถ้าใช้ `withLicenseCheck("AUDIT_MODE")`
- ห้ามเพิ่ม feature ชื่ออื่นที่ไม่มีโค้ดรองรับ (กัน capability ปลอม)

## สถานะงาน micro-admin (revised 2026-11-21)

- **License write ระงับชั่วคราว** (พี่ฆังเลือก A): ทุก mutation ตอบ `501`; GET read-only ได้
- ไม่เขียน `UPDATE/INSERT/DELETE companies`, ไม่สร้าง `admin_license_events`
- ไม่ใช้ `MBS_BRIDGE_TOKEN` / `BRIDGE_SERVICE_KEY` ใน micro-admin
- ถ้าจะเปิดใช้งาน → ต้องเพิ่ม bridge endpoint ใน **Core (repo ที่ 9)** → แจ้ง + เอกสารผลกระทบ + อนุมัติก่อน
