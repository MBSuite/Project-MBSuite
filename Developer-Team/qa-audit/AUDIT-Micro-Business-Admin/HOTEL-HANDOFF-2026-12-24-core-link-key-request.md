# รีพอร์ตถึง MBA (Micro-Business-Admin) — ขอคีย์เชื่อมต่อ Core สำหรับร้านทดสอบ Hotel

**วันที่:** 2026-12-24
**จาก:** QA audit Micro-Business-Hotel
**อ้างอิง:** งานก่อนหน้า `HOTEL-HANDOFF-2026-12-24-reactivate-account.md` (เปิดบัญชีคืนแล้ว ✅)

---

## 1. สถานะที่ยืนยันแล้ว (ปิดได้)
- `owner.hotel@exb.example.test` (U08) กลับมา `active = true` ใน `mbs_hotel_users` แล้ว
- ล็อกอิน deployed `https://micro-business-hotel.vercel.app` ด้วย `RHABAAX` ได้ API 200 และเข้า `/staff/*` ได้

## 2. สิ่งที่ขอให้ MBA ดำเนินการ (Action requested)

ออก/มอบ **คีย์เชื่อมต่อ Core (one-time key)** ให้ร้านทดสอบ Hotel

| รายการ | ค่า |
|---|---|
| โมดูล | Micro-Business-Hotel |
| ร้าน (shop code / company_id) | `RHABAAX` (EXB Stay โรงแรมสี่แยก) |
| Core company ที่ผูก | `EX-CO-02` (ตาม `mbs_hotel_shops.core_company_id`) |
| ผู้ขอ/ผู้ดูแลร้าน | `owner.hotel@exb.example.test` (admin) |
| ปลายทางที่กรอกคีย์ | `/staff/settings` → แท็บ “เชื่อมต่อ Core” → “วางคีย์จาก Core” → “บันทึกคีย์” |

**เหตุผล:** งานที่มีผลภายนอก 3 อย่างทดสอบไม่ผ่านเพราะร้านยังไม่เชื่อม Core:
1. ส่งข้อความผ่านฟอร์ม `/help` → `POST /api/support/message` ตอบ **409**
   `ร้านนี้ยังไม่ได้เชื่อมต่อ Core หรือยังไม่มีคีย์ของร้าน จึงส่งผ่านระบบไม่ได้ — กรุณาส่งอีเมลแทน`
2. เชื่อมต่อ Core จากหน้า settings (ต้องมีคีย์)
3. Bridge retry (event ค้างสถานะ `awaiting_link` จนกว่าจะเชื่อม)

หลักฐาน: `Developer-Team/qa-audit/AUDIT-Micro-Business-Hotel/screenshots/help-filled.png`, `help-after-submit.png`

## 3. หลัง MBA ให้คีย์แล้ว ฝั่ง QA จะทำอะไรต่อ
1. กรอกคีย์ที่ `/staff/settings` → เชื่อมต่อ Core (ต้องมีคำสั่ง+TOTP จากเจ้าของ)
2. ตรวจ `/api/bridge-sync` และกด retry event ที่ค้าง
3. ส่งฟอร์ม help ซ้ำ → ต้องได้ 201/200 และมี ticket id
4. บันทึกผลและปิดรายการใน `FINDINGS-2026-12-24.md`

## 4. หมายเหตุ (ไม่ใช่งาน MBA)
- หน้า `/staff/users` ยังยอมให้ admin ปิดใช้งานบัญชีตัวเองได้ (`PATCH /api/users/[id]` ไม่มี guard) — เป็นงานฝั่ง dev Hotel ไม่ใช่ MBA
- คีย์เป็นความลับ: ห้ามส่งผ่านแชท/เอกสารนี้ ให้ส่งผ่านช่องทางที่ปลอดภัยของ Core
