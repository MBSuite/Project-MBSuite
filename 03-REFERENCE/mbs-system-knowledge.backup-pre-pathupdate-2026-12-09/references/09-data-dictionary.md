# 09 — Data Dictionary / รหัสร้าน & ตารางสำคัญ (อัปเดต 2026-11-22)

> อ่าน DB จริงด้วย `information_schema` ก่อนเชื่อเอกสารนี้เสมอ (Zero Guessing). เอกสารนี้สรุปสิ่งที่ตรวจแล้วจาก Neon `ep-delicate-base-b31rx7ol`.

## คำจำกัดความที่ห้ามสับสน

| คำที่คนพูด | ความหมายจริง | ตัวอย่าง | แหล่งข้อมูล | ห้ามใช้แทน |
|---|---|---|---|---|
| **รหัสร้าน / รหัสร้านของคุณ** | Shop Code ที่ module ออกให้ตอนสมัคร | `RLB9FBC` (FNB) | `mbs_*_shops.code` | ห้ามใช้ `users.company_id`, ห้ามใช้ `#id` |
| Company ID (Core) | เลขบริษัทภายใน Core | `4` | `companies.id`, `users.company_id` | ไม่ใช่รหัสร้าน |
| Shop slug (Core shops) | slug ของตาราง `shops` ใน Core | `default-admin-shop` | `public.shops.slug` | คนละเรื่องกับ module shop code |

**กฎ UI:** ถ้าผู้ใช้สั่ง “เพิ่ม col รหัสร้าน” ในบริบท MBSuite หมายถึง `mbs_*_shops.code` (เช่น `RLB9FBC`) เว้นแต่ระบุชัดว่าเป็น Company ID.

## Core tables (public)

### `companies`
คอลัมน์สำคัญ: `id`, `name`, `plan_type`, `max_users`, `subscription_status`, `expiry_date`, `license_key`, `customer_name/email/phone`, `price_amount/currency`, `trial_end`, `last_renewed_at`, `notes`, `business_type`, `is_audit`.
- เจ้าของ license logic: Core `lib/license.ts` (N1). MBA อ่านอย่างเดียว, เขียนผ่าน `/api/bridge/admin-license`.

### `users`
คอลัมน์สำคัญ: `id`, `name`, `email`, `password`, `role` (lowercase: superadmin/admin/user), `status`, `company_id` (FK เชิงตรรกะไป `companies.id`), `group_id`, `totp_enabled`, `created_at`.
- `company_id` = Company ID ไม่ใช่รหัสร้าน.
- MBA ห้ามคืน `password`, `totp_secret`.

### `groups`, `user_groups`, `group_permissions`
แหล่งสิทธิ์จริงของ Core. MBA map slug → group_permissions แบบ read-only; ไม่มีตาราง roles/permissions ฝั่ง MBA.

### `shops` (Core)
มี `id,name,slug,email,phone,address,city,province,postal_code,country,status,created_at,updated_at,created_by,updated_by`. คนละตารางกับ `mbs_*_shops`.

## Module shop tables (shared Neon, แยก prefix)

ตรวจพบ 2026-11-22: `mbs_fnb_shops`, `mbs_hotel_shops`, `mbs_pharmacy_shops`, `mbs_rental_shops`, `mbs_retail_shops`, `mbs_service_shops`.

คอลัมน์ร่วมที่พบ: `code` (รหัสร้านจริง), `name`, `owner_name`, `owner_email`, `core_company_id` (text, อาจ null), `created_at`, `updated_at`. บาง module มีเพิ่ม เช่น FNB มี `plan, subscription_status, subscription_expires_at`.

### การจับคู่รหัสร้านให้ user (MBA `/admin/users`)
- อ่านแบบ read-only จาก `mbs_*_shops` ด้วย allowlist ตารางคงที่ใน `lib/shop-codes.ts`
- จับคู่เมื่อ `core_company_id == users.company_id` หรือ `LOWER(owner_email) == LOWER(users.email)`
- แสดงเป็น `MODULE: CODE` เช่น `FNB: RLB9FBC`; ถ้าไม่พบแสดง `-`
- ห้ามเดา/ห้ามใช้ company_id เป็นรหัสร้าน

## เหตุการณ์สำคัญ 2026-11-22 (FNB prod DB fix — รายงานจากอีก session)

พี่ฆังอนุมัติให้อีก session แก้ production DB (shared Neon). ผลที่ตรวจยืนยัน:
- `mbs_fnb_orders` เพิ่ม `stock_deducted BOOLEAN NOT NULL DEFAULT false`, `customer_id TEXT`
- สร้าง `mbs_fnb_customers` + index `mbs_fnb_customers_company_idx`, `mbs_fnb_customers_phone_idx`
- `mbs_fnb_shops` เพิ่ม `plan TEXT DEFAULT 'free'`, `subscription_status TEXT DEFAULT 'active'`, `subscription_expires_at TIMESTAMP(3)`
- ลงทะเบียนจริงสำเร็จ: `RLB9FBC / อร่อยดี / adam.user.ex@gmail.com / core_company_id=null`

ผลกระทบต่อ MBA: **ไม่มี** (MBA ไม่ query `mbs_fnb_*`; ไม่มีตารางซ้ำซ้อน). ต้องระวังอย่าสร้างตารางชื่อชนกับ `mbs_*` ของ module อื่น.

## ติดตาม FNB prod DB (2026-11-25, ตรวจจริง)

ตรวจจาก Neon prod `ep-delicate-base-b31rx7ol` โดย `information_schema`/`pg_catalog` (read-only checks).

- FNB migrations บน prod: **17 รายการครบ** ถึง `mbs_fnb_add_order_queue_number` (`2026-11-24T17:57:56.629Z`, `rolled_back_at=null`, `applied_steps_count=0`)
- เพิ่มจากรอบก่อน: `mbs_fnb_add_shop_type` (2026-11-24T17:57:53.381Z), `mbs_fnb_add_order_queue_number` (2026-11-24T17:57:56.629Z)
- ตาราง `mbs_fnb_*`: **17 ตาราง**; owner `mbs_fnb_migrator` ทุกตาราง; `mbs_fnb_app` DML effective ครบ 17/17; ไม่มี sequence `mbs_fnb_*`
- DDL ที่ยืนยันเพิ่ม: `mbs_fnb_shops.shop_type` enum `mbs_fnb_shop_type('rice','coffee')` NOT NULL DEFAULT `rice`; `mbs_fnb_orders.queue_number` integer nullable + index `mbs_fnb_orders_queue_idx (company_id, queue_number)`
- `mbs_fnb_role` บน prod ยังเป็น `admin,kitchen,cashier` เท่านั้น
- **Drift ต้องจับตา**: repo FNB มี `prisma/migrations/mbs_fnb_add_waiter_role` แต่ prod ยังไม่ apply / enum ไม่มี `waiter`. ห้าม deploy โค้ดที่พึ่ง waiter ก่อน apply+GRANT ตาม runbook
- ความเสี่ยงต้องแจ้งทันที: migration ใหม่ apply โดยไม่ GRANT/privilege check; deploy ก่อน schema พร้อม; DDL นอก `mbs_fnb_*`; ใครตีความ `company_id` เป็นรหัสร้าน
