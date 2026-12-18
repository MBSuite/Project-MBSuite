# Fixes + UX standard alignment — 2026-12-18

## 1) Suite `/admin/customers` — เลิกใช้ `window.prompt()`
- เปลี่ยนเป็น modal ฟอร์ม (`<form>`): ชื่อบริษัท/ลูกค้า (บังคับ, ≥2 ตัวอักษร, max 120) + จำนวนผู้ใช้สูงสุด (1–50)
- validation ฝั่ง client + แสดง error จาก API ในฟอร์ม; ปุ่ม disabled ระหว่างบันทึก
- ตรวจ local (dev server `localhost:3007`): เปิด modal, กด submit ตอนชื่อว่าง → แสดง "กรุณากรอกชื่อบริษัท/ลูกค้าอย่างน้อย 2 ตัวอักษร" ✅ (ยังไม่ submit สร้างข้อมูลจริง)
- ไฟล์: `00-PRODUCTS/Micro-Business-Suite/app/admin/customers/page.tsx`

## 2) Service/Pharmacy — สร้างหมวดหมู่ได้ในฟอร์มทันที
- เมื่อยังไม่มีหมวดหมู่ ฟอร์มเพิ่มสินค้า/บริการมีช่อง "ชื่อหมวดหมู่ใหม่" + ปุ่ม "สร้าง" (POST `/api/categories`) แล้วเลือกหมวดที่สร้างให้อัตโนมัติ; ยังคงลิงก์ไปหน้าตั้งค่าไว้เป็นทางเลือก
- ไฟล์: `Micro-Business-Service/app/staff/products/page.tsx`, `Micro-Business-Pharmacy/app/staff/(workspace)/products/page.tsx`
- typecheck ผ่านทั้งสอง repo

## 3) FNB `/staff/cashier` + `/staff/tables` timeout — ข้อเท็จจริง
- รอบแรกที่เดินเมนู: `/staff/cashier` timeout 15s, `/staff/tables` timeout 60s
- ลองซ้ำทันที: ทั้งสองหน้าผ่าน ✅
- วัดจริงหลังโหลด: cashier `ttfb 317ms / DOMContentLoaded 2.59s / load 2.61s`; tables `ttfb 56ms / DCL 0.62s / load 0.64s`; ไม่มี resource ใดช้าเกิน 400ms
- สรุป: เป็นการ timeout ชั่วคราว (cold start/เครือข่าย/tab ว่าง) ไม่ reproduce; ไม่พบหลักฐานว่าโค้ดหน้าช้าเรื้อรัง

## 4) Admin Quick Stats `…` — ข้อเท็จจริง
- ไม่ได้เสีย: หลังรอโหลดเสร็จค่าครบ `Total Shops 2 · Total Users 14 · Active Licenses 12 · AUDIT Licenses 0`
- `…` คือสถานะ loading เริ่มต้นของ `app/admin/page.tsx` (โดยตั้งใจ ไม่ใช่ dash ค้าง)
- วัด API ที่ deployed (session admin จริง): shops 200 (2.8s), users 200 (2.7s), licenses Active 200 (1.0s), audit 200 (1.1s) → ช้าที่ latency ฝั่ง API/Neon ไม่ใช่ logic ผิด
- git history: ครั้งสุดท้ายที่แก้ dashboard stats คือ `0d8286b` (2026-11-25, "align license expiry timezone and dashboard stats") ซึ่งเป็นตัวที่ทำให้แสดงเลขจริง ไม่ใช่ตัวที่ทำให้พัง
- ข้อสรุป: ไม่ใช่ regression ที่ Quick Stats; ถ้าต้องการให้เร็วขึ้นต้อง optimize query/latency ของ API (งานแยก)

## 5) มาตรฐาน font/sidebar (mbsuite-ux-skill)
มาตรฐาน: sidebar expanded 240px / rail 72px, เมนู 16px, เนื้อหาขั้นต่ำ 12px, touch ≥44px, ปุ่มเปิด/ปิดมี aria-label

| แอป | ก่อน | แก้แล้ว |
|---|---|---|
| Suite | `lg:w-80` (320px), rail 96px, mobile 320px, เมนู 14px, 9–10px หลายจุด, ปุ่มไม่มี aria-label | `lg:w-60` (240px), rail 72px, mobile `min(280px,86vw)`, เมนู 16px, ขั้นต่ำ 12px, เพิ่ม aria-label เปิด/ปิด/ย่อ |
| Retail | เมนู expanded 14px, rail/ป้าย 9–10px | เมนู 16px, ขั้นต่ำ 12px |
| Rental | เมนู 10–11px | เมนู rail 12px / expanded 16px, ขั้นต่ำ 12px |
| Service | เมนู 10–11px | เมนู rail 12px / expanded 16px, ขั้นต่ำ 12px |

- Rental/Retail/Service เดิมเป็น 72px rail + 240px expanded อยู่แล้ว (ตรงมาตรฐาน)
- ตรวจ local ด้วย browser (Suite `localhost:3007`): sidebar computed width **240px**, เมนู **16px** ที่ viewport 1229px ✅
- ตรวจ local ของโมดูลไม่ได้รอบนี้: dev server ที่รันอยู่ (`3003/3005/3006`) ตอบ login "เกิดข้อผิดพลาด" (ปัญหา server/env เดิม ไม่ใช่โค้ดที่แก้) → ไม่มี click evidence ของ 3 shell; การแก้เป็นคลาส Tailwind ตรงไปตรงมา + typecheck ผ่านทุก repo
- ยังไม่ deploy: การเปลี่ยนแปลงจะมีผลบนเว็บจริงหลังพี่ฆัง deploy (AI ไม่ deploy)

## 6) รอบ 2 (หลังพี่ฆังตรวจ deployed): drawer + row layout ทุกโมดูล
- ข้อสังเกตจริง: ที่ viewport < 1024px โมดูลแสดง rail 72px แบบ icon+label ซ้อนกันตัวเล็ก ส่วน Hotel/Admin/Suite ที่พี่ฆังอ้างเป็นมาตรฐานแสดงเมนูแบบ row
- แก้: Rental, Retail, Service, Hotel เปลี่ยน <1024px จาก rail ถาวรเป็น **mobile top bar + drawer** `min(280px,86vw)` (ปิดค่าเริ่มต้น, มี overlay, aria-label เปิด/ปิด), ภายในเป็น row layout icon+label **16px** ทุกความกว้าง, เมนูสูง ≥44px, ส่วนผู้ใช้/ออกจากระบบเป็น 12–16px
- แก้ Suite: ระยะห่างตัวอักษร AUTONOMOUS `tracking-[0.4em]` → `tracking-[0.2em]` (ตรวจ browser: 12px / letter-spacing 2.4px)
- ตรวจ local browser ได้เฉพาะ Suite; dev server ของโมดูลตอบ 500 ที่ `/api/auth/login` ในเครื่องนี้ (ปัญหา env/DB ของ dev server เดิม) → โมดูลยืนยันด้วย typecheck เท่านั้น ยังไม่มี click evidence ในรอบนี้
- typecheck ผ่าน: Suite, Rental, Retail, Service, Hotel
- ยังไม่ deploy การแก้รอบนี้ (AI ไม่ deploy)

## 7) รอบ 3: ความกว้าง desktop = 270px (คำสั่งพี่ฆัง; ปรับจาก 240 → 250 → 270)
- เปลี่ยน `lg:w-60` (240px) → `lg:w-[250px]` → `lg:w-[270px]` ใน Suite, Rental, Retail, Service, Hotel และ Admin
- อัปเดตมาตรฐานใน skill `mbsuite-ux-skill` ให้ตรงกัน (270px)
- ตรวจ browser local (Suite 3007): computed sidebar width = **270px** ✅
- typecheck ผ่าน; ยังไม่ deploy

## 8) รอบ 4: 270px + Geist ครบทุกแอป (คำสั่งพี่ฆัง)
- ความกว้าง desktop: **270px** ทุกแอป (6 โมดูล + Core + MBA) รวม FNB/Pharmacy ที่ยังเป็น 240px
- ฟอนต์ sidebar: **Geist** (`Geist, "Geist Fallback", Arial, Helvetica, sans-serif`) ทุกแอป (ก่อนหน้า Admin = Arial, Suite = Inter)
- FNB/Pharmacy: เปลี่ยน mobile rail → drawer `min(280px,86vw)` + row menu 16px เหมือนโมดูลอื่น
- ตรวจ browser local (Suite 3007): width **270px**, sidebar font **Geist**, เมนู 16px ✅
- typecheck ผ่านทั้ง 8 repo
- สถานะที่วัดจาก deployed (ก่อน deploy รอบนี้): Suite 250px/Inter/header 96px · Admin 240px/Arial/header 58px · Pharmacy 240px/Geist/header 62px · Hotel 240px/Geist/header 62px · Retail/Rental/Service 250px/Geist/header 71px

## 9) รอบ 5: header ใน sidebar = 96px มาตรฐานเดียวทุกแอป
- เจ้าของกำหนดค่ามาตรฐาน: width 270px · font Geist · menu 16px · AUTONOMOUS 12px/2.4px · **header 96px (`h-24`)**
- แก้ header เป็น `h-24` ใน Rental, Retail, Service, Hotel, Pharmacy, FNB, Admin (Suite เป็น `h-24` อยู่แล้ว)
- typecheck ผ่านทั้ง 7 repo; ยังไม่ deploy

## Verification
- `npx tsc --noEmit` ผ่าน: Suite, Rental, Retail, Service, Hotel, Pharmacy
- browser: Suite modal + sidebar + AUTONOMOUS spacing (local dev)
- ไม่มี push/deploy/Vercel login/แตะ prod DB ในงานนี้
