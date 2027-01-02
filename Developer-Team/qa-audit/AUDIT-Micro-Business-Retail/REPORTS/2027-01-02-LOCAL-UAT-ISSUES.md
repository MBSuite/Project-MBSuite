# LOCAL UAT Issue Record — Micro-Business-Retail

- วันที่/เวลา: 2027-01-02 14:00–14:25 +07
- สภาพแวดล้อม: LOCAL development (disposable Docker Postgres) — **ไม่ใช่ staging หรือ production**
- Browser/Viewport: Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile
- วิธีทดสอบ: คลิก/กรอกจริงด้วยบัญชีสังเคราะห์จาก `Project-MBSuite/TEST-DATA-MASTER.md` (ไม่บันทึกอีเมล/รหัสผ่าน/token ในรายงาน)
- URL placeholder: `[LOCAL-Micro-Business-Retail]` = ต้นทาง local dev ที่อนุญาตให้ทดสอบรอบนี้
- หมายเหตุ: รายงานนี้เป็นไฟล์ใหม่สำหรับรอบ 2027-01-02 ไม่ได้แก้ไขรายงานเดิมใด ๆ

## รายการปัญหา

### RETAIL-01 — สินค้าและบาร์โค้ด

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | สินค้าและบาร์โค้ด · `[LOCAL-Retail]/staff/products` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Slop / Minor |
| ขั้นตอน reproduce | Login เป็นเจ้าของร้าน แล้วเปิด /staff/products |
| ผลที่พบ (Observed) | มี emoji 📦 ใช้เป็นไอคอนตกแต่งหัวข้อ/การ์ด |
| ผลที่คาดหวัง (Expected) | ไม่ใช้ emoji เป็นไอคอนอินเทอร์เฟสตาม Unslop |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-retail-_-staff_products-desktop.png` |
| ข้อเสนอแนะ / แก้ไข | ลบ emoji 📦 ใช้หัวข้อข้อความล้วน "สินค้าและบาร์โค้ด" หรือไอคอนเส้นสายกลาง |

### RETAIL-02 — ขายหน้าร้าน (POS) / สินค้า / สต็อก / พนักงาน / ตั้งค่า

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | ขายหน้าร้าน (POS) / สินค้า / สต็อก / พนักงาน / ตั้งค่า · `[LOCAL-Retail]/staff/pos, /staff/products, /staff/stock, /staff/users, /staff/settings` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | Login แล้วตรวจขนาด control บน viewport 375x812 |
| ผลที่พบ (Observed) | POS มี 9 control <44px ("เพิ่ม" 48x38, "เงินสด" 98x38); สต็อก/สินค้า/ตั้งค่ามี 12 control <44px ("ประวัติ" 36x24, แท็บ 38px); พนักงานมี 6 control <44px; Lighthouse พบ landmark-one-main = fail |
| ผลที่คาดหวัง (Expected) | ปุ่มชำระเงินและปุ่มเพิ่มสินค้าบน POS ต้องกดง่ายบนมือถือ ≥44px; มี <main> landmark |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-retail-_-staff_pos-desktop.png; /tmp/opencode/uat-run/auth-retail.json` |
| ข้อเสนอแนะ / แก้ไข | ตั้ง min-height:44px สำหรับปุ่ม POS/ตาราง/แท็บ และปุ่มเปิด-ปิดเมนู; ห่อเนื้อหาหลักด้วย <main> |


## บันทึกเพิ่มเติมจาก dev server log (รอบเดียวกัน)

### RETAIL-03 — หน้า /robots.txt

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า /robots.txt · `[LOCAL-Retail]/robots.txt` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | GET /robots.txt ตอบ 404 (ไม่มี public/robots.txt) (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม public/robots.txt ที่กัน /staff/* ไม่ให้ถูก index |

### RETAIL-04 — หน้าแนะนำผลิตภัณฑ์ (LCP image)

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้าแนะนำผลิตภัณฑ์ (LCP image) · `[LOCAL-Retail]/` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | Next dev log: Image with src "/background-retail.jpg" was detected as the Largest Contentful Paint (LCP). Please add loading="eager" if above the fold (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม loading="eager" (และ priority ตาม Next/Image) ให้ภาพ above-the-fold |

