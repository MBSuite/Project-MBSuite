# LOCAL UAT Issue Record — Micro-Business-Admin

- วันที่/เวลา: 2027-01-02 14:00–14:25 +07
- สภาพแวดล้อม: LOCAL development (disposable Docker Postgres) — **ไม่ใช่ staging หรือ production**
- Browser/Viewport: Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile
- วิธีทดสอบ: คลิก/กรอกจริงด้วยบัญชีสังเคราะห์จาก `Project-MBSuite/TEST-DATA-MASTER.md` (ไม่บันทึกอีเมล/รหัสผ่าน/token ในรายงาน)
- URL placeholder: `[LOCAL-Micro-Business-Admin]` = ต้นทาง local dev ที่อนุญาตให้ทดสอบรอบนี้
- หมายเหตุ: รายงานนี้เป็นไฟล์ใหม่สำหรับรอบ 2027-01-02 ไม่ได้แก้ไขรายงานเดิมใด ๆ

## รายการปัญหา

### ADMIN-01 — Admin Dashboard / Permissions / Licenses

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | Admin Dashboard / Permissions / Licenses · `[LOCAL-Admin]/admin, /admin/permissions, /admin/licenses` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Slop / Major |
| ขั้นตอน reproduce | Login ด้วยบัญชี superadmin แล้วเปิด /admin, /admin/permissions, /admin/licenses |
| ผลที่พบ (Observed) | การ์ดและหัวข้อใช้ emoji เป็นไอคอนตกแต่ง: 🏪 👥 📜 🔐 🖥 บน Dashboard, 📌 บน Permissions, 🔴 บน Licenses |
| ผลที่คาดหวัง (Expected) | ใช้ไอคอนเส้นสายแบบกลางหรือข้อความล้วน ไม่ใช้ emoji เป็นไอคอนอินเทอร์เฟสตาม Unslop |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-admin-_-admin-desktop.png; /tmp/opencode/uat-run/auth-admin.json` |
| ข้อเสนอแนะ / แก้ไข | แทนที่ emoji ด้วยไอคอน lucide (Store, Users, FileText, ShieldCheck, Monitor) หรือลบออก ใช้หัวข้อข้อความแทน; เปลี่ยน 🔴 เป็นข้อความสถานะ "ระงับแล้ว" |

### ADMIN-02 — Admin Dashboard / Users / Permissions / Licenses

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | Admin Dashboard / Users / Permissions / Licenses · `[LOCAL-Admin]/admin, /admin/users, /admin/permissions, /admin/licenses` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Copy / Major |
| ขั้นตอน reproduce | Login แล้วเทียบภาษาของ sidebar กับหัวข้อ/คำอธิบายบนหน้า |
| ผลที่พบ (Observed) | sidebar เป็นภาษาไทย ("หน้าหลัก", "เส้นร้านค้า", "สิทธิ์") แต่หัวข้อและคำอธิบายเป็นภาษาอังกฤษปนกัน: "Admin Dashboard / Manage shops, users, permissions, and licenses", "+ Create User", "Filter by Resource / All Resources", "Logout" |
| ผลที่คาดหวัง (Expected) | ใช้ภาษาเดียวและศัพท์สอดคล้องกับนโยบาย (license_key ≠ link_code ≠ shop_code) ตลอดทั้งแผงควบคุม |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/auth-admin-_-admin-desktop.png` |
| ข้อเสนอแนะ / แก้ไข | แปลหัวข้อ ปุ่ม และคำอธิบายเป็นภาษาไทยให้ตรงกับเมนู |
| ข้อความแทนที่แน่นอน | Admin Dashboard → "หน้าหลักผู้ดูแล"; Manage shops, users, permissions, and licenses → "จัดการร้านค้า ผู้ใช้ สิทธิ์ และใบอนุญาต"; + Create User → "+ เพิ่มผู้ใช้"; Filter by Resource → "กรองตามหมวด"; All Resources → "ทั้งหมด"; Logout → "ออกจากระบบ" |

### ADMIN-03 — หน้า Login (ปุ่มแสดงรหัสผ่าน)

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า Login (ปุ่มแสดงรหัสผ่าน) · `[LOCAL-Admin]/` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | รัน Lighthouse accessibility บนหน้า login |
| ผลที่พบ (Observed) | label-content-name-mismatch: ปุ่มแสดงรหัสผ่านมีข้อความมองเห็น "แสดง" แต่ aria-label="แสดงรหัสผ่าน" ; และไม่พบ <main> landmark |
| ผลที่คาดหวัง (Expected) | accessible name ต้องมีข้อความที่เห็น และมี landmark <main> สำหรับเนื้อหาหลัก |
| หลักฐาน | `/tmp/opencode/uat-run/lh-admin-mobile.json` |
| ข้อเสนอแนะ / แก้ไข | ตั้ง aria-label="แสดง" (หรือให้ข้อความที่มองเห็นเป็น "แสดงรหัสผ่าน") และครอบเนื้อหาหลักด้วย <main> |


## บันทึกเพิ่มเติมจาก dev server log (รอบเดียวกัน)

### ADMIN-04 — หน้า /robots.txt

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้า /robots.txt · `[LOCAL-Admin]/robots.txt` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | ขอทดสอบ `GET /robots.txt` หรือเปิดหน้า `/` แล้วดู dev server log |
| ผลที่พบ (Observed) | GET /robots.txt ตอบ 404 (ไม่มี public/robots.txt) (หลักฐาน: ข้อความ log จาก dev server — Screenshot unavailable) |
| ผลที่คาดหวัง | ไม่มี 404 สำหรับไฟล์ metadata SEO และภาพ LCP โหลดทันทีโดยไม่เลื่อนจังหวะ |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม public/robots.txt ที่อนุญาต crawling หน้าสาธารณะและกันหน้า /admin ตามนโยบาย |

