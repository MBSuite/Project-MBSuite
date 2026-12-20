# Pharmacy — offline signed license key (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง
ต่อจากงาน FNB offline signed key (ดู `license-offline-signed-key-2026-12-18.md`)

## สิ่งที่ทำ (Pharmacy repo commit `51561e1`)

- พอร์ต `lib/license-key.mjs` + `tests/license-key.test.mjs` จาก FNB
- `lib/license.ts` → `getShopLicense()` เป็น offline-first: ถ้า key เป็น MBA signed key (`MBS2.<payload>.<sig>` Ed25519) ตรวจในเครื่องด้วย `MBA_LICENSE_PUBLIC_KEY` ก่อน
  - ไม่มี public key ใน deployment → กลับไปตรวจออนไลน์อย่างเดียวเหมือนเดิม
  - key ผิด/หมดอายุ/ถูกแก้ → ปฏิเสธทันที (read-only ตามนโยบาย G0-3)
  - ตรวจในเครื่องผ่าน แต่ MBA ติดต่อไม่ได้ชั่วคราว → ใช้ผลในเครื่อง (`unverified` + warning) ไม่ล็อกทั้งระบบ
  - MBA ออนไลน์ → ยังใช้คำตอบ MBA เป็นหลัก (revoke/renew ได้)
- อัปเดต `README.md` §3.10 และ `AGENTS.md` ให้ตรงว่า "ตรวจ signed key ในเครื่องได้ แต่ไม่เซ็น key เอง"

## ผลตรวจ

```
node --test tests/license-key.test.mjs  → pass 9 / fail 0
npx tsc --noEmit                       → ผ่าน (ไม่มี error)
```

## ยังเหลือ

- MBA ต้องตั้ง `LICENSE_PRIVATE_KEY`/`LICENSE_PUBLIC_KEY` และออก key จริง
- ต้องแจก public key ให้ deployment ของแต่ละโมดูล
- ยังไม่ทำ: Core standard library, Hotel/Rental/Retail/Service, การกันย้อนนาฬิกา, ทดสอบตัดเน็ตจริง
