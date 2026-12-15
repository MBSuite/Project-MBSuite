# DISPATCH — คิวงาน Dev · 2026-12-12

> ใช้คู่กับ `Developer-Team/reports/AUDIT-2026-12-12-business-gaps.md`
> เจ้าของคิว: ฌอน (ผู้ตรวจ) · ผู้สั่งงาน: พี่ฆัง
> **กติกา: Flint กับ Iceman ทำงานคนละ repo พร้อมกันได้ · ห้ามสองคนแตะ repo เดียวกันพร้อมกัน · งานในคิวของตัวเองต้องทำเรียงลำดับ**

---

## 0. กติกากลาง (บังคับทุกงาน ทุกคน)

- Path: `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/<repo>`
- อ่าน `AGENTS.md` + `README.md` ของ repo ก่อนแตะโค้ด และทำตามสไตล์เดิม
- ห้าม `git push` / deploy / login Vercel / แตะ prod DB / แตะ `.env*` หรือ `05-SECRETS`
- commit ได้แค่ local และต้องใช้ author นี้เท่านั้น:
  `git -c user.name=MBSuite -c user.email=employee.testuser.001@gmail.com commit ...`
  **ห้ามใช้ `sean@local` เด็ดขาด — Vercel บล็อก deploy**
- ห้ามแก้ `app/page.tsx` (UI-001 ปิดแล้ว) เว้นระบุในงาน
- ห้ามแตะ `prisma/schema.prisma` หรือ migrations ในชุดงานนี้
- ทุกงานต้องผ่าน `pnpm typecheck && pnpm lint && pnpm build`
- เขียนรายงาน `Developer-Team/reports/<ชื่องาน>-report.md`:
  สรุปงาน / ไฟล์ที่เพิ่ม-แก้ / ผล typecheck-lint-build / commit hash / ข้อจำกัด
- ปิดงานด้วย commit hash + รายงาน · ไม่ push · แล้วแจ้งฌอนตรวจ

---

# คิว FLINT (ละเอียด — เงิน/สต็อก/ตรรกะ)

> ทำตามลำดับ 1 → 2 → 3 → 4 → 5 · repo ที่แตะ: Rental, Pharmacy (ห้ามยุ่ง Hotel/Retail)

## F1 — Rental: แก้ `paidAt` + แสดงวันชำระ
```
Repo: Micro-Business-Rental · ไฟล์: app/staff/rents/page.tsx (ไฟล์เดียว)

ปัญหา: type ฝั่งหน้าใช้ paidDate แต่ API/DB ใช้ paidAt
- type Rent: paidDate -> paidAt
- PATCH body: paidDate -> paidAt
- แสดงวันชำระเมื่อ status=paid (ถ้าไม่มีแสดง "-")
- ห้ามแตะ API/schema

ผ่านเมื่อ: กดชำระ -> reload เห็นวันจริง; งวดยังไม่ชำระไม่แสดงวันผิด; typecheck/lint/build ผ่าน
Commit: fix(rental): send and display paidAt on rent payments
```

## F2 — Rental: ลบ route/API FNB ค้าง
```
Repo: Micro-Business-Rental
ก่อนลบทุกไฟล์: grep -rn "<route>" app components lib ต้องไม่มี reference
ลบ: app/menu/[tableId], app/receipt/[id], app/staff/tables, app/staff/tables/[id]/print,
    app/staff/products, app/staff/reports (เฉพาะที่ไม่ถูกอ้าง),
    app/api/{menu,orders,orders/*,payments,payments/*,tables,tables/*} (เฉพาะที่ไม่มี reference)
ห้ามลบ: prisma model, settings/users/assets/contracts/rents/maintenance
ถ้าไฟล์ใดยังถูก import -> หยุดลบไฟล์นั้นแล้วรายงาน

ผ่านเมื่อ: /menu/xxx, /receipt/xxx, /staff/tables = 404; ไม่มี dead link; typecheck/lint/build ผ่าน
Commit: chore(rental): remove leftover FNB routes and APIs
```

## F3 — Pharmacy: ใบสั่งยา + ล็อตยา
```
Repo: Micro-Business-Pharmacy
เพิ่ม:
- app/api/prescriptions/[id]/route.ts — PATCH (pending/completed/cancelled), DELETE
  requireRole("admin","pharmacist") + companyId guard
- app/api/stock-batches/[id]/route.ts — PATCH (batchNo, qty, expiryDate), DELETE
- app/staff/(workspace)/prescriptions/page.tsx — list + สร้าง (items: ชื่อยา/สินค้า, qty, ราคา) + เปลี่ยนสถานะ
- app/staff/(workspace)/stock-batches/page.tsx — list เรียงวันหมดอายุ + ฟอร์มรับเข้า
- dashboard: ลิงก์ /api/prescriptions -> /staff/prescriptions
- shell.tsx: nav ใบสั่งยา/คลังยา -> หน้าใหม่ (เลิก #anchor)
ยังไม่ต้องตัดสต็อก (งาน F5)
ผ่านเมื่อ: สร้างใบสั่งยา+รายการได้, เปลี่ยนสถานะได้, รับเข้าล็อตแล้ว dashboard นับถูก; typecheck/lint/build ผ่าน
Commit: feat(pharmacy): add prescription and stock-batch screens
```

## F4 — Rental: ฟอร์มสร้างงวดค่าเช่า
```
Repo: Micro-Business-Rental · ไฟล์: app/staff/rents/page.tsx
เพิ่มปุ่ม "สร้างงวดค่าเช่า": เลือกสัญญา (fetch /api/contracts), จำนวนเงิน (prefill contract.rentAmount),
วันครบกำหนด -> POST /api/rents -> reload, แสดง error จาก API
ผ่านเมื่อ: สร้างแล้วขึ้น pending, จำนวนเริ่มต้นถูก; typecheck/lint/build ผ่าน
Commit: feat(rental): add rent installment creation form
```

## F5 — Pharmacy: ตัดสต็อก FEFO + StockMovement
```
Repo: Micro-Business-Pharmacy (ทำหลัง F3)
- prescriptions/[id] PATCH: เมื่อ -> completed ใช้ prisma.$transaction
  ต่อ item ที่มี productId ตัด StockBatch เรียง expiryDate asc (FEFO)
  คงเหลือไม่พอ -> 409 ทั้ง transaction (ไม่ตัดบางส่วน) + เขียน StockMovement
- stock-batches POST/PATCH: เขียน StockMovement ตอนรับเข้า/ปรับ
- ห้ามแก้ schema
ผ่านเมื่อ: จ่ายยา -> qty ลดตาม FEFO + มี movement; ของไม่พอ -> 409 และไม่ตัดเลย;
typecheck/lint/build ผ่าน + อธิบายสูตร FEFO ใน report
Commit: feat(pharmacy): deduct stock FEFO and record stock movements on dispensing
```

---

# คิว ICEMAN (เร็ว/ถึก — หน้าจอ/CRUD/flow)

> ทำตามลำดับ 1 → 2 → 3 → 4 → 5 · repo ที่แตะ: Retail, Hotel (ห้ามยุ่ง Rental/Pharmacy)
> งาน H1 ต้องเสร็จก่อน H3 (เช็กเอาต์จะสร้างงานแม่บ้าน)

## I1 — Retail: หน้าโปรโมชัน + API `[id]`
```
Repo: Micro-Business-Retail
เพิ่ม:
- app/api/promotions/[id]/route.ts — PATCH (name, promoType, value, startDate, endDate, active), DELETE
  requireRole("admin") + companyId guard
- app/staff/promotions/page.tsx — list + สร้าง/แก้ + toggle + ลบ (ยืนยันก่อนลบ)
- shell.tsx เพิ่มเมนู "โปรโมชัน" (admin)
- dashboard: "ตรวจสอบโปรโมชัน" -> /staff/promotions
- promoType: ดูค่าจริงใน db/seed.ts ก่อน; ถ้าไม่มีใช้ "percent" (0-100) และ "amount" (บาท) + อธิบายใน README
ห้ามแก้ schema/POS (การให้มีผลกับยอดขาย = HOLD)
ผ่านเมื่อ: CRUD ได้, dashboard สะท้อนผล, ฟอร์มกันค่าผิด, typecheck/lint/build ผ่าน
Commit: feat(retail): add promotion management UI and API
```

## I2 — Hotel: ลบ route/API FNB ค้าง
```
Repo: Micro-Business-Hotel (หลักการเดียวกับ F2 ของ Flint)
ลบ: app/menu/[tableId], app/receipt/[id], app/staff/tables, app/staff/tables/[id]/print,
    app/staff/products, app/staff/reports (เฉพาะที่ไม่ถูกอ้าง),
    app/api/{menu,orders*,payments*,tables*} (เฉพาะที่ไม่มี reference)
ห้ามลบ: rooms/bookings/settings/users + prisma model
ผ่านเมื่อ: route ข้างต้น 404, ไม่มี dead link, typecheck/lint/build ผ่าน
Commit: chore(hotel): remove leftover FNB routes and APIs
```

## I3 — Hotel: Housekeeping API + UI
```
Repo: Micro-Business-Hotel
เพิ่ม:
- app/api/housekeeping/route.ts — GET/POST (roomId, note?) · requireRole("admin","cashier") + room tenant guard
- app/api/housekeeping/[id]/route.ts — PATCH (pending/in_progress/completed, note), DELETE
- app/staff/housekeeping/page.tsx — งานค้าง + ฟอร์มสร้าง (เลือกห้อง) + ปุ่มเริ่ม/เสร็จ
- shell.tsx เพิ่ม "แม่บ้าน" (admin, cashier)
- dashboard ลิงก์ไปหน้าใหม่
ผ่านเมื่อ: สร้าง -> เห็น -> กดเสร็จ -> หลุดจากค้าง; สร้างข้าม tenant ไม่ได้; typecheck/lint/build ผ่าน
Commit: feat(hotel): add housekeeping API and task board
```

## I4 — Hotel: หน้าห้องพัก (CRUD)
```
Repo: Micro-Business-Hotel
เพิ่ม:
- app/api/rooms/[id]/route.ts — PATCH (roomNumber, roomType, price, status), DELETE (กันลบถ้ามี booking)
  requireRole("admin") + companyId guard
- app/staff/rooms/page.tsx — list + สร้าง + แก้ + เปลี่ยนสถานะ
  status: available/occupied/cleaning/maintenance
- shell.tsx เพิ่ม "ห้องพัก" (admin, cashier)
ผ่านเมื่อ: CRUD ได้, ลบห้องที่มีจองถูกปฏิเสธ; typecheck/lint/build ผ่าน
Commit: feat(hotel): add room management UI and API
```

## I5 — Hotel: หน้าจอง + เช็กอิน/เอาต์
```
Repo: Micro-Business-Hotel (ทำหลัง I3 + I4)
เพิ่ม:
- app/api/bookings/[id]/route.ts — PATCH (status, roomId?, checkOut?, total?) + DELETE
  status: reserved/checked_in/checked_out/cancelled
  check-in -> room.status=occupied
  check-out -> room.status=cleaning + สร้าง housekeeping task (pending) อัตโนมัติ
  cancel -> คงสถานะห้องเดิม
- app/staff/bookings/page.tsx — list + ฟอร์มสร้าง (ห้อง, ชื่อผู้เข้าพัก, วันเข้า-ออก, ยอด)
  + ปุ่มเช็กอิน/เช็กเอาต์/ยกเลิก
- shell.tsx เพิ่ม "การจอง" (admin, cashier)
ผ่านเมื่อ: จอง -> เช็กอิน -> ห้อง occupied -> เช็กเอาต์ -> ห้อง cleaning + มีงานแม่บ้านใหม่;
typecheck/lint/build ผ่าน
Commit: feat(hotel): add booking management and check-in/out flow
```

---

## งาน HOLD (ห้ามเริ่มจนพี่ฆังอนุมัติ)
1. Retail: โปรโมชันมีผลกับยอดขายจริง (เพิ่ม discount ใน Order/Payment + migration)
2. License gate 6 โมดูล (เลือกจุดบล็อก + พฤติกรรมหมดอายุ + env prod)
3. CORE-002 2c (รอ checklist พี่ฆัง)

## ลำดับตรวจของฌอน
- ตรวจเมื่อแต่ละคนปิดงาน 1 รายการ (typecheck/lint/build + อ่าน diff + tenant guard)
- ตรวจข้ามrepo: I3+I5 ต้องเห็น housekeeping ถูกสร้างตอนเช็กเอาต์จริง
- Final click-check (อัล/พี่ฆัง) ยังเป็นด่านแยก 15–16/12
