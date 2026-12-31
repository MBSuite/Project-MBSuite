# OWASP Evidence (แยกตามหมวด) — เก็บถาวร ห้ามลบ

> วันที่จัดโครงสร้าง: 2026-12-31  
> กติกา: **ห้ามลบไฟล์หลักฐาน/รูปภาพในโฟลเดอร์นี้** (append-only). ถ้ามีหลักฐานใหม่ให้เพิ่มไฟล์ใหม่ พร้อมวันที่ในชื่อไฟล์  
> ความลับ: ห้ามเก็บ/คัดลอกหลักฐานที่มี password, TOTP secret/code, recovery code, license key เต็ม, token, connection string, Telegram token

## โครงสร้าง
- `A01-Broken-Access-Control/`
- `A02-Security-Misconfiguration/`
- `A03-Supply-Chain/`
- `A04-Cryptographic-Failures/`
- `A05-Injection/`
- `A06-Insecure-Design/`
- `A07-Authentication-Failures/`
- `A08-Integrity-Failures/`
- `A09-Logging-Alerting/`
- `A10-Exceptional-Conditions/`
- `_index/` (manifest/ดัชนีอ้างอิง)

## วิธีตั้งชื่อไฟล์
`YYYY-MM-DD_<env>_<case-id>_<short-desc>.<ext>`

ตัวอย่าง: `2026-12-31_prod_A01-U-09_admin-redirect-307.png`

## หมายเหตุ
- รูป/ไฟล์ที่คัดลอกจาก `screenshots/` ถือเป็นสำเนาหลักฐานเพื่อจัดหมวด; **ต้นฉบับไม่ลบ**
- หลักฐานที่เป็น API probe ให้เก็บ response แบบ redacted ใน `.md`/`.txt` คู่กับคำสั่งที่ใช้
