# PLAN-KIRO: Enforce User Quota + Core-Child Linking Audit (BMSuite)

> **ผู้เขียนเดิม:** Kiro · **ปรับปรุงให้ตรงโค้ดจริงโดย:** อัล (พี่สี่)  
> **วันที่:** 2026-12-13  
> **สถานะ:** ปรับปรุงตามโค้ดจริงและมติพี่ฆังแล้ว — ย้ายเข้า `Developer-Team/dev-queue` (งานที่เหลือทำต่อจาก `PLAN-2026-12-13.md`)

> **อัปเดต 2026-12-14 (Iceman):** Checklist ในไฟล์นี้ยังไม่ถูกติ๊กให้ตรงความคืบหน้าทั้งหมด — ให้ยึดสถานะรวมที่ `PLAN-2026-12-13.md` / `STATUS-2026-12-14.md`. ความจริงปัจจุบัน: server-side quota guard ฝั่ง module API + Core write routes บางชุดมีแล้ว, UI quota/error บางส่วนผ่านรีเทส prod แล้ว; แต่ยังไม่ปิด 100% (ขาด forced-state runtime/click verification บน env แยก, MBA upgrade E2E runtime-verified, race/concurrency hardening/verification, Core↔Module manual link audit บางส่วน).

---

## สรุปสถานะปัจจุบัน (ตรวจสอบจากโค้ดและผลรีเทสจริง 2026-12-13)

### ✅ ส่วนที่ปิดแล้วในรอบ 2026-12-13 (ไม่ต้องทำซ้ำ)
- **Core registration & default seats:** `Micro-Business-Suite` (commit `640ca2d`) แก้ `max_users = 2` แล้ว (เจ้าของ + พนักงาน 1), แสดง error เกินโควตาเหนือ fold + `role="alert"` + `scrollIntoView` (`682e180`), และแสดง `ใช้ X/Y บัญชี` (`6357cb8`)
- **6 โมดูล (FNB, Retail, Hotel, Rental, Service, Pharmacy):** มี server-side quota enforcement ใน `POST /api/users` (รันใน `Serializable` transaction), role enum guard (`assertRoleSupported`), และแสดง `ใช้ X/Y บัญชี` ก่อนสร้างพนักงานแล้ว
- **ผลตรวจคลิกจริงบน production (`UX-QUOTA-2026-12-13.md`):** `Q-01`–`Q-09` PASS (รวม FNB role `waiter` หลัง apply enum `mbs_fnb_role` และแก้ logout session เก่าหลังสมัครร้านใหม่)
- **โครงสร้าง Bridge Link ที่มีอยู่แล้ว:** Core มี `lib/module-links.ts` + `/api/bridge/link/{code,claim,list,revoke,status}` และทั้ง 6 โมดูลมี `app/api/core-link/route.ts` + UI แท็บ `เชื่อมต่อ Core` ใน `/staff/settings`

### 🟡 ส่วนที่ยังค้างจริง (ขอบเขตงานในคิวนี้)
1. **งาน A (ส่วนที่เหลือ):**
   - Runtime/click E2E ของ **flow ซื้อ/ออก key เพิ่มจาก MBA (`Micro-Business-Admin`) แล้วขยายโควตาผู้ใช้** เกินโควตาฟรี (เกิน 2 หรือเกิน 4 ใน FNB)
   - Core `createUserAction` ใน `/admin/members` ยังเป็น check-then-insert (ไม่ได้ทำ serializable transaction เหมือน 6 โมดูล)
   - ข้อมูล `companies` เก่าที่สร้างก่อน commit `640ca2d` ยังมี `max_users = 1` (ต้องรอคำสั่ง + TOTP จากพี่ฆังก่อนแตะข้อมูล prod)
2. **งาน B (Bridge/Link Core ↔ แอปลูก):**
   - ตรวจปิดช่องว่าง flow manual ทั้งวงจร: Core สร้างบริษัทลูก (ซื้อ key เพิ่มจาก MBA) → Core สร้าง Admin บริษัทลูก → ออก link code → แอปลูกเชื่อม `core_company_id` → sync ผ่าน Bridge API จริง
   - ตัดสินใจเรื่อง `G0-2` (`MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN=true`) ตาม `PLAN-2026-12-13.md`

### 📝 ข้อจำกัดที่ต้องปฏิบัติตาม
- ห้ามเดา business rule; ยึดโค้ดจริงและกฎที่พี่ฆังยืนยัน
- ห้าม `git push` / deploy / login Vercel โดยไม่มีคำสั่ง
- ห้ามแก้ prod DB หรือ `.env*` / `05-SECRETS` โดยไม่มีอนุมัติ/TOTP

---

## 1. กฎธุรกิจที่พี่ฆังยืนยันแล้ว (Spec)

| # | กฎ | หมายเหตุ |
|---|----|----------|
| 1 | คนที่สมัครร้านใหม่ = เจ้าของร้าน = user แรกของร้าน = ต้องได้สิทธิ์ `admin` ทันที (ทุกแอป) ไม่ต้องรออนุมัติ MBA | ยืนยันแล้ว (role lowercase) |
| 2 | เจ้าของร้าน (`admin`) มีสิทธิ์สร้าง/ลบพนักงานและเก็บประวัติลูกค้า | ตัวแทนร้าน |
| 3 | **โควตาผู้ใช้ฟรีต่อ 1 ร้าน:** Core, Retail, Hotel, Rental, Service, Pharmacy = **2 users** (เจ้าของ + พนักงาน 1 คน) · **ยกเว้น FNB = 4 users (`FREE_USER_SEATS = 4`: เจ้าของ + 3 role: `kitchen`, `cashier`, `waiter`)** ตามที่พี่ฆังยืนยัน 2026-12-13 | เกินกว่าโควตาฟรีต้องใช้ license/key จาก MBA |
| 4 | **ไม่อัตโนมัติ (Manual only):** การเชื่อม Core กับแอปลูกเป็นแบบ manual บริษัทแม่ (Core) ต้องสร้าง Admin ให้บริษัทลูกเอง และสร้างบริษัทลูกได้แต่ต้องซื้อ key เพิ่มจาก MBA | ใช้ one-time link code |
| 5 | สมัคร Core ใหม่ = สร้างบริษัท Core ใหม่ + `admin` คนแรกของบริษัทนั้น (ไม่ใช่พนักงานในบริษัทเดิม) ไม่ต้องสร้าง 6 โปรเจกต์อัตโนมัติ | แยกชัดเจน |

---

## 2. งาน A — ตรวจสอบส่วนที่เหลือของ Quota & MBA Upgrade

### 2.1 ขอบเขตแอปและไฟล์อ้างอิงจริง

| แอป | Stack / DB | ไฟล์หลักที่เกี่ยวข้อง | สถานะปัจจุบัน |
|-----|------------|----------------------|---------------|
| `00-PRODUCTS/Micro-Business-Suite` (Core) | Next.js + `pg` raw SQL (`migrations/`, ไม่มี Prisma) | `app/register/actions.ts`, `app/admin/members/actions.ts`, `lib/auth.ts`, `lib/license.ts`, `lib/license-packages.ts` | `max_users=2` แล้ว; เหลือ harden concurrency ใน `createUserAction` + ตรวจเคสบริษัทเก่า |
| `00-PRODUCTS/Micro-Business-FNB` | Next.js + Prisma (`postgresql`) | `lib/license.ts` (`FREE_USER_SEATS = 4`), `lib/staff-accounts.ts`, `app/api/users/route.ts`, `app/api/users/setup/route.ts` | บังคับโควตา 4 seats + UI ผ่านแล้ว; เหลือ E2E ขยาย seat ด้วย MBA key |
| `00-PRODUCTS/Micro-Business-Retail`, `Hotel`, `Rental`, `Pharmacy`, `Service` | Next.js + Prisma (`postgresql`) | `lib/license.ts` (`FREE_USER_SEATS = 2`), `app/api/users/route.ts`, `app/staff/users/page.tsx` | บังคับโควตา 2 seats แล้ว; เหลือ E2E ขยาย seat ด้วย MBA key + คลิกตรวจ Rental/Service |
| `00-PRODUCTS/Micro-Business-Admin` (MBA) | Next.js + `pg` | `app/api/admin/licenses/route.ts`, `app/api/admin/licenses/[id]/renew/route.ts`, `app/api/license/verify/route.ts` | ออก/ต่อ/verify key พร้อม `max_users` ได้; ต้องตรวจ flow E2E ตอนนำไปใส่ใน Core/โมดูล |

### 2.2 สิ่งที่ต้อง audit/verify ต่อ (เฉพาะส่วนที่ยังไม่มีหลักฐานครบ)

| Question | หลักฐานที่ต้องเก็บ |
|----------|---------------------|
| flow ซื้อ/ออก key เพิ่มจาก MBA (`max_users > 2` หรือ `> 4` สำหรับ FNB) แล้วกรอกใน Core + 6 โมดูล ขยายโควตาได้จริงหรือไม่? | ทดสอบคลิกจริงบน local/disposable DB หรือ staging ตาม flow: ออก key ใน MBA → บันทึกใน `/staff/settings` (โมดูล) หรือ Core → สร้างพนักงานคนที่ 3 (หรือคนที่ 5 ใน FNB) |
| กรณี license หมดอายุ/invalid หลังมีพนักงานเกินโควตาฟรีแล้ว (`isLicenseReadOnly`) พฤติกรรม read-only และข้อความภาษาไทยตรงตามนโยบาย `G0-3` หรือไม่? | ตรวจสิทธิ์ write routes ของ Core + 6 โมดูล |
| `createUserAction` ใน Core มีโอกาส race condition เกิน `max_users` เมื่อกดซ้ำพร้อมกันหรือไม่? | ตรวจ/เทียบกับ `Serializable` tx ของฝั่งโมดูล |

---

## 3. งาน B — Audit ช่องว่าง Bridge/Link Core ↔ แอปลูก

### 3.1 โครงสร้างที่มีอยู่จริงในโค้ด
- **Core (`Micro-Business-Suite`):** `lib/module-links.ts`, `app/api/bridge/link/{code,claim,list,revoke,status}/route.ts`, ตาราง `module_links`, `bridge_link_codes`, `bridge_sync_log`
- **6 โมดูล:** `mbs_<module>_shops.core_company_id`, `mbs_<module>_bridge_sync_events`, `app/api/core-link/route.ts`, และหน้า UI `/staff/settings` (แท็บ `เชื่อมต่อ Core`)

### 3.2 สิ่งที่ต้อง audit ช่องว่างให้ครบ

| Question | สิ่งที่ต้องตรวจสอบ |
|----------|---------------------|
| Core สร้างบริษัทลูกและสร้าง Admin ของบริษัทลูกได้ครบตามกฎข้อ 4 (แบบ manual) หรือยัง? | ตรวจ flow/UI ใน Core `/admin/customers` และ `/admin/members` ว่าสร้างบริษัทลูก + กำหนด admin + แนบ/บังคับ key เพิ่มจาก MBA อย่างไร |
| แอปลูกทั้ง 6 ตัวรับ link code ผ่าน `/api/core-link` และอัปเดต `core_company_id` ทำงานสอดคล้องกันครบไหม? | เทียบ `app/api/core-link/route.ts` และ `/staff/settings` ทั้ง 6 โมดูล (ตรวจหา drift ระหว่างโมดูล) |
| การยกเลิก/หมดอายุ/claim ซ้ำ ของ link code จัดการ transaction + error message ถูกต้องไหม? | ตรวจ `claimLinkCode` (`FOR UPDATE`) และพฤติกรรมเมื่อ revoke ฝั่ง Core หรือฝั่งโมดูล |
| หลังผูกแล้ว `bridge_sync_events` (ทั้ง Per-Tenant Token และ Legacy Token flag `G0-2`) ส่งเข้า Core `/api/bridge/sync` ได้ครบทุกโมดูลหรือไม่? | Audit เส้นทาง `lib/bridge-sync.ts` ใน 6 โมดูล + `G0-2` readiness |

### 3.3 Bridge Link Flow (Target Flow ที่ใช้ตรวจรับ)

```text
1. Core Admin (หรือ MBA ตาม policy) ซื้อ/กำหนด license key เพิ่มสำหรับบริษัทลูก
   ↓
2. Core สร้าง/เตรียมบริษัทลูก + Admin เจ้าของร้านของบริษัทลูก (manual)
   ↓
3. Core Admin ออก one-time link code (/api/bridge/link/code)
   ↓
4. เจ้าของร้านแอปลูกกรอก link code ใน /staff/settings → เรียก /api/core-link
   ↓
5. Core ตรวจสอบ code แบบ atomic (FOR UPDATE) → บันทึก module_links + แอปลูกบันทึก core_company_id
   ↓
6. แอปลูกส่งรายการบัญชีผ่าน Authenticated Bridge API (/api/bridge/sync) แบบ idempotent ต่อ (company_id, idempotency_key)
```

---

## 4. TEST CASES (สำหรับส่วนที่ยังค้าง)

### 4.1 Quota Upgrade & Concurrency Tests
| Test Case | Steps | Expected Result |
|-----------|-------|-----------------|
| ขยายโควตาด้วย MBA key (โมดูลปกติ) | 1. ร้านมี 2 users (เต็มฟรี)<br>2. ออก key `max_users=5` จาก MBA<br>3. ใส่ key ในร้าน<br>4. เพิ่มพนักงานคนที่ 3 | เพิ่มสำเร็จ และตัวนับแสดง `ใช้ 3/5 บัญชี` |
| ขยายโควตาด้วย MBA key (FNB) | 1. ร้าน FNB มี 4 users (เต็มฟรี)<br>2. ใส่ key `max_users=6` จาก MBA<br>3. เพิ่มพนักงานคนที่ 5 | เพิ่มสำเร็จ และตัวนับแสดง `ใช้ 5/6 บัญชี` (ไม่ถูก floor 4 บังคับลด) |
| กดเพิ่มพนักงานพร้อมกันเมื่อเหลือ 1 seat | 1. ยิง/กดสร้างพร้อมกัน 2 request | สำเร็จ 1, อีก 1 ถูกบล็อก (`403 SEAT_LIMIT` หรือ `409` retry) |

### 4.2 Bridge Link Tests
| Test Case | Steps | Expected Result |
|-----------|-------|-----------------|
| Link code manual ผูกสำเร็จ | 1. Core generate code<br>2. โมดูล claim ผ่าน `/staff/settings`<br>3. ตรวจ `core_company_id` และ `module_links` | เชื่อมต่อสำเร็จ |
| Link code ซ้ำ / หมดอายุ / ยกเลิก | 1. ใช้ code ซ้ำ, code หมดอายุ, หรือ code ที่ revoke แล้ว | ถูกปฏิเสธด้วย status/error ชัดเจน ไม่เขียน `core_company_id` |
| Bridge sync ทำงานหลังเชื่อม | 1. ปิดบิล/สร้าง event ในโมดูลที่เชื่อมแล้ว<br>2. ตรวจ `bridge_sync_log` บน Core | Event เข้า Core ครบและ idempotent |

---

## 5. IMPLEMENTATION PLAN (ปรับขอบเขตตามจริง)

### Step 1: Audit Report เฉพาะช่องว่างที่เหลือ (1–2 วัน)
- [ ] รีเช็ก `Rental` และ `Service` เพิ่มเติมให้หลักฐานคลิก UX โควตาครบทั้ง 6 โมดูล
- [ ] Audit flow ขยายโควตาด้วย MBA key (Core + 6 โมดูล + MBA)
- [ ] Audit flow Core ↔ โมดูล (`lib/module-links.ts` + `app/api/core-link/route.ts` ทั้ง 6 โมดูล + flow สร้างบริษัทลูก/Admin)

### Step 2: ปิด Gap ที่พบจากการ Audit (ตามขนาดงานจริง หลังผ่าน P1 ใน `PLAN-2026-12-13.md`)
- [ ] Harden `createUserAction` ใน Core (กัน race condition เกิน `max_users`)
- [ ] ปิดช่องว่าง UI/API ใน flow manual สร้างบริษัทลูก/เชื่อม link code และ upgrade quota (เฉพาะจุดที่ตรวจพบว่าขาดจริง)
- [ ] ตัดสินใจและกำหนดวันปิด legacy bridge token (`G0-2`)

### Step 3: Verification & Documentation
- [ ] ทดสอบ E2E บน disposable local PostgreSQL (`G0-4` เมื่อพี่ฆังอนุมัติ)
- [ ] รัน `pnpm typecheck && pnpm lint && pnpm build` และอัปเดต `README.md` / `docs/DECISIONS.md` ให้ตรงโค้ดจริง

---

## 6. DELIVERABLES
- [ ] รายงาน Audit ช่องว่าง (Quota upgrade + Core↔Module manual link) พร้อมไฟล์และบรรทัดหลักฐาน
- [ ] Patch เฉพาะจุดที่ขาด (แยก commit per-repo ตามคิวใน `dev-queue`, ห้าม push จนกว่าพี่ฆังสั่ง)
- [ ] Test matrix / regression tests (ใช้ disposable local DB; Core ใช้ raw SQL `migrations/`, 6 โมดูลใช้ `prisma/migrations/` เฉพาะเมื่อจำเป็น)
- [ ] อัปเดตเอกสารประกอบงาน (`PLAN-2026-12-13.md`, `DECISIONS.md`, `AGENTS.md`)

---

## 7. APPENDICES & REFERENCES
- สถานะงานหลัก: [PLAN-2026-12-13.md](./PLAN-2026-12-13.md)
- หลักฐานผลเทส Quota UX: [UX-QUOTA-2026-12-13.md](./UX-QUOTA-2026-12-13.md)
- Core Bridge: [Micro-Business-Suite/lib/module-links.ts](../../00-PRODUCTS/Micro-Business-Suite/lib/module-links.ts)
- F&B License & 4-Seat Rule: [Micro-Business-FNB/lib/license.ts](../../00-PRODUCTS/Micro-Business-FNB/lib/license.ts)
