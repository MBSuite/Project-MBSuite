# TASK-CORE-001 — ปิดการออก/ต่อ license ฝั่ง Core (ย้าย authority ไป MBA ทั้งหมด)

- ออกโดย: ฌอน (PM)
- วันที่: 2026-12-10
- คำสั่งพี่ฆัง: **"ยึดตาม AGENTS ครับ ให้ MBA จัดการเรื่อง Key ทั้งหมดจะได้ไม่ซ้ำซ้อน งานจะได้ไม่ชนกัน"** + **"ปิดฝั่ง core ตามเอกสารครับ"**
- repo: `00-PRODUCTS/Micro-Business-Suite` (Core เท่านั้น — **ห้ามแตะ MBA**)
- ระดับ: 🔴 สูง (นโยบาย/ธุรกิจ) · **ห้าม deploy/ห้ามแตะ prod DB** · commit local ได้

---

## 1. ข้อเท็จจริงที่ตรวจแล้ว (2026-12-10)

| # | ข้อ | หลักฐาน |
|---|---|---|
| 1 | นโยบายปัจจุบัน: MBA เป็นแหล่งความจริงเดียวของ license | `AGENTS.md:23-27`, `Micro-Business-Admin/lib/license-authority.ts:1-8` |
| 2 | MBA ออก/ต่อ license ด้วยโค้ดของตัวเอง (ไม่พึ่ง Core) | `MBA/app/api/admin/licenses/route.ts:5` → `issueLicense` จาก `@/lib/license-service`; `MBA/app/api/admin/licenses/[id]/renew/route.ts:3` → `renewLicense` |
| 3 | MBA ไม่ได้เรียก Core bridge จริง (bridge-client เป็นโค้ดค้าง) | `MBA/lib/bridge-client.ts:81` ชี้ `/api/bridge/admin-license` แต่ **ไม่มีไฟล์ใน `app/`/`lib/` import** — พบการอ้างถึงแค่ `MBA/tests/security.test.mts:162` |
| 4 | Core ยังออก key ได้จริง (ขัดนโยบาย) | `app/api/admin/customers/[id]/license/route.ts:30-31` (ISSUE/RENEW), `:85` `createLicenseKey(...)` |
| 5 | Core ยังมี UI ออก key | `app/admin/customers/page.tsx:92, 356-359, 426, 490, 510, 591` |
| 6 | Core ยังมี CLI ออก key | `package.json` → `license:issue`, `license:quick`; `scripts/issue-license.mjs`, `scripts/issue-license-quick.mjs` |
| 7 | Core ยังเซ็น key ใน bridge endpoint | `app/api/bridge/admin-license/route.ts:21` (`ISSUE/RENEW/REVOKE/VERIFY`), `:221` `createLicenseKey(...)` |
| 8 | เอกสารยังบอกว่า Core เป็นเจ้าของ logic | `docs/LICENSE_STANDARD.md:27` (N1) — **ขัดนโยบาย 2026-11-25** |
| 9 | มี test ที่ยืนยันCore ต้องเซ็น key | `tests/admin-license-bridge.test.mjs:30` (`assert.match(route, /createLicenseKey\(/)`) |

**ผลสรุป:** ปิดฝั่ง Core ได้ปลอดภัย เพราะ MBA ทำงานครบวงจรด้วยตัวเองแล้ว — แต่ต้องปิด 5 จุดพร้อมกัน (2 API + UI + CLI + test) ไม่ใช่ปิดแค่ route เดียว ไม่งั้นจะเหลือช่องเซ็น key อยู่

---

## 2. สิ่งที่ต้องทำ (ทำตามลำดับ)

### เฟส 1 — ปิดการเซ็น key (API)

1. `app/api/admin/customers/[id]/license/route.ts`
   - ตัด import `createLicenseKey`
   - `action` ใด ๆ ที่ไม่ใช่การอ่าน → ตอบ **410 Gone**:
     ```json
     { "success": false, "code": "LICENSE_AUTHORITY_MBA",
       "error": "การออก/ต่อ license ย้ายไปที่ Micro-Business-Admin แล้ว" }
     ```
   - คงความสามารถอ่านสถานะ license ของลูกค้าไว้ (ถ้ามี) — **ห้ามลบข้อมูล/ประวัติใน DB**
2. `app/api/bridge/admin-license/route.ts`
   - `ACTIONS` เหลือ **`VERIFY` อย่างเดียว**; `ISSUE`/`RENEW`/`REVOKE` → 410 พร้อม code เดียวกัน
   - ลบ `createLicenseKey` ออกจาก import
   - **คง `MBS_ADMIN_LICENSE_TOKEN` + `proxy.ts` เดิมไว้** (ยังใช้กับ VERIFY)
3. `lib/license.ts`
   - ลบ `createLicenseKey` (`:76`) ออกจาก public API
   - **คงไว้:** `parseLicenseKey`, `validateLicensePayload`, `verifyLicenseKey`, `verifyConfiguredLicense`, `requireActiveLicense`, `isLicenseValid`
   - ถ้า test ยังต้องสร้าง key ตัวอย่าง → ย้ายตัวเซ็นไป `tests/helpers/sign-license.mjs` (test-only)

### เฟส 2 — ปิด UI + CLI

4. `app/admin/customers/page.tsx` — เอา modal ออก key/ต่ออายุออกทั้งหมด แทนด้วย:
   - แสดงสถานะ license แบบอ่านอย่างเดียว (มี/ไม่มี/หมดอายุ)
   - ข้อความ + ลิงก์: "จัดการ license ที่ Micro-Business-Admin" (ถ้าไม่มี env ให้แสดงเป็นข้อความล้วน — **ห้าม hardcode URL จริง**)
5. ลบ `scripts/issue-license.mjs`, `scripts/issue-license-quick.mjs` และ 2 บรรทัดใน `package.json`
   - ถ้าต้องการเก็บไว้เป็นหลักฐาน ให้ย้ายไป `_archives/license-cli/` พร้อม README ว่าถูกยกเลิกเพราะนโยบาย 2026-11-25

### เฟส 3 — กันการถอยหลัง (สำคัญที่สุด)

6. เพิ่ม `scripts/guard-no-license-signing.mjs` — สแกน `app/`, `lib/`, `scripts/` แล้ว **exit 1** ถ้าพบ `createLicenseKey` หรือ `crypto.createHmac` ที่ผูกกับ license payload
   - ผูกเข้า `package.json` → `"check:license-authority": "node scripts/guard-no-license-signing.mjs"`
7. แก้ `tests/admin-license-bridge.test.mjs`
   - ลบ assertion ที่บังคับให้ route มี `createLicenseKey(`
   - เพิ่ม: route ต้องมี `"LICENSE_AUTHORITY_MBA"` และต้อง **ไม่มี** `createLicenseKey(`
   - เพิ่ม: ต้องตอบ 410 สำหรับ `ISSUE`/`RENEW`

### เฟส 4 — เอกสาร (DoD บังคับ)

8. `docs/LICENSE_STANDARD.md` — เขียน N1 ใหม่: **"MBA คือ authority; Core ตรวจสอบ/consume เท่านั้น"** + ระบุวันที่เปลี่ยน 2026-11-25 และวันบังคับใช้จริง
9. `docs/AI_BRIEF-license-standard.md` — ข้อความ copy-paste ต้องตรงกับ N1 ใหม่
10. `docs/DECISIONS.md` — เพิ่ม ADR สั้น ๆ: เหตุผล (ไม่ซ้ำซ้อน/ไม่ชนกัน) + ผลกระทบ + วันที่
11. `README.md` — ถ้ามีหัวข้อ license ให้ชี้มาที่ MBA (ห้ามลิงก์ path `00-MAIN-WEB` เก่า)
12. `Micro-Business-Admin/lib/bridge-client.ts` — **ห้ามลบ** (นอกขอบเขต repo นี้) แค่จดไว้ใน `docs/DECISIONS.md` ว่าเป็นโค้ดค้างรอตัดสิน

---

## 3. เกณฑ์ตรวจรับ (Acceptance)

```bash
# 1) ต้องไม่เหลือการเซ็น key ใน Core
grep -rn "createLicenseKey" app lib scripts --include=*.ts --include=*.tsx --include=*.mjs
# คาดหวัง: ไม่มีผลลัพธ์

# 2) guard ต้องผ่าน
pnpm check:license-authority      # exit 0

# 3) type/lint/test ต้องผ่าน
pnpm typecheck && pnpm lint && pnpm test
```

- [ ] ยิง `POST /api/admin/customers/1/license` ด้วย `{"action":"ISSUE"}` → **410** + `code: LICENSE_AUTHORITY_MBA`
- [ ] ยิง `POST /api/bridge/admin-license` ด้วย token จริง + `{"action":"VERIFY"}` → ยังทำงานเหมือนเดิม
- [ ] หน้า `/admin/customers` ไม่มีปุ่ม "ออก key"/"ต่ออายุ" แล้ว
- [ ] `pnpm license:issue` → ต้อง error ว่า script ไม่มีอยู่
- [ ] ตรวจว่า **ไม่มี** ไฟล์ใน `05-SECRETS/`, `.env*` ถูกแตะใน commit นี้

## 4. ห้ามทำ

- ห้ามแก้/ลบ license record ใน DB ทุกกรณี
- ห้ามแตะ `LICENSE_SALT` / env จริง
- ห้าม deploy / push / login Vercel
- ห้ามแก้ repo MBA ในงานนี้ (แยก task ถ้าจะเก็บ bridge-client)

## 5. ความเสี่ยง + ทางถอย

| ความเสี่ยง | ระดับ | ทางถอย |
|---|---|---|
| มี flow เก่าที่พึ่ง Core ในการออก key | 🟠 | ตรวจ `grep -rn "admin-license" --include=*.ts --include=*.tsx` ทั้ง BMSuite ก่อน merge |
| ลูกค้าเก่าที่ถือ key จาก Core | 🟢 | key format เดียวกัน (`MBS.<payload>.<hmac>`) → verify ยังใช้ได้ ไม่ต้องออกใหม่ |
| test เก่าพังเพราะตั้งใจให้พัง | 🟢 | แก้ test ตามเฟส 3 (เป็นการเปลี่ยนสัญญาที่ถูกต้อง) |
| ปิดแล้วออก key ไม่ได้เลยถ้า MBA ล่ม | 🟠 | เป็นผลที่พี่ฆังเลือกแล้ว (single authority) — บันทึกใน ADR |

**Rollback:** `git revert <commit>` — ไม่มีการเปลี่ยน schema/data จึงถอยได้ปลอดภัย 100%

---

## 6. รอบ 2 (2026-12-10) — หลังธารรีวิว FAIL 2 ข้อ

**ที่ยังไม่ผ่าน (ยืนยันด้วยการเปิดไฟล์จริง):**

| # | ปัญหา | หลักฐาน |
|---|---|---|
| 1 | ยังเซ็น license key ได้จริง | `_archives/license-cli/issue-license.mjs:138` และ `issue-license-quick.mjs:135` เรียก `crypto.createHmac("sha256", salt)` แล้วประกอบ `MBS.${payload}.${sig}` |
| 2 | guard ไม่ครอบ archive + ไม่มี runtime test | `scripts/guard-no-license-signing.mjs` สแกนแค่ `app/ lib/ scripts/`; test ที่มีเป็น source assertion ไม่ได้พิสูจน์ว่าเซ็นไม่ได้ |

**ต้องทำ (ทั้ง 2 ข้อ ห้ามเลือกทำข้อเดียว):**

1. **ทำให้ archive เซ็นไม่ได้จริง** — ใน `_archives/license-cli/*.mjs` ลบ logic ที่คำนวณ HMAC และประกอบ key ออกทั้งหมด แล้วแทนด้วย:
   - ฟังก์ชันที่ `throw new Error("License issuance moved to Micro-Business-Admin (2026-11-25)")`
   - คงโครง CLI ไว้ให้อ่านเป็นหลักฐานได้ แต่ **ห้ามมี `createHmac` / `salt` / การประกอบ `MBS.` ในไฟล์ใด ๆ**
   - อัปเดต `_archives/license-cli/README.md` ว่าถูกปิดการทำงานแล้ว
2. **ขยาย guard ให้สแกนทั้ง repo** — รวม `_archives/`, `migrations/`, `tests/`, root
   - ยกเว้นเฉพาะ `node_modules/`, `.next/`, `.git/`
   - ถ้าจำเป็นต้องมีคำว่า `createHmac` ในไฟล์อธิบาย ให้ใช้ allowlist แบบระบุ path ตรงตัว + เหตุผล (ไม่ใช่ยกเว้นทั้งโฟลเดอร์)
3. **เพิ่ม runtime regression test** `tests/license-authority.test.mjs`:
   - import ไฟล์ใน `_archives/license-cli/` แล้วยืนยันว่าเรียกแล้ว **throw** (ไม่คืน key)
   - assert ว่า `MBS.` + base64url + `.` signature **ไม่ถูกสร้าง** จากโค้ดใน repo
   - assert ว่า guard exit 0 กับ tree ปัจจุบัน และ exit 1 กับ fixture ปลอมที่มี `createHmac` (เขียน fixture ลง `os.tmpdir()`)

**เกณฑ์ผ่านรอบ 2:**

```bash
grep -rn "createHmac" --include=*.mjs --include=*.ts --include=*.tsx . | grep -v node_modules
# คาดหวัง: ไม่มีผลลัพธ์

pnpm check:license-authority   # exit 0
pnpm typecheck && pnpm lint && pnpm test   # ผ่านทั้งหมด
node --test tests/license-authority.test.mjs  # ผ่าน
git -C . status --short        # ต้องว่างหลัง commit
```

- ห้ามใช้ `git commit --amend` ทับ commit `59f032d` — ให้ commit ใหม่ต่อท้าย
- รายงานที่ `Developer-Team/reports/TASK-CORE-001-report-round2.md` + commit hash
