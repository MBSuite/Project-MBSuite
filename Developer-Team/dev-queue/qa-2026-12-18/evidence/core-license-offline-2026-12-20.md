# Core — offline license: สถานะ + clock-rollback guard (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง

## สถานะที่ตรวจแล้ว (ของจริง)

Core มี offline verification ครบอยู่แล้ว: `verifyLicenseKeyV2()` (Ed25519, `MBS2.<payload>.<sig>`) ใน `lib/license.ts` + `lib/license-utils.ts` (public key หลายดอกคั่นด้วย `,` เพื่อ rotate, fail-closed ถ้าไม่มี key) และถูกเรียกจาก `company-gate.ts`, `license-check.ts`, `app/api/bridge/admin-license/route.ts` ผ่าน `verifyLicenseKeyAuto()`
- test เดิมครอบ: valid / tampered / wrong key / malformed / rotation / no public key → `tests/license-authority.test.mjs`

## สิ่งที่เพิ่มวันนี้ (Core commit `ad0a0a8`)

- **Clock-rollback guard (best-effort):** `checkPayloadSemantics()` ปฏิเสธ key ที่ `issued_at` อยู่ในอนาคตเกิน tolerance 5 นาที → `reason: "clock_rollback_suspected"` พร้อมข้อความให้ตรวจนาฬิกาเครื่อง
  เหตุผล: ถ้าตั้งนาฬิกาย้อนกลับ license ที่หมดอายุจะดูยังใช้ได้; การเช็ก issued_at กันได้กรณีที่ย้อนไปก่อนวันออก key
- เพิ่ม test: เซ็น key ที่ issued_at = พรุ่งนี้ → ต้องถูกปฏิเสธด้วย reason นี้

## ผลตรวจ

```
node --test tests/license-authority.test.mjs  → 11/11 ผ่าน (เดิม 10)
npx tsc --noEmit                              → ผ่าน
```

## ยังเหลือ (ต้องการเจ้าของ/deploy)

- ตั้ง `LICENSE_PRIVATE_KEY`/`LICENSE_PUBLIC_KEY` ที่ MBA และแจก public key ให้ deployment ของแต่ละโมดูล
- กันย้อนนาฬิกาแบบสมบูรณ์ (persist `last_seen_at` ลง DB แล้วเทียบ) ยังไม่ได้ทำ — ต้องมี migration บน Neon
- โมดูลอื่น (Hotel/Rental/Retail/Service) ยัง online-only; Pharmacy ทำแล้ว (`51561e1`)
