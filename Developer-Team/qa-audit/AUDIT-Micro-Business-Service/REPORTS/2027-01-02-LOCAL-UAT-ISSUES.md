# LOCAL UAT Issue Record — Micro-Business-Service

- วันที่/เวลา: 2027-01-02 14:00–14:25 +07
- สภาพแวดล้อม: LOCAL development (disposable Docker Postgres) — **ไม่ใช่ staging หรือ production**
- Browser/Viewport: Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile
- วิธีทดสอบ: คลิก/กรอกจริงด้วยบัญชีสังเคราะห์จาก `Project-MBSuite/TEST-DATA-MASTER.md` (ไม่บันทึกอีเมล/รหัสผ่าน/token ในรายงาน)
- URL placeholder: `[LOCAL-Micro-Business-Service]` = ต้นทาง local dev ที่อนุญาตให้ทดสอบรอบนี้
- หมายเหตุ: รายงานนี้เป็นไฟล์ใหม่สำหรับรอบ 2027-01-02 ไม่ได้แก้ไขรายงานเดิมใด ๆ

## รายการปัญหา

### SERVICE-01 — รายการบริการ

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | รายการบริการ · `[LOCAL-Service]/staff/products` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Slop / Minor |
| ขั้นตอน reproduce | Login เป็นเจ้าของธุรกิจ แล้วเปิด /staff/products |
| ผลที่พบ (Observed) | ยังมี emoji 📄 เป็นไอคอนตกแต่ง (ตาม REQ-002 ระบุว่าเป็น "neutral 📄 placeholder" ที่เหลือจากการลบศัพท์อาหาร) |
| ผลที่คาดหวัง (Expected) | ไม่ใช้ emoji เป็นไอคอนอินเทอร์เฟส |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-service-_-staff_products-desktop.png` |
| ข้อเสนอแนะ / แก้ไข | ลบ 📄 และใช้ไอคอนเส้นสายกลางหรือข้อความ "รายการบริการ" |

### SERVICE-02 — นัดหมาย / ตั้งค่าธุรกิจ

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | นัดหมาย / ตั้งค่าธุรกิจ · `[LOCAL-Service]/staff/bookings, /staff/settings` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | Login แล้วตรวจขนาด control บน viewport 375x812 |
| ผลที่พบ (Observed) | ตั้งค่าธุรกิจมี 12 control <44px ("แก้ไข" 44x28, "ลบ" 32x28); นัดหมายมี 5 control <44px ("+ เพิ่มนัดหมาย" 113x36, "ถังขยะ (0)" 84x34); Lighthouse พบ landmark-one-main = fail |
| ผลที่คาดหวัง (Expected) | ปุ่มแก้ไข/ลบและปุ่มเพิ่มนัดหมายบนมือถือ ≥44px พร้อมระยะห่างที่ป้องกันกดผิด |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-service-_-staff_settings-desktop.png; /tmp/opencode/uat-run/auth-service.json` |
| ข้อเสนอแนะ / แก้ไข | ปรับ min-height/width:44px ให้ปุ่มตารางและปุ่มเมนู แยกปุ่มลบออกจากปุ่มแก้ไข ≥8px และเพิ่ม <main> |


## บันทึกเพิ่มเติมจาก dev server log (รอบเดียวกัน)

### SERVICE-03 — หน้า /robots.txt

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า /robots.txt · `[LOCAL-Service]/robots.txt` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | GET /robots.txt ตอบ 404 (ไม่มี public/robots.txt) (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม public/robots.txt ที่กัน /staff/* ไม่ให้ถูก index |

