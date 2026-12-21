# Stripe billing (license subscriptions) — 2026-12-21

เจ้าของ: พี่ฆัง · ผู้ทำ: SubQ Savant (opencode)

## สถาปัตยกรรม
- Stripe Billing + Checkout (mode subscription) ต่อบริษัทใน Core
- ลูกค้า Stripe 1 รายต่อ company (`billing_customers`)
- สถานะ subscription เก็บที่ Core (`billing_subscriptions`) จาก **webhook ที่ตรวจลายเซ็น** เท่านั้น
- License issuance ยังเป็นหน้าที่ MBA (Core ไม่เซ็น license)

## โค้ด (Core `a61fbfc`)
- `lib/stripe.ts` — StripeClient จาก env
- `POST /api/billing/checkout` — admin session → สร้าง/ใช้ customer → Checkout Session
- `GET /api/billing/status` — รายการ subscription ของบริษัท
- `POST /api/billing/webhook` — ตรวจลายเซ็น, จัดการ `checkout.session.completed`, `customer.subscription.*`
- `/billing` หน้า UI แสดงสถานะ + ปุ่มเริ่มชำระ
- `migrations/add_billing_subscriptions.sql`
- `proxy.ts`: เปิด `/api/billing/webhook` ให้ Stripe เรียกได้ (route ตรวจลายเซ็นเอง)

## Sandbox (ทดสอบ)
- Stripe sandbox สร้างด้วย `stripe sandbox create` (หมดอายุ 2026-12-28) — คีย์เก็บนอก repo
- Product: `MBSuite License (per branch, monthly)` · Price ฿299/เดือน (`price_1UoyafDXloiHLY8Bt1pRDbWy`)
- Webhook endpoint: `https://micro-business-suite.vercel.app/api/billing/webhook` (9 events)

## ทดสอบแล้ว (local)
- Checkout สร้างจริง → ได้ URL `checkout.stripe.com` (mode subscription)
- Webhook ไม่มีลายเซ็น → **400** · ลายเซ็นถูกต้อง → **200** + เขียน `billing_subscriptions` (company 1, status active, price ถูก, current_period_end ถูก)
- typecheck ผ่าน

## ยังไม่ทำ
- คลิก UI `/billing` บน deployed (รอ deploy รอบนี้)
- การชำระเงินทดสอบจริงด้วยบัตร test และตรวจ `customer.subscription.created` จาก Stripe เอง
- Customer Portal สำหรับยกเลิก/เปลี่ยนบัตร
- Stripe Tax (ต้องมี registration ก่อน ไม่งั้นไม่เก็บภาษีจริง)

## Deployed verification (2026-12-21)
- Vercel Production ของ Core ตั้ง `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`
- หน้า `/billing` บน https://micro-business-suite.vercel.app ใช้งานได้: กด "ชำระค่าบริการรายเดือน" → ถูก redirect ไป Stripe Checkout จริง (`checkout.stripe.com/...cs_test_...`)
- Webhook บน deployed: POST ที่เซ็นลายเซ็นถูกต้อง → **200** และเขียน `billing_subscriptions` (company 1, `sub_deployed_check_1`, active, price ถูกต้อง)
- หน้า `/billing` แสดง "✓ มีค่าบริการที่ใช้งานอยู่ · ต่ออายุถัดไป 1/1/2570" และปุ่ม "จัดการบัตร / ยกเลิกการต่ออายุ" (Customer Portal)
- หมายเหตุ: การชำระบัตรทดสอบให้จบใน Checkout ยังทำไม่ได้จนกว่าเจ้าของจะ claim sandbox (`Claim sandbox` บนหน้าชำระเงิน) จึงไม่มีฟอร์มบัตรให้กรอก
