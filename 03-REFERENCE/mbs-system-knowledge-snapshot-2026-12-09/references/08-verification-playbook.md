# 08 — Verification Playbook (รันจริง ห้ามเดา)

## A. Baseline 8 repo (ก่อนเริ่ม / ก่อนสรุป — P0.5 → P6.6)

```bash
base=/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS
repos='Micro-Business-Suite Micro-Business-Contracts Micro-Business-FNB \
Micro-Business-Hotel Micro-Business-Pharmacy Micro-Business-Rental \
Micro-Business-Retail Micro-Business-Service'
for r in $repos; do
  echo "=== $r ==="
  git -C "$base/$r" status --short
  git -C "$base/$r" log -1 --format='%h %ad %s' --date=short
done
```

**เกณฑ์ผ่าน**: ท้ายงาน `git status` ต้อง **ตรง baseline ทุกตัว** (ยกเว้น micro-admin)
โดยเฉพาะ Core (`docs/BACKLOG.md`, `lib/license.ts`, `lib/license-packages.ts`) และ Pharmacy ต้องไม่เปลี่ยน

## B. ตรวจ canonical adherence

```bash
base=/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS

# ทุก repo ต้องอ้าง LICENSE_STANDARD
grep -rn "LICENSE_STANDARD.md" "$base"/Micro-Business-*/AGENTS.md "$base"/Micro-Business-*/README.md

# ห้ามมี module copy license logic
grep -rln "createLicenseKey\|verifyLicenseKey\|LICENSE_PACKAGES" \
  "$base"/Micro-Business-*/lib --include='*.ts' | grep -v Micro-Business-Suite
# คาด: ไม่มีผลลัพธ์

# micro-admin ต้องไม่เหลือ middleware.ts
ls "$base/Micro-Business-Admin/middleware.ts" 2>&1
grep -rn "userId = 1\|isDev\|BRIDGE_SERVICE_KEY\|rejectUnauthorized: false" \
  "$base/Micro-Business-Admin" --include='*.ts' \
  | grep -vE 'node_modules|\.next'
# คาด: ไม่มีผลลัพธ์
```

## C. ตรวจ schema live (read-only เท่านั้น — ห้ามพิมพ์ secret)

```sql
-- users
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'users' ORDER BY ordinal_position;

-- companies (ต้องมี is_audit / trial_end / last_renewed_at / license_key หรือไม่?)
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'companies' ORDER BY ordinal_position;

-- ตาราง license ที่ migration ต้องสร้าง
SELECT table_name FROM information_schema.tables
WHERE table_name IN ('subscription_events','user_recovery_codes','user_groups','group_permissions')
ORDER BY table_name;

-- constraint ของ group_permissions (composite หรือแยก?)
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint WHERE conrelid = 'group_permissions'::regclass;

-- targets ของ production (ตรวจซ้ำก่อน write ทุกครั้ง)
SELECT current_database(), inet_server_addr(), version();
```

⚠️ ใช้ **read-only connection**; ถ้าไม่แน่ใจว่า branch ไหน → **หยุด + ถามพี่ฆัง**

## D. ตรวจ env (เฉพาะชื่อตัวแปร)

```bash
grep -rhoE '^[A-Z][A-Z0-9_]*=' /path/to/.env | sort -u
# ห้าม cat .env / ห้ามพิมพ์ค่า / ห้าม copy ลงไฟล์ใด ๆ
```

## E. Typecheck / lint / build

```bash
cd <repo>
npx tsc --noEmit
npm run lint
npm run build
```

 Core ใช้ `pnpm exec tsc --noEmit`, `pnpm exec eslint`, `pnpm test`, `pnpm build` (ผลล่าสุด 2026-11-21: tsc PASS, eslint 0 errors, test 41+29 PASS, build PASS)

## F. Test เชิงลบที่ต้องมีใน micro-admin (node:test ตาม Core)

- ไม่มี session → 401 ทุก `/api/admin/*`
- session ปลอม / payload ถูกแก้ / หมดอายุ → 401
- `status = Inactive` → 401/403
- ไม่มี `can_*` → 403
- POST license แม้ superadmin → **501 + ไม่มี SQL write `companies`**
- login ผิดรหัส / rate limit → 429
- db log ไม่โชว์ `params`
- `password_changed_at` revocation (token เก่า → 401)
- 2FA user → ไม่ silent bypass

## G. curl matrix (หลัง build)

```
no cookie | forged cookie | expired cookie | low-priv user | admin | superadmin
→ /api/admin/users, /api/admin/licenses, /api/admin/permissions
คาด: 401 / 401 / 401 / 403 / 200 / 200 (license mutation = 501 ทุก role)
```

## H. Anti-Drift สุดท้าย

```bash
git -C <repo> diff --stat
git -C <repo> diff        # อ่านว่า docs ตรงโค้ด 100% หรือไม่
git status --short        # ไม่มี secret file ใหม่; ไม่มี .env ถูก track
```

เช็ค secret: `git diff | grep -iE 'password|secret|token|api[_-]?key'` → ต้องไม่มีค่าจริงหลุด

## I. สิ่งที่ห้ามทำระหว่าง verification

- ห้ามรัน `tests/integration/run.mjs` ชี้ Neon (มัน reset `mbs-integration-pg`)
- ห้าม `prisma migrate resolve` เองเมื่อ migration fail
- ห้าม login Vercel เพื่อเช็คค่า env — ให้พี่ฆังดู Dashboard เอง
- ห้าม write test data ลง retained/live DB
- ห้าม push / deploy
