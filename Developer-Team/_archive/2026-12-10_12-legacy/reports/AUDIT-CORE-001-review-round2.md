# AUDIT — CORE-001 รอบ 2 (ตรวจรับโดย ฌอน)

**วันที่:** 2026-12-10 · **ผู้ส่งงาน:** Devin · **commit:** `e2964df` (ต่อท้าย `59f032d`)
**ตัดสิน:** 🟠 **ผ่านตาม card แต่ไม่บรรลุเป้าหมาย** — งานที่สั่งทำครบและทำถูก แต่ข้ออ้าง "Core เซ็น key ไม่ได้จริง" **ยังไม่จริง**

---

## 1. สิ่งที่ผมพิสูจน์เองแล้วว่าผ่าน ✅

| # | ข้ออ้าง | ผมตรวจอย่างไร | ผล |
|---|---|---|---|
| 1 | ไม่ amend `59f032d` | `git merge-base --is-ancestor 59f032d HEAD` | ✅ ยังอยู่ใน history |
| 2 | ไม่ push | `git status -sb` → `ahead 5` | ✅ |
| 3 | ไม่แตะ DB/env/secret | `git show --stat e2964df` = 5 ไฟล์ (`_archives` ×3, guard, test) | ✅ |
| 4 | `_archives/license-cli/*.mjs` เซ็นไม่ได้ | อ่านไฟล์ทั้ง 2 — เหลือ `throw` เท่านั้น ไม่มี `createHmac`/salt/ประกอบ key | ✅ |
| 5 | guard สแกนทั้ง repo รวม `_archives` | รันเอง → "สแกน 329 ไฟล์" + อ่านโค้ด `walk()` | ✅ |
| 6 | allowlist เป็น path+เหตุผล ไม่ยกเว้นโฟลเดอร์ | อ่าน `SIGNING_ALLOWLIST` / `HMAC_ALLOWLIST` | ✅ |
| 7 | runtime test + negative fixture | `node --test` → 4/4 pass | ✅ |
| 8 | `check:license-authority` exit 0 | รันเอง | ✅ |
| 9 | `tsc --noEmit` | รันเอง | ✅ exit 0 |
| 10 | `pnpm test` | รันเอง | ✅ 37/37 |
| 11 | `pnpm lint` | รันเอง | ✅ 0 errors / **334** warnings (ไม่ใช่ 333) |
| 12 | Core ตอบ 410 | อ่าน `app/api/bridge/admin-license/route.ts:24,51` | ✅ |
| 13 | MBA ยังเป็น authority | `MBA/app/api/admin/licenses/route.ts:5` → `issueLicense` | ✅ |

**ข้อ 14 — Devin รายงานตรง:** เขาบอกเองว่า `grep createHmac` ไม่เป็นศูนย์ (18 บรรทัด) และแยกแยะว่าเป็น verify/LINE/TOTP/fixture ทั้งหมด — **ผมตรวจแล้วตรงทุกบรรทัด** ไม่มีจุดไหนเซ็น license การที่เขาปฏิเสธที่จะทำให้ grep เป็นศูนย์โดยไม่ทำลายฟีเจอร์ = **ถูกต้อง**

---

## 2. 🔴 FAIL P1 — guard กับ test ถูกหลบได้จริง (ผมพิสูจน์แล้ว)

ผมเขียน signer ที่ **ไม่ใช้คำว่า `license`, ไม่มี `MBS.${...}`** แล้ววางไว้ใน repo จริง:

```js
import crypto from "node:crypto";
const PREFIX = "MBS";
export function signKey(payloadObj) {
  const p = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const sig = crypto.createHmac("sha256", process.env.SALT).update(p).digest("base64url");
  return [PREFIX, p, sig].join(".");
}
```

ผล:

```
node scripts/guard-no-license-signing.mjs   → OK "สแกน 330 ไฟล์"  exit 0
node --test tests/license-authority.test.mjs → 4/4 pass (รวมข้อที่บอกว่า "ไม่มีโค้ดประกอบ key")
```

**แล้ว key ที่มันสร้าง ถูก Core ยอมรับจริง:**

```
verifyLicenseKey(key, "test")
→ {"valid":true,"payload":{...,"license_type":"ENTERPRISE","max_users":9999,...}}
```

### ทำไมหลบได้
| จุดอ่อน | ผล |
|---|---|
| `LICENSE_CONTEXT = /license|MBS\./i` | ถ้าไฟล์ไม่เอ่ยคำว่า license เลย → `createHmac` ไม่ถูกตรวจ |
| `SIGNING_FN = /createLicense\w*Key/` | ฟังก์ชันชื่อ `signKey`/`issue` → ไม่โดน |
| test regex `MBS\.\$\{\|"MBS."\s*\+` | ใช้ตัวแปร `PREFIX` + `join(".")` → ไม่โดน |
| negative fixture มีแบบเดียว | พิสูจน์แค่ว่า "pattern ที่ผมเขียนไว้จับได้" ไม่ใช่ "เซ็นไม่ได้" |

**แปลว่า:** guard เป็น **tripwire กัน regression** ไม่ใช่ security boundary — ซึ่งยอมรับได้ **ถ้าเขียนให้ตรง** แต่ตอนนี้ชื่อ test เขียนว่า "ไม่มีโค้ดใน repo ที่ประกอบ signed license key" ซึ่ง **อ้างเกินจริง** (overclaim)

**ต้องแก้:** เพิ่ม fixture ที่หลบได้ 2–3 แบบ (ชื่อฟังก์ชันเสรี, ไม่มีคำว่า license, ใช้ `join`) แล้วเปลี่ยนชื่อ test เป็น "guard จับ pattern ที่รู้จักได้" — หรือยกระดับไปใช้ AST

---

## 3. 🔴 FAIL P1 — Core ยัง "เซ็น key ได้" ในระดับ capability

ข้อนี้สำคัญกว่าข้อ 2 และ **ลบโค้ดเท่าไรก็ไม่หาย** เพราะ:

| ข้อเท็จจริง | หลักฐาน |
|---|---|
| Core ถือ `LICENSE_SALT` (64 ตัวอักษร) | `.env.local` (ตรวจแค่ว่ามี ไม่ได้อ่านค่า) |
| algorithm เซ็นอยู่ใน source ที่ทุกคนอ่านได้ | `lib/license.ts:52-54` `hmacSignature()` |
| HMAC = **symmetric** → กุญแจตรวจ = กุญแจเซ็น | `verifyLicenseKey(key, salt)` ใช้ salt ตัวเดียวกับที่เซ็น |

ใครก็ตามที่ถือ `.env.local` + อ่าน source ได้ → ออก key `ENTERPRISE` ได้ทันที (ผมทำแล้วในข้อ 2)

**การลบ `createLicenseKey` / ทำ CLI เป็น stub = ลบ "ปุ่ม" แต่ไม่ได้ลบ "ความสามารถ"**

### ทางแก้ที่ถูกต้อง (ต้องเป็น task แยก)
เปลี่ยนจาก symmetric HMAC → **asymmetric signature**
- MBA ถือ **private key** (Ed25519/ECDSA) → เซ็นเท่านั้น
- Core ถือ **public key** → ตรวจได้อย่างเดียว **ทางคณิตศาสตร์พิสูจน์ได้ว่าเซ็นไม่ได้**
- Core ไม่ต้องถือ secret อีกต่อไป → ตัดทั้ง capability และความเสี่ยง secret รั่ว

**ค่าใช้จ่าย:** ต้องรองรับ key เก่าที่ HMAC อยู่ (dual-verify ช่วงเปลี่ยนผ่าน) + rotate key ที่ลูกค้าถืออยู่ — เป็นงานจริง ไม่ใช่งานเล็ก

---

## 4. 🟠 P2 — เกณฑ์ใน task card ที่ผมเขียนเองผิด

card เขียนว่า "ผ่านเมื่อ `grep createHmac = 0`"
**เกณฑ์นี้ผิดตั้งแต่ต้น** — Core *ต้อง* มี `createHmac` เพื่อ verify key ที่ MBA ออก ถ้าทำให้เป็นศูนย์จริง = ลบ verify ทิ้ง = ระบบตรวจ license พัง

ต้องแก้ **เกณฑ์** ไม่ใช่แก้โค้ด → เปลี่ยนเป็น:
> ผ่านเมื่อ (ก) ไม่มีฟังก์ชันที่สร้าง key ใหม่ (ข) key ที่สร้างจากสคริปต์ใดใน repo ต้องไม่ผ่าน `verifyLicenseKey`

---

## 5. 🟠 P2 — `tmp/` มีสคริปต์ค้างที่ชี้ Production (ไม่ใช่ความผิดรอบนี้)

`tmp/` (untracked แต่ guard/lint สแกนด้วย) มีไฟล์ **วันที่ 12 พ.ย.** — เก่ากว่างานรอบนี้ ไม่ใช่ของ Devin:
```
tmp/prod-webhook-test.mjs      2026-11-12 16:17  (createHmac = LINE signature)
tmp/prod-webhook-test2.mjs     2026-11-12 16:19
tmp/prod-migrate.mjs           2026-11-12 15:45
tmp/vercel-env-add.mjs         2026-11-12 15:45
tmp/secret-gate.mjs            2026-11-12 15:04
```
ไม่มีคำว่า license → ผ่าน guard ตามกฎ (ถูกต้อง) แต่หลังเกิด incident ที่สคริปต์ dev เขียนลง Production แล้ว **ไม่ควรมีสคริปต์ `prod-*` ค้างในเครื่อง dev** — ควรลบ/ย้ายออกเป็นงานเก็บกวาดแยก

---

## 6. สรุปคำตัดสิน

| ด้าน | ผล |
|---|---|
| งานตาม card §6 (3 ข้อ) | ✅ **ผ่าน** — ทำครบ ทำถูก ไม่มีของแถมแปลก ๆ |
| วินัย (ไม่ amend / ไม่ push / ไม่แตะ secret) | ✅ **ผ่าน** |
| ความซื่อสัตย์ในการรายงาน | ✅ **ผ่าน** — จุด `createHmac ≠ 0` รายงานตรงและถูกต้อง |
| เป้าหมาย "Core เซ็น key ไม่ได้จริง" | 🔴 **ยังไม่ผ่าน** — capability ยังอยู่ ตราบที่ถือ salt เดียวกัน |

**ข้อเสนอ:** ปิด `CORE-001` ได้ในฐานะ "ปิดช่องทางในโค้ดสำเร็จ" แต่ **ห้ามประกาศว่า Core ออก license ไม่ได้แล้ว** จนกว่าจะทำ `TASK-CORE-002` (asymmetric signing) — ต้องแจ้งใน README/LICENSE_STANDARD ให้ตรง

---

## 7. หมายเหตุเอกสาร (drift ที่เจอระหว่างตรวจ)

`00-PRODUCTS/Micro-Business-Suite/AGENTS.md` ยังเขียนว่า repo กลางอยู่ที่
`/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Suite` — **path นี้ไม่มีอยู่จริงแล้ว** (จริงคือ `00-PRODUCTS/`)
ยังไม่กระทบงาน license แต่ควรแก้ในงาน docs ถัดไป (ผมยังไม่แก้เอง — ไม่ใช่งานรอบนี้)
