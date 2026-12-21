# เหตุการณ์และบันทึก: .env.local หาย → rotate license key (2026-12-21)

เจ้าของ: พี่ฆัง · ผู้ทำ: SubQ Savant (opencode)

## สรุปเหตุการณ์
1. ระหว่างทดสอบ Stripe ผมย้าย `Micro-Business-Suite/.env.local` ไปพักที่ `/tmp` (เพื่อไม่ให้ dev server ชี้ production) แต่เครื่องรีสตาร์ทและ `/tmp` ถูกล้าง → ไฟล์หาย
2. สำเนาใน SSD เก่า 3 สัปดาห์ → ค่าใหม่หาย และ `LICENSE_PUBLIC_KEY` เดิมหายไปด้วย (ค้นทั้งเครื่องไม่พบสำเนา)
3. เจ้าของอนุมัติ rotate คีย์ license ใหม่

## การแก้ไข
- สร้างคู่คีย์ Ed25519 ใหม่: public → Core + 6 โมดูล (Vercel), private → MBA (Vercel)
- ออก license Core ใหม่ (subscription, หมดอายุ 2027-12-31) ตรวจลายเซ็นก่อน deploy
- `.env.local` กู้จาก SSD + เติมค่าที่หาได้: DATABASE_URL จาก `.env` ของ Admin/Pharmacy (ทดสอบเชื่อมต่อแล้ว), NEON_AUTH_* จาก Neon MCP (JWKS สาธารณะ), MBS_LICENSE_VERIFY_TOKEN จาก env โมดูล
- ลบ `MBS_BRIDGE_TOKEN` ออกจาก Rental/Hotel/Pharmacy และ redeploy (ใช้คีย์ต่อร้านแทน)

## ปัญหาที่เจอระหว่างทาง
- Core production 500: `PRODUCT_MODE=subscription` แต่ license แรกเป็น perpetual → ออก license แบบมีวันหมดอายุใหม่ → กลับมา 200
- ตั้ง `MBS_LICENSE_KEY` ไม่ได้ด้วย `vercel env rm` (ชื่อซ้ำหลาย target) → ใช้ Vercel REST API ลบรายการ production

## การยืนยัน
- `https://micro-business-suite.vercel.app/` `/login` `/terms` `/api/health` = **200**
- ทุกโมดูล `/login` = **200** หลัง redeploy
- ทุกแอปมี `LICENSE_PUBLIC_KEY` (ตรวจผ่าน Vercel API) และ license ใหม่ที่โมดูล

## เก็บคีย์
- `~/.config/opencode/secrets/mbsuite-license-keys-20261221.env` (private+public)
- `~/.config/opencode/secrets/core-license-20261221.txt` (license Core)
- สิทธิ์ 600 · **ต้อง backup** (และอย่าเก็บใน /tmp)

## บทเรียน
- ห้ามย้ายไฟล์ env ไป `/tmp` — ใช้ override เฉพาะ process หรือย้ายชั่วคราวแล้วคืนทันทีในคำสั่งเดียว
- ควรมี backup `.env.local` ของทุกแอปในที่ถาวร
