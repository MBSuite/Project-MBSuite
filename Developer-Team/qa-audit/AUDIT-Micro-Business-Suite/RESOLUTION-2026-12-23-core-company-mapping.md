# RESOLUTION (MBA→Core) — company mapping ของ U01–U03 (2026-12-23)

อ้างอิง handoff: `AUDIT-Micro-Business-Admin/CORE-LOGIN-DASHBOARD-DB-HANDOFF-2026-12-23.md`

## สาเหตุ (ยืนยันจาก DB จริง)
`users.company_id` ของทั้ง 3 บัญชีเป็น NULL ใน Neon (`neondb`)

## สิ่งที่แก้ (ทำแล้ว)
- สร้าง company `Example Food & Beverage Group Co., Ltd.` (id 76, plan PROFESSIONAL, max_users 100, business_type fnb) ตาม EX-CO-01
- `UPDATE users SET company_id = 76` สำหรับ
  - `superadmin@exa.example.test` (U01)
  - `admin.core@exa.example.test` (U02)
  - `user.core@exa.example.test` (U03)

## ผลตรวจหลังแก้
- SELECT: ทั้ง 3 บัญชีมี `company_id = 76` และมีแถว company จริง
- ทดสอบ deployed ด้วย browser จริง: ล็อกอิน U01 → เข้า `/` ได้ (dashboard โหลดปกติ ไม่ขึ้น "This page couldn't load")

## หมายเหตุ
- Defensive fix ใน Core (`b54433f`) ยังควรรักษาไว้ ไม่ผิด
- ไม่ได้ push/deploy โค้ด
