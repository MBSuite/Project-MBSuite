# RESOLUTION (MBA→Service) — S10 login RSUBBBX (2026-12-24)

อ้างอิง: `AUDIT-Micro-Business-Admin/SERVICE-S10-LOGIN-DB-HANDOFF-2026-12-24.md`

## สาเหตุ (ยืนยันจาก DB จริง)
- ร้าน `RSUAAAX` และ `RSUBBBX` มีครบ แต่ user `owner.service@exu.example.test` มีแถวเดียว (ผูก `RSUAAAX`)
- unique index เดิมกันอีเมลซ้ำทั่วระบบ และ `selectLoginCandidate` ปฏิเสธอีเมลที่พบหลายแถว (เหมือนเคส Pharmacy)

## ที่แก้ (DB — ทำแล้ว)
- เปลี่ยน unique index บน Neon (role `mbs_service_migrator`, TOTP ยืนยัน):
  ลบ `mbs_service_users_email_normal_key` / `..._email_shared_key`
  สร้าง `mbs_service_users_company_email_key (company_id, lower(email))`
- ตรวจ: login เดิม `RSUAAAX` ยังได้ **200**

## ที่แก้ (โค้ด — commit local รอ deploy)
- `lib/tenant-policy.ts`: ให้ `shopCode` แยกแยะอีเมลซ้ำได้ (เหมือน Pharmacy `c8c25b9`)
- `db/seed.ts`: เพิ่ม owner login `RSUBBBX`
- migration: `prisma/migrations/20261224_users_unique_per_company_email/`

## ยังต้องทำ (ลำดับสำคัญ)
1. **deploy โค้ดชุดนี้ก่อน** — ถ้า seed แถวที่ 2 ก่อน deploy, login เดิมที่ RSUAAAX จะ 401
2. หลัง deploy แจ้ง MBA → seed user `RSUBBBX` (service_migrator) + ตรวจ login ทั้ง 2 สาขา

## อัปเดต 2026-12-25 — ปิดงาน
- deploy โค้ด `80ca695` แล้ว (origin ตรง HEAD)
- seed owner login `RSUBBBX` บน Neon แล้ว (role `mbs_service_migrator`, TOTP ยืนยัน)
- ทดสอบ deployed: `RSUAAAX` 200, `RSUBBBX` 200 (ทั้งคู่ role admin)
- Docker local: sync จาก Neon แล้ว ทั้ง 2 สาขา active
