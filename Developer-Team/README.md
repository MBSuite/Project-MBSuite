# MBSuite — Developer Test Accounts (ชุดใหม่ · แหล่งความจริงเดียว)

> **อัปเดต:** 2026-12-21 · **เจ้าของ:** พี่ฆัง · **ผู้ดูแล:** ฌอน
> **คำสั่งเจ้าของ (2026-12-21):** ยกเลิกชุด credential เก่าที่เคยอยู่ในไฟล์นี้ **ทั้งหมด** — ใช้ชุดใหม่ใน [`../TEST-DATA-MASTER.md`](../TEST-DATA-MASTER.md) เท่านั้น
> เหตุผล: แก้กันหลายรอบจนชุดเก่ามั่ว (บัญชี 401/400 ปนกัน, บางชุดใช้ไม่ได้จริง, ตารางกระจายตาม `.env` ของ 6 โมดูล) → **ตัดให้เหลือชุดกลางเดียว**

---

## ⛔ ประกาศแจ้งทีม Dev ทุกคน (อ่านแล้วต้องปฏิบัติ)

**ทุกคนในทีมให้เปลี่ยนมาใช้ `TEST-DATA-MASTER.md` ที่ root MBSuite ทันที** — ห้ามสร้างชุด account ใหม่แยก · ห้ามแต่ง record/payload ตัวอย่างเอง (ใช้อ่านได้จาก master ข้อ 9–17) · ห้ามแก้ชุดกลางโดยไม่มีคำสั่งเจ้าของ · ห้ามอ้าง credential เก่าในไฟล์นี้อีกต่อไป

| ผู้รับ | บทบาท | สิ่งที่ต้องทำ |
|---|---|---|
| **ฌอน** | พี่ใหญ่ OpenCode / ดูแลไฟล์กลาง | เป็นเจ้าของ `TEST-DATA-MASTER.md` · ตรวจ Anti-Drift ทุกครั้งที่มีการแก้ route/schema/role · ประสาน seed และ cleanup รอบเดียว |
| **Flint** | Dev | ใช้ email/password/shopCode จากข้อ 4 ของ master ในการเทสต์ทุกโมดูล · ถ้าพบ account เก่าค้างในโค้ด/`.env` ให้แจ้ง ฌอน |
| **Iceman** | Dev | เหมือน Flint · ห้ามสร้าง QA account ชุดใหม่เอง (ให้ใช้ SG01–SG05 สำหรับทดสอบสมัครสมาชิกแล้วลบทิ้ง) |
| **Nemotron** | อ่าน/รายงานอย่างเดียว | **ห้ามแก้**ไฟล์นี้/master/DB — อ้างอิงชุดข้อมูลเพื่อตอบคำถามได้เท่านั้น |
| **QA / AI ทุกตัว** | ทดสอบทุกแอป | อ่าน master ข้อ 0 (กติกา) ก่อน login ทุกครั้ง · ใช้ **25 user ถาวร** (U01–U20 + N01–N05 ตาม master ข้อ 4/4.1) สำหรับพรีเซนต์/QA · ใช้ 5 signup สำหรับทดสอบ registration |

## 📣 ประกาศนโยบายใหม่ (2026-12-25) — ทุกคนต้องรับทราบ

**อ้างอิงนโยบายแม่ (ข้อจริง):** `qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` (v1.0)
**ประกาศถึง:** **อัล** และ **ธาร** (และทีม Dev ทุกคน) — เพื่อความเข้าใจตรงกัน ไม่เดินคนละทาง

| เรื่อง | นโยบายใหม่ที่ต้องยึด |
|---|---|
| ทิศทางซิงค์ (Production) | **Franchise Push Sync** — สาขา/แฟรนไชส์เป็นฝ่าย Push ขึ้น Neon เมื่อออนไลน์ได้ · **MBA ไม่ดึงข้อมูลเองรายวัน (No Manual Pull)** · MBA ทำ Endpoint รับ/มอนิเตอร์/Audit log/แก้เคส error เท่านั้น |
| สคริปต์ `sync-docker-from-neon.sh` | **เครื่องมือทดสอบ mirror ในเครื่อง dev (Neon→Docker) เท่านั้น** ไม่ใช่กลไก production |
| License authority | **MBA เป็นผู้มีอำนาจเดียว** ออก/ต่ออายุ/ระงับ license (มนุษย์ยืนยัน) · Core/โมดูลอื่นห้ามออก/เซ็นเอง |
| สิทธิ์ข้อมูล Core | **DB-level isolation**: Core ต้องเป็น Read-Only + Views/RLS เห็นเฉพาะร้านที่ผูกคีย์ใต้ Core · ห้ามแตะ standalone/DB ส่วนอื่น |
| งานสำคัญ (license/แก้ข้อมูลสำคัญ) | ต้องผ่าน **TOTP 6 หลัก** + audit log · deploy/env/Vercel เป็นของเจ้าของ |
| ประตูการแก้ | **ห้ามแก้ Production เพื่อปรับตามนโยบายจนกว่าจะได้รับอนุมัติเป็นรายข้อ** (ดู `POLICY-IMPROVEMENT-PLAN.md`) |

**ผลกระทบเอกสารที่ต้องตรงกัน:** `AGENTS.md` (root), `README.md`, `MANIFEST.md`, `Developer-Team/README.md`, `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/README.md`+`STATUS.md`+รายงานนี้, และ `01-DOCS/03-REFERENCE/05-SECRETS` (ชี้ไปนโยบายแม่) — ถ้าพบจุดขัดกันให้รายงานที่ `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/REPORTS/` ห้ามตีความเอง

### Checklist รับทราบ (ทำทีละข้อ)

- [ ] อ่าน [`../TEST-DATA-MASTER.md`](../TEST-DATA-MASTER.md) ข้อ ⛔ + ข้อ 0 ให้ครบ
- [ ] **เลิกใช้** email/pass ชุดเก่าในไฟล์นี้ (ถ้าเคย copy ไป `.env` / seed / script ให้ลบออก)
- [ ] ใช้ `shopCode` จาก master เสมอ — **ห้าม**ใช้ `company_id` หรือ `#id` แทน
- [ ] Pharmacy ส่ง `portal` ทุกครั้ง · FNB ใส่ recipe ก่อนขาย · 25 user (U01–U20 + N01–N05) = ถาวร, 5 signup = ลบได้
- [ ] ใช้ record/payload ตัวอย่างจาก master **ข้อ 9–17** เท่านั้น (order/recipe/booking/prescription/rent/Bridge JSON) — ห้ามตั้งชื่อ/เลขที่/ยอดเงินเอง
- [ ] ถ้า login ไม่ผ่าน → เช็กรูปแบบ request (JSON + shopCode) ก่อนสรุปว่า password ผิด
- [ ] ถ้าต้องการลบข้อมูลเก่าจาก DB → แจ้ง ฌอน เพื่อทำเป็น **รอบ cleanup เดียว** (ดูข้อ 4)

---

## 1. ชุดเก่า — ยกเลิกแล้ว (Retired · ห้ามใช้)

รายการด้านล่างคือ **เฉพาะ email** ที่เคยอยู่ในไฟล์นี้ — **รหัสผ่านไม่ได้เก็บไว้อีกต่อไป** และห้ามพยายามเดา/สร้างใหม่ โดยเด็ดขาด

| ระบบ | Email เก่าที่ถูกยกเลิก | สถานะ |
|---|---|---|
| FNB | `admin@menu.local`, `qa.test.fnb.*@example.com`, `sean.kitchen2026@menu.local`, `sean.cashier2026@menu.local`, `sean.testshop23112026@menu.local` | retired |
| Retail | `qa.test.retail.*@example.com` | retired |
| Hotel | `qa.test.hotel.*@example.com` | retired |
| Service | `qa.test.service.*@example.com`, `admin@demo.local` | retired |
| Rental | `qa.test.rental.*@example.com` | retired |
| Pharmacy | `qa.test.pharm*@example.com`, `admin@gpp.test`, `pharmacist@gpp.test`, `cashier@gpp.test` | retired |
| Core | `admin@mbsuite.app`, `admin@microtronic.biz`, `admin@demo.local` | retired |

**คำสั่งเจ้าของ:** ข้อมูลชุดเก่าในฐานข้อมูล **ลบทิ้งได้เลย** (เป็นข้อมูลทดสอบ 100% ตาม `MBSuite/AGENTS.md` ข้อ 2 — ไม่ต้องขออนุมัติเรื่อง "กลัวข้อมูลหาย")
**ลำดับที่แนะนำ (เพื่อไม่ให้ QA ค้าง):** seed ชุดใหม่จาก master ลง isolated test DB → verify login 200 ทุกแอป → ค่อยลบชุดเก่ารอบเดียว **โดยเฉพาะ Core admin ตัวสุดท้าย** (ถ้าลบก่อนจะไม่มีใครเข้า `/admin`)

---

## 2. กติกาล็อกอินที่ยังใช้ได้ (คงเดิมจาก master ข้อ 0)

- **6 module** (FNB/Retail/Hotel/Rental/Service/Pharmacy): `POST /api/auth/login` เป็น **JSON**
  `{"email":"...","password":"...","shopCode":"..."}`
- shared email แบบเดิม (`admin@menu.local` ฯลฯ) **บังคับ shopCode** ไม่งั้น `400 SHOP_CODE_REQUIRED` — ในชุดใหม่ใช้ email เฉพาะร้านอยู่แล้ว แต่ใส่ shopCode ทุกครั้งเป็นมาตรฐาน
- **Pharmacy เพิ่ม** `"portal":"owner"` (role `admin`) หรือ `"portal":"staff"` (`pharmacist`/`cashier`) — ไม่ใส่ได้ 400
- **Core** ใช้ email+password อย่างเดียว (ไม่ส่ง shopCode)
- ได้ `{"error":"ข้อมูลไม่ถูกต้อง"}` จาก form-encoded หรือขาด field → **เช็กรูปแบบ request ก่อน** อย่าสรุปว่า password ผิด

---

## 3. วิธีทดสอบซ้ำด้วยชุดใหม่ (ตัวอย่าง)

```bash
# FNB — user U04 (admin, ร้าน RFAABCX)
curl -s -X POST http://localhost:3010/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"owner.fnb@exa.example.test","password":"Test@EX2604","shopCode":"RFAABCX"}'

# Pharmacy — user U15 (admin, ต้องใส่ portal)
curl -s -X POST http://localhost:3012/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"owner.pharm@exc.example.test","password":"Test@EX2615","shopCode":"RPCDAAX","portal":"owner"}'
```

> port ในตัวอย่างเป็นเพียงแนวทาง — ดู port จริงของแต่ละแอปใน `../MANIFEST.md` / repo นั้น ๆ
> **หมายเหตุสถานะ:** ชุดใน master คือ **specification** (กำหนด email/password/role/shopCode/TIN ครบ) — ต้อง seed ลง isolated test DB แล้ว verify 200 ก่อนใช้งานจริง; ยังไม่ได้เขียน downward ลง DB จากการแก้เอกสารนี้

---

## 4. การ cleanup รอบเดียว (เมื่อ seed ชุดใหม่เสร็จ)

1. ตรวจ credential เก่าที่ค้างใน `.env*` / `db/seed.ts` / script — **ห้าม commit secret** ลง repo
2. ลบ user/shop/company ของชุดเก่าออกจาก isolated test DB ตามรายการข้อ 1
3. ตรวจซ้ำว่า 25 user ถาวร (U01–U20 + N01–N05) login ได้ครบ + 5 signup ถูกใช้/ถูกลบตามสถานการณ์
4. อัปเดต `TEST-DATA-MASTER.md` ข้อ 18 (ประวัติการเปลี่ยนแปลง) ว่า cleanup เสร็จเมื่อไหร่
5. `git commit` เฉพาะไฟล์ที่เกี่ยวข้อง — **ห้าม push** ตามกฎทีม

---

## 5. กฎเหล็ก

- ไฟล์นี้ + `TEST-DATA-MASTER.md` คือ **แหล่งความจริงเดียว** — ห้ามแก้คนละฉบับจนคลาดกัน (Anti-Drift)
- ทุกตัวอย่างการทำงาน (record/payload) อยู่ใน master **ข้อ 9–17** ครบแล้ว — ถ้าต้องการแบบใหม่ให้แจ้ง ฌอนเพิ่มใน master ก่อน ห้ามสร้างเองแล้วอ้างว่าเป็นชุดกลาง
- **ห้าม**สร้าง credential ใหม่นอกชุดกลาง · **ห้าม**ใช้ชุดเก่าอีก · **ห้าม**อ้าง "ข้อมูลอาจเป็นของจริง" เพื่อเลี่ยงการลบ (ข้อมูลทดสอบ 100%)
- ข้อยกเว้นเดียวที่ยังใช้ TOTP/คำสั่งเจ้าของ: `git push`, deploy, login Vercel, แตะ secret — **ไม่รวม**การลบ/แก้ข้อมูลทดสอบภายใน MBSuite
