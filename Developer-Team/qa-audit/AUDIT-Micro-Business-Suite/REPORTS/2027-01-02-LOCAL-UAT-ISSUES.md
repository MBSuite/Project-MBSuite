# LOCAL UAT Issue Record — Micro-Business-Suite

- วันที่/เวลา: 2027-01-02 14:00–14:25 +07
- สภาพแวดล้อม: LOCAL development (disposable Docker Postgres) — **ไม่ใช่ staging หรือ production**
- Browser/Viewport: Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile
- วิธีทดสอบ: คลิก/กรอกจริงด้วยบัญชีสังเคราะห์จาก `Project-MBSuite/TEST-DATA-MASTER.md` (ไม่บันทึกอีเมล/รหัสผ่าน/token ในรายงาน)
- URL placeholder: `[LOCAL-Micro-Business-Suite]` = ต้นทาง local dev ที่อนุญาตให้ทดสอบรอบนี้
- หมายเหตุ: รายงานนี้เป็นไฟล์ใหม่สำหรับรอบ 2027-01-02 ไม่ได้แก้ไขรายงานเดิมใด ๆ

## รายการปัญหา

### SUITE-01 — หน้า Login / Dashboard

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า Login / Dashboard · `[LOCAL-Suite]/login, /` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Slop / Major |
| ขั้นตอน reproduce | Login แล้วตรวจข้อความและป้ายบนหน้า login กับ dashboard |
| ผลที่พบ (Observed) | หน้า login ใช้ป้ายตัวพิมพ์ใหญ่แบบ tracked "SECURE ADMIN PORTAL", ฟิลด์ "EMAIL" / "PASSWORD" และหัวข้อ hype "เข้าสู่ระบบจัดการบัญชีอัจฉริยะ"; dashboard มีป้าย "AUTONOMOUS" |
| ผลที่คาดหวัง (Expected) | ใช้ชื่ออินเทอร์เฟสภาษาปกติ (sentence/คำธรรมดา) และข้อความที่อิงข้อเท็จจริงของผลิตภัณฑ์ ไม่ใช้ป้ายตกแต่งหรือคำเกินจริง |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/login-suite-fixed.png; /tmp/opencode/uat-run/auth-suite.json` |
| ข้อเสนอแนะ / แก้ไข | ลบป้าย "SECURE ADMIN PORTAL" และ "AUTONOMOUS"; เปลี่ยนฟิลด์เป็นภาษาไทย; แก้หัวข้อให้ตรงกับหน้าที่จริง |
| ข้อความแทนที่แน่นอน | หัวข้อ login: "เข้าสู่ระบบ Micro-Business-Suite"; ฟิลด์: "อีเมล" และ "รหัสผ่าน" |

### SUITE-02 — หน้า Login (meta viewport)

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า Login (meta viewport) · `[LOCAL-Suite]/login` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | รัน Lighthouse accessibility บนหน้า login ด้วยโหมดมือถือ |
| ผลที่พบ (Observed) | meta-viewport = fail: <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"> ปิดการซูมด้วยนิ้ว (ขัด WCAG 1.4.4 Resize Text); accessibility = 90 |
| ผลที่คาดหวัง (Expected) | อนุญาตให้ผู้ใช้ซูมได้อย่างน้อย 200% (maximum-scale ≥5 หรือไม่ระบุ) |
| หลักฐาน | `/tmp/opencode/uat-run/lh-suite-mobile.json` |
| ข้อเสนอแนะ / แก้ไข | ลบ maximum-scale=1 ออกจาก meta viewport |

### SUITE-03 — หน้า Login (ข้อความรอง)

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า Login (ข้อความรอง) · `[LOCAL-Suite]/login` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | รัน Lighthouse accessibility บนหน้า login |
| ผลที่พบ (Observed) | color-contrast = fail บน p.text-gray-500, p.text-xs.text-gray-400 และลิงก์ /terms (สีเทาอ่อนบนพื้นขาว) |
| ผลที่คาดหวัง (Expected) | ข้อความผ่าน WCAG AA ≥4.5:1 |
| หลักฐาน | `/tmp/opencode/uat-run/lh-suite-mobile.json` |
| ข้อเสนอแนะ / แก้ไข | เปลี่ยน text-gray-400/500 เป็น text-gray-700 (#374151) หรือเข้มกว่า สำหรับข้อความที่อ่านได้ทุกขนาด |

### SUITE-04 — Dashboard / ใบแจ้งหนี้ / สมุดรายวัน / ค่าใช้จ่าย / สมาชิก / ตั้งค่า

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | Dashboard / ใบแจ้งหนี้ / สมุดรายวัน / ค่าใช้จ่าย / สมาชิก / ตั้งค่า · `[LOCAL-Suite]/, /invoices, /journals, /expenses, /admin/members, /settings` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | Login เป็น superadmin แล้วตรวจขนาด control บน viewport 375x812 |
| ผลที่พบ (Observed) | พบ 5–12 control <44px ต่อหน้า: ลิงก์ "ข้อกำหนด"/"ความเป็นส่วนตัว"/"ช่วยเหลือ" สูง 17px, ปุ่มเปิด/ปิดเมนู 40x40 / 36x36 และปุ่มตารางหลายรายการ |
| ผลที่คาดหวัง (Expected) | ลิงก์และปุ่มบนมือถือ ≥44px ตาม Google Mobile guidance |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-suite-_-root-desktop.png; /tmp/opencode/uat-run/auth-suite.json` |
| ข้อเสนอแนะ / แก้ไข | ตั้ง min-height:44px ให้ลิงก์ footer/กฎหมายและปุ่ม tap ทั้งหมด รวมถึงปุ่มเมนู |


## บันทึกเพิ่มเติมจาก dev server log (รอบเดียวกัน)

### SUITE-05 — หน้า /robots.txt

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า /robots.txt · `[LOCAL-Suite]/robots.txt` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | GET /robots.txt ตอบ 404 (ไม่มี public/robots.txt) (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม public/robots.txt และกันหน้า /admin/*, /settings ไม่ให้ถูก index |

