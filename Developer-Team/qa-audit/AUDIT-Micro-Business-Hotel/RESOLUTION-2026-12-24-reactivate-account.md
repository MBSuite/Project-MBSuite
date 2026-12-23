# RESOLUTION (MBA→Hotel) — เปิดใช้งานบัญชี owner คืน (2026-12-24)

อ้างอิง handoff: `AUDIT-Micro-Business-Admin/HOTEL-HANDOFF-2026-12-24-reactivate-account.md`

## สิ่งที่แก้ (ทำแล้ว)
- Neon DB: `UPDATE mbs_hotel_users SET active = true WHERE id = '2a2fc5e6-336c-448d-a5e5-5a94badbf115' AND email = 'owner.hotel@exb.example.test'` → มีผล 1 แถว
- โค้ด Hotel (`app/api/users/[id]/route.ts`): เพิ่ม guard ใน PATCH ห้าม admin ปิดใช้งานบัญชีของตัวเอง (เหมือน DELETE) — commit `ab285c9` (local, typecheck ผ่าน)

## ผลตรวจหลังแก้
- SELECT: `owner.hotel@exb.example.test | active = t`
- Login probe deployed `POST /api/auth/login` (email/RHABAAX/Test@EX2608) → **200** companyId `RHABAAX` role `admin`

## ยังต้องทำ
- deploy โค้ด guard ใหม่ (ยังไม่ push)

## อัปเดต 2026-12-24
- `token_version` มีใน `mbs_hotel_users` แล้ว (ตรวจบน Neon) · ตาราง `mbs_hotel_rate_limits` มีอยู่
- PATCH guard แก้โค้ดแล้ว commit `ab285c9` (local) — **รอ deploy** เพื่อปิดบั๊กตัวจริง
