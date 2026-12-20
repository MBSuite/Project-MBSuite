# มาตรฐานการตัดสินใจแทนเจ้าของ (2026-12-20)

คำสั่งพี่ฆัง: "ตัดสินใจแทนพี่ฆังได้ แต่ต้องทำบนมาตรฐาน ISO27001 ISP27002 เท่านั้น"

## กฎ
1. AI ใน MBSuite ตัดสินใจแทนเจ้าของได้ในรายละเอียดการทำงาน
2. ทุกการตัดสินใจต้องยึด **ISO/IEC 27001** (Information Security Management System) และ **ISO/IEC 27002** (Information security controls)

## หลักที่ใช้บ่อย
- **A.8 Change management**: ไม่แตะ schema/prod config โดยไม่จำเป็น; มี rollback/หลักฐานก่อนเปลี่ยน
- **A.5 Access control / least privilege**: ไม่ใช้สิทธิ์เกิน, ไม่ login ระบบภายนอก/แตะ env โดยไม่มีคำสั่งเจ้าของ + TOTP
- **A.8 Secrets**: key/token อยู่ใน secret manager หรือ env เท่านั้น ห้ามใน git/frontend/แชท/เอกสาร
- **A.8 Logging**: ทุก operation สำคัญมี audit trail (idempotency key, bridge_sync_log, commit hash, หลักฐาน)
- **A.8 Data integrity**: ตรวจผลจริงด้วย SQL/browser ทุกครั้ง ไม่เดา
- **No false claims**: ห้ามกล่าวว่าระบบ "ผ่าน ISO 27001" จนกว่าจะมีผลตรวจรับรองจริง

## ข้อยกเว้น
คำสั่ง "พี่ฆังสั่ง" ยังคงสูงกว่า แต่ TOTP สำหรับงานทำลายระบบ/มีผลภายนอกยังบังคับเสมอ
