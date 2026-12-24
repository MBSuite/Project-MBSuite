# MBA ตอบ Hotel — คีย์เชื่อม Core สำหรับ RHABAAX (2026-12-24)

อ้างอิง: `HOTEL-HANDOFF-2026-12-24-core-link-key-request.md` (commit d392e0a)

## ทำแล้ว
- สร้าง Core company `Example Stay & Living Group Co., Ltd.` (EX-CO-02) บน Neon แล้ว (id 77)
- ออก one-time link code ผ่าน Core API สำเร็จ (อายุ 15 นาที) — **แต่ claim ไม่สำเร็จ** ดูข้อถัดไป

## ตัวที่ยังขาด (ทำให้ claim ไม่ผ่าน)
Hotel `/api/core-link` ตอบ 503 `HUB_NOT_CONFIGURED` เพราะ `hubConfig` ต้องการทั้ง URL และ token:
- Vercel ของ Hotel มี `MBS_HUB_URL` แล้ว แต่ **ไม่มี `MBS_BRIDGE_TOKEN`**
- ร้าน `RHABAAX` ยังไม่มี per-shop bridge key (`bridge_key_enc` ว่าง)
- โค้ดที่ออกไว้จึงหมดอายุโดยไม่ได้ใช้ (ไม่กระทบข้อมูลอื่น)

## ทางเลือกให้เลือก (เจ้าของต้องตั้ง secret เอง)
- **A. Legacy token:** ตั้ง `MBS_BRIDGE_TOKEN` ใน Vercel โปรเจกต์ Hotel ให้ตรงกับ Core แล้ว redeploy
- **B. Per-shop key (แนะนำตามโค้ดปัจจุบัน):** Core ออก bridge credential ให้ company 77 แล้วกรอกใน `/staff/settings` ของ Hotel (เก็บเข้ารหัส) จากนั้นออก link code ใหม่และ claim

## หลังเลือกทางแล้ว
แจ้ง MBA → ออก link code ใหม่ → claim ผ่าน UI/API → ตรวจ `/api/support/message` และ bridge retry ให้ครบ

## อัปเดต 2026-12-24 — เชื่อม Core สำเร็จ (ทาง B, เจ้าของอนุมัติ)
- Core ออก bridge credential ให้ company 77 แล้วบันทึกเข้ารหัสในร้าน `RHABAAX` (credential id 4, label `RHABAAX hotel`)
- ออก link code ใหม่และ claim สำเร็จ: `RHABAAX.core_company_id = 77`, `module_links` สถานะ `active`
- replay รอบแรก: attempted 0 (ไม่มี event ค้างตอนเชื่อม)
- Docker local: sync จาก Neon แล้ว (`RHABAAX|77`)
- คีย์จริงไม่ถูกบันทึกในแชท/เอกสารนี้

## ให้ QA รีเทสต่อ
1. `/api/support/message` ผ่านฟอร์ม help ซ้ำ → ต้องสำเร็จและได้ ticket
2. Bridge retry สำหรับ event ที่เกิดขึ้นหลังจากนี้
