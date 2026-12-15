# TASK-SAFETY-001 — กันสคริปต์เขียนลง Production โดยไม่ตั้งใจ

**ที่มา:** INCIDENT 2026-12-10 (`Developer-Team/reports/INCIDENT-2026-12-10-prod-bootstrap.md`)
**ผู้รับผิดชอบ:** Flint · **ผู้ตรวจ:** ธาร (read-only)
**Repo:** `00-PRODUCTS/Micro-Business-Suite` เท่านั้น

---

## 1. ปัญหาที่ต้องปิด

`scripts/bootstrap-init-db.mjs` โหลด `.env.local` → เจอ `DATABASE_URL` ที่ชี้ Production (`ep-delicate-base-b31rx7ol`) → รัน migration ที่มี `UPDATE`/`DELETE`/`ALTER` ลง Production ทันที ไม่มีจุดใดเตือนหรือหยุด

## 2. สิ่งที่ต้องทำ

### ชั้น 1 — guard กลาง (ต้องมีก่อน)

สร้าง `scripts/_lib/db-target-guard.mjs`:

```js
// ตัวอย่างสัญญา (ปรับได้ตามโครง repo)
export function resolveDbTarget(url)  // → { host, database, isProduction, label }
export function assertSafeWriteTarget({ allowProd = false, confirm }) // throw ถ้าไม่ผ่าน
```

กติกา:
- `isProduction` = host ขึ้นต้นด้วย `ep-delicate-base-b31rx7ol` **หรือ** `NODE_ENV=production`
- ถ้าเป็น Production → **throw ทันที** เว้นแต่ `process.env.ALLOW_PROD_WRITE === "1"` **และ** `confirm === <ชื่อ database จริง>`
- ข้อความ error ต้องบอก: host, database, วิธีเลี่ยง (ตั้ง `DATABASE_URL` เอง หรือใช้ `ALLOW_PROD_WRITE=1 CONFIRM_DB=<db>`)
- **ห้ามพิมพ์ credential / password ลง log** — mask ให้เหลือแค่ `user@host/db`

### ชั้น 2 — ต่อสายเข้าสคริปต์ที่เขียน DB

เรียก `assertSafeWriteTarget()` เป็นบรรทัดแรกก่อน `client.connect()` ใน:
- `scripts/bootstrap-init-db.mjs`
- `scripts/apply-column-type-fix.mjs`
- สคริปต์อื่นใน `scripts/` ที่มี `INSERT|UPDATE|DELETE|ALTER|CREATE|DROP` (ไล่ด้วย grep ให้ครบ แล้วระบุในรายงานว่ามีกี่ไฟล์)
- สคริปต์ read-only (`check-column-types`, `audit-*`) → ใช้ `resolveDbTarget()` แค่พิมพ์เป้าหมาย ไม่ต้องบล็อก

### ชั้น 3 — พิมพ์เป้าหมายก่อนทำทุกครั้ง

ทุกสคริปต์ที่เขียน DB ต้องพิมพ์ 1 บรรทัดก่อนเริ่ม:

```
TARGET: user@host/database  (production|non-production)
```

### ชั้น 4 — test + เอกสาร

- `tests/db-target-guard.test.mjs` — unit test ล้วน **ห้ามเชื่อม DB**:
  - URL production → throw
  - URL production + `ALLOW_PROD_WRITE=1` แต่ confirm ผิด → throw
  - URL production + `ALLOW_PROD_WRITE=1` + confirm ถูก → ผ่าน
  - URL dev/local → ผ่าน
  - assert ว่า log ที่ produced **ไม่มี** password
- เพิ่ม `package.json`: `"db:target": "node scripts/print-db-target.mjs"` (พิมพ์เป้าหมายเท่านั้น)
- อัปเดต `docs/HANDOFF.md` + `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md` + `README.md`: กฎ "รัน `pnpm db:target` ยืนยันก่อนสคริปต์ write ทุกครั้ง"

## 3. เกณฑ์ตรวจรับ

```bash
node --test tests/db-target-guard.test.mjs     # ผ่านทุกเคส
pnpm db:target                                  # พิมพ์ host/db โดยไม่มี password
pnpm typecheck && pnpm lint && pnpm test
# พิสูจน์ของจริง: DATABASE_URL=<prod URL ปลอมที่ host ตรง> node scripts/bootstrap-init-db.mjs
#   → ต้อง abort ก่อนเชื่อม DB (ห้ามมี "connected")
grep -rn "assertSafeWriteTarget" scripts/ | wc -l   # ต้องครอบทุกสคริปต์ write
```

## 4. ห้ามทำ

- **ห้ามรันสคริปต์ใด ๆ ที่เชื่อม DB จริงในงานนี้** (test ต้องเป็น unit ล้วน)
- ห้ามแก้ `.env.local` (เป็นการตัดสินใจของเจ้าของ — ดู §5)
- ห้าม `git push` / deploy / แตะ env production
- ห้ามลบสคริปต์เดิม — เติม guard เท่านั้น

## 5. งานที่เจ้าของต้องทำเอง (ไม่อยู่ใน scope Dev)

- เปลี่ยน `.env.local` ให้ชี้ DB ที่ไม่ใช่ Production สำหรับงาน dev (ต้องเลือก branch/DB เอง)
- ตัดสินใจกู้คืนข้อมูล Google Drive ของ 8 บริษัท (ทาง A/B/C ในรายงาน incident)
