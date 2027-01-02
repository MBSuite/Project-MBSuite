# LOCAL UAT Issue Record — Micro-Business-FNB

- วันที่/เวลา: 2027-01-02 14:00–14:25 +07
- สภาพแวดล้อม: LOCAL development (disposable Docker Postgres) — **ไม่ใช่ staging หรือ production**
- Browser/Viewport: Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile
- วิธีทดสอบ: คลิก/กรอกจริงด้วยบัญชีสังเคราะห์จาก `Project-MBSuite/TEST-DATA-MASTER.md` (ไม่บันทึกอีเมล/รหัสผ่าน/token ในรายงาน)
- URL placeholder: `[LOCAL-Micro-Business-FNB]` = ต้นทาง local dev ที่อนุญาตให้ทดสอบรอบนี้
- หมายเหตุ: รายงานนี้เป็นไฟล์ใหม่สำหรับรอบ 2027-01-02 ไม่ได้แก้ไขรายงานเดิมใด ๆ

## รายการปัญหา

### FNB-01 — เมนูอาหารและเครื่องดื่ม / คิวครัว

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | เมนูอาหารและเครื่องดื่ม / คิวครัว · `[LOCAL-FNB]/staff/products, /staff/kitchen` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Slop / Minor |
| ขั้นตอน reproduce | Login เป็นเจ้าของร้าน แล้วเปิด /staff/products และ /staff/kitchen |
| ผลที่พบ (Observed) | พบ emoji เป็นไอคอนอินเทอร์เฟส: 🍽 บนหน้าเมนู, 🔴 และ 🔕 บนหน้าคิวครัว |
| ผลที่คาดหวัง (Expected) | ไม่ใช้ emoji เป็นไอคอนหรือตัวบ่งสถานะ ใช้ข้อความหรือไอคอนกลางแทน |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-fnb-_-staff_products-desktop.png` |
| ข้อเสนอแนะ / แก้ไข | ลบ 🍽 🔴 🔕 และแทนด้วยข้อความสถานะที่ชัดเจน |
| ข้อความแทนที่แน่นอน | สถานะแจ้งเตือนปิด → "ปิดเสียงแจ้งเตือน"; สถานะต้องระวัง → "ต้องดำเนินการด่วน" |

### FNB-02 — หน้าหลักร้าน / โต๊ะ / สูตร / วัตถุดิบ / แคชเชียร์ / ตั้งค่า

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้าหลักร้าน / โต๊ะ / สูตร / วัตถุดิบ / แคชเชียร์ / ตั้งค่า · `[LOCAL-FNB]/staff/dashboard, /staff/tables, /staff/recipes, /staff/ingredients, /staff/cashier, /staff/settings` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | Login แล้วตรวจขนาด control ที่มองเห็นใน viewport 375x812 |
| ผลที่พบ (Observed) | พบ 5–12 control ต่ำกว่า 44px ต่อหน้า เช่น ปุ่มเปิดเมนู 40x40, ปิดเมนู 36x36, "+ เพิ่มโต๊ะ" 83x36, "พิมพ์ QR" 78x30, "ลบ" 16x20, "เก็บเงิน" 65x32, แท็บตั้งค่า 38px |
| ผลที่คาดหวัง (Expected) | เป้าหมายสัมผัส ≥44px บนมือถือ โดยเฉพาะปุ่มลบ/ยืนยันการเงินที่ต้องกดแม่นยำ |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-fnb-_-staff_tables-desktop.png; /tmp/opencode/uat-run/auth-fnb.json` |
| ข้อเสนอแนะ / แก้ไข | กำหนด min-height:44px; min-width:44px ให้ปุ่มและลิงก์ทั้งหมด รวมถึงปุ่มไอคอน "ลบ" และปุ่มแท็บ; เพิ่มระยะห่าง ≥8px |

### FNB-03 — หน้า Login

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า Login · `[LOCAL-FNB]/login` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | รัน Lighthouse accessibility บนหน้า login |
| ผลที่พบ (Observed) | landmark-one-main = fail (ไม่มี <main> landmark) ; accessibility 98 |
| ผลที่คาดหวัง (Expected) | มี landmark <main> สำหรับเนื้อหาหลักของหน้า |
| หลักฐาน | `/tmp/opencode/uat-run/lh-fnb-mobile.json` |
| ข้อเสนอแนะ / แก้ไข | ห่อเนื้อหาหลักของหน้า login ด้วย <main> |


## บันทึกเพิ่มเติมจาก dev server log (รอบเดียวกัน)

### FNB-04 — หน้า /robots.txt

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า /robots.txt · `[LOCAL-FNB]/robots.txt` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | GET /robots.txt ตอบ 404 (ไม่มี public/robots.txt) (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม public/robots.txt ที่กัน /staff/* ไม่ให้ถูก index |

