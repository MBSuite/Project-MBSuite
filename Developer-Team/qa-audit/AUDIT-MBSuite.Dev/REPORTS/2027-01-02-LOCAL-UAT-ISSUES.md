# LOCAL UAT Issue Record — MBSuite.Dev

- วันที่/เวลา: 2027-01-02 14:00–14:25 +07
- สภาพแวดล้อม: LOCAL development (disposable Docker Postgres) — **ไม่ใช่ staging หรือ production**
- Browser/Viewport: Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile
- วิธีทดสอบ: คลิก/กรอกจริงด้วยบัญชีสังเคราะห์จาก `Project-MBSuite/TEST-DATA-MASTER.md` (ไม่บันทึกอีเมล/รหัสผ่าน/token ในรายงาน)
- URL placeholder: `[LOCAL-MBSuite.Dev]` = ต้นทาง local dev ที่อนุญาตให้ทดสอบรอบนี้
- หมายเหตุ: รายงานนี้เป็นไฟล์ใหม่สำหรับรอบ 2027-01-02 ไม่ได้แก้ไขรายงานเดิมใด ๆ

## รายการปัญหา

### DEV-01 — หน้าหลัก (Hero + ตัวอย่างแดชบอร์ด)

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้าหลัก (Hero + ตัวอย่างแดชบอร์ด) · `[LOCAL-MBSuite.Dev]/` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | เปิดหน้าหลัก ตรวจ WCAG contrast ด้วย Lighthouse desktop และตรวจ computed styles |
| ผลที่พบ (Observed) | Lighthouse color-contrast = 0 (fail) บน p.hero-note, p.preview-bar-date, p.preview-stat-label, div.preview-list-head span, p.preview-row-detail และอื่น ๆ ข้อความรองบนพื้น #faf8f3 มีความคมชัดต่ำกว่า 4.5:1 |
| ผลที่คาดหวัง (Expected) | ข้อความทุกส่วนผ่าน WCAG AA ≥4.5:1 (ข้อความใหญ่ ≥3:1) |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/001-mbsuite-dev-desktop.png; Lighthouse /tmp/opencode/uat-run/lh-dev-desktop.json` |
| ข้อเสนอแนะ / แก้ไข | ปรับสีข้อความรองจากโทนเทาอ่อนเป็น #4b4b45 หรือเข้มกว่า บนพื้น #faf8f3 และตรวจซ้ำด้วย Lighthouse ให้ color-contrast = 1 ทุก breakpoint |

### DEV-02 — หน้าหลัก (ปุ่มภาษา + ปุ่ม LINE ลอย)

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้าหลัก (ปุ่มภาษา + ปุ่ม LINE ลอย) · `[LOCAL-MBSuite.Dev]/` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Google Guidance / Minor |
| ขั้นตอน reproduce | รัน Lighthouse accessibility และตรวจ aria-label ของปุ่มภาษา/ปุ่ม LINE |
| ผลที่พบ (Observed) | label-content-name-mismatch: button.language-toggle แสดงข้อความ "EN" แต่ aria-label="Switch language to English"; a.floating-line-cta แสดง "คุยใน LINE" แต่ aria-label="คุยกับทีมงานใน LINE" |
| ผลที่คาดหวัง (Expected) | accessible name ต้องมีข้อความที่มองเห็นอยู่ใน เพื่อให้ voice control สั่งงานได้ตรงกับหน้าจอ (WCAG 2.5.3) |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/002-mbsuite-dev-mobile.png; Lighthouse /tmp/opencode/uat-run/lh-dev-desktop.json` |
| ข้อเสนอแนะ / แก้ไข | เปลี่ยน aria-label ให้เริ่มด้วยข้อความที่เห็นจริง: "EN — Switch language to English" และ "คุยใน LINE" |

### DEV-03 — หน้าหลัก / หน้าราคา / หน้าเอกสาร

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้าหลัก / หน้าราคา / หน้าเอกสาร · `[LOCAL-MBSuite.Dev]/, /pricing, /documents` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | Google Guidance / Major |
| ขั้นตอน reproduce | เปิดหน้าด้วย viewport 375x812 แล้ววัดขนาด a/button ที่มองเห็น |
| ผลที่พบ (Observed) | พบ control สูง <44px จำนวน 15–20 รายการต่อหน้า: ลิงก์เมนู footer สูง 21px, ลิงก์ LINE/Facebook/Discord สูง 36px, ปุ่ม EN 40x40px, ลิงก์ "คุยกับทีมใน LINE" สูง 18–21px |
| ผลที่คาดหวัง (Expected) | เป้าหมายสัมผัสบนมือถือประมาณ 44–48px พร้อมระยะห่างเพียงพอตาม Google Mobile guidance |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/002-mbsuite-dev-mobile.png; MBSuite-UAT-TESTER/evidence/2027-01-02/006-mbsuite-dev-mobile.png` |
| ข้อเสนอแนะ / แก้ไข | ตั้ง min-height:44px และ padding แนวตั้งให้ลิงก์ footer/โซเชียล/ปุ่มภาษา เพิ่ม gap ≥8px ระหว่าง control |

### DEV-04 — เมนูนำทางมือถือ

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | เมนูนำทางมือถือ · `[LOCAL-MBSuite.Dev]/` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Mobile 375x812 |
| หมวด / ความรุนแรง | UX / Major |
| ขั้นตอน reproduce | กด "เปิดเมนูนำทาง" แล้วกดปุ่ม Escape บนคีย์บอร์ด |
| ผลที่พบ (Observed) | เมนูยังเปิดอยู่ (button[aria-expanded] ยังเป็น "true") ไม่ตอบสนองต่อ Escape และไม่คืน focus ไปยังปุ่มเปิดเมนู |
| ผลที่คาดหวัง (Expected) | Escape ต้องปิดเมนู คืน focus ไปยังปุ่มเปิดเมนู และอัปเดต aria-expanded="false" |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/014-mbsuite-dev-menu-open.png` |
| ข้อเสนอแนะ / แก้ไข | เพิ่ม keydown listener สำหรับ Escape เมื่อเมนูเปิด: ปิดเมนู, ตั้ง aria-expanded=false, เรียก focus() บนปุ่มเปิดเมนู |

### DEV-05 — หน้าหลัก (สลับภาษา EN)

| ฟิลด์ | รายละเอียด |
|---|---|
| หน้า / URL (redacted) | หน้าหลัก (สลับภาษา EN) · `[LOCAL-MBSuite.Dev]/` |
| วันที่และเวลา | 2027-01-02 14:00–14:25 +07 |
| Browser / Viewport | Chromium (headless, Google Chrome) · 1440x900 desktop / 375x812 mobile · Desktop + Mobile |
| หมวด / ความรุนแรง | Copy / Major |
| ขั้นตอน reproduce | กดปุ่ม "Switch language to English" รอ 1.2 วินาที แล้วอ่าน html lang, h1, document.title |
| ผลที่พบ (Observed) | html lang เปลี่ยนเป็น "en" และเมนูแปลเป็นภาษาอังกฤษแล้ว แต่ H1 ยังเป็น "ปิดวันยังรวมยอดไม่เสร็จ? คีย์ข้อมูลซ้ำอยู่ทุกเดือน?" และ document.title ยังเป็นภาษาไทย (ฮาร์ดโค้ดใน src/components/HeroCyber.tsx:25) |
| ผลที่คาดหวัง (Expected) | เมื่อสลับเป็น EN ต้องแปล H1 และ title ให้ตรงกับภาษาที่เลือก |
| หลักฐาน | `MBSuite-UAT-TESTER/evidence/2027-01-02/015-mbsuite-dev-en-mobile.png` |
| ข้อเสนอแนะ / แก้ไข | เปลี่ยน H1 ให้ใช้ key แปลภาษา และอัปเดต document.title ตามภาษาปัจจุบัน |
| ข้อความแทนที่แน่นอน | EN H1: "Still closing the books by hand? Re-entering the same numbers every month?" · EN title: "MBSuite — Accounting and business management for Thai SMEs" |

