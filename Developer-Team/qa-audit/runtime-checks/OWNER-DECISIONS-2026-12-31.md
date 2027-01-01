# Owner Decisions — Runtime/Policy (2026-12-31)

## การตัดสินใจ (พี่ฆัง)

### การเข้าถึง Vercel/Deploy
- คนเข้าถึง Vercel/Deploy: **พี่ฆังคนเดียวเท่านั้น**
- AI เข้าได้เฉพาะเมื่อ **พี่ฆังสั่ง + มีรหัส TOTP จากพี่ฆัง**
- หลังใช้งานระบบภายนอกต้อง logout ทุกครั้ง

### Preview/Test
- **Preview จำกัดเฉพาะทีม (ไม่เปิดสาธารณะ)** ถ้ามีข้อมูล/หน้าภายใน

### โดเมน Production (มีแค่นี้)
1. https://micro-business-suite.vercel.app
2. https://micro-business-admin.vercel.app
3. https://micro-business-fnb.vercel.app
4. https://micro-business-retail.vercel.app
5. https://micro-business-service.vercel.app
6. https://micro-business-rental.vercel.app
7. https://micro-business-hotel.vercel.app
8. https://micro-business-pharmacy.vercel.app

### ช่องทางแจ้งเตือน (บทบาท)
- Discord (`DISCORD_WEBHOOK_URL`) = **DEV TO DEV**
- LINE (`LINE_CHANNEL_ID/SECRET/ACCESS_TOKEN`) = **โน้มน้าวลูกค้าใหม่ ฝ่ายขาย TO CUSTOMER**
- Email/Gmail (`GMAIL_FROM/GMAIL_APP_PASSWORD`) = **CORE TO MBA**

### ความเสี่ยง/แนวทาง
- A03 mysql2 high (6 โมดูล): **รอได้**
- A03 Suite moderate/low: **รอได้ ไม่สำคัญ**
- CSP `unsafe-inline`: ต้องลดความเสี่ยง XSS (ดูคำอธิบายด้านล่าง) — ทำแผนแก้แบบค่อยเป็นค่อยไป
- CORS `*`: **จำกัด allowlist เฉพาะโดเมนที่จำเป็น/แยกตาม route**
- CSP บางเว็บไม่ครบ: **ตรวจ config จริงและเติม default-src/script-src/connect-src ให้ครบถ้าเหมาะสม**
- fail-open audit log (MBA): **เปลี่ยนเป็น fail-closed สำหรับ action วิกฤต + alert เมื่อ log fail** และต้องบันทึกได้/ตรวจสอบได้
- Production/runtime verification: **ทำตาม checklist ทีละเว็บ (8 เว็บ) แยกงานทำได้**

## XSS คืออะไร (ภาษาคน)
XSS คือการที่คนร้าย “แอบฝังสคริปต์/โค้ด” เข้าไปในหน้าเว็บที่คนอื่นเปิดใช้งาน แล้วเบราว์เซอร์ของเหยื่อเผลอรันโค้ดนั้นไป

ผลที่อาจเกิด:
- ขโมย session/การล็อกอิน ทำให้ปลอมเป็นผู้ใช้ได้
- เปลี่ยนหน้าเว็บ/กดปุ่มแทนผู้ใช้
- ดูข้อมูลที่ผู้ใช้นั้นเห็นได้

`unsafe-inline` ใน CSP หมายถึง “อนุญาตให้รันสคริปต์/สไตล์แบบฝังในหน้าได้ง่ายขึ้น” ถ้ามีช่องโหว่ XSS อยู่แล้ว ความเสียหายจะเกิดง่ายขึ้น จึงควรค่อย ๆ ลดการใช้ `unsafe-inline`
