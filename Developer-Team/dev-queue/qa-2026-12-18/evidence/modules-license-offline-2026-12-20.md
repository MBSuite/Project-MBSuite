# โมดูลที่เหลือ — offline signed license key (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง
ต่อจาก FNB (2026-12-18) และ Pharmacy (commit `51561e1`)

## สิ่งที่ทำ

พอร์ตแบบเดียวกับ Pharmacy ทุก repo: `lib/license-key.mjs` + `tests/license-key.test.mjs` และ `getShopLicense()` เป็น offline-first (ตรวจ `MBS2.<payload>.<sig>` ด้วย `MBA_LICENSE_PUBLIC_KEY`; ไม่มี public key → ออนไลน์อย่างเดียว; key ผิด → ปฏิเสธ; MBA ติดต่อไม่ได้แต่ key ผ่าน → `unverified` ไม่ล็อกทั้งระบบ; MBA ออนไลน์ → ใช้คำตอบ MBA)

| repo | commit | test | tsc |
|---|---|---|---|
| Retail | `600de4f` (อัปเดต README §License ด้วย) | 9/9 ผ่าน | ผ่าน |
| Service | `07e8915` | 9/9 ผ่าน | ผ่าน |
| Hotel | `e375f4f` | 9/9 ผ่าน | ผ่าน |
| Rental | `e702154` | 9/9 ผ่าน | ผ่าน |
| Pharmacy (ก่อนหน้า) | `51561e1` | 9/9 ผ่าน | ผ่าน |

## เอกสาร

- Retail: แก้ `README.md` §License (เดิมเขียนว่า "ไม่มีตรรกะ verify เอง") + ระบุ env `MBA_LICENSE_PUBLIC_KEY`
- Service/Hotel/Rental: README ไม่มีหัวข้อ License จึงไม่มีข้อความขัดแย้งให้แก้ (บันทึกไว้ในหลักฐานนี้)

## ยังเหลือ

- MBA: ตั้ง `LICENSE_PRIVATE_KEY`/`LICENSE_PUBLIC_KEY` และออก key จริง
- แจก `MBA_LICENSE_PUBLIC_KEY` ให้ deployment ของแต่ละโมดูล
- กันย้อนนาฬิกาแบบ persist (Core ทำ issued_at guard แล้ว `ad0a0a8`; แบบ persist ต้องมี migration บน Neon)
