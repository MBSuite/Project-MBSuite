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

## Verification
- `npx tsc --noEmit` ผ่าน: Suite, Rental, Retail, Service, Pharmacy
- browser: Suite modal + sidebar (local dev)
- ไม่มี push/deploy/Vercel login/แตะ prod DB ในงานนี้
