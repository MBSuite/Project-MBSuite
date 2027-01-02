# LOCAL UAT Issue Record — Micro-Business-Hotel

- วันที่/เวลา: 2027-01-02 14:00–14:25 +07
- สภาพแวดล้อม: LOCAL development (disposable Docker Postgres) — **ไม่ใช่ staging หรือ production**
- Browser/Viewport: Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile
- วิธีทดสอบ: คลิก/กรอกจริงด้วยบัญชีสังเคราะห์จาก `Project-MBSuite/TEST-DATA-MASTER.md` (ไม่บันทึกอีเมล/รหัสผ่าน/token ในรายงาน)
- URL placeholder: `[LOCAL-Micro-Business-Hotel]` = ต้นทาง local dev ที่อนุญาตให้ทดสอบรอบนี้
- หมายเหตุ: รายงานนี้เป็นไฟล์ใหม่สำหรับรอบ 2027-01-02 ไม่ได้แก้ไขรายงานเดิมใด ๆ

## รายการปัญหา

### HOTEL-01 — ศูนย์ต้อนรับ / การจอง / งานแม่บ้าน

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | ศูนย์ต้อนรับ / การจอง / งานแม่บ้าน · `[LOCAL-Hotel]/staff/dashboard, /staff/bookings, /staff/housekeeping` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Slop / Major |
| ขั้นตอน reproduce | Login เป็นเจ้าของโรงแรม แล้วอ่านรายการงานแม่บ้านและการจอง |
| ผลที่พบ (Observed) | ข้อความงานที่ผู้ใช้เห็นมีคำว่า "DEV AUDIT" ปนอยู่ เช่น "รอดำเนินการ · DEV AUDIT ทำความสะอาด" (ข้อมูลทดสอบภายในหลุดเข้าหน้างานจริง) |
| ผลที่คาดหวัง (Expected) | รายการงานต้องแสดงชื่องานและสถานะที่ 사용자เข้าใจ ไม่มีป้าย DEV/QA/TDDinside ข้อความปฏิบัติงาน |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/login-hotel-desktop.png; /tmp/opencode/uat-run/auth-hotel.json` |
| ข้อเสนอแนะ / แก้ไข | ลบคำนำหน้า "DEV AUDIT" ออกจาก seed/ชื่องานที่แสดงผล และตรวจข้อมูลตั้งต้นของหน้า housekeeping/bookings |
| ข้อความแทนที่แน่นอน | "รอดำเนินการ · ทำความสะอาดห้อง 101" (แทน "รอดำเนินการ · DEV AUDIT ทำความสะอาด") |

### HOTEL-02 — หน้า Login

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า Login · `[LOCAL-Hotel]/login` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Copy / Minor |
| ขั้นตอน reproduce | อ่านข้อความอธิบายและ placeholder บนหน้า login |
| ผลที่พบ (Observed) | placeholder "รหัสโรงแรม (จำเป็นสำหรับอีเมลทดสอบ)" เปิดเผยตรรกะเฉพาะข้อมูลทดสอบให้ผู้ใช้จริงเห็น; คำอธิบายบทบาท "พนักงานตรวจห้อง แคชเชียร์" ยังสะท้อนศัพท์ POS |
| ผลที่คาดหวัง (Expected) | ใช้ศัพท์โรงแรมและอธิบายรูปแบบรหัสร้านตามนโยบาย R+6 โดยไม่พูดถึง "อีเมลทดสอบ" |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/login-hotel-desktop.png` |
| ข้อเสนอแนะ / แก้ไข | แก้ placeholder และคำอธิบายบทบาทให้เป็นกลางและสอดคล้องกับโรงแรม |
| ข้อความแทนที่แน่นอน | placeholder: "รหัสโรงแรม (เช่น RHABAAX)"; คำอธิบาย: "สำหรับเจ้าของโรงแรม พนักงานต้อนรับ และแม่บ้าน" |

### HOTEL-03 — ห้องพัก / งานแม่บ้าน / ตั้งค่าโรงแรม

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | ห้องพัก / งานแม่บ้าน / ตั้งค่าโรงแรม · `[LOCAL-Hotel]/staff/rooms, /staff/housekeeping, /staff/settings` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | Login แล้วตรวจขนาด control บน viewport 375x812 และรัน Lighthouse |
| ผลที่พบ (Observed) | พบ 12 control <44px ต่อหน้า เช่น "แก้ไข" 46x30, "ลบ" 36x30, ปุ่มเปิด/ปิดเมนู 40x40 / 36x36, แท็บตั้งค่า 38px; Lighthouse พบ label-content-name-mismatch บนลิงก์สมัครโรงแรมใหม่ และไม่มี <main> landmark |
| ผลที่คาดหวัง (Expected) | เป้าหมายสัมผัส ≥44px, accessible name ตรงข้อความที่เห็น และมี <main> landmark |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-hotel-_-staff_rooms-desktop.png; /tmp/opencode/uat-run/lh-hotel-mobile.json` |
| ข้อเสนอแนะ / แก้ไข | ปรับ min-height:44px ทุกปุ่ม/ลิงก์, แก้ aria-label ของลิงก์ "/register" ให้ตรงข้อความที่แสดง และเพิ่ม <main> |


## บันทึกเพิ่มเติมจาก dev server log (รอบเดียวกัน)

### HOTEL-04 — หน้า /robots.txt

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า /robots.txt · `[LOCAL-Hotel]/robots.txt` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | GET /robots.txt ตอบ 404 (ไม่มี public/robots.txt) (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม public/robots.txt ที่กัน /staff/* ไม่ให้ถูก index |

### HOTEL-05 — หน้าแนะนำผลิตภัณฑ์ (LCP image)

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้าแนะนำผลิตภัณฑ์ (LCP image) · `[LOCAL-Hotel]/` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | Next dev log: Image with src "/background-hotel.jpg" was detected as the Largest Contentful Paint (LCP). Please add loading="eager" if above the fold (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม loading="eager" (และ priority ตาม Next/Image) ให้ภาพพื้นหลัง above-the-fold เพื่อไม่ให้ LCP ถูกเลื่อน |

