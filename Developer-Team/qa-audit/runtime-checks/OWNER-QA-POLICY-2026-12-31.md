# Owner Q&A — Policy/Runtime (2026-12-31)

บันทึกคำถาม-คำตอบเพื่อให้ทีม/AI ทำงานตรงกัน (อ้างอิงคำตอบพี่ฆัง)

## Q1: อนุญาตใคร? ใครอนุญาต? อนุญาตทำอะไร?
- ผู้อนุมัตินโยบาย: **พี่ฆัง (เจ้าของระบบ)**
- กลุ่มที่ต้องกำหนดสิทธิ์:
  1. **ผู้ใช้ในเว็บ/แอป** — ดู TEST-DATA-MASTER.md ข้อ 4 (U01-U20 + N01-N05) กำหนดบริบท+สิทธิ์ชัดเจนแล้ว
  2. **Vercel/Deploy** — พี่ฆังคนเดียวเท่านั้น; AI เข้าได้เฉพาะเมื่อพี่ฆังสั่ง + TOTP
  3. **Preview/Test** — จำกัดเฉพาะทีม ไม่เปิดสาธารณะ (เมื่อมีข้อมูล/หน้าภายใน)

## Q2: ใช้โดเมนไหน? มีโดเมนอะไรบ้าง?
โดเมน Production (มีแค่นี้):
1. https://micro-business-suite.vercel.app
2. https://micro-business-admin.vercel.app
3. https://micro-business-fnb.vercel.app
4. https://micro-business-retail.vercel.app
5. https://micro-business-service.vercel.app
6. https://micro-business-rental.vercel.app
7. https://micro-business-hotel.vercel.app
8. https://micro-business-pharmacy.vercel.app

## Q3: ช่องทางแจ้งเตือนไหน?
- Discord (`DISCORD_WEBHOOK_URL`) — DEV TO DEV
- LINE (`LINE_CHANNEL_ID/SECRET/ACCESS_TOKEN`) — ฝ่ายขาย TO CUSTOMER (โน้มน้าวลูกค้าใหม่)
- Email/Gmail (`GMAIL_FROM/GMAIL_APP_PASSWORD`) — CORE TO MBA

## Q4: คงความเสี่ยงไว้หรือแก้ทันที? มีอะไรบ้าง?
| ข้อ | รายการ | ตัดสินใจ | หมายเหตุ |
|---|---|---|---|
| 1 | A03 mysql2 high (6 โมดูล) | รอได้ | transitive ผ่าน prisma; ไม่พบใช้ตรง |
| 2 | A03 Suite moderate/low | รอได้ (ไม่สำคัญ) | transitive deps |
| 3 | CSP `unsafe-inline` | ต้องทำแผนลดความเสี่ยง | XSS = โค้ดแฝงรันในเบราว์เซอร์ผู้ใช้ |
| 4 | CORS `*` | แก้ | จำกัด allowlist เฉพาะโดเมนที่จำเป็น/แยกตาม route |
| 5 | CSP บางเว็บไม่ครบ | แก้ | เติม default-src/script-src/connect-src ให้ครบถ้าเหมาะสม |
| 6 | fail-open audit log (MBA) | แก้ | fail-closed สำหรับ action วิกฤต + alert เมื่อ log fail + บันทึก/ตรวจสอบได้ |
| 7 | Production/runtime verification ยังไม่ครบ | ทำทีละเว็บ | ใช้ checklist 8 เว็บ แยกงานได้ |

## เริ่มปรับปรุง CODE ได้เมื่อไร
- เริ่มได้ทันทีหลังบันทึกคำตอบ/นโยบายลงเอกสารนี้ (บันทึกแล้ว 2026-12-31)
- เงื่อนไข: ทำแยกโมดูล, ไม่ push, ไม่แตะ Vercel/Neon/prod โดยไม่มีอนุมัติ+TOTP, ผ่าน typecheck/build/ทดสอบที่เกี่ยวข้อง และอัปเดตเอกสารตาม DoD

## ความคืบหน้าปรับปรุง CODE (2026-12-31)
- MBA `c228534`: `writeMbaAuditLog` fail-closed สำหรับ critical action เดิมอยู่แล้ว; เพิ่ม best-effort alert เมื่อ audit log insert ล้มเหลว (บันทึก console + ส่ง alert) เพื่อให้ตรวจสอบได้
- FNB `29c2d6c`, Hotel `b345f35`, Pharmacy `333efd2`: เติม CSP directives (default-src/script-src/style-src/img-src/font-src/connect-src) ให้ครบขึ้น (ยังคง `unsafe-inline` เป็น residual risk ตามที่ตกลง)
- Typecheck/build PASS ทุกโมดูลที่แก้
- ยังไม่แก้: CORS `*` (ไม่พบในโค้ด; อาจเป็น platform/Vercel config — ต้องตรวจ/แก้ระดับ deploy), CSP unsafe-inline (ต้องแผนลดแบบปลอดภัย), A03 bumps (รอตามคำสั่ง)
- FNB `17ba583`, Service `9414efe`, Hotel `fae9551`, Pharmacy `5074c2c`: เพิ่ม CORS allowlist ใน proxy (OPTIONS + allowlist จาก 8 โดเมน production + env override) เพื่อลดความเสี่ยง CORS กว้าง; ยังต้องยืนยันบน deployed ว่า `*` หายไป (ถ้ายังมีอาจมาจาก Vercel/platform config)
