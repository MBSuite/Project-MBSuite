# คู่มือทดสอบการออก License ผ่านหน้า MBA (ทำจริง 2026-12-23)

> ขอบเขต: `https://micro-business-admin.vercel.app` (MBA) + `https://micro-business-suite.vercel.app/register` (Core)
> โค้ด MBA ที่เกี่ยวข้อง: `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin` (โฟลเดอร์ audit นี้อยู่ในขอบเขตงานเดียวกัน)
> บัญชีผู้ทดสอบ: `superadmin@exa.example.test` / รหัสผ่านดูใน `TEST-DATA-MASTER.md` (U01)
> ข้อมูลทดสอบที่สร้างแล้ว: `TEST-DATA-MASTER.md` ข้อ 19 (L01–L50) · **ห้ามลบ ใช้ยืนยันผลและทดสอบย้อนหลัง**
> หลักฐานภาพ: `screenshots/license-test__list.png`, `screenshots/license-test__detail-L01.png`
> อัปเดตเอกสารล่าสุด 2026-12-30: เพิ่มขอบเขตการเชื่อมโยงโค้ด (ไม่ใช่การรันทดสอบใหม่) — ขั้นตอน/ผลทดสอบด้านล่างเป็น snapshot 2026-12-23

---

## 0. ข้อสรุปสั้น (อ่านก่อนทำ)

- MBA **ไม่มีหน้าสร้าง Company/Customer** → license ออกได้เฉพาะ company ที่มีอยู่แล้ว
- วิธีสร้าง company ผ่าน UI: ไปที่ Core `/register` (สมัครใหม่ 1 ครั้ง = ได้ 1 company + user admin)
- การ "แก้ไข" license ใน UI = ปุ่ม **Renew** · การ "ลบ/ยกเลิก" = ปุ่ม **Revoke** (ไม่มีปุ่ม Delete)
- ทุกการออก/ต่ออายุ/ระงับ มีประวัติในหน้า `/admin/licenses/[id]` → Subscription History

---

## 1. ขั้นเตรียม

1. เปิด `https://micro-business-suite.vercel.app/register`
2. กรอก: Company Name, Business Type, ชื่อ-นามสกุล, อีเมล, รหัสผ่าน + ยืนยัน, ติ๊กยอมรับข้อกำหนด
3. กด **ลงทะเบียนเข้าใช้งาน** → สำเร็จจะพาไปหน้า `/login?registered=1`
4. เข้า MBA `https://micro-business-admin.vercel.app` ด้วย U01

**ประเภทธุรกิจที่ใช้ได้:** ทั่วไป, ร้านค้าปลีก, ร้านอาหาร/คาเฟ่, ร้านขายยา, บริการ, Rental, Hotel
> หมายเหตุ: ก่อน 2026-12-23 ตัวเลือก Hotel/Rental สมัครไม่ผ่านเพราะ DB constraint แก้แล้ว (`e9d3ca6` + migration บน Neon)

---

## 2. ออก License ใหม่ (Issue)

1. เมนู **Licenses** → ปุ่ม **+ Issue License** (`/admin/licenses/issue`)
2. ช่อง **ค้นหาลูกค้า**: พิมพ์ชื่อ company (เช่น `LIC-TEST-01`) → รอ dropdown อัปเดต
3. เลือก **ลูกค้า*** จาก dropdown (ต้องขึ้น `#ID — ชื่อ (TRIAL / Active)`)
4. เลือก **Core Tier**: STANDARD / PROFESSIONAL / ENTERPRISE / AUDIT (AUDIT เห็นเฉพาะ superadmin)
5. เลือก **Mode**: `subscription` (ต้องมีวันหมดอายุ) หรือ `perpetual` (ไม่ต้องมีวันหมดอายุ)
6. กรอก **ชื่อผู้ถือ license** (เว้นว่าง = ใช้ชื่อลูกค้าใน Core)
7. ถ้า subscription: คลิกช่อง **วันหมดอายุ** แล้วพิมพ์ทีละหลักตามลำดับ **MMDDYYYY**
   - ตัวอย่าง `06/30/2027` → พิมพ์ `06302027`
   - ⚠️ ข้อจำกัดที่พบ: เป็น native date input (อเมริกัน) แม้ UI ไทย · `fill` ทั้งก้อนไม่ทำงาน
8. กรอก **Max users**, **Max transactions/month**, **ราคา (บาท/เดือน)**
9. กรอก **อ้างอิงการชำระเงิน/ใบแจ้งหนี้**, **หมายเหตุ**
10. ติ๊ก **"ฉันยืนยันว่าได้ตรวจสอบการชำระเงิน/สิทธิ์แล้ว..."**
11. กด **ออก License** → ต้องเห็นข้อความ `ออก license สำเร็จ (key v2) ... key: MBS2...`
12. กลับไป **Licenses** → ค้นหา company → ต้องเห็นแถวใหม่ + ปุ่ม View/Renew/Revoke

---

## 3. ต่ออายุ / แก้ไข (Renew)

1. หน้า **Licenses** → ค้นหา company → กด **Renew** (หรือเข้า detail → **Renew License**)
2. ในกล่อง **ยืนยันการต่ออายุ license**:
   - ใส่วันหมดอายุใหม่ (หรือกดปุ่มลัด **+30 วัน / +90 วัน / +365 วัน / ตาม tier**)
   - กรอกอ้างอิงชำระเงิน, ราคาที่ชำระจริง, หมายเหตุ
   - ติ๊กยืนยัน → กด **ยืนยันต่ออายุ**
3. ตรวจใน detail: Expires At เปลี่ยน + ประวัติมีแถว `RENEW`
   - ทดสอบจริง: L12 (เดิมพิมพ์ปีผิด 2026) → Renew +365 วัน → `2027-12-23` ✅

---

## 4. ยกเลิก / "ลบ" (Revoke)

1. หน้า **Licenses** → ค้นหา company → กด **Revoke** (หรือ detail → **Revoke License**)
2. กรอก **เหตุผลในการระงับ*** → ติ๊กยืนยัน → กด **ยืนยันระงับสิทธิ์**
3. สถานะจะกลายเป็น **Revoked**
   - ทดสอบจริง: L50 → Revoked ✅ แล้วออก license คืนผ่าน Issue อีกครั้ง → กลับ Active (มีประวัติ ISSUE → REVOKE → ISSUE)

---

## 5. ชุดข้อมูลทดสอบ 50 License (สรุป)

- รายละเอียดเต็มดู `TEST-DATA-MASTER.md` ข้อ 19
- ครอบ: STANDARD / PROFESSIONAL / ENTERPRISE / AUDIT · subscription/perpetual · Max users 1–100 · Max tx 100–100,000 · วันหมดอายุ 7–1095 วัน
- Login ของแต่ละ company: `lic.test.NN@license.example.test` / รหัสผ่านดูใน `TEST-DATA-MASTER.md` (L01–L50 ตามรหัสทดสอบ)
- Company ID จริงอยู่ที่คอลัมน์ `(ID)` ในตาราง master

## 6. ปัญหาที่เจอระหว่างทดสอบ (ไว้ให้แก้ต่อ)

1. Register มี Hotel/Rental แต่ DB constraint ปฏิเสธ (แก้แล้ว 2026-12-23)
2. ช่องวันหมดอายุต้องพิมพ์ MMDDYYYY เอง ไม่มี placeholder/รูปแบบชัดเจน · ปุ่ม date picker ใช้งานยาก
3. MBA ไม่มีหน้าสร้าง company/customer ต้องไปสมัครที่ Core ก่อน
4. ไม่มีปุ่ม Delete license (มี Renew/Revoke)
5. หน้ารายละเอียดแสดง Max Transactions/Month เป็นค่า fallback ตาม tier ไม่ตรงกับค่าที่ออกจริงใน payload (เช่น L01 ออก 2,000 แต่ detail โชว์ 500)
