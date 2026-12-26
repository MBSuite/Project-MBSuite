# Smoke Test Production — Micro-Business-Hotel (หลัง deploy H1–H4)

> สถานะ: **ตรวจ Production จริงครบตามเช็กลิสต์ที่ร้องขอ (S1,S3-S7) + S2 สมัครจริงสำเร็จ** (2026-12-26)  
> อ้างอิง: H1–H4 commit `a577037` (Hotel), `8ddb02b`/`c47afec` (docs) · นโยบายกลาง `MBSuite/AGENTS.md` (2026-12-26)  
> Production: `https://micro-business-hotel.vercel.app/` (ตรวจ 2026-12-26)  
> กฎ: ไม่แตะ DB/prod config/ไม่ push/ไม่ deploy/ไม่ unlink RHABAAX — ตรวจโดยคลิกจริงบน Production เท่านั้น

## ขอบเขตที่ต้องยืนยัน
- `/register` ยังเปิดใช้งานได้ (ห้ามปิด) — Standalone First
- Login ร้าน Standalone ใช้งานได้
- หน้าหลักหลังล็อกอินใช้งานได้ (ไม่ error)
- Settings > แท็บ "เชื่อมต่อ Core" แสดงโหมด/ข้อความถูกต้องตาม H1–H4
- ไม่มีศัพท์เทคนิคหลุดบน UI (`company_id`, `outbox`, `HMAC`, `401`, `token`, `seq`, `INVALID_LINK_CODE`, `MBS_HUB_URL`, JSON)

## Smoke Checklist (คลิกจริง)

| # | ขั้นตอน (ผู้ใช้จริง) | ผลที่ต้องเห็น | ผ่าน/ไม่ผ่าน | หลักฐานภาพ |
|---|---|---|---|---|
| S1 | เปิดหน้า `/register` บน Production | หน้าเปิดได้ มีฟอร์มสมัคร ไม่ redirect/ไม่ 404 | ✅ ผ่าน | `evidence/prod/S1-register.png` |
| S2 | (ถ้าทดสอบสมัคร) สมัครร้านทดสอบใหม่ → ได้ `shop_code` รูปแบบ `R+6` | สมัครสำเร็จ/ได้รหัสร้านชัดเจน เป็นร้าน Standalone | ✅ ผ่าน (สมัครร้าน `TEST-SMOKE-STANDALONE` สำเร็จบน prod ได้ shop code `RW6YAAG`) | `evidence/prod/S2-register-filled.png`, `evidence/prod/S2-register-debug.png`, `evidence/prod/S3-standalone-dashboard.png` |
| S3 | เปิด `/login` กรอกอีเมล + รหัสร้าน + รหัสผ่าน แล้วล็อกอิน | เข้า `/staff/dashboard` ได้ ไม่มีข้อความ error เทคนิค | ✅ ผ่าน (ทดสอบทั้งบัญชี Franchise `owner.hotel@exb.example.test` / `RHABAAX` และบัญชี Standalone ใหม่ `smoke.standalone.20261226@exa.example.test` / `RW6YAAG`) | `evidence/prod/S3-dashboard.png`, `evidence/prod/S3-standalone-dashboard.png` |
| S4 | เปิดเมนูหลัก (เช่น ห้องพัก/การจอง/ตั้งค่า) อย่างน้อย 2 หน้า | หน้าโหลดปกติ ข้อมูลแสดง ไม่ค้าง | ✅ ผ่าน (`/staff/rooms`, `/staff/bookings` โหลดปกติ บนบัญชี Franchise) | `evidence/prod/S4-rooms.png`, `evidence/prod/S4-bookings.png` |
| S5 | ไป `ตั้งค่าโรงแรม` > แท็บ `เชื่อมต่อ Core` | เห็น "Standalone (โรงแรมเดี่ยว)" (สำหรับร้านไม่ผูก Core), เห็นรหัสโรงแรม, เห็นข้อความ `รหัสเชื่อมต่อ (link code) ... ไม่ใช่ license` | ✅ ผ่าน (Standalone จริงบน prod: `Standalone (โรงแรมเดี่ยว)`, รหัสร้าน `RW6YAAG`, ข้อความ `link code ... ไม่ใช่ license`; ตรวจเพิ่มบนบัญชี Franchise ก็แสดง `Franchise (เชื่อม Core แล้ว)` ถูกต้อง) | `evidence/prod/S5-settings-core-standalone.png`, `evidence/prod/S5-settings-core-franchise.png` |
| S6 (Unhappy 1) | ใส่รหัสเชื่อมต่อผิดรูปแบบ เช่น `abc` แล้วกด "เชื่อมต่อ" | ข้อความเตือนภาษาคน เข้าใจง่าย ไปต่อได้ ไม่เห็นศัพท์เทคนิค | ✅ ผ่าน (ข้อความ: `ระบบเชื่อมต่อ Core ยังไม่พร้อมใช้งาน กรุณาติดต่อผู้ดูแล` — ภาษาคน ไม่มีศัพท์เทคนิค) | `evidence/prod/S6-invalid-link-code.png` |
| S7 (Unhappy 2) | ใส่รหัส 8 ตัว เช่น `ABCD2345` แล้วกด "เชื่อมต่อ" (กรณี hub ไม่พร้อม/ถูกปฏิเสธ) | ข้อความเตือนภาษาคน ไปต่อได้ ไม่เห็นศัพท์เทคนิค | ✅ ผ่าน (ข้อความ: `ระบบเชื่อมต่อ Core ยังไม่พร้อมใช้งาน กรุณาติดต่อผู้ดูแล` — ภาษาคน ไม่มีศัพท์เทคนิค) | `evidence/prod/S7-valid-format-link-fail-human.png` |

## เกณฑ์ตัดสิน
- **ผ่าน smoke:** S1,S3,S4,S5,S6,S7 ผ่าน (S2 ทำเมื่ออนุญาตสร้างข้อมูลทดสอบ) + ไม่มีศัพท์เทคนิคหลุด
- **ไม่ผ่าน:** หน้าโหลดไม่ได้/ล็อกอินไม่ได้/ข้อความ error เทคนิคหลุด/คำว่า license กับ link code สับสน/`/register` ปิด

## บันทึกผล
- ผู้ตรวจ: Iceman (AI) — browser คลิกจริงบน Production
- วันที่/เวลา: 2026-12-26
- Environment (Production URL): `https://micro-business-hotel.vercel.app/`
- ผลรวม: **ผ่านครบ S1,S3-S7 (และ S2 สมัครจริงสำเร็จ)**

### บัญชี/ข้อมูลที่ใช้ทดสอบ
- Franchise (มีอยู่เดิม): `owner.hotel@exb.example.test` / shop `RHABAAX` / `Test@EX2608` (U08, TEST-DATA-MASTER) — ใช้ตรวจ S1,S3,S4,S5(mode Franchise)
- Standalone ใหม่ (สมัครบน prod เพื่อปิด S5-S7 ตามที่ได้รับอนุญาต): ชื่อร้าน `TEST-SMOKE-STANDALONE` / email `smoke.standalone.20261226@exa.example.test` / pass `Test@EX2608` / shop code `RW6YAAG` (ได้จากการสมัครจริง) — ใช้ตรวจ S2,S3,S5(Standalone),S6,S7

### หมายเหตุข้อเท็จจริง
- ทางที่ 1 (ลองล็อกอิน `RHUAAAX` ด้วย `owner.hotel@exb.example.test`/`Test@EX2608` + shopCode): **ล็อกอินไม่สำเร็จบน prod** ("อีเมลหรือรหัสผ่านไม่ถูกต้อง") — หลักฐาน `evidence/prod/S3b-login-fail.png` (อาจไม่มีบัญชีนี้บน prod หรือ credential ไม่ตรง prod)
- ทางที่ 2 (ผู้ใช้อนุญาต): สมัครร้าน Standalone ใหม่ผ่าน `/register` บน prod สำเร็จ แล้วใช้รัน S5-S7 ครบ
- ไม่ได้ unlink `RHABAAX` และไม่แตะ DB/prod config/deploy/push
- ข้อความ error S6/S7 บน prod เป็นภาษาคน: `ระบบเชื่อมต่อ Core ยังไม่พร้อมใช้งาน กรุณาติดต่อผู้ดูแล` (ไม่มีศัพท์เทคนิคหลุด) — สอดคล้องกับ local UAT
