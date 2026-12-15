# RECHECK — 7 โมดูล (หน้าแรก + flow จริง) · 2026-12-11

> ที่มา: พี่ฆังทักว่า "ยังไม่ได้รีเชค 7 แอพที่เหลือ" — รายงานนี้คือผลตรวจ **จากโค้ดจริง + ภาพจริง** ไม่ใช่จากรายงาน Dev
> ขอบเขต: `Micro-Business-{Hotel,Pharmacy,Retail,Rental,Service,FNB,Contracts}` · **ไม่ push / ไม่ deploy / ไม่อ่านค่า env / ไม่แตะ DB**
> วิธี: อ่าน route/page/link/API จริงทั้งหมด · `tsc --noEmit` ทุก repo · ตรวจภาพด้วย vision model · ตรวจขนาด/น้ำหนักไฟล์จริง

---

## 0. สรุปตัดสิน

| ด้าน | ผล |
|---|---|
| UI-001 โค้ดหน้าแรก 5 โมดูล | ✅ ครบ (commit ครบ 5 repo, worktree clean, typecheck 0) |
| UI-001 **คุณภาพภาพ** | ❌ **ไม่ผ่าน 3 ภาพ** (Pharmacy/Service มีตัวอักษรในภาพ · Rental เป็น CGI) + ทุกภาพความละเอียดต่ำกว่าสเปก 34% |
| Flow ระดับผลิตภัณฑ์ | ⚠️ **Hotel / Pharmacy / Retail / Rental ยังไม่ครบ** ตามที่ README ของแต่ละ repo ยอมรับไว้เอง |
| Flow Service / FNB | ✅ หลักครบ (มี gap รองที่บันทึกไว้) |
| License (MBA authority) | ❌ มีแค่ Pharmacy + Retail · Hotel/Rental/Service/FNB **ไม่มีโค้ด license เลย** |
| Contracts repo | ✅ ไม่ใช่แอพ — เป็นชุดสัญญากลาง `npm test` ผ่าน 22/22 |
| typecheck 7 repo | ✅ ผ่านหมด (FNB 0 ด้วย) |

**คำตอบตรง ๆ:** ยังไม่พร้อม push ในฐานะ "ปิดครบทั้งระบบ" — Core/MBA พร้อม แต่ฝั่งโมดูลยังมีของค้างที่วัดได้จริง (รายละเอียด §1–§3)

---

## 1. UI-001 — หน้าแรก 5 โมดูล

### 1.1 โค้ด/เลย์เอาต์ (ตรงตาม `TASK-UI-001` §1)

| repo | hash | เลย์เอาต์ที่ได้ | ตรงสเปก |
|---|---|---|---|
| Hotel | `9412a55` | แถบภาพ 16:9 ใต้ hero | ✅ |
| Pharmacy | `ee20dbe` | การ์ดภาพ + overlay ขาว 85% | ✅ |
| Retail | `3396a83` | ภาพซ้อนในการ์ดเขียว + gradient | ✅ |
| Rental | `2fdf97f` | ภาพซ้อนในการ์ดเข้ม + gradient | ✅ |
| Service | `8e73545` | การ์ดภาพ + overlay ขาว 85% | ✅ |
| FNB | ไม่แตะ | full-bleed เดิม | ✅ (ตามคำสั่ง) |

### 1.2 คุณภาพภาพ — **ตรวจด้วยตาเครื่อง (vision) ไม่ใช่เดา**

| repo | ไฟล์ | ขนาดจริง | ผลตรวจภาพ | ตัดสิน |
|---|---|---|---|---|
| Pharmacy | `background-pharmacy.jpg` | 1344×756 · 208K | **มีตัวอักษรในภาพชัด: "APOTHECARY & WELLNESS"** | ❌ ผิด §2 "ห้ามมีตัวอักษร/ป้าย/โลโก้" |
| Service | `background-service.jpg` | 1344×756 · 192K | **มีป้าย "PREMIER SERVICES & SALON", "CONCIERGE & BESPOKE SERVICES"** + เป็นงานเรนเดอร์ | ❌ ผิด §2 (ตัวอักษร + CGI) |
| Rental | `background-rental.jpg` | 1344×756 · 188K | **เป็นภาพเรนเดอร์ 3D (CGI) ไม่ใช่ภาพถ่ายจริง** | ❌ ผิด §2 "no 3D render/CGI" |
| Hotel | `background-hotel.jpg` | 1344×756 · 184K | ภาพถ่ายจริง วิลล่าริมทะเล (ไม่ใช่ล็อบบี้โรงแรมตาม prompt §3.2) | ⚠️ พอใช้ได้ แต่หลุด prompt |
| Retail | `background-retail.jpg` | 1344×756 · 172K | ภาพถ่ายจริงหน้าร้าน มีหุ่นโชว์ไม่มีหัว | ⚠️ ขอบเกณฑ์ "no people" |
| FNB | `background-home.jpg` | 1376×768 · **740K** | ภาพร้านกาแฟ แต่ **เป็นงานเรนเดอร์ 3D** | ⚠️ สเปกกำหนด FNB = คงเดิม + อัปความละเอียด (ยังไม่ทำ) |

**เพิ่ม:** สเปก §2 กำหนด 2048×1152 (16:9) / 1600×2000 (4:5) ≤400K — ของจริง **1344×756 ทุกไฟล์ = 66% ของสเปก** → บนจอ retina การ์ดกว้าง ~768px จะเห็นความนุ่ม/แตก

### 1.3 ต้องทำต่อ (งานภาพ ไม่ใช่โค้ด)
1. สร้างใหม่ 3 ภาพ: Pharmacy (ห้ามมีตัวอักษรบนป้าย), Service (ห้ามมีตัวอักษร), Rental (ต้อง photographic ไม่ใช่ CGI)
2. อัปสเกล/เรนเดอร์ใหม่ให้ได้ 2048×1152 (หรือถ่าย 1600×2000 สำหรับการ์ด 4:5) ≤400K
3. FNB: คงองค์ประกอบเดิม แต่อัปความละเอียด + ลดน้ำหนักจาก 740K → ≤400K
4. หลังเปลี่ยนภาพ → ต้องมีคนกดดูจริงบน deploy (อัล/พี่ฆัง) — ยังไม่นับผ่าน

---

## 2. Flow จริงรายโมดูล (ตรวจจาก route/page/API ที่ผูกกัน)

### 2.1 Hotel — ❌ ครึ่งเดียว
- หน้า: 12 (`/staff/dashboard`, `products`, `reports`, `settings`, `tables`, `tables/[id]/print`, `users`, `/menu/[tableId]`, `/receipt/[id]` …) — **ไม่มีหน้า rooms / bookings เลย**
- API มี `GET/POST /api/rooms`, `GET/POST /api/bookings` แต่ **UI ไม่เรียกทั้งสองตัว** (grep fetch ทั้ง repo ไม่พบ)
- dashboard เป็น **อ่านอย่างเดียว**: `#rooms` (นับตามสถานะ), `#bookings` (รายการจอง), `#housekeeping` — ไม่มีฟอร์ม/ปุ่มเปลี่ยนสถานะ
- ⇒ **จองห้อง / เช็กอิน–เอาต์ / อัปเดตแม่บ้าน ทำจากหน้าจอไม่ได้** (ตรงกับ README §4 ของ repo)
- หน้าร้านที่เหลือ (`/menu/[tableId]`, `/staff/tables`, `products`) เป็นชุด POS ร้านอาหาร ไม่ใช่ธุรกิจโรงแรม

### 2.2 Pharmacy — ❌ ขาดหน้าจอแกนธุรกิจ
- API มี `/api/prescriptions`, `/api/stock-batches` แต่ **UI ไม่เรียกเลย**
- dashboard แสดงใบสั่งยาค้าง/ล็อตใกล้หมดจาก Prisma (อ่านอย่างเดียว) และ **ลิงก์ตรงไปที่ `/api/prescriptions`** → ผู้ใช้กดแล้วได้ JSON ดิบ ไม่ใช่หน้าจอ
- ⇒ **บันทึกใบสั่งยา / รับเข้าล็อตยา ทำในระบบไม่ได้** (README §3.2 ระบุ "ยังไม่มีหน้าจอ UI")
- license ✅ มี (`lib/license.ts` + `/api/license/*`) — เป็น 1 ใน 2 โมดูลที่มี

### 2.3 Retail — ❌ "ยังไม่เสร็จ" จริงตามที่พี่ฆังพูด
- หน้า: `/staff/pos`, `products`, `stock`, `reports`, `settings`, `users` → **flow ขาย/สต็อกใช้งานได้** (pos → POST `/api/orders` + `/api/payments`)
- แต่ **ไม่มีหน้าโปรโมชัน** ทั้งที่ `/api/promotions` มีทั้ง GET+POST; dashboard แสดงรายการโปรโมชันแบบอ่านอย่างเดียว + anchor `#promotions`
- หน้าแรกเขียนว่า "กำหนดช่วงเวลาและข้อเสนอสำหรับลูกค้า" (§04) → **สัญญากับผู้ใช้เกินสิ่งที่มี**
- README เองระบุ "โปรโมชันยังอ่านอย่างเดียว", "ไม่มีรอบกะ/ลิ้นชักเงินทอน/พิมพ์ใบเสร็จความร้อน/กล้องบาร์โค้ด"
- license ✅ มี

### 2.4 Rental — ⚠️ หน้าหลักมี แต่ flow เงินยังไม่ครบ + มีเศษ FNB ค้าง
- หน้าแกน: `/staff/assets`, `contracts`, `rents`, `maintenance` — มีฟอร์มจริง (assets/contracts/maintenance มี `POST`+`DELETE`; rents `PATCH` เปลี่ยนสถานะชำระ)
- **ขาด:** `/api/rents` มี `POST` แต่หน้า `/staff/rents` **ไม่มีฟอร์มสร้างงวดค่าเช่า** → สร้างรอบค่าเช่าจากหน้าจอไม่ได้ (ต้องรอ auto-generate ที่ยังไม่มี)
- **เศษ FNB ค้างและยังเข้าถึงได้ตรง ๆ:** `/menu/[tableId]` (เมนู QR สั่งอาหาร), `/receipt/[id]`, `/staff/tables`, `/staff/tables/[id]/print`, `/staff/products`, `/staff/reports` + API menu/orders/payments/tables — sidebar ไม่ลิงก์แล้ว แต่ **route ยังเปิดสาธารณะ** (ลูกค้าเปิด `/menu/..` ของธุรกิจเช่าได้)
- license ❌ ไม่มี

### 2.5 Service — ✅ หลักครบ, gap รอง
- `/staff/bookings` (POST/DELETE), `/staff/contracts` (POST/DELETE + renew API), `/staff/reminders` (PATCH ไป `/api/bookings/[id]` / `/api/service-contracts/[id]` — ตรวจแล้ว **ไม่ใช่ 405** ตามที่เกือบเข้าใจผิด)
- gap ที่ README ยอมรับ: ไม่มีใบเสนอราคา, เปลี่ยน role ผู้ใช้เดิมใน UI ไม่ได้, core-link UI ไม่ครบ, bridge ยังไม่มี producer, migration ตัวที่ 9 ยังไม่ apply prod
- license ❌ ไม่มี

### 2.6 FNB — ✅ ครบที่สุด (26 หน้า, 49 API)
- nav 14 รายการ ครอบ cashier/kitchen/server/tables/products/ingredients/recipes/reports/manager/expenses/users/customers/settings
- of ค้างเป็น finding เดิมที่ปิดแล้วหรือรอ deploy prod (ไม่ใช่ของรอบนี้)
- license ❌ ไม่มี (อิง MBA ในเอกสารเท่านั้น)

---

## 3. License authority (MBA) — ช่องว่างระดับธุรกิจ

| repo | มี `lib/license.ts` / `/api/license/*` | ตรวจ MBA |
|---|---|---|
| Pharmacy | ✅ | ✅ |
| Retail | ✅ | ✅ |
| Hotel | ❌ | ❌ |
| Rental | ❌ | ❌ |
| Service | ❌ | ❌ |
| FNB | ❌ | ❌ (มีแต่ข้อความใน README/AGENTS) |

> ผลคือ 4 โมดูลยังใช้งานได้โดยไม่มี license gate — ขัดหลัก "MBA เป็น authority เดียว" ในทางปฏิบัติ (ไม่ใช่บั๊กโค้ด แต่เป็นช่องว่างที่ต้องตัดสินใจว่าจะปิดเมื่อไร)

---

## 4. ผลรันคำสั่งจริง (2026-12-11)

```
Hotel typecheck      exit 0
Pharmacy typecheck   exit 0
Retail typecheck     exit 0
Rental typecheck     exit 0
Service typecheck    exit 0
FNB typecheck        exit 0
Contracts npm test   ผ่าน 22 / ล้มเหลว 0
```

ข้อจำกัด: **ยังไม่ได้คลิกจริงบนหน้าจอ** (ต้องมี DB/credential ของแต่ละร้าน) — การตัดสิน flow ข้างบนมาจากการอ่าน route/หน้า/API ที่ผูกกันจริง ไม่ใช่การเดา แต่ **ยังไม่ใช่ click-check** ตามกฎ §7

---

## 5. ลำดับที่แนะนำ (ก่อนคิดเรื่อง push)

1. **ภาพ 3 ใบ** (Pharmacy/Service/Rental) + อัปความละเอียดทั้ง 5 → งานภาพล้วน ไม่ต้องแตะโค้ด
2. **Retail โปรโมชัน**: ทำหน้าจอสร้าง/แก้โปรโมชัน (API มีอยู่แล้ว) — ไม่งั้นหน้าแรกโฆษณาสิ่งที่ทำไม่ได้
3. **Hotel**: หน้าจัดการห้อง + สร้างการจอง + เช็กอิน/เอาต์ (API มีอยู่แล้ว)
4. **Pharmacy**: หน้าใบสั่งยา + รับเข้าล็อตยา (API มีอยู่แล้ว) + เลิกลิงก์ `/api/prescriptions` ตรง ๆ
5. **Rental**: ฟอร์มสร้างงวดค่าเช่า + ปิด/ย้าย route FNB ที่ค้าง (`/menu/[tabId]` ฯลฯ)
6. **License 4 โมดูล**: ตัดสินใจว่าจะทำเมื่อไร (ต้องมี task + env ของแต่ละ repo)
7. แล้วค่อย **click-check** (อัล/พี่ฆัง) → จากนั้นจึงคุยเรื่อง push
