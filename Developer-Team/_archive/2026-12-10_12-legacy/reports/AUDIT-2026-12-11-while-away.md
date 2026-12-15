# AUDIT 2026-12-11 — งานที่เกิดระหว่าง ฌอนหมดโควต้า (10–11 ธ.ค.)

- ผู้ตรวจ: ฌอน (PM) — ตรวจด้วยการรันคำสั่งเอง ไม่เชื่อรายงาน
- ขอบเขต: commit ใหม่ใน Core `04–05` (`f3f447e`, `0f38fe9`) + งานที่ยังไม่ commit (`TAX-001` เฟส 1b)
- Repo: `00-PRODUCTS/Micro-Business-Suite` · `main` · **ahead 9** · origin = `8da9d0b`

## 0. ใครต้องอ่านส่วนไหน (สำหรับสั่งงาน)

| คน | อ่าน | เพราะอะไร |
|---|---|---|
| **พี่ฆัง** | §1–§4.2 (สรุป) | ตัดสินใจว่าจะปิดงานไหน |
| **อัล** | §1, §4.1 | Final Gate 15–16/12 ต้องรู้ว่าอะไร "โค้ดผ่านแต่ยังไม่ปิด" |
| **ธาร** | §4.1 ตาราง "ตรวจผลของ ธาร" | มี 1 ข้อที่ผมไม่เห็นด้วย (guard URL) — ต้องตอบด้วยหลักฐาน ไม่ใช่ความเห็น |
| **Flint** | §4.1 ข้อ 3 | งานปิดช่อง "backup ต้องมาก่อน ALTER" |
| **Iceman** | §3, §4.1 | งานแยก commit ผ่านแล้ว / TAX-1b ผ่าน |
| **Kiro** | §5 | ใช้เป็นบริบทตอนเขียน spec CORE-002 |
| **Seaglass / subq-savant** | ทั้งไฟล์ | ใช้แทนผมตรวจ diff ได้ตอนผมโควต้าหมด (ต้องอ้าง path:line) |

---

## 1. TASK-SAFETY-001 `f3f447e` — guard กันเขียนลง Production

| ข้อ | ผล |
|---|---|
| มี guard กลาง + ครอบสคริปต์ write 3 ตัว | ✅ `assertSafeWriteTarget` ใน `scripts/_lib/db-target-guard.mjs` |
| ไม่พิมพ์ credential | ✅ label เป็น `user@host/db` (mask) |
| test + docs | ✅ `tests/db-target-guard.test.mjs`, RUNBOOK/HANDOFF/README |
| รอบแรกมีช่อง `POSTGRES_URL` vs `DATABASE_URL` | ✅ **แก้แล้วใน worktree** (ดู §3) |

## 2. TASK-DB-001 รอบ 2 `0f38fe9` — migration-safety

- `fix_column_types.sql`: **3 ALTER / 3 ตาราง** (`expenses`, `invoices`, `payment_vouchers`) — แต่ละตัวมี `CREATE TABLE ... AS TABLE` ของตัวเองก่อน ALTER (dynamic `format(%I)`)
- rollback คืนด้วย `format_type(atttypid, atttypmod)` → `varchar(50)` ไม่กลายเป็น `varchar` ✅
- ผมรัน validator เองกับ fixture 2 ALTER ในตารางเดียว → **จับได้** (ฟ้อง `amount` ว่าไม่มี rollback ที่อ้างคอลัมน์เดียวกัน)

**ข้อสังเกตของผมต่อ audit ของธาร ข้อ 3:** ธารบอกว่า validator ต้องมี "backup ต่อ ALTER" — ผมไม่เห็นด้วยเชิงเทคนิค เพราะ `CREATE TABLE x AS TABLE t` **copies ทุกคอลัมน์** ดังนั้น 1 backup ต่อตารางก็เพียงพอ (ของจริงมี 3 ตาราง/3 backup อยู่แล้ว) — สิ่งที่ต้อง per-column คือ **rollback** ซึ่ง validator ตรวจอยู่
→ **ช่องที่ยังเหลือจริง:** validator ไม่ได้บังคับ **ลำดับ** ว่า backup ต้องถูกสร้าง *ก่อน* ALTER (P3, ไม่บล็อก)

## 3. งานที่ยังไม่ commit (11 ธ.ค. 01:45) — 🔴 ปัญหาหลัก

`git status` ของ Core **ไม่สะอาด**: 18 ไฟล์แก้ + 1 ไฟล์ใหม่ (`tests/taxPhase1b.test.ts`) และ **รวม 2 งานไว้กองเดียวกัน**

| กลุ่ม | ไฟล์ |
|---|---|
| TAX-001 1b (9 ไฟล์ตามแผน) | `lib/tax.ts`, `lib/taxAutomator.ts`, `lib/aiAudit.ts`, `lib/journaling.ts`, `app/expenses/page.tsx`, `app/quotations/*` (3), `app/system-audit/route.ts`, `components/SettingsClient.tsx`, `tests/taxPhase1b.test.ts`, `package.json`, `docs/DECISIONS.md` |
| แก้ตาม audit ธาร (SAFETY/DB) | `scripts/_lib/db-target-guard.mjs`, `scripts/apply-column-type-fix.mjs`, `scripts/bootstrap-init-db.mjs`, `scripts/print-db-target.mjs`, `tests/db-target-guard.test.mjs`, `docs/HANDOFF.md` |

### ผมรันเองแล้ว (worktree ปัจจุบัน)

```
pnpm typecheck   → exit 0
pnpm test        → mjs ผ่าน + TS 49/49 pass (รวม tests/taxPhase1b.test.ts)
hardcode scan (0.07 / 1.07 / * 7 / 107 / VAT 7%) ใน 9 ไฟล์เดิม → 0 hit
```

- guard แก้ถูก: `POSTGRES_URL || DATABASE_URL` ตรงกับ `lib/db.ts`; 2 สคริปต์ที่ต่อ `pg.Client` ส่ง `databaseUrl` เป็น `DATABASE_URL` (ตรงกับที่ใช้เชื่อมจริง) → **ปิดช่องที่ธารพบแล้ว**
- ไม่มี `.env*`, secret, DB, schema ถูกแตะ (`git status` ยืนยัน)

### ทำไมยังไม่ผ่านการตรวจรับ
1. **ไม่มี commit hash** → รีวิวแบบ diff-boundary ไม่ได้, ย้อนกลับไม่ได้, Handoff Packet ไม่มีเลข
2. **2 งานปนกัน** → ถ้า revert 1b จะพา safety fix หายไปด้วย
3. ขัดกติกา Track A "ทีละงาน (serial)" และแผน Seaglass ที่สั่งให้ทำหลัง DB-001 จบ

## 4. คำตัดสิน

| งาน | ผล |
|---|---|
| `f3f447e` SAFETY-001 | ✅ ผ่าน (หลังแก้ `POSTGRES_URL` ที่ยังไม่ commit) |
| `0f38fe9` DB-001 r2 | ✅ ผ่าน (เหลือ P3 เรื่องลำดับ backup) |
| `TAX-001` 1b | 🟠 **CODE ผ่าน, กระบวนการไม่ผ่าน** — ต้องแยกเป็น 2 commit ก่อนรับ |

**คำสั่งที่ต้องสั่ง Dev รอบถัดไป (ข้อความเดียว):**
> แยก worktree เป็น 2 commit: (1) `fix(guard): check the URL actually used (POSTGRES_URL first)` = 6 ไฟล์ scripts/tests/HANDOFF (2) `feat(tax): phase 1b profile-driven VAT at call sites` = 12 ไฟล์ TAX — ห้ามแก้โค้ดเพิ่มนอกจากที่สั่ง, ห้าม amend, ห้าม push, ส่ง hash + ผล `pnpm test`/`typecheck`/`lint` ของแต่ละ commit

## 4.1 ตรวจซ้ำหลัง Iceman แยก commit (11 ธ.ค. เย็น)

| ข้อ | ผล |
|---|---|
| `2b6e42f` = 6 ไฟล์ guard/scripts/tests/HANDOFF | ✅ ตรงตามสั่ง ไม่มีไฟล์ TAX ปน |
| `e2f76bc` = 13 ไฟล์ TAX + `tests/taxPhase1b.test.ts` | ✅ ตรงตามสั่ง ไม่มีไฟล์ guard ปน |
| ไม่ amend / history เส้นตรง | ✅ `e2f76bc^ = 2b6e42f`, `2b6e42f^ = 0f38fe9` |
| worktree | ✅ clean · `ahead 9` |
| เนื้อหาโค้ด | ✅ เหมือน tree ที่ผมตรวจผ่านก่อน commit (typecheck 0 · TS 49/49 · hardcode 0) |

**สรุป:** รับงาน TAX-1b + guard fix ได้ในระดับ "โค้ดผ่าน"

### ตรวจผลของ ธาร (review3)

| ข้อ | ธาร | ผม |
|---|---|---|
| 1. guard ตรวจ URL ไม่ตรงกับที่เชื่อม | FAIL | ❌ **ผมไม่เห็นด้วย** — 2 สคริปต์ที่ใช้ `pg.Client` ต่อด้วย `DATABASE_URL` และส่ง `databaseUrl: process.env.DATABASE_URL` เข้า guard = ตรวจ URL เดียวกับที่ใช้จริง (ผมอ่านโค้ดเองทั้ง `db-target-guard.mjs:62-68`, `bootstrap-init-db.mjs:72,81`, `apply-column-type-fix.mjs:41,50`) · ส่วน `bootstrap-seed-admin` ใช้ `lib/db` (POSTGRES_URL ก่อน) และ guard default ก็ POSTGRES_URL ก่อน = ตรงกัน |
| 2. backup ต่อตารางพอ | PASS | ✅ ตรงกัน |
| 3. validator ไม่บังคับ backup มาก่อน ALTER | FAIL | ✅ **ถูก — ผมพิสูจน์ซ้ำเองแล้ว**: fixture ที่สั่ง `ALTER` ก่อน `CREATE TABLE ... AS TABLE` → `violations = []` (ผ่านทั้งที่ผิด) |

**ต้องแก้เพิ่ม 1 งาน:** เพิ่มการตรวจ "ตำแหน่ง backup ต้องอยู่ก่อน ALTER ทุกตัว" + negative fixture ใน `tests/migration-safety.test.mjs`

## 4.2 ตรวจรายงาน Nemotron (read-only, ภาษาอังกฤษ)

ยืนยันด้วย `sed -n` ทีละบรรทัด — **ถูกทุกจุด 5/5**:
- `app/payments/new/page.tsx:59` `vatRate: 7`
- `app/invoices/new/page.tsx:87` `vatRate: 7`
- `app/invoices/edit/[id]/EditInvoiceClient.tsx:47` `vatRate: 7`
- `app/fb/page.tsx:197` ป้าย `VAT 7%`
- `app/invoices/wht50/[id]/page.tsx:49` `netAmount * 0.03`

ทั้ง 4 จุดแรกอยู่ใน **out-of-scope หลัง 17/12** ตามแผน Seaglass — ไม่ใช่ regression ของ 1b

> **อัปเดต 2026-12-11 (ปิดแล้ว):** ทั้ง 4 จุดแก้แล้วใน `TASK-TAX-004` commit `fd5e60a` — เปลี่ยนเป็นอ่าน `resolveTaxProfile(getCompanySettings())`, ค่าเริ่มต้นใช้ `resolveTaxProfile(null).vat.ratePercent`, ป้าย FNB เป็น `VAT` (ไม่มี %). หลักฐาน: `grep "vatRate: 7" app/` = 0, typecheck/lint/test ผ่าน → `Developer-Team/reports/VERIFY-2026-12-11-core003-tax004.md`

**ของแถมที่ Nemotron ไม่ได้รายงาน (ผมเจอเอง):** บรรทัดเดียวกันมี business logic แปลก
```ts
const whtAmount = data.invoice.invoice_number === "INV26-002" ? 0 : netAmount * 0.03;
```
= **ฮาร์ดโค้ดเลขใบแจ้งหนี้จริงไว้ในโค้ด production** เพื่อยกเว้น WHT (มาจาก commit `a0f5316` หรือเก่ากว่า ไม่ใช่ของงานนี้) → ต้องถามเจ้าของว่าตั้งใจไหม ถ้าใช่ต้องเปลี่ยนเป็น field ข้อมูล ไม่ใช่เลขเอกสาร

## 5. งานที่ยังค้าง (ไม่เปลี่ยนจากเดิม)

- `AUDIT-SAFETY-DB-review2` (ธาร) ยังเป็น FAIL ในเอกสาร — ต้องให้ธาร recheck บน tree ใหม่หลัง commit (ห้ามเขียนทับของเดิม)
- `CORE-001` ยังไม่ปิด: capability เซ็น license ยังอยู่ (`LICENSE_SALT` symmetric) → ต้อง `TASK-CORE-002` (ยังไม่อนุมัติ)
- UI-001 เฟส 1: 5 repo ahead 1, FNB ไม่แตะ, ยังไม่ push, ยังไม่ทำเฟส 2 (background ไม่สม่ำเสมอ 5 แบบ)
