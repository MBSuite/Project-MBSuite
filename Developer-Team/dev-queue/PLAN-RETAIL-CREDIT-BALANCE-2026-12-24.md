# PLAN: ระบบสะสมยอด (accumulated balance/credits) สำหรับ Micro-Business-Retail — 2026-12-24

> ข้อมูลอ้างอิง: Micro-Business-Retail (repo `00-PRODUCTS/Micro-Business-Retail`) · รอบก่อนหน้า: PROMO-01 / CART-OVERSELL-01 (commit `51a00c1`) · local dev `http://localhost:3106` (DB `mbs_master_test`)
> แนคต-ready markdown (นำไปวางใน Notion ได้)

## สรุป (Summary)

เพิ่ม "ระบบสะสมยอด" ให้ Micro-Business-Retail: **ทุกครั้งที่มีการชำระเงิน (order transition pending → paid) ให้สะสมยอดจาก `order.total` ของออเดอร์** แล้วแสดงยอดสะสมให้เจ้าของ/พนักงาน โดยให้สะสมยอดใช้เป็นส่วนลดกับยอดถัดไป (ใช้เต็มหรือใช้สูงสุด) โดยอัปเดต total ของบิลที่สร้างจากยอดสุททีย์

## 1) ปัญหา/ความต้องการ

- ปัจจุบัน Micro-Business-Retail ไม่มีการสะสมยอดจากการชำระเงิน (pending/พักไว้/ยกเลิก ไม่มี)
- ไม่มี API/หน้า/DB ที่เชื่อมยอดสะสมเข้ากับการชำระเงิน (amount ที่ชำระต้องตรงกับ `order.total` ตาม `PaySchema`/`AMOUNT_MISMATCH` check อยู่แล้ว — ใช้สะสมยอดต้องปรับ total ของบิลก่อนชำระ)
- โปรโมชัน (PROMO-01) นับเป็นส่วนลดที่เคยนำไปใน total แล้ว ดังนั้นยอดสะสมต้องคำนวณจาก `order.total` (หลังห้ามโปรโมชัน)

## 2) ข้อกำหนดที่ต้องผ่าน (constraints — ไม่ให้ไปทดสอบกับ codebase ที่ตัดสินใจ)

- ไม่ใช้ float สำหรับเงิน (ตาม invariant "No Float for Monetary Calculations"): คำนวณเป็น **integer cents**
- tenant scoping: ทุก query ต้องกรอง `companyId` จาก `requireRole` guard (ไม่ใช้ env)
- RBAC: อ่าน `/api/credits*` ได้สำหรับ `staff`/`admin` (ต่อไปใช้ใน POS); จัดการ manual adjust (เช่น ปรับยอด) ต้อง `admin`
- idempotent: 1 row ต่อ `orderId` (unique) — ชำระสำเร็จครั้งเดียว = สะสมครั้งเดียว
- สะสมได้เฉพาะตอน order transition `pending → paid` (ใน transaction เดียวกับ payment + receipt + stock movements)
- ตัวเลือกใช้สะสมยอดต้องไม่ทำให้ยอดที่ชำระหลอกจาก total ของบิล (backend ปล่อย `AMOUNT_MISMATCH` ถ้า mismatch)

## 3) โดยเฉพาะ (scope)

ในเทคนิ์นี้: (1) เพิ่มตาราง/Entity สะสมยอด, (2) สะสมอัตโนมัติเมื่อชำระเงินสำเร็จ, (3) แสดงยอดสะสมใน POS/หน้า staff, (4) ใช้สะสมยอดเป็นส่วนลดกับ total ของบิลที่สร้าง (ถ้ายอดสะสมมี)

## 4) การออกแบบ

### 4.1 ข้อมูล (Prisma model `RetailCredit`)

```prisma
model RetailCredit {
  id         String   @id @default(uuid())
  companyId  String
  orderId    String?  @unique
  amount     Decimal  @db.Decimal(12,2)
  note       String?
  createdAt DateTime @default(now()) @map("created_at")
  @@index([companyId])
  @@map("mbs_retail_credits")
}
```

- `orderId` unique → 1:1 กับออเดอร์ที่ชำระ (null ได้สำหรับ manual adjustment)
- `amount` = `order.total` (หลังห้ามโปรโมชัน)

### 4.2 API (ตาม pattern ของ `/api/orders`, `/api/promotions/active`)

- `GET /api/credits` — staff/admin: รายการสะสม (orderId, amount, createdAt)
- `GET /api/credits/summary` — staff/admin: `{ totalCreditCents, count }`
- `POST /api/credits/adjust` (admin) — manual adjustment `{ orderId?, amount, note }` (idempotent ด้วย orderId; ตรวจว่า amount ≥ 0, order ต้องเป็น paid ถ้าไม่มี orderId)
- บังคับ accrual: ใน transaction ของ `POST /api/payments` (จุด transition `pending → paid`) insert row ด้วย `orderId = order.id, amount = order.total`

### 4.3 UI

- POS (aside ตะกร้า): แสดง "ยอดสะสม (สะสมแล้ว)" = summary ของ company; ตัวเลือก "ใช้สะสมยอด" (ค่า default: ใช้เต็ม) จะลด total ของบิลที่กำลังสร้างจาก subtotal ด้วย min(availableCredit, subtotal) — โดย backend ต้องรับ `discountCents` ใน `POST /api/orders` (เพิ่ม field `discountCents` ใน schema) โดยคำนวณต่อเนื่องจาก PROMO-01: total = max(0, subtotal − promotionDiscount − min(availableCreditCents, subtotal − promotionDiscount))
- หน้า `/staff/credits` (admin): ตารางรายการ + summary (ตาม UX มาตรฐาน MBSuite: min-h 44px, font scale token)

### 4.4 ข้อจำกัดที่ต้องตัดสินใจ (open questions)

1. วิธีใช้สะสมยอด: (a) ใช้เต็มกับบิลที่สร้างขณะนี้ หรือ (b) ถอนเป็นส่วนลดแล้ว (เงินถอน/ใช้โดย manual adjust) — แนะนำ (a) ก่อน เพราะง่ายและตรงกับ "สะสมยอด"
2. เงื่อนไขสะสม: ทุก paid order หรือเฉพาะเงินสด/เงินสด+บัตร? (นับเป็นทุก method เพราะ total ของออเดอร์รวมแล้ว)
3. ตัดสินใจ manual adjust: ควรอนุญาตให้ admin เพิ่ม/ลดยอด (พร้อม note) ไหม

## 5) การทดสอบที่แนะนำ (Playwright จริง, viewport 390x844 + overflow 320/768)

- ชำระเงินสำเร็จ (เงินสด/บัตร/QR) → ตรวจ DB row ใน `mbs_retail_credits` (orderId, amount = order.total) — evidence: `screenshots/human-receipt-card.png` เป็นต้นแทบ
- บิล pending / พักไว้ / ยกเลิก → ไม่มี row (regression)
- POS แสดงยอดสะสม; ติ๊ก "ใช้สะสมยอด" → total ของบิล = max(0, subtotal − min(availableCredit, subtotal)) − promotion discount (ถูกกับ server/DB)
- manual adjust (admin) → ยอดสะสมเปลี่ยน; duplicate orderId → 409

## 6) ไฟล์อ้างอิง

- `00-PRODUCTS/Micro-Business-Retail/app/api/payments/route.ts` (จุด transition pending → paid)
- `00-PRODUCTS/Micro-Business-Retail/app/api/orders/route.ts` (PROMO-01 ที่รันกับ total)
- `00-PRODUCTS/Micro-Business-Retail/app/staff/pos/page.tsx` (cart/confirm UI)
- `Developer-Team/qa-audit/AUDIT-Micro-Business-Retail/Micro-Business-Retail-SITEMAP.md` §10
