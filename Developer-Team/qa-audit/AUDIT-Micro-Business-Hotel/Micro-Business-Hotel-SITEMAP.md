# Site Map ละเอียด — Micro-Business-Hotel

> รีวิวใหม่ 2026-12-23 (หลังลบภาพเก่าและถ่ายใหม่) · MODE: TESTER · deployed: https://micro-business-hotel.vercel.app · หลักฐานภาพใหม่: `screenshots/<route>.png` (เดสก์ท็อป) + `screenshots-mobile/<route>.png` (มือถือ) · คลิกจริง/กรอกจริง: สมัครร้านใหม่, ล็อกอิน, เปิดทุกหน้า staff, เปิด modal เพิ่มห้อง/กรอกฟอร์ม, กรอกฟอร์มการจอง/แม่บ้าน/ช่วยเหลือ |
> URL: https://micro-business-hotel.vercel.app · บัญชีที่ใช้: ร้านทดสอบ `RAH7KZH` (ผู้ดูแล/admin) — `qa.test.hotel` ถูก mark retired ตาม §9
>
> **Doc refresh 2026-12-26 (โค้ดจริง vs เอกสาร):** ตรวจ `git log` + โค้ดปัจจุบันของ `00-PRODUCTS/Micro-Business-Hotel` (ล่าสุด `434e5d2`) แล้วอัปเดตสถานะที่ drift. ข้อที่แก้ในโค้ดแล้วแต่ยังไม่ยืนยัน deployed ซ้ำ จะระบุเป็น "แก้ในโค้ด (local) / รอ deploy+retest" ไม่ปิดว่า "ผ่าน deployed" โดยไม่มีหลักฐานใหม่.

## สรุป

- **13 route patterns** (นับจาก `app/**/page.tsx`) แบ่งเป็น หน้าหลัก/landing 1 · หน้า staff (เมนูใน sidebar) 6 · หน้า public/auth 3 · หน้า legal/help 3
- เปิดจริงครบทั้ง 13 route (7 หน้าแบบไม่ล็อกอิน + 6 หน้า staff หลังล็อกอินจริงผ่านฟอร์ม)
- สถานะจากการตรวจ deployed รอบ 2026-12-23/24: พบปัญหาเปิด (ดู §11.5/§11.7/§12.6) — **อัปเดต 2026-12-26**: หลายข้อมี fix ในโค้ด local แล้ว แต่ยังต้อง deploy+retest ก่อนปิด
- 🟠 พบปัญหาเนื้อหา/ลิงก์ตามเงื่อนไข 3 หน้าที่สำคัญ 4 ข้อ (ดู Findings; บางข้อถูกแก้แล้วตาม §9)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ |
|---|---|---|---|---|
| HOTEL-21-01 | `/terms`, `/privacy` | ไม่มีลิงก์ใน sidebar (และไม่มีที่ footer ของหน้า public) — มีแต่ `/help` อยู่ใน sidebar | 🟠 Friction | ต้องมีลิงก์ Terms + Privacy + Help ใน sidebar |
| HOTEL-21-02 | `/terms` | ไม่มีหัวข้อทรัพย์สินทางปัญญา (แยกชัดเจน) และไม่มีนโยบายคืนเงิน/ยกเลิกบริการแยก มีเพียงหัวข้อ 8 การระงับหรือยกเลิก | 🟠 Friction | ต้องระบุเจ้าของลิขสิทธิ์ และเงื่อนไขคืนเงิน/ยกเลิก |
| HOTEL-21-03 | `/privacy`, `/legal` | ยังมี placeholder `[ชื่อนิติบุคคล]`, `[อีเมลติดต่อ]`, `[X วัน]`, `[เลขทะเบียน/เลขผู้เสียภาษี]` และไม่ระบุเจ้าหน้าที่คุ้มครองข้อมูล (DPO) | 🟠 Friction | ต้องกรอกข้อมูลจริงครบและมีช่องทางติดต่อ DPO/ผู้ควบคุมข้อมูล |
| HOTEL-21-04 | `/help` | บอกช่องทางติดต่อแค่ "ติดต่อผู้ดูแลโรงแรมของท่าน" ไม่มีอีเมล/เบอร์/ลิงก์สนับสนุนจริง และลิงก์ sidebar แสดงเฉพาะ role admin | 🟠 Friction | ต้องมีช่องทางขอความช่วยเหลือจริงที่กดได้ |
| HOTEL-21-05 | `/staff/*` ทั้งหมด | ปุ่ม/ช่องกรอกหลายตัวเล็กกว่า 44×44 (แนะนำสำหรับจอสัมผัส) แต่ยังไม่ต่ำกว่า 24×24 ขั้นต่ำ WCAG 2.5.8 เช่น ปุ่มเปิดเมนู 40×40 · ปิดเมนู 36×36 · select/input สูง 32–38 · ปุ่มแถวรายการ (แก้ไข/ลบ/เริ่มทำ/เสร็จแล้ว) สูง 30 | 🟠 Friction | ควรมีเป้าหมายแตะอย่างน้อย 44×44 บน touch |
| HOTEL-21-06 | `/staff/settings` | พบ input 1 ช่องไม่มี label/aria-label (มีแค่ placeholder) | 🟠 Friction | ทุกช่องกรอกต้องมีชื่อที่โปรแกรมอ่านออกได้ (3.3.2) |
| HOTEL-21-07 | ทั่วทั้งเว็บ | เป็น responsive web app ไม่ใช่แอปที่ติดตั้งได้ — ไม่มี web app manifest และไม่มี service worker (ตรวจ `public/` + metadata แล้ว) | ℹ️ หมายเหตุ | ถ้าต้องการ "mobile app" แบบติดตั้งได้/ออฟไลน์ ต้องเพิ่ม manifest + service worker |

## 1) หน้าหลัก

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | Landing "STAY / OPERATIONS" — จากห้องว่างถึงพร้อมต้อนรับ + ปุ่มเข้าสู่ระบบพนักงาน / สมัครเปิดโรงแรม + การ์ด ROOMS/BOOKINGS/CHECK-IN/HOUSEKEEPING + ภาพประกอบโรงแรม | ✅ |

## 2) STAFF (เมนูใน sidebar)

> เข้าใช้งานได้หลังล็อกอินจริง · sidebar มี 10 รายการ (admin): ศูนย์ต้อนรับ · ห้องพัก · การจอง · แม่บ้าน · พนักงาน · ตั้งค่าโรงแรม · ช่วยเหลือและสนับสนุน · ข้อกำหนดการให้บริการ · ข้อมูลทางกฎหมาย · นโยบายความเป็นส่วนตัว

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/staff/dashboard`](screenshots/staff__dashboard.png) | ศูนย์ต้อนรับ "Front desk · วันนี้" — สรุปห้องพัก ผู้เข้าพัก งานแม่บ้าน | ✅ |
| [`/staff/rooms`](screenshots/staff__rooms.png) | ห้องพัก — เพิ่ม/แก้ไข/เปลี่ยนสถานะห้อง + รายการห้อง | ✅ |
| [`/staff/bookings`](screenshots/staff__bookings.png) | การจอง — สร้างการจอง และจัดการเช็กอิน/เช็กเอาต์/ยกเลิก | ✅ |
| [`/staff/housekeeping`](screenshots/staff__housekeeping.png) | งานแม่บ้าน — สร้างงาน ดูงานค้าง อัปเดตสถานะรายห้อง | ✅ |
| [`/staff/users`](screenshots/staff__users.png) | จัดการพนักงาน — เพิ่ม/แก้ไขสิทธิ์ (แสดง "ใช้ 1/2 บัญชี") | ✅ |
| [`/staff/settings`](screenshots/staff__settings.png) | ตั้งค่าระบบ — หมวดหมู่ · ข้อมูลโรงแรม · เชื่อมต่อ Core | ✅ |

## 3) Public / Auth

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/login`](screenshots/login.png) | เข้าสู่ระบบพนักงาน (อีเมล · รหัสโรงแรม · รหัสผ่าน) พร้อมลิงก์ Terms/Privacy | ✅ |
| [`/register`](screenshots/register.png) | สมัครใช้งาน Hotel — สร้างบัญชี/โรงแรม + ยอมรับ Terms/Privacy | ✅ |

## 4) Legal / Help

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ (12 หัวข้อตามโค้ดปัจจุบัน) | ✅ (เนื้อหายังไม่ครบ — HOTEL-21-02) |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัวตาม PDPA (11 หัวข้อตามโค้ดปัจจุบัน) | ✅ (มี placeholder — HOTEL-21-03) |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมาย ผู้ให้บริการ + สิทธิ์การใช้งานลิขสิทธิ์ | ✅ (มี placeholder — HOTEL-21-03) |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน — ช่องทางติดต่อ · FAQ · เอกสารที่เกี่ยวข้อง | ✅ (HOTEL-21-04) |

## 5) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติม) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ❌ ไม่มี (ไม่มีที่ footer ด้วย) | 10 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · กฎหมายที่ใช้บังคับ — **ยังไม่พบหัวข้อทรัพย์สินทางปัญญา และนโยบายคืนเงิน/ยกเลิกแยกชัดเจน** |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ❌ ไม่มี (ไม่มีที่ footer ด้วย) | ครบตาม PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · แก้ไขนโยบาย — **ยังมี placeholder ชื่อบริษัท/อีเมล/ระยะเวลา และไม่พบ DPO** |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ มี (เมนู "ช่วยเหลือและสนับสนุน" ใน sidebar ของ staff, role admin) | ช่องทางติดต่อ · คำถามที่พบบ่อย · เอกสารที่เกี่ยวข้อง — **ช่องทางติดต่อยังไม่เป็นข้อมูลจริง** |

**สรุปให้พี่ฆัง:** เว็บนี้มีทั้ง 3 หน้าจริงและเปิดได้ · **ณ 2026-12-21 sidebar มีลิงก์แค่ Help** (Terms และ Privacy ไม่มีลิงก์) → **แก้แล้วภายหลัง**: โค้ดปัจจุบัน `components/staff/shell.tsx` มีเมนู Terms · Legal · Privacy · Help ครบ (admin เห็น 10 รายการ) · หน้า Terms ยังขาดหัวข้อทรัพย์สินทางปัญญาและนโยบายคืนเงิน และ Privacy/Legal ยังมี placeholder ที่ต้องกรอกจริง

## 6) Mobile / Responsive audit (2026-12-21)

> ทดสอบจริงแบบมือถือ: viewport **390×844** (touch, iPhone UA) และเช็ก reflow ที่ **320px** · ภาพหลักฐาน: `screenshots-mobile/<route>.png` · อ้างอิง Modern Web Guidance (`form-factor-adaptation`, `responsive-design`, `navbar`, `responsive-table`, `accessibility`, `html`)

**สรุป:** ทุกหน้าเป็น **responsive web ที่ใช้งานบนมือถือได้จริง** (ไม่ใช่ native app) — viewport meta ถูกต้อง, ไม่มี horizontal overflow ทั้งที่ 390px และ 320px, ทุกหน้ามี `h1` เดียว, มี `lang="th"`, รูปมี alt, ไม่มี console error และไม่มีข้อความเล็กกว่า 12px · เมนู hamburger เปิด/ปิดได้จริงและลิงก์เมนูสูง 44px ครบ 10 รายการ

| หน้า (คลิกดูภาพมือถือ) | viewport meta | overflow 390px | reflow 320px | h1 | ปุ่ม/ช่องกรอก < 44px | หมายเหตุ |
|---|---|---|---|---|---|---|
| [`/`](screenshots-mobile/home.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 1 (โลโก้ข้อความ) | ใช้งานได้ |
| [`/login`](screenshots-mobile/login.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 3 (ลิงก์ในประโยค — ยกเว้นได้) | ฟอร์มเต็มความกว้าง |
| [`/register`](screenshots-mobile/register.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 5 (checkbox 13×16 อยู่ใน label 294×40 + ลิงก์) | ใช้งานได้ |
| [`/terms`](screenshots-mobile/terms.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 1 (ลิงก์ในประโยค) | อ่านได้ ย่อหน้าหน่วงปกติ |
| [`/privacy`](screenshots-mobile/privacy.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 1 (ลิงก์ในประโยค) | อ่านได้ |
| [`/legal`](screenshots-mobile/legal.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 1 (ลิงก์ในประโยค) | อ่านได้ |
| [`/help`](screenshots-mobile/help.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 3 (ลิงก์ในประโยค) | ใช้งานได้ |
| [`/staff/dashboard`](screenshots-mobile/staff__dashboard.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 3 (เมนู 40×40 · ปิด 36×36) | drawer เปิด/ปิดได้จริง ([ภาพเมนูเปิด](screenshots-mobile/staff__menu-open.png)) |
| [`/staff/rooms`](screenshots-mobile/staff__rooms.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 12 (select 32 · ปุ่มแถว 30) | HOTEL-21-05 |
| [`/staff/bookings`](screenshots-mobile/staff__bookings.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 8 (input 38 · ปุ่ม 36) | HOTEL-21-05 |
| [`/staff/housekeeping`](screenshots-mobile/staff__housekeeping.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 15 (ปุ่มแถว 30) | HOTEL-21-05 |
| [`/staff/users`](screenshots-mobile/staff__users.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 2 (เมนู/ปิด) | ใช้งานได้ |
| [`/staff/settings`](screenshots-mobile/staff__settings.png) | ✅ | ✅ ไม่มี | ✅ ผ่าน | 1 | 7 (input 38 · ปุ่ม tab 38) | input 1 ช่องไม่มี label — HOTEL-21-06 |

**หมายเหตุของผลตรวจ:** ปุ่มส่วนใหญ่ที่เล็กกว่า 44px ยังอยู่ในเกณฑ์ขั้นต่ำ 24×24 (WCAG 2.5.8) จึงไม่ใช่ Blocker · เมนูด้านข้าง (aside) ที่อยู่นอกจอตอนปิดเป็นพฤติกรรมปกติของ drawer ไม่ทำให้หน้าเลื่อนแนวนอน · viewport ยังไม่ใช้ `viewport-fit=cover`/safe-area เพราะเลย์เอาต์ไม่ใช่ edge-to-edge ไม่มีอะไรทับ system bar

## 7) ตรวจรับ UX/UI (2026-12-21) — webapp-ux-ui-acceptance

> ตรวจ deployed จริงที่ความกว้าง **360 / 768 / 1440 px** (Chrome headless) · 13 หน้า · วัดด้วยสคริปต์ (overflow, contrast, tap target, keyboard, LCP/CLS) · ผลจากห้องทดลอง ไม่ใช่ field data

**ผลตัดสิน: ผ่านมีเงื่อนไข** — ไม่มี S1 · มี S2 2 ข้อ (contrast ข้อความรอง, input ไม่มี label) ซึ่งแก้ได้ไม่ยาก · คะแนนความสวยงามเฉลี่ย 3.75/5 · critical flows หลัก (เปิดหน้า/ล็อกอิน/เมนูมือถือ/นำทาง) ตรวจแล้ว

**ขอบเขตที่ตรวจแล้ว:** responsive 3 ความกว้าง · reflow 320px · contrast (คำนวณ WCAG ratio) · heading/lang/alt · keyboard Tab order · tap target · LCP/CLS ห้องทดลอง · mobile drawer เปิด/ปิดจริง
**ยังไม่ได้ตรวจ:** screen reader จริง (NVDA/VoiceOver) · INP จากผู้ใช้จริง · zoom 200% · สถานะ error/loading/empty ครบทุกหน้า · ฟอร์มส่งข้อมูลจริงในหน้า staff (ไม่แตะข้อมูล prod เกินจำเป็น)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีแก้ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|---|
| UX-21-01 | S2 | `/`, `/login`, `/register`, `/staff/*` | ข้อความรองสีเทาอ่อน contrast ต่ำกว่า 4.5:1 วัดได้ 3.0–4.0 เช่น "Hotel operations" 3.03 · "ห้องพัก · ผู้เข้าพัก · แม่บ้าน" 3.42 · "กำลังโหลด..." 3.99 · การ์ด ROOMS 3.82 | WCAG 1.4.3 | ปรับสีข้อความรองให้เข้มขึ้น ≥ 4.5:1 | วัด ratio ซ้ำด้วยสคริปต์เดิม |
| UX-21-02 | S2 | `/staff/settings` | input 1 ช่องไม่มี label/aria-label (มีแค่ placeholder) | WCAG 3.3.2 / 1.3.1 | เพิ่ม `<label>` จริงผูก `for/id` | ตรวจ accessibility tree |
| UX-21-03 | S3 | `/staff/rooms`, `/staff/bookings`, `/staff/housekeeping`, `/staff/settings` | เป้ากดเล็กกว่า 44×44 บน touch (ปุ่มแถวรายการสูง 30 · select/input 32–38 · ปุ่มเมนู 40×40) แต่ยัง ≥ 24×24 | WCAG 2.5.8 ผ่าน · แนะนำ 44 | ตั้ง `min-height: 44px` ให้ปุ่ม/ช่องกรอก | วัด bounding box ซ้ำ |
| UX-21-04 | S3 | `/register` | checkbox 13×16 (อยู่ใน label สูง 40px) | แนะนำ 44 | ขยาย label เป็น ≥44 | วัดซ้ำ |
| UX-21-05 | S3 | `/staff/dashboard`, `/login` | LCP ห้องทดลอง 2.50s และ 2.48s (เส้นแบ่ง 2.5s) ส่วนหน้าอื่น 0.06–2.19s · CLS ≤ 0.003 ทุกหน้า | LCP ≤ 2.5s | ย่อภาพ/ฟอนต์, preload ภาพ LCP | Lighthouse + field data |
| UX-21-06 | S4 | `/staff/dashboard` | การ์ดงานแม่บ้านแสดงรหัส booking ดิบยาวและ "ห้อง 101" ซ้ำหลายแถว | ความประณีต | ย่อรหัสหรือแสดงข้อมูลที่อ่านง่าย | ดูหน้าซ้ำ |
| UX-21-07 | S3 | `/help` | ไม่มีช่องทางติดต่อจริง (ดู HOTEL-21-04) | 2.4.4 / B10 | ใส่อีเมล/เบอร์/ลิงก์สนับสนุน | คลิกทดสอบ |

**คะแนนความสวยงาม (E1–E8, 1–5):** E1 ลำดับสายตา **4** (เห็นชัดว่าหน้านี้คืออะไร การ์ดสรุปก่อนรายละเอียด) · E2 layout/grid **4** (การ์ดเรียงสม่ำเสมอ มือถือเป็นคอลัมน์เดียว) · E3 spacing **4** (ระยะห่างสม่ำเสมอแบบ scale เดียว) · E4 typography **3** (ลำดับตัวอักษรดี แต่ข้อความรองเล็ก 12–14px และ contrast ต่ำ) · E5 สี **3** (ชุดสี navy/cream เหมาะกับโรงแรม แต่สีข้อความรองอ่อนเกิน) · E6 ความสม่ำเสมอ **4** (component/มุมโค้ง/ไอคอนชุดเดียวกัน) · E7 ความประณีต **4** (ภาพคม ไม่มีภาพแตก) · E8 เอกลักษณ์ **4** (ตรงแบรนด์ Hotel & Booking Suite) → เฉลี่ย **3.75**

**สิ่งที่ทำได้ดี:** ไม่มี horizontal overflow ที่ 360/768/1440 และ 320px · CLS ≤ 0.003 · heading/lang/alt ถูกต้องทุกหน้า · keyboard Tab ไล่ได้ตามลำดับและเห็น focus ชัดทุกจุด (ไม่ถูกบัง) · mobile drawer เปิด/ปิดได้จริง · หน้า legal อ่านง่ายและ contrast ผ่านทั้งหมด

**ต้องแก้ก่อนรับงาน:** UX-21-01 (contrast), UX-21-02 (label), UX-21-07/ HOTEL-21-04 (ช่องทางช่วยเหลือจริง) · ที่เหลือเป็น Minor/Polish

## 8) Security review (2026-12-21) — web-security-audit

### Scope
- **Target / code area:** `00-PRODUCTS/Micro-Business-Hotel` — `app/api/**`, `lib/auth/**`, `lib/tenant-policy.ts`, `lib/rate-limit.ts`, `lib/bridge-*.{ts,mjs}`, `lib/core-link.ts`, `proxy.ts`, `next.config.ts`, `prisma/schema.prisma`, `package.json`
- **Review type:** source review (static) + passive ตรวจ header จาก deployed (ไม่มีการโจมตี/live exploit)
- **Exclusions:** การตั้งค่าโปรเจกต์บน Vercel, ระบบ Core/MBA, ค่าความลับจริงใน `.env*`, DAST/penetration test, native mobile app

### Summary
ไม่พบ **Critical/High** · พบ **Medium 2 · Low 4 · Informational 3** · การแยกข้อมูลตาม tenant ทำได้ดีทุก API ที่ตรวจ (ใช้ `companyId` จาก session ผ่าน `requireRole` และตรวจ object-level ด้วย `findFirst({ id, companyId })` ก่อน update/delete ทุกจุด) · จุดที่ควรแก้ก่อนคือ **login ไม่มี rate limit** และ **image proxy ไม่ตรวจสิทธิ์/tenant**

> หมายเหตุ (2026-12-23): สถานะในตารางนี้เป็น ณ วันตรวจ 2026-12-21; ข้อที่โค้ดแก้ภายหลังแล้วตาม §9: SEC-21-01 (login shared rate limit), SEC-21-02 (image proxy auth + tenant), SEC-21-04 (API token_version), SEC-21-05 (CSP บางส่วน), SEC-21-06 (password min 8), SEC-21-08 (magic bytes + 4MB)

| ID | ระดับ | สถานะ | ประเด็น (หลักฐาน) | ตำแหน่ง | ผลกระทบ / เงื่อนไข | วิธีแก้ |
|---|---|---|---|---|---|---|
| SEC-21-01 | Medium | Confirmed | `/api/auth/login` ไม่มี rate limiting เลย (ไม่มี `checkRateLimit` ทั้งที่ `lib/rate-limit.ts` มีอยู่และ `/api/register` ใช้) | `app/api/auth/login/route.ts` | เดารหัสผ่านได้ไม่จำกัด; bcrypt cost 12 ช่วยช้าแต่ไม่หยุดการโจมตีระยะยาว | จำกัดตาม IP+อีเมล (เช่น 10 ครั้ง/10 นาที) ด้วย shared store และหน่วงเมื่อผิดซ้ำ |
| SEC-21-02 | Medium | Confirmed | `/api/images/[...pathname]` เสิร์ฟ blob แบบ private โดย**ไม่ตรวจ session/tenant** และไม่ตรวจ prefix ของร้าน | `app/api/images/[...pathname]/route.ts` | ใครก็ตามที่รู้ pathname อ่านรูปของ tenant อื่นได้; path สุ่มยากแต่หลุดได้ทาง history/แชท/log และถูก cache แบบ `public` 1 วัน | ต้อง `requireRole` + ตรวจว่า pathname เป็นของร้านใน session (หรือ signed URL อายุสั้น) + `Cache-Control: private` |
| SEC-21-03 | Low | Confirmed | Rate limiter เป็น in-memory ต่อ instance และ `getClientIp` เชื่อค่าแรกของ `X-Forwarded-For` | `lib/rate-limit.ts` | ปลอม header ได้ถ้า platform ต่อท้ายค่า และไม่แชร์ข้าม instance/serverless | ใช้ shared store (Redis) และอ่าน IP จาก hop ที่ platform กำหนด |
| SEC-21-04 | Low | Confirmed | Logout ลบแค่ cookie ไม่ revoke JWT (อายุ 7 วัน) | `lib/auth/session.ts` | token ที่หลุดยังใช้ได้จนหมดอายุ | เพิ่ม session version/denylist หรือ token อายุสั้น + rotation |
| SEC-21-05 | Low | Confirmed | ไม่มี CSP header (มีแค่ X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy; HSTS มาจาก Vercel) | `next.config.ts` | ลดความสามารถป้องกัน XSS/injection ที่หลุดมา | เพิ่ม CSP อย่างน้อย `default-src 'self'` พร้อมทดสอบหน้าจริง |
| SEC-21-06 | Low | Confirmed (ณ 2026-12-21) | รหัสผ่านผู้ใช้ที่สร้าง/แก้ผ่าน API ขั้นต่ำ 6 ตัว ขณะที่สมัคร 8 ตัว (ปัจจุบันโค้ดเป็น `min(8)` ทั้ง create และ update แล้ว) | `app/api/users/route.ts:63`, `app/api/users/[id]/route.ts:13` | รหัสผ่านพนักงานอ่อนเกินนโยบาย | ใช้ขั้นต่ำ 8–12 ร่วมกับนโยบายเดียวทั้งระบบ |
| SEC-21-07 | Informational | Confirmed | `/api/register` ตอบ 409 `EMAIL_TAKEN` (บอกได้ว่าอีเมลมีอยู่) ส่วน login ใช้ข้อความกลาง (ดีแล้ว) แต่ตอบ 400 `SHOP_CODE_REQUIRED` เฉพาะ shared test email | `app/api/register/route.ts`, `app/api/auth/login/route.ts` | เปิดเผยว่ามีบัญชีอีเมลนั้น ( enumeration ) | ตอบกลาง ๆ หรือใช้ขั้นตอนยืนยันทางอีเมล |
| SEC-21-08 | Informational | Confirmed | อัปโหลดตรวจแค่นามสกุลไฟล์ ไม่ตรวจ magic bytes/ขนาดจริง | `app/api/upload/route.ts` | จำกัดเฉพาะ admin และเสิร์ฟด้วย `nosniff` + content-type จาก blob จึงไม่รันโค้ดได้; เสี่ยงใช้พื้นที่/แบนด์วิดท์ | ตรวจ magic bytes + จำกัดขนาด |
| SEC-21-09 | Informational | Confirmed | ไม่มี MFA / password reset / account lockout ในโมดูลนี้ | ทั้งระบบ | ความเสี่ยงบัญชีถูกยึดหากรหัสผ่านหลุด | พิจารณา TOTP/reset flow ตามมาตรฐานพี่ฆัง |

**สิ่งที่ทำได้ดี (ยืนยันจากโค้ด):** ทุก API ใช้ `requireRole` และ `companyId` จาก session (ไม่ใช้ env ในการ scope tenant) · object-level access ตรวจก่อนแก้/ลบทุก route · login ใช้ generic error + bcrypt 12 rounds + จำกัด 72 ไบต์ที่สมัคร · production ปฏิเสธ `SESSION_SECRET` ที่อ่อน · cookie เป็น `httpOnly`, `secure` ใน production, `sameSite=lax` · ไม่มี raw SQL ที่ต่อสตริง (ใช้ parameterized) · ไม่พบ `dangerouslySetInnerHTML`/`eval` · Bridge key เข้ารหัส AES-256-GCM + scrypt salt ต่อ record และไม่ส่งกลับเบราว์เซอร์ · ตรวจ request body ด้วย zod ทุก route · CSRF baseline ได้จาก `sameSite=lax` + JSON body (ทุก write เป็น POST/PATCH/DELETE ไม่มี state-changing GET) · audit dependencies: `pnpm audit --prod` = ไม่พบช่องโหว่ที่รู้จัก · unit test การเข้ารหัสคีย์ผ่าน 5/5

### Checks performed
- อ่านโค้ด auth/session/rbac/tenant/rate-limit และ API ทั้งหมดในโมดูล
- grep หา raw SQL, `dangerouslySetInnerHTML`, `eval`, child_process, การ log ค่าความลับ → ไม่พบ
- ตรวจ header จาก deployed แบบ passive (HSTS มี, CSP ไม่มี)
- `pnpm audit --prod` → No known vulnerabilities
- `node --test tests/bridge-credential.test.mjs` → 5 pass

### Limitations
- ไม่ได้ทดสอบโจมตีบนระบบจริง, ไม่ได้รัน DAST/fuzzing, ไม่ได้ทดสอบ Core/MBA หรือการตั้งค่าบน Vercel
- ไม่ได้อ่านค่าความลับใน `.env*` ตามนโยบาย
- ไม่ได้ทดสอบ behavior runtime เช่น rate-limit จริง หรือ multi-instance (สมมติฐานจากโค้ด)
- การประเมิน contrast/UX อยู่ในหัวข้อ 6–7 ไม่ใช่ส่วนความปลอดภัย

## 9) ตรวจซ้ำหลัง dev แก้ (2026-12-21 รอบ 2)

> MODE: TESTER (อ่านอย่างเดียว ไม่แก้โค้ด) · ตรวจ deployed https://micro-business-hotel.vercel.app · หลักฐานภาพ (รอบนั้น): `screenshots-retest/` (ถูกรวม/ลบแล้วในรีวิว 2026-12-23 — ดูภาพชุดใหม่ที่ `screenshots/` และ `screenshots-mobile/`) · commits ที่ตรวจ: `08e9d25`, `412b20d`, `ed3a4cf`, `a49a8db`, `6af85b3`, `6c21c70` |

**ข้อจำกัดและวิธีแก้:** บัญชีทดสอบ Hotel เดิม (`qa.test.hotel.*`) ถูกทำเครื่องหมาย **retired** และบัญชีใน `TEST-DATA-MASTER.md` (U08–U10 ฯลฯ) ล็อกอิน deployed ไม่ได้ (API ตอบ 401) → สมัครร้านทดสอบใหม่ผ่านหน้า `/register` จริงเมื่อ 2026-12-21 (รหัสร้าน `RAH7KZH`, ชื่อ "QA Retest Hotel") เพื่อคลิกตรวจหน้า staff ได้ครบ · credential เก็บที่ `/tmp/opencode/hotel-retest-account.json` (ไม่ commit, ไม่พิมพ์ในเอกสาร)

| เรื่อง | ผลตรวจซ้ำ | หลักฐาน |
|---|---|---|
| Terms: ทรัพย์สินทางปัญญา + คืนเงิน/ยกเลิก | ✅ **แก้แล้วจริง** — เพิ่มข้อ 10 (IP) และ 11 (คืนเงิน/ยกเลิก, 30 วัน, อีเมล) + ชื่อบริษัทจริง | `/terms` deployed ([screenshots/terms.png](screenshots/terms.png)) |
| Privacy: ชื่อบริษัท/ที่อยู่/อีเมล/ระยะเก็บ/DPO | ✅ **แก้แล้ว** — ระบุบริษัทจริง, เก็บ 90 วัน/ภาษี 5 ปี, หัวข้อ 10 DPO + อีเมล PDPA | `/privacy` deployed |
| Legal: ข้อมูลบริษัท | ✅ **แก้แล้ว** — ชื่อ/ที่อยู่/เลขผู้เสียภาษี/อีเมลจริง และ deployed ไม่มี `[เบอร์โทร]` แล้ว | `/legal` deployed |
| Help: ช่องทางติดต่อ | ✅ **แก้แล้ว** — มี `mailto:grids@microtronic.biz` + ฟอร์มส่งข้อความ (1 ฟอร์ม) | `/help` deployed ([screenshots/help.png](screenshots/help.png), [screenshots/help-filled.png](screenshots/help-filled.png)) |
| Sidebar: ลิงก์ Terms/Privacy | ✅ **แก้แล้วและยืนยัน deployed** — sidebar มี 10 เมนู (admin) รวม `/terms`, `/legal`, `/privacy` และ `/help` | คลิกจริงหลังล็อกอินร้าน RAH7KZH |
| Settings: input ไม่มี label | ✅ **แก้แล้วและยืนยัน deployed** — ตรวจแล้วไม่เหลือ input/select/textarea ที่ไม่มีชื่อ 0 จุด | หน้า `/staff/settings` |
| เป้ากดบนจอสัมผัส ≥44px | ✅ **แก้แล้วและยืนยัน deployed** — หน้าตาราง rooms/bookings/housekeeping/settings ไม่เหลือเป้ากด <44px (0 จุด), เมนู drawer สูง 44px ทุกอัน | วัดที่ 390px touch |
| Register checkbox 40px | ✅ แก้แล้ว (สูง 44px) | วัดจริง |
| Contrast ข้อความรอง | ✅ **แก้แล้วและ deployed** — `6b66001` ปรับสี 7 หน้า · วัดซ้ำ 2026-12-23: `/`, `/login`, `/register` = 0 จุดต่ำกว่า 4.5:1 (เดิม 10/5/3) | สคริปต์คำนวณ WCAG ratio |
| LCP | ✅ **landing ผ่าน** — วัดเอง 2026-12-23: 1.60s (360px) · 1.58s (1440px) ต่ำกว่า 2.5s · dashboard ยังไม่ได้วัดแยก (ไม่มีบัญชีทดสอบในเครื่องนี้) | PerformanceObserver |
| PWA / ติดตั้งเป็นแอป | ✅ manifest มีแล้ว — `/manifest.webmanifest` = 200 (service worker ยังไม่มี) | request deployed |
| Login rate limit | ✅ **shared DB-backed** — `02bf024` ใช้ตาราง `mbs_hotel_rate_limits` แบบ atomic upsert · dev ยืนยัน deployed 401×10 → 429×2 (ไม่ทดสอบ brute-force ซ้ำบน production) | `lib/shared-rate-limit.ts` |
| Rate limiter shared store | ✅ ทำแล้ว (ฐานข้อมูลโมดูล) | `lib/shared-rate-limit.ts` |
| Image proxy: content-type สะท้อนอะไรก็ได้ | ✅ **แก้แล้ว** — allowlist raster + `nosniff` + `Cache-Control: private` | commit `08e9d25` |
| Image proxy: ไม่ตรวจสิทธิ์/tenant | ✅ **แก้แล้วและ deployed** — `c63b72d` ใช้ `requireRole` + ตรวจ prefix `product-images/<shop>` · ทดสอบไม่ล็อกอิน = 401 | route ปัจจุบัน |
| CSP / กันฝัง iframe | 🟠 **บางส่วน** — deployed มี `frame-ancestors 'none'`, `X-Frame-Options: DENY` ✅ แต่ CSP ไม่มี `default-src`/`script-src` จึงกัน XSS ได้จำกัด | curl header + `next.config.ts` |
| รหัสผ่านพนักงานขั้นต่ำ 8 | ✅ **แก้แล้ว** ทั้ง create และ update | `app/api/users/route.ts:63`, `[id]/route.ts:13` |
| Revoke JWT ตอน logout | ✅ **แก้ในโค้ด (local) / เคยยืนยัน API บน deployed** — `46ab317` เพิ่ม `token_version`; `fb79e09` เปลี่ยน `app/staff/layout.tsx` ให้ตรวจ DB (`active/tokenVersion/companyId`) และ redirect `/login?expired=1`; `29d9f4b` กัน redirect loop เมื่อ token ถูก revoke. ผลทดสอบ API เดิม (2026-12-21): `/api/rooms` 200 → 401 หลัง logout. **คงเหลือ:** retest หน้า `/staff/*` บน deployed หลัง deploy commits ล่าสุดเพื่อยืนยัน end-to-end | `app/staff/layout.tsx`, `proxy.ts`, `lib/auth/rbac.ts` |
| Upload ตรวจ magic bytes | ✅ **แก้แล้ว** — `02bf024` ตรวจ signature + จำกัด 4MB (ตรวจจากโค้ด ยังไม่รัน runtime) | `app/api/upload/route.ts` |
| แจ้งอีเมลซ้ำ (enumeration) | ❌ ยังไม่แก้ — ต้องมี flow ยืนยันอีเมล | `app/api/register/route.ts` |

**สรุปให้พี่ฆัง (อัปเดต 2026-12-23):** ปิดได้แล้วเกือบทั้งหมด — Terms/Privacy/Help/sidebar/settings label/เป้ากด/checkbox/รหัสผ่าน 8/manifest/เบอร์โทร/contrast/rate limit (shared DB)/upload magic bytes/image proxy สิทธิ์+tenant/LCP landing · **ยังเหลือ 3 เรื่อง:** CSP `script-src` · register email enumeration · JWT revoke ที่ยังไม่ครอบหน้า `/staff/*` (API ปิดแล้ว) · dashboard LCP ยังต้องวัดแยก

**หมายเหตุภาพ:** `screenshots-retest/` มีหน้า public ที่เปิดได้โดยไม่ล็อกอิน (home, login, register, terms, privacy, legal, help + mobile 5 หน้า) และหน้า staff หลังล็อกอินร้านทดสอบ RAH7KZH (dashboard, rooms, bookings, housekeeping, settings + mobile 5 หน้า + เมนูเปิด)

### ผลการล็อกอิน (2026-12-21)

| บัญชี | แหล่งที่มา | ผล |
|---|---|---|
| `qa.test.hotel.*` | `.env.local` / README (เดิม) | ❌ retired — 401 "อีเมลหรือรหัสผ่านไม่ถูกต้อง" |
| U04–U20 (17 บัญชี) | `TEST-DATA-MASTER.md` | ❌ 401 ทุกบัญชี (ไม่มีใน DB ของ deployment นี้) |
| ร้านทดสอบใหม่ `RAH7KZH` + owner | สมัครผ่าน `/register` จริง | ✅ เข้า `/staff/dashboard` ได้ |

### ตรวจสอบข้อมูลในร้านทดสอบ `RAH7KZH`

| หน้า | ข้อมูลที่พบ |
|---|---|
| Dashboard | ห้องพักทั้งหมด 0 · พร้อมให้บริการ 0 · มีผู้เข้าพัก 0 · กำลังเข้าพัก 0 · ไม่มีการจองรอเข้าพัก · ไม่มีงานแม่บ้านค้าง |
| ห้องพัก | 0 ห้อง — "ยังไม่มีห้องพัก" |
| การจอง | 0 รายการ |
| แม่บ้าน | 0 งาน (pending) · แสดง 0 |
| พนักงาน | owner 1 คน (role ผู้ดูแล/admin) |
| ตั้งค่า | ยังไม่มีหมวดหมู่ · ข้อมูลโรงแรมว่าง |

> หมายเหตุ: ตอนเก็บข้อมูล (~0.9 วิหลังโหลด) รายการ bookings/housekeeping/users ยังแสดง "กำลังโหลด..." ก่อนขึ้นเลข 0 — เป็นอาการโหลดช้าเล็กน้อย ไม่ใช่ error

## 10) คลิกจริงบน deployed (2026-12-23) — ไม่ได้ดูจากเอกสาร

> เปิดเว็บจริงด้วย browser, สมัครร้านทดสอบใหม่ (UI), ล็อกอิน, คลิกทุกเมนู, สร้างห้อง/การจอง, เช็กอิน/เช็กเอาต์ · หลักฐานภาพ: `screenshots-live/` (หน้า public 7 หน้า) และ `screenshots-live_*.png` ที่ root ของโฟลเดอร์นี้ (หน้า staff/debug)

**ผ่านจริง:** หน้า public ทั้ง 7 หน้า = 200 · ลิงก์ภายในทั้งหมด = 200 · ไม่มี console error / 5xx · สมัครและล็อกอินผ่านฟอร์มได้ · sidebar 10 เมนูเปิดได้ครบ · สร้างห้อง 101 สำเร็จ · สร้างการจองสำเร็จ · จองซ้ำช่วงเวลาเดิมถูกปฏิเสธ 409 ถูกต้อง · เช็กอินได้และห้องเปลี่ยนเป็น occupied · มือถือ 390px: ไม่มี horizontal overflow และไม่มี input ที่ไม่มี label ใน 6 หน้า staff · drawer เปิดได้ 10 ลิงก์

**ปัญหาที่เจอจากการคลิกจริง:**
| ID | ระดับ | หน้า | สิ่งที่เกิดขึ้นจริง | หลักฐาน |
|---|---|---|---|---|
| LIVE-23-01 | 🟠 Major | `/staff/bookings` | กด "เช็กเอาต์" ของการจองที่ยังไม่ถึงวันเช็กอิน (24 ธ.ค.) แล้วหน้าเว็บไม่เปลี่ยน · API ตอบ `400 {"error":"วันเช็กเอาต์ต้องอยู่หลังวันเช็กอิน"}` · ระบบยอมให้กด "เช็กอิน" ล่วงหน้าได้ทั้งที่ยังไม่ถึงเวลา | PATCH 400 + หน้าเว็บไม่เปลี่ยน · **เกณฑ์เดิม `[role=alert]` ว่างใช้ไม่ได้**: โค้ด `app/staff/bookings/page.tsx:154` แจ้งด้วย `window.alert()` (native dialog ไม่สร้าง `[role=alert]` ใน DOM) → ต้อง retest โดยดู native dialog จริง ไม่ใช่สรุปจาก DOM |
| LIVE-23-02 | 🟠 Major | `/staff/housekeeping` | กด "สร้างงาน" โดยยังไม่เลือกห้อง → ไม่มี request ส่งออก | **ขัดกับโค้ดปัจจุบัน**: `app/staff/housekeeping/page.tsx:134` มี `required` และ `createTask()` (บรรทัด 58–60) เรียก `setFormError("กรุณาเลือกห้อง")` พร้อมแสดงข้อความ (บรรทัด 162) → ต้อง retest deployed ก่อนยืนยันว่ายังเกิด หรือเป็นสถานะเก่าก่อน dev แก้ |

## 11) รีวิวใหม่ (2026-12-23/24) — หลังลบภาพเก่าและถ่ายหลักฐานใหม่

> MODE: TESTER + DEV (อ่าน/รันทดสอบ ไม่แก้โค้ดแอป) · deployed จริง `https://micro-business-hotel.vercel.app` · Chromium headless (Playwright) คลิก/กรอกจริง · ภาพหลักฐานใหม่: `screenshots/` + `screenshots-mobile/` (ภาพเก่าถูกลบก่อนถ่ายใหม่)

### 11.1 ล็อกอินตาม TEST-DATA-MASTER (2026-12-24)

| บัญชี | ร้าน | Role | API login | หลังกด submit |
|---|---|---|---|---|
| U08 `owner.hotel@exb.example.test` | `RHABAAX` | admin | ✅ 200 | 🔴 ค้างหน้า `/login` (ไม่ redirect) แต่ cookie ถูกตั้ง → เปิด `/staff/*` ต่อได้ |
| U09 `kitchen.hotel@exb.example.test` | `RHABAAX` | kitchen | ✅ 200 | บางรอบ redirect ได้ / บางรอบค้าง `/login` |
| U10 `cashier.hotel@exb.example.test` | `RHABAAX` | cashier | ✅ 200 | บางรอบ redirect ได้ / บางรอบค้าง `/login` |

- หมายเหตุ: ก่อนหน้านี้ (2026-12-23 เช้า) U08–U10 ตอบ **401** ทั้งหมด; หลังข้อมูลใน Neon ครบแล้ว ตอบ **200** ทั้งหมด ✅
- **LIVE-23-03 (🔴 ยังเกิด, ไม่แน่นอน):** API login 200 + cookie ตั้งแล้ว แต่ UI ไม่พาไป `/staff/dashboard` (ค้าง `/login`) — หลักฐาน `screenshots/login-after-submit.png`
- U08–U10 ใช้รหัสจาก `TEST-DATA-MASTER.md` (Test@EX2608–2610) และร้าน `RHABAAX`

### 11.2 สิทธิ์ตามบทบาท (ทุกหน้า 6 หน้า × 3 บทบาท)

| บทบาท | เมนูที่เห็น (sidebar) | หน้าที่ยิง API ผ่าน | หน้าที่เปิดได้แต่ API ถูกปฏิเสธ |
|---|---|---|---|
| admin (U08) | 10 | dashboard, rooms, bookings, housekeeping, users, settings | — |
| kitchen (U09) | 1 (dashboard) | dashboard | rooms/bookings/housekeeping/users = **403**, settings = 200 (categories) แต่ core-link 403 |
| cashier (U10) | 4 (dashboard, rooms, bookings, housekeeping) | dashboard, rooms, bookings, housekeeping | users = **403**, settings = 200 (categories) แต่ core-link 403 |

**Finding LIVE-24-01 (🟠 Major, authorization/UX):** หน้า `/staff/users`, `/staff/rooms`, `/staff/bookings`, `/staff/housekeeping`, `/staff/settings` **ไม่ตรวจ role ที่ระดับหน้า** — พนักงาน kitchen/cashier พิมพ์ URL ตรงก็เปิดหน้าได้เต็มรูปแบบ (แม้ API ตอบ 403) ทำให้เห็นหน้าจอว่าง/โหลดไม่ขึ้นโดยไม่มีข้อความ "ไม่มีสิทธิ์" · หลักฐาน `screenshots/u09-staff__rooms.png`, `u09-staff__users.png`, `u10-staff__users.png`, `u10-staff__settings.png`

**Finding LIVE-24-02 (🟠 Major, error handling):** cashier กดเพิ่มหมวดหมู่ใน `/staff/settings` → API `POST /api/categories` = **403** และหน้าเด้ง native alert ว่า **"Failed to fetch"** (ภาษาอังกฤษดิบ ไม่บอกว่าไม่มีสิทธิ์) · หลักฐาน `screenshots/u10-settings-after-action.png` + dialogs ที่บันทึกจากรันจริง

### 11.3 ฟีเจอร์ที่ทำจริงได้ (คลิก/กรอกจริง)

| การกระทำ | admin U08 | cashier U10 |
|---|---|---|
| สร้างห้อง (`POST /api/rooms`) | ✅ 201 | ✅ 201 |
| ดูรายการห้อง/การจอง/แม่บ้าน | ✅ | ✅ |
| สร้างการจอง (`POST /api/bookings`) | ✅ (สร้างสำเร็จจากฟอร์ม) | ✅ (สร้างสำเร็จ; ลองซ้ำห้อง/ช่วงเดิม = **409 ถูกต้อง**) |
| เช็กอิน/เช็กเอาต์ (`PATCH /api/bookings/[id]`) | ✅ เช็กอินได้ (PATCH 200) | ✅ มีปุ่มหลัง reload (ดูภาพ `u10-bookings-after-*`) |
| สร้างงานแม่บ้าน + ปิดงาน (`POST/PATCH /api/housekeeping`) | ✅ 201 + 200 | ✅ 201 |
| เพิ่มพนักงาน (`POST /api/users`) | ⛔ **403** จำนวนผู้ใช้ครบ 2 บัญชีตาม license (ไม่ใช่บั๊ก — แสดงข้อความถูกต้อง) | หน้าเปิดได้ แต่ API 403 |
| เพิ่มหมวดหมู่ (`POST /api/categories`) | ✅ 201 | ⛔ 403 + alert "Failed to fetch" (LIVE-24-02) |

### 11.4 Mobile (390×844)

- ทุกหน้า staff 6 หน้า: ไม่พบ horizontal overflow (scrollWidth = clientWidth = 390) ✅
- drawer เมนูเปิด/ปิดได้จริง ✅ · หลักฐาน `screenshots-mobile/staff__menu-open.png`
- ภาพ mobile ทุกหน้า: `screenshots-mobile/{home,login,register,terms,privacy,legal,help,staff__*}.png`

### 11.5 สรุปปัญหาที่เปิดอยู่ (สถานะ ณ ตรวจรอบนั้น)

| ID | ระดับ | สรุป | สถานะโค้ดปัจจุบัน (refresh 2026-12-26) |
|---|---|---|---|
| LIVE-23-03 | 🔴 | ล็อกอินสำเร็จ (200+cookie) แต่หน้าไม่ redirect ไป `/staff/dashboard` | **แก้ในโค้ด (local)**: `fb79e09` ใช้ `window.location.assign(next)` ใน `LoginForm` + page role guard/DB-backed session check; `29d9f4b` กัน redirect loop token revoked (`proxy.ts?expired=1`); `2a008e4` รับ JWT ที่ไม่มี `kind` claim. **รอ deploy + retest บน deployed** |
| LIVE-24-01 | 🟠 | หน้า staff ไม่ตรวจ role ที่ระดับหน้า (kitchen/cashier เปิดหน้า admin ได้ผ่าน URL; API 403) | **แก้ในโค้ด (local)**: `proxy.ts` มี `canOpenStaffPage()` redirect ไป `/staff/dashboard` เมื่อ role ไม่ตรง (users/settings=admin only; rooms/bookings/housekeeping=admin/cashier). **รอ deploy + retest** |
| LIVE-24-02 | 🟠 | cashier เพิ่มหมวดหมู่ → alert ดิบ "Failed to fetch" แทนข้อความไม่มีสิทธิ์ | **แก้ในโค้ด (local) ระดับ page guard**: proxy บล็อก cashier เข้า `/staff/settings` แล้ว redirect; settings มี `canManage` + friendly error. ยังควร retest deployed ว่าไม่มี path อื่นที่โชว์ `Failed to fetch` ดิบ |
| LIVE-23-04 | 🟠 | register รอ ~5–8 วินาที ระหว่างแสดง "กำลังสมัคร..." | **ยังเปิด (perf)**: `84b6892` ลด DB round trips ฝั่งโค้ดแล้ว แต่ SITEMAP §12.6 ระบุว่ายังไม่ deploy/ยังต้องวัดซ้ำ |

### 11.6 ข้อจำกัด

- Chromium headless เท่านั้น; ไม่ได้ทดสอบ screen reader, zoom 200%, INP field data
- ตรวจแบบคลิกจริงบน deployed; ไม่ได้ตรวจ Neon DB โดยตรง (workspace `.env` ชี้ localhost ไม่ใช่ Neon)
- ข้อมูลที่สร้างระหว่างทดสอบ (ห้อง/การจอง/งานแม่บ้าน/ร้านทดสอบ) เป็นข้อมูลทดสอบ 100% ตามกฎ MBSuite

### 11.7 สรุปปิดงานตรวจ (final, 2026-12-24)

**ยืนยันด้วยการคลิกจริงบน deployed:**
- ล็อกอิน U08 (admin) / U09 (kitchen) / U10 (cashier) ร้าน `RHABAAX` → API 200 ทั้ง 3 (หลัง MBA เปิดบัญชีคืน)
- admin: สร้างห้อง 201 · แก้ไขราคา 200 · เปลี่ยนสถานะ 200 · ลบห้องที่มีการจอง → 409 + alert ไทยถูกต้อง · สร้างการจอง → เช็กอิน → เช็กเอาต์ (PATCH 200, สถานะ "เช็กเอาต์แล้ว") · สร้างงานแม่บ้าน 201 · งาน `PATCH` 200 · เพิ่มหมวดหมู่ 201 · `PUT /api/settings` 200
- cashier: สร้างห้อง 201 · สร้างการจองสำเร็จ · จองซ้ำ → 409 ถูกต้อง · สร้างงานแม่บ้าน 201 · แก้ไข/ลบห้อง → 403 · เพิ่มหมวดหมู่ → 403 + alert `Failed to fetch` · หน้า users ไม่แสดงปุ่มปิดใช้งาน
- kitchen: sidebar 1 รายการ; หน้า rooms/bookings/housekeeping/users เปิดได้แต่ API 403
- mobile 390px: ทุกหน้า staff ไม่มี horizontal overflow; drawer เปิด/ปิดได้

**ยังไม่ปิด (ไม่ผ่านทั้งหมด จึงไม่ลบเอกสาร AUDIT):**
| ID | สถานะ (ณ 2026-12-24) | หมายเหตุ | สถานะโค้ดปัจจุบัน (refresh 2026-12-26) |
|---|---|---|---|
| LIVE-23-03 | 🔴 เปิด | login 200 แต่บางรอบไม่ redirect (พบซ้ำหลายรอบ) | แก้ในโค้ด local (`fb79e09`,`29d9f4b`,`2a008e4`) — รอ deploy+retest |
| LIVE-24-01 | 🟠 เปิด | หน้า staff ไม่ตรวจ role ระดับหน้า | แก้ในโค้ด local (`fb79e09` proxy role guard) — รอ deploy+retest |
| LIVE-24-02 | 🟠 เปิด | alert ดิบ `Failed to fetch` เมื่อ API 401/403 (พบทั้ง settings และ users) | proxy บล็อกหน้า settings/users ตาม role แล้ว (`fb79e09`) + settings มี friendly error — รอ deploy+retest path อื่น |
| LIVE-24-03 | 🟠 code เปิด (DB แก้แล้ว) | PATCH users ไม่กันการปิดบัญชีตัวเอง | แก้ในโค้ด local (`ab285c9`) — รอ deploy+retest |
| LIVE-24-04 | 🟠 เปิด | cashier เห็นปุ่มแก้ไข/ลบห้องแต่ API 403 → alert `forbidden` | แก้ในโค้ด local (`fb79e09` rooms `canManage` admin-only) — รอ deploy+retest |
| LIVE-23-04 | 🟠 เปิด | สมัครร้านใหม่ช้า ~5–8s | มี perf fix local (`84b6892`) ยังไม่ deploy/ยังไม่วัดซ้ำ |

**ข้อจำกัด:** Chromium headless; ไม่ได้ทดสอบฟอร์ม help ส่งจริง / การเชื่อม Core / bridge retry (มีผลภายนอก), screen reader, zoom 200% · การทดสอบ HK "เสร็จแล้ว" ผ่านปุ่มใน UI ยืนยันไม่ครบเพราะหน้าโหลดไม่เสถียรเป็นบางรอบ (แต่ `PATCH /api/housekeeping/[id]` ตอบ 200 ในรันจริงครั้งก่อน)

## 12) ตรวจใหม่ทั้งหมด (2026-12-24) — คลิกจริง กรอกจริง ทุก account

> deployed `29d9f4b` (ยังไม่รวม `84b6892` perf) · Chromium headless · ภาพ: `screenshots/`, `screenshots-mobile/`

### 12.1 บัญชีที่ทดสอบ
| บัญชี | ร้าน | Role | ล็อกอิน |
|---|---|---|---|
| U08 `owner.hotel@exb.example.test` | RHABAAX | admin | ✅ |
| U09 `kitchen.hotel@exb.example.test` | RHABAAX | kitchen | ✅ |
| U10 `cashier.hotel@exb.example.test` | RHABAAX | cashier | ✅ |

### 12.2 หน้า public 7 หน้า × desktop/mobile
- ทั้ง 14 ครั้ง: HTTP 200 · `h1` = 1 · ไม่มี horizontal overflow · ไม่มี input/select/textarea ที่ไม่มีชื่อ · ไม่มี console error
- เป้ากดเล็กกว่า 24px ที่เหลือเป็นลิงก์ข้อความในประโยค (ยกเว้นได้) และ checkbox `/register` 13×16 ซึ่งอยู่ใน `<label>` ขนาดใหญ่ (มีผลกับ WCAG 2.5.8 แบบ minor)

### 12.3 สิทธิ์ตามบทบาท (6 หน้า staff)
| บทบาท | เข้าได้ | ถูกเด้งไป dashboard |
|---|---|---|
| admin U08 | ทุกหน้า (dashboard, rooms, bookings, housekeeping, users, settings) | — |
| cashier U10 | dashboard, rooms, bookings, housekeeping | users, settings |
| kitchen U09 | dashboard | rooms, bookings, housekeeping, users, settings |
- ทุกหน้า staff: `h1` = 1 · ไม่มี overflow (desktop 1440 และ mobile 390)
- cashier หน้า rooms = read-only (ปุ่มเพิ่ม/แก้ไข/ลบ 0 · select สถานะ 0) · หน้า housekeeping มีปุ่มแถวงาน (3) ตามสิทธิ์ admin/cashier

### 12.4 ฟีเจอร์ที่คลิก/กรอกจริง (API status)
| ฟีเจอร์ | admin U08 | cashier U10 | หลักฐาน |
|---|---|---|---|
| สร้างห้อง | ✅ 201 | ✅ 201 (รอบก่อน) | `u08-rooms-*` |
| แก้ไขราคาห้อง | ✅ 200 | ⛔ 403 (ปุ่มถูกซ่อนแล้ว) | `u08-rooms-edit-saved.png` |
| เปลี่ยนสถานะห้อง | ✅ 200 | ⛔ (ไม่มี select) | `u08-rooms-status-changed.png` |
| ลบห้องว่าง | ✅ 200 | ⛔ 403 (ปุ่มซ่อน) | `u08-rooms-deleted.png` |
| ลบห้องที่มีการจอง | ⛔ 409 + alert ไทยถูกต้อง | — | dialogs |
| สร้างการจอง | ✅ 201 | ✅ 201 | `u08-bookings-form-filled.png`, `u10-bookings-created.png` |
| เช็กอิน → เช็กเอาต์ | ✅ 200 → 200 | ✅ (รอบก่อน) | `u08-bookings-checkin.png`, `u08-bookings-checkout.png` |
| ยกเลิกการจอง | ✅ 200 | ✅ 200 | `u10-bookings-cancelled.png` |
| สร้าง/ปิด/ลบงานแม่บ้าน | ✅ 201/200/200 | ✅ 201/200 | `u08-housekeeping-*`, `u10-housekeeping-cycle.png` |
| เพิ่มพนักงาน | ⛔ 403 "จำนวนผู้ใช้ครบตามสิทธิ์ (2 บัญชี)" = พฤติกรรม license ถูกต้อง | หน้าไม่แสดงปุ่ม | `u08-users-create-result.png` |
| ปิดใช้งานบัญชีตัวเอง | ⛔ 400 ถูกปฏิเสธ | ไม่มีปุ่ม | `u08-users-final.png` |
| บันทึกข้อมูลโรงแรม | ✅ `PUT /api/settings` 200 | หน้าถูกเด้ง | `u08-settings-hotel-saved.png` |
| เพิ่มหมวดหมู่ | ✅ 201 (ลบมี confirm; รอบนี้สคริปต์พลาดแท็บจึงไม่ยืนยันซ้ำ) | ⛔ หน้าเด้งแล้ว | `u08-settings-*` |
| ออกจากระบบ | ✅ `POST /api/auth/logout` 200 → `/login` | — | `u08-after-logout.png` |

### 12.5 Mobile staff (390×844)
- ทุกหน้า staff ที่บทบาทนั้นเข้าถึงได้: ไม่มี horizontal overflow (scrollWidth = clientWidth = 390)
- drawer เปิดได้จริง · ภาพ `screenshots-mobile/staff__{dashboard,rooms,bookings,housekeeping,menu-open}.png`

### 12.6 สถานะเปิดค้าง (ตรงกับ code ปัจจุบัน)
- **LIVE-23-04 (ความช้า) — ยังเปิด**: login API ≈ 2.6s + render dashboard ≈ 3.7s (deployed `29d9f4b`). Register สำเร็จแต่สคริปต์รอคงที่ 15s จึงวัดเวลาจริงไม่ได้.
  - Code แก้แล้ว (local, ยังไม่ deploy): Hotel `84b6892` `perf(auth): parallelize independent DB round trips on login, register and staff layout` (login rate-limit 2 query พร้อมกัน, register email-check+bcrypt พร้อมกัน, staff layout user+license พร้อมกัน). `pnpm typecheck` ผ่าน.
  - สาเหตุที่ยังเหลือ (วัด): bcrypt cost 12 ~446ms ไม่ใช่ตัวหลัก; network/Neon latency + cold start Vercel ยังต้องวัดหลัง deploy.
  - ปิดข้อนี้ได้เมื่อ: deploy `84b6892` แล้ววัดซ้ำว่าเร็วขึ้น หรือเจ้าของตัดสินใจยอมรับ/เปลี่ยน bcrypt cost/infra.
- **ข้อจำกัดที่ยังไม่ทดสอบจริง (มีผลภายนอก/ต้องคีย์):** ส่ง help จริง, bridge retry หลังมี event จริง, เชื่อม Core ด้วยคีย์ใหม่, screen reader, zoom 200%

### 12.7 หมายเหตุเอกสาร
- ไฟล์นี้ (`Micro-Business-Hotel-SITEMAP.md`) เป็นจุดอ้างอิงหลักของ Hotel (จำนวนหน้า/สิทธิ์/หลักฐาน/สถานะ)
- เอกสาร audit ที่ซ้ำซ้อน/ปิดแล้วถูกลบออกจากโฟลเดอร์นี้แล้ว (เก็บประวัติใน git)

## 13) Doc refresh (2026-12-26) — Code vs Doc

- ผู้ตรวจ: Copilot (gpt-5.3-codex) — อ่านโค้ดจริง + `git log` (ไม่แตะ DB/ไม่ deploy/ไม่ push)
- โค้ดอ้างอิง: `00-PRODUCTS/Micro-Business-Hotel` @ `434e5d2` (local)
- สิ่งที่อัปเดตให้ตรง:
  - §9 JWT revoke: เดิมระบุ layout ไม่ตรวจ `tokenVersion` → ปัจจุบันโค้ดตรวจแล้ว (`app/staff/layout.tsx`, `fb79e09`/`29d9f4b`)
  - §11.5/§11.7: เพิ่มคอลัมน์สถานะโค้ดปัจจุบันสำหรับ LIVE-23-03/24-01/24-02/24-03/24-04 (มี fix ในโค้ด local, รอ deploy+retest)
  - §12.6 LIVE-23-04: คงสถานะเปิด (มี perf fix `84b6892` ในโค้ด local แต่ยังไม่ deploy/ไม่วัดซ้ำ)
- ข้อจำกัด: ไม่ได้ยืนยัน deployed/prod DB ในรอบนี้; ห้ามรายงานว่า "ผ่าน deployed" โดยไม่มีหลักฐานใหม่
