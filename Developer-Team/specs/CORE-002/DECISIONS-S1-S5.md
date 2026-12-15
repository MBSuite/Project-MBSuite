# CORE-002 — คำตัดสินของฌอนต่อคำถาม S1–S5 (2026-12-11)

> Kiro ถาม 5 ข้อใน `specs/CORE-002/tasks.md` §"ช่องที่ยังต้องให้ ฌอนตัดสิน"
> **ไฟล์นี้คือคำตอบที่มีผล** — Dev ต้องทำตามนี้ ไม่ต้องถามซ้ำ; Kiro ต้องพับเนื้อหาเข้า `requirements.md`/`design.md`/`tasks.md`

## หลักคิดเดียวที่ใช้ตัดสินทั้ง 5 ข้อ

> **ถ้า Core ยัง "ยอมรับ" key ที่ไม่ได้มาจาก public key ของเรา = ความสามารถในการออก license ยังอยู่** → ต้อง **fail closed** ทุกกรณี

| ข้อ | คำตัดสิน | เหตุผล / เงื่อนไข |
|---|---|---|
| **S1** หลัง 2c เจอ v1 key | **ปฏิเสธแบบสุภาพ ไม่ throw** — คืน `{ valid:false, reason:"unsupported_key_version" }` + log 1 บรรทัด (ห้าม log key/payload) · UI แสดง "license ต้องอัปเดต" | ลูกค้าเก่าต้องเห็นข้อความ ไม่ใช่หน้าเว็บพัง · แต่ **ห้าม fallback ไปตรวจ HMAC** แม้แต่กรณีเดียว — ถ้า fallback ได้ = 2c ไม่จบ |
| **S2** key เซ็นด้วย private key ที่ไม่ตรง public key | **reject ทันที** `reason:"signature_mismatch"` + log 1 บรรทัด (ระบุ key id/last 8 ตัวของลายเซ็น ไม่ใช่ key material) | public key ไม่ตรง = ไม่ได้ออกโดย authority ของเรา · "รับพร้อม warn" = รับ key ปลอม |
| **S3** `LICENSE_HMAC_ACCEPT_UNTIL` | **ห้ามมี default ในโค้ด** — ไม่ตั้ง env = **ปฏิเสธ v1 ทั้งหมด (fail closed)** · วันที่ต้องมาจากพี่ฆังเท่านั้น และตั้งได้หลังลูกค้าทุกรายได้ v2 แล้ว | default ที่แปลว่า "รับตลอดไป" คือช่องที่ทำให้ 2c ไม่มีวันจบ · แนะนำ buffer 90 วันหลังออก v2 ครบ |
| **S4** revert หลัง 2c | **`pnpm check:license-authority` ต้อง FAIL** หลัง revert (เพราะโค้ดกลับไปมี HMAC verify) — นี่คือพฤติกรรมที่ถูก ไม่ใช่บั๊ก | เป้าหมาย guard คือ "ตรวจจับการถอยกลับ" ไม่ใช่ "exit 0 ทุกกรณี" · public key ใน env ไม่ใช่ secret จึงคงไว้ได้ และการ revert ไม่ได้คืน private key |
| **S5** test สแกนทั้ง repo | **ต้องมี และต้องรันใน `pnpm test`** — ขยาย `scripts/guard-no-license-signing.mjs` ให้จับ `createHmac(` · `createPrivateKey(` · `crypto.sign(` · `.sign(` ที่ผูกกับ license แล้วเรียกจาก test | CORE-001 พิสูจน์แล้วว่า guard แบบสแกนชื่อไฟล์หลบได้ → ต้องสแกน **พฤติกรรม** และต้องอยู่ใน CI ไม่ใช่สั่งมือ |

## สิ่งที่ Kiro ต้องแก้ใน spec (Nemotron พบ, ฌอนยืนยันแล้ว)

| จุด | ที่เขียนไว้ | ของจริง |
|---|---|---|
| `requirements.md:4` | `lib/license.ts:52` อ้าง 3 ฟังก์ชัน | `getSigningSalt` อยู่ 38 · `hmacSignature` อยู่ 52 · `verifyLicenseKey` อยู่ 145 |
| `design.md:4,14-18` | `lib/license.ts:1-269` | ไฟล์มี **213 บรรทัด** (`wc -l` = 213) |

> กฎที่ต้องยึด: อ้าง `path:line` ต้องชี้บรรทัดที่โค้ดนั้นอยู่จริง — ถ้าไม่แน่ใจให้เขียน "ไม่พบใน repo"

## สิ่งที่ยังคงเดิม (ไม่เปลี่ยนจาก task card)

- Core ถือ **public key เท่านั้น** · MBA ถือ private key · รูปแบบ `MBS2.<payload_b64url>.<sig_b64url>`
- เฟส 2a / 2b / 2c แยกกัน ห้ามข้าม · ห้ามออก key v2 ให้ลูกค้าจริงในเฟส 2b
- ฌอนเป็นเจ้าของเกณฑ์ตรวจรับ §6 — Kiro เขียน spec, Dev ทำ, ฌอนตัดสิน
