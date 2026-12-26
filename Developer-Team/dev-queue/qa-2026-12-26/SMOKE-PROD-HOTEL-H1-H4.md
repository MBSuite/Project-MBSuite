# Smoke Test Production — Micro-Business-Hotel (หลัง deploy H1–H4)

> สถานะ: **ตรวจแล้วบางส่วนบน Production จริง (ยังไม่ครบทุกข้อ — ดู S6/S7)**  
> อ้างอิง: H1–H4 commit `a577037` (Hotel), `8ddb02b`/`c47afec` (docs) · นโยบายกลาง `MBSuite/AGENTS.md` (2026-12-26)  
> Production: `https://micro-business-hotel.vercel.app/` (ตรวจ 2026-12-26)  
> กฎ: ไม่แตะ DB/prod config/ไม่ push/ไม่ deploy — ตรวจโดยคลิกจริงบน Production เท่านั้น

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
| S2 | (ถ้าทดสอบสมัคร) สมัครร้านทดสอบใหม่ → ได้ `shop_code` รูปแบบ `R+6` | สมัครสำเร็จ/ได้รหัสร้านชัดเจน เป็นร้าน Standalone | ⏭️ ไม่ได้กดสมัครจริง (เพื่อไม่สร้างข้อมูลซ้ำบน prod โดยไม่จำเป็น) — แต่ฟอร์ม S1 ครบ/ใช้งานได้ | `evidence/prod/S1-register.png` |
| S3 | เปิด `/login` กรอกอีเมล + รหัสร้าน + รหัสผ่าน แล้วล็อกอิน | เข้า `/staff/dashboard` ได้ ไม่มีข้อความ error เทคนิค | ✅ ผ่าน (login ด้วย `owner.hotel@exb.example.test` / `RHABAAX`) | `evidence/prod/S3-dashboard.png` |
| S4 | เปิดเมนูหลัก (เช่น ห้องพัก/การจอง/ตั้งค่า) อย่างน้อย 2 หน้า | หน้าโหลดปกติ ข้อมูลแสดง ไม่ค้าง | ✅ ผ่าน (`/staff/rooms`, `/staff/bookings` โหลดปกติ) | `evidence/prod/S4-rooms.png`, `evidence/prod/S4-bookings.png` |
| S5 | ไป `ตั้งค่าโรงแรม` > แท็บ `เชื่อมต่อ Core` | เห็น "Standalone (โรงแรมเดี่ยว)" (สำหรับร้านไม่ผูก Core), เห็นรหัสโรงแรม, เห็นข้อความ `รหัสเชื่อมต่อ (link code) ... ไม่ใช่ license` | ⚠️ ผ่านบางส่วน (บัญชี prod ที่ใช้ทดสอบเป็นร้านที่เชื่อม Core แล้ว จึงแสดง **`Franchise (เชื่อม Core แล้ว)`** ถูกต้อง + แสดงรหัสร้าน `RHABAAX` + แสดงข้อความ `link code ... ไม่ใช่ license` + ไม่มีศัพท์เทคนิคหลุด) — ยังไม่ได้ยืนยันข้อความโหมด Standalone บน prod ด้วยบัญชี standalone จริง | `evidence/prod/S5-settings-core-franchise.png` |
| S6 (Unhappy 1) | ใส่รหัสเชื่อมต่อผิดรูปแบบ เช่น `abc` แล้วกด "เชื่อมต่อ" | ข้อความเตือนภาษาคน เข้าใจง่าย ไปต่อได้ ไม่เห็นศัพท์เทคนิค | ⛔ บล็อกบน prod | — |
| S7 (Unhappy 2) | ใส่รหัส 8 ตัว เช่น `ABCD2345` แล้วกด "เชื่อมต่อ" (กรณี hub ไม่พร้อม/ถูกปฏิเสธ) | ข้อความเตือนภาษาคน ไปต่อได้ ไม่เห็นศัพท์เทคนิค | ⛔ บล็อกบน prod | — |

## เกณฑ์ตัดสิน
- **ผ่าน smoke:** S1,S3,S4,S5,S6,S7 ผ่าน (S2 ทำเมื่ออนุญาตสร้างข้อมูลทดสอบ) + ไม่มีศัพท์เทคนิคหลุด
- **ไม่ผ่าน:** หน้าโหลดไม่ได้/ล็อกอินไม่ได้/ข้อความ error เทคนิคหลุด/คำว่า license กับ link code สับสน/`/register` ปิด

## บันทึกผล
- ผู้ตรวจ: Iceman (AI) — browser คลิกจริงบน Production
- วันที่/เวลา: 2026-12-26
- Environment (Production URL): `https://micro-business-hotel.vercel.app/`
- บัญชีที่ใช้: `owner.hotel@exb.example.test` / shop `RHABAAX` (Hotel, franchise-linked บน prod) — จาก `TEST-DATA-MASTER.md` U08
- ผลรวม: **ยังไม่ผ่านครบ (บล็อก S6/S7 บน prod)**

### หลักฐานที่ตรวจได้จริง
- S1 `/register` เปิดได้ ฟอร์มครบ (ชื่อโรงแรม/บริษัท, ชื่อผู้ดูแล, อีเมล, รหัสผ่าน, ยืนยันรหัสผ่าน, checkbox ข้อกำหนด/นโยบาย, ปุ่มสมัครสมาชิก) — ไม่มีศัพท์เทคนิค
- S3 login สำเร็จเข้า `/staff/dashboard`
- S4 `/staff/rooms` และ `/staff/bookings` โหลดปกติ แสดงข้อมูล/ฟอร์มใช้งานได้
- S5 แท็บเชื่อมต่อ Core แสดง: `Franchise (เชื่อม Core แล้ว)`, รหัสร้าน `RHABAAX`, บริษัทที่เชื่อมต่อ, ข้อความ **`รหัสเชื่อมต่อ (link code) ... ไม่ใช่ license`** — ไม่มีศัพท์เทคนิค (`company_id/outbox/HMAC/401/token/seq/INVALID_LINK_CODE/MBS_HUB_URL` ไม่พบในข้อความหน้า)

### เหตุที่ S6/S7 บล็อก (ข้อเท็จจริง)
- บัญชี `RHABAAX` บน prod อยู่สถานะ **เชื่อม Core แล้ว (Franchise)** จึงไม่มีช่องกรอกรหัสลิงก์ให้ทดสอบ S6/S7; การกดยกเลิกการเชื่อมต่อเพื่อทดสอบจะกระทบสถานะเชื่อมต่อจริง (เสี่ยง/มีผลข้างเคียง) — จึงไม่ทำ
- พยายามล็อกอินร้าน Standalone `RHUAAAX` (S07 ใน TEST-DATA-MASTER) ด้วยอีเมล/รหัสเดียวกันบน prod → ระบบตอบ “อีเมลหรือรหัสผ่านไม่ถูกต้อง” (`evidence/prod/S3b-login-fail.png`) จึงไม่สามารถเข้าหน้า Settings ของร้าน standalone บน prod เพื่อรัน S6/S7 ได้
- **S6/S7 ผ่านแล้วบน local UAT** (หลักฐาน `evidence/05-invalid-link-code.png`, `evidence/06-valid-format-link-code-fail-human.png`, รายงาน `UAT-H1-H4.md`) แต่ยังไม่ใช่หลักฐาน prod

### สิ่งที่ต้องทำต่อเพื่อปิด smoke ให้ครบ
1. ให้พี่ฆังระบุบัญชี Hotel **Standalone ที่ล็อกอินได้บน Production** (หรือยืนยัน credential ของ `RHUAAAX` บน prod) แล้วรัน S5/S6/S7 บนบัญชีนั้น
2. หรือพี่ฆังคลิก S6/S7 บน prod เองแล้วแนบภาพกลับมา (ผมไม่ unlink ร้านที่เชื่อมอยู่แล้ว)
