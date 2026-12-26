# UAT รอบ H1–H4 — Micro-Business-Hotel (2026-12-26)

- โค้ด: `00-PRODUCTS/Micro-Business-Hotel` commit local `a577037`
- สภาพแวดล้อม: local `next start -p 3131` + Docker `mbs-hotel-dev-pg` (`127.0.0.1:54331/micro_hotel`, ข้อมูลทดสอบ 100%)
- บัญชีทดสอบ (local test DB): `full.qa.1798060475919@example.com` / รหัสโรงแรม `REYJR9N` (Standalone, `core_company_id` ว่าง)
- **ไม่มี push / deploy / migration / แตะ prod DB**

## 1) Happy Path — ใช้งานปกติจนจบ Flow

1. เปิด `http://127.0.0.1:3131/login` → ล็อกอินด้วยบัญชีทดสอบข้างบน (API ตอบ 200, เข้า `/staff/dashboard` ได้)
2. เปิด `/staff/settings` → กดแท็บ **เชื่อมต่อ Core**
3. ผลที่เห็นบนจอ:
   - `โหมดปัจจุบัน: Standalone (โรงแรมเดี่ยว)`
   - `รหัสโรงแรม (ใช้ตอนล็อกอิน/อ้างอิงร้าน): REYJR9N`
   - `หมายเหตุ: รหัสเชื่อมต่อ (link code) ใช้สำหรับเชื่อมกับ Core เท่านั้น และ ไม่ใช่ license การใช้งานระบบ`
   - ไม่มีศัพท์เทคนิคหลุด (`company_id`, `outbox`, `HMAC`, `401`, `token`, `seq`, `INVALID_LINK_CODE`, `MBS_HUB_URL`) ในข้อความบนหน้า
4. หลักฐาน: `evidence/01-login.png`, `evidence/03-dashboard.png`, `evidence/04-settings-core-standalone.png`

## 2) Unhappy Path (2 เคส)

| เคส | การกดจริง | ผลที่เห็นบนจอ | ไปต่อได้ | หลักฐาน |
| --- | --- | --- | --- | --- |
| 1. กรอกรหัสเชื่อมต่อรูปแบบผิด (`abc`) แล้วกด **เชื่อมต่อ** | กรอกในช่อง `รหัสลิงก์เชื่อมต่อ Core` → กดปุ่ม `เชื่อมต่อ` | `ระบบเชื่อมต่อ Core ยังไม่พร้อมใช้งาน กรุณาติดต่อผู้ดูแล` (ไม่มีศัพท์เทคนิค) | ✅ แก้รหัสแล้วลองใหม่ได้ ไม่ค้าง | `evidence/05-invalid-link-code.png` |
| 2. กรอกรหัส 8 ตัว (`ABCD2345`) เมื่อยังไม่ได้ตั้งค่า hub ของ Core แล้วกด **เชื่อมต่อ** | กรอก → กดปุ่ม `เชื่อมต่อ` | `ระบบเชื่อมต่อ Core ยังไม่พร้อมใช้งาน กรุณาติดต่อผู้ดูแล` (ไม่มีศัพท์เทคนิค) | ✅ ปิดข้อความเตือนแล้วไปต่อได้ ไม่ค้าง | `evidence/06-valid-format-link-code-fail-human.png` |

**หมายเหตุเคส 1/2:** ลำดับตรวจฝั่ง API ตรวจการตั้งค่า hub ก่อนตรวจรูปแบบรหัส จึงได้ข้อความเดียวกันทั้งสองเคส (ข้อความเข้าใจง่ายและไม่หลุดรายละเอียดระบบ); เมื่อตั้งค่า hub แล้วเคส 1 จะได้ข้อความ `รหัสเชื่อมต่อไม่ถูกต้อง กรุณาตรวจรหัส 8 ตัวอักษรแล้วลองใหม่`

## 3) ความชัดเจนของ UX Copy / API error

- ตรวจข้อความบนหน้า Settings และ response ของ `/api/core-link` (POST) ทั้งเคสว่าง/`abc`/`ABCD2345`: ทุก response เป็นภาษาคน ไม่มี `error_code`, `INVALID_LINK_CODE`, `MBS_HUB_URL`, `company_id`, `outbox`, `HMAC`, `401`, `token`, `seq`
- ตรวจ `/api/bridge-sync` (POST) ในโหมด Standalone: `409 {"error":"โหมดโรงแรมเดี่ยว: ยังไม่เชื่อม Core จึงไม่มีคิวให้ส่งซ้ำ","mode":"standalone"}` — ไม่เปิดคิว ไม่สร้าง outbox
- ตรวจตาราง `mbs_hotel_bridge_sync_events` ใน local Docker หลัง UAT: ไม่มี row ของร้าน `REYJR9N` (Standalone) — สอดคล้อง H2

## 4) เกณฑ์ขั้นต่ำฝั่ง Dev

- `pnpm -s typecheck` ✅ ผ่าน
- `pnpm -s build` ✅ ผ่าน
- (`pnpm -s lint` ยังมี error เดิมใน `db/seed.ts` นอกขอบเขต H1–H4 ไม่ได้แก้)

## 5) ข้อจำกัดหลักฐานภาพ (ต้องยืนยันเพิ่มโดยเจ้าของระบบ)

โมเดลที่รัน UAT นี้ **อ่านไฟล์ภาพ screenshot ไม่ได้** (tool รายงานว่าโมเดลไม่รองรับ image input) จึงเก็บหลักฐานภาพไว้ครบทั้ง 6 ไฟล์ใน `evidence/` แต่ยังไม่ได้ตรวจด้วยตาจากภาพจริง — ตามเกณฑ์ UAT ข้อ 4 ของ MBSuite **ยังไม่ประกาศ "ผ่าน" เต็มรูปแบบ** จนกว่าพี่ฆังจะเปิดดูภาพ/คลิกยืนยันบนหน้าจอแทน แล้วแจ้งผลกลับมา
