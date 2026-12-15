# TASK-SPLIT-2026-12-11 — แยก worktree เป็น 2 commit

- ผู้ทำ: Iceman
- วันที่: 2026-12-11
- Repo: `00-PRODUCTS/Micro-Business-Suite` (branch `main`)
- อ้างอิงคำสั่ง: `Developer-Team/EXECUTION-ORDER-2026-12-11.md` ขั้น 1
- อ้างอิง audit: `Developer-Team/reports/AUDIT-2026-12-11-while-away.md` §3
- ข้อจำกัดที่ปฏิบัติตาม: ไม่แก้โค้ดเพิ่ม, ไม่ amend commit เดิม, ไม่ push, ไม่แก้ .env/secret/DB, ไม่ squash ข้ามงาน

## ผลลัพธ์

| Commit | Hash | Message | ไฟล์ |
|---|---|---|---|
| 1 | `2b6e42f` | `fix(guard): check the URL actually used (POSTGRES_URL first)` | 6 |
| 2 | `e2f76bc` | `feat(tax): phase 1b profile-driven VAT at call sites` | 13 |

`git status` หลัง commit 2: **clean** (`nothing to commit, working tree clean`, ahead of origin/main by 9 commits)

## Commit 1 — guard fix (2b6e42f)

ไฟล์ (6):
- `scripts/_lib/db-target-guard.mjs`
- `scripts/apply-column-type-fix.mjs`
- `scripts/bootstrap-init-db.mjs`
- `scripts/print-db-target.mjs`
- `tests/db-target-guard.test.mjs`
- `docs/HANDOFF.md`

วิธีทดสอบ (เพื่อแยก state ให้ตรง commit นี้จริง): stash ไฟล์กลุ่ม TAX 12 ไฟล์ที่ modified ไว้ชั่วคราว และย้าย `tests/taxPhase1b.test.ts` (untracked, อยู่ในกลุ่ม TAX) ออกนอก worktree ชั่วคราว → รัน test/typecheck/lint บน tree ที่เหลือเฉพาะ guard 6 ไฟล์ → commit → restore stash + restore test file.

ผลรัน:
- `pnpm typecheck` → **EXIT 0** (`tsc --noEmit` ผ่าน)
- `pnpm lint` → **EXIT 0** (0 errors, 333 warnings — warnings เดิมทั้ง repo, ไม่ใช่จาก diff นี้)
- `pnpm test` → **EXIT 0**
  - mjs (`node --test tests/**/*.test.mjs`): **67 pass / 0 fail / 20 skipped** (skipped = integration tests ที่ต้องตั้ง MBS_TEST_* env)
  - ts (`tsx --test tests/taxAutomator.test.ts tests/support-line.test.ts tests/taxProfile.test.ts`): **37 pass / 0 fail** (ใช้ test script ของ HEAD ซึ่งยังไม่รวม taxPhase1b.test.ts — ตรงกับ state ของ commit 1)

## Commit 2 — TAX 1b (e2f76bc)

ไฟล์ (13):
- `app/expenses/page.tsx`
- `app/quotations/edit/[id]/EditQuotationClient.tsx`
- `app/quotations/edit/[id]/page.tsx`
- `app/quotations/new/page.tsx`
- `app/system-audit/route.ts`
- `components/SettingsClient.tsx`
- `docs/DECISIONS.md`
- `lib/aiAudit.ts`
- `lib/journaling.ts`
- `lib/tax.ts`
- `lib/taxAutomator.ts`
- `package.json`
- `tests/taxPhase1b.test.ts` (new)

ผลรัน (บน state = commit 1 + ไฟล์ TAX ทั้ง 13):
- `pnpm typecheck` → **EXIT 0** (`tsc --noEmit` ผ่าน)
- `pnpm lint` → **EXIT 0** (0 errors, 333 warnings — warnings เดิมทั้ง repo)
- `pnpm test` → **EXIT 0**
  - mjs (`node --test tests/**/*.test.mjs`): **67 pass / 0 fail / 20 skipped**
  - ts (`tsx --test tests/taxAutomator.test.ts tests/support-line.test.ts tests/taxProfile.test.ts tests/taxPhase1b.test.ts`): **49 pass / 0 fail** (รวม `TASK-TAX-001 phase 1b` 9 cases + `journal outputs` 3 cases)

## หมายเหตุความโปร่งใส

- ไม่ได้แก้เนื้อหาโค้ด/เอกสารใดใน diff — แยก staging/commit เท่านั้น
- ลำดับที่ทำ: stash TAX (12 tracked) → test/commit guard → pop stash → restore `tests/taxPhase1b.test.ts` → test/commit TAX
- ผล test ของ commit 1 ถูกเก็บจากสภาพ tree ที่เทียบเท่า commit 1 ก่อน commit; ผล test ของ commit 2 ถูกเก็บจากสภาพ tree ที่เทียบเท่า commit 2 ก่อน commit (ทั้งสองตรงกับ tree จริงของ commit นั้น ๆ)
- ไม่มีการแตะ remote / ไม่ push / ไม่ amend
