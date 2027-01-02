# LOCAL UAT Issue Record — Micro-Business-Rental

- วันที่/เวลา: 2027-01-02 14:00–14:25 +07
- สภาพแวดล้อม: LOCAL development (disposable Docker Postgres) — **ไม่ใช่ staging หรือ production**
- Browser/Viewport: Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile
- วิธีทดสอบ: คลิก/กรอกจริงด้วยบัญชีสังเคราะห์จาก `Project-MBSuite/TEST-DATA-MASTER.md` (ไม่บันทึกอีเมล/รหัสผ่าน/token ในรายงาน)
- URL placeholder: `[LOCAL-Micro-Business-Rental]` = ต้นทาง local dev ที่อนุญาตให้ทดสอบรอบนี้
- หมายเหตุ: รายงานนี้เป็นไฟล์ใหม่สำหรับรอบ 2027-01-02 ไม่ได้แก้ไขรายงานเดิมใด ๆ

## รายการปัญหา

### RENTAL-01 — ทรัพย์สิน / สัญญา / งวดค่าเช่า / งานซ่อม / ตั้งค่า

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | ทรัพย์สิน / สัญญา / งวดค่าเช่า / งานซ่อม / ตั้งค่า · `[LOCAL-Rental]/staff/assets, /staff/contracts, /staff/rents, /staff/maintenance, /staff/settings` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | Login เป็นเจ้าของธุรกิจเช่า แล้วตรวจขนาด control บน viewport 375x812 |
| ผลที่พบ (Observed) | พบ control <44px ทุกหน้าหลัก: ทรัพย์สิน 12 รายการ (ปุ่มเรียง "ชื่อ" 38x24, "ราคา" 47x24, "+ เพิ่มทรัพย์สิน" 115x36), งวดค่าเช่า 7, งานซ่อม 7, สัญญา 5, ตั้งค่า 6; Lighthouse พบ landmark-one-main = fail |
| ผลที่คาดหวัง (Expected) | ปุ่มเรียงคอลัมน์ ปุ่มตัวกรอง และปุ่มสร้างรายการต้องมีพื้นที่สัมผัส ≥44px บนมือถือ |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-rental-_-staff_assets-desktop.png; /tmp/opencode/uat-run/auth-rental.json` |
| ข้อเสนอแนะ / แก้ไข | กำหนด min-height:44px ให้หัวข้อตารางที่กดได้, filter chips, ปุ่มปฏิบัติการ และปุ่มเปิด/ปิดเมนู; เพิ่ม <main> landmark |


## บันทึกเพิ่มเติมจาก dev server log (รอบเดียวกัน)

### RENTAL-02 — หน้า /robots.txt

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า /robots.txt · `[LOCAL-Rental]/robots.txt` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | GET /robots.txt ตอบ 404 (ไม่มี public/robots.txt) (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม public/robots.txt ที่กัน /staff/* ไม่ให้ถูก index |

