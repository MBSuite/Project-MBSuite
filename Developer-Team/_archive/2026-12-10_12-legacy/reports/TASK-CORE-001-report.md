# TASK-CORE-001 — Report: ปิดการออก/ต่อ license ฝั่ง Core

- Repo: `00-PRODUCTS/Micro-Business-Suite` (Core เท่านั้น — ไม่แตะ MBA)
- Commit: **`59f032d`** (local, branch `main` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-10

## สรุปสิ่งที่ทำ (ครบ 4 เฟสตาม card)

### เฟส 1 — API
- `app/api/admin/customers/[id]/license/route.ts` — เหลือ POST ที่ตอบ `410` + `{success:false, code:"LICENSE_AUTHORITY_MBA", error:"การออก/ต่อ license ย้ายไปที่ Micro-Business-Admin แล้ว"}` (หลัง auth + superadmin check เหมือนเดิม); ลบ `createLicenseKey`/DB write ทั้งหมด — ไม่มีการลบข้อมูล license เดิม
- `app/api/bridge/admin-license/route.ts` — เหลือ `VERIFY` อย่างเดียว; `ISSUE`/`RENEW`/`REVOKE` → `410` + code เดียวกัน; ลบ `createLicenseKey`, `query`, `license-packages` imports และ logic เขียน DB ทั้งหมด; **คง `MBS_ADMIN_LICENSE_TOKEN` + `proxy.ts` + `getSigningSalt`/`verifyLicenseKey` ไว้**
- `lib/license.ts` — ลบ `createLicenseKey` และ `base64UrlEncode` (unused) ออก public API; คง `parseLicenseKey`, `validateLicensePayload`, `verifyLicenseKey`, `verifyConfiguredLicense`, `requireActiveLicense`, `isLicenseValid`, `getSigningSalt` ครบ; แก้ข้อความ error ใน `requireActiveLicense` ให้ชี้ไป MBA แทน script ที่ถูกยกเลิก

### เฟส 2 — UI + CLI
- `app/admin/customers/page.tsx` — ลบ `LicenseModal` + ปุ่ม "ออก key"/"ต่ออายุ" + state/import ที่เกี่ยวออกทั้งหมด; License column แสดงสถานะอ่านอย่างเดียว (มี key + วันหมดอายุ/หมดอายุแล้ว/ไม่มีวันหมดอายุ หรือ "ยังไม่มี license"); เพิ่ม banner ชี้ไป MBA — ลิงก์ `NEXT_PUBLIC_MBA_ADMIN_URL` **ถ้าตั้ง env เท่านั้น** (ไม่ hardcode URL; ไม่ได้ตั้ง → แสดงข้อความล้วน)
- `scripts/issue-license.mjs`, `scripts/issue-license-quick.mjs` → ย้ายไป `_archives/license-cli/` พร้อม README ระบุว่ายกเลิกเพราะนโยบาย 2026-11-25; ลบ `license:issue`/`license:quick` จาก `package.json`

### เฟส 3 — Guard + Test
- `scripts/guard-no-license-signing.mjs` (ใหม่) + `"check:license-authority"` ใน package.json — สแกน `app/ lib/ scripts/`; exit 1 ถ้าพบ `createLicense*Key` หรือ `createHmac` ที่ผูกกับ license นอก `lib/license.ts` (verify-only)
- `tests/admin-license-bridge.test.mjs` — ลบ assertion บังคับ `createLicenseKey(`; เพิ่ม assert `LICENSE_AUTHORITY_MBA`, ไม่มี `createLicenseKey(`, ตอบ 410 สำหรับ ISSUE/RENEW/REVOKE

### เฟส 4 — Docs
- `docs/LICENSE_STANDARD.md` — เขียน N1 ใหม่: "MBA คือ license authority เพียงผู้เดียว; Core verify/consume เท่านั้น" + วันที่นโยบาย 2026-11-25 / บังคับใช้ 2026-12-10; อัปเดต §2, §5 checklist, §7 (เพิ่มคำสั่ง guard + exclude MBA ใน grep)
- `docs/AI_BRIEF-license-standard.md` — ข้อความ copy-paste ตรง N1 ใหม่ + เพิ่ม check `pnpm check:license-authority`
- `docs/DECISIONS.md` — เพิ่ม ADR `[2026-12-10]` (เหตุผล/ผลกระทบ/ทางเลือก/rollback + บันทึก `MBA/lib/bridge-client.ts` เป็นโค้ดค้างรอตัดสิน — ไม่ได้แตะตามข้อห้าม)
- `README.md` — ส่วน Docker delivery ชี้ออก license ที่ MBA แทน script ที่ถูกยกเลิก
- อัปเดตเพิ่มเพื่อกัน drift: `docs/BRIDGE-ADMIN-LICENSE.md` (VERIFY-only + ภาคผนวกบันทึกเดิม), `docs/BACKLOG.md`, `docs/COMPETITOR-COMPARISON-MBS.md`, `.env.example` (comment license section + `NEXT_PUBLIC_MBA_ADMIN_URL`), `.opencode/skills/mbs-project` + `mbs-production`
- แก้ path `00-MAIN-WEB` เก่า → `BMSuite/00-PRODUCTS` ใน LICENSE_STANDARD/AI_BRIEF (path เก่าไม่มีจริง)

## ผลตรวจรับ

```bash
$ grep -rn "createLicenseKey" app lib scripts --include=*.ts --include=*.tsx --include=*.mjs
# ไม่มีผลลัพธ์ (exit 1) ✅

$ pnpm check:license-authority
check:license-authority OK — ไม่พบการเซ็น license ใน Core (app/ lib/ scripts/) ✅ exit 0

$ pnpm exec tsc --noEmit        # typecheck — ผ่าน (exit 0, ไม่มี error)
$ pnpm lint                     # 0 errors, 333 warnings (warnings เดิมทั้งหมด)
$ pnpm test                     # ผ่านทั้งหมด — node --test .mjs + tsx tests (29 tests pass)
```

หมายเหตุ:
- `pnpm lint` เคยมี **1 error เดิม** ที่ `lib/bridge-auth.mjs:45` (`const module`) — แก้ด้วย rename เป็น `moduleName` (return key `module` เหมือนเดิม) เพื่อให้ lint ผ่าน; ไม่เกี่ยวกับ license
- `pnpm test` ผ่าน: `tests/admin-license-bridge.test.mjs` 4/4 + ชุด .mjs อื่น + tsx 29 tests
- ไม่ได้รัน route จริงกับ token/DB (ห้ามแตะ env/DB) — ตรวจด้วย code + test assertions ตามเกณฑ์ card

## ข้อยืนยันข้อห้าม

- ไม่แตะ DB / `.env*` จริง / `05-SECRETS/` (แก้เฉพาะ `.env.example` ที่เป็นไฟล์ตัวอย่าง)
- ไม่แตะ repo MBA; ไม่ push / deploy / login Vercel
- ไม่มีการลบ license record หรือ schema ใดๆ → rollback ด้วย `git revert 59f032d` ได้ปลอดภัย

## ประเด็นค้าง (ส่งต่อ)

- `Micro-Business-Admin/lib/bridge-client.ts` ยังชี้ `/api/bridge/admin-license` สำหรับ ISSUE/RENEW/REVOKE — โค้ดค้างใน repo MBA รอ task แยก (บันทึกใน DECISIONS.md แล้ว)
- หากต้องการลิงก์ MBA ในหน้า `/admin/customers` ให้ตั้ง `NEXT_PUBLIC_MBA_ADMIN_URL` (optional, ไม่บังคับ)
