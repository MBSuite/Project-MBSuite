# Defect & Disclosure Register (ลงวันที่ 2026-12-15)

> ใช้เป็นแหล่งเดียวในการตัดสินใจ "บอกอะไร Genesis บ้าง" · ระดับหลักฐานกำกับทุกบรรทัด  
> **สถานะ = ยืนยันวันนี้ / รายงานเดิม (ยังไม่ยืนยันซ้ำ) / ยังไม่มีหลักฐาน** — ห้ามยกระดับโดยไม่รันใหม่  
> **ตรวจซ้ำโค้ดจริง 2026-12-16** (grep/read โค้ด + รัน Admin test 58/58 และ Contracts validate 22/0 ซ้ำ + SELECT read-only `pg_enum`) — ผลต่อข้ออยู่ใต้แต่ละ ID บรรทัดที่แก้จะระบุ "16/12" กำกับ  
>  severity: 🔴 Blocker · 🟠 Friction · 🟢 Delight/ข้อมูล

---

## A) ความปลอดภัย / Multi-tenancy (สำคัญสุดใน due diligence)

| ID | รายการ | หลักฐาน | สถานะ | Severity | แนะนำเปิดเผย |
|---|---|---|---|---|---|
| S-01 | Cross-company leak ใน Dashboard | `discuss.md` อ้าง audit 2026-12-12 + ตรวจโค้ด/rerun 16/12: ทุก query ใน `getDashboardData()` (`app/page.tsx`) และ `getDashboardAlerts()` (`app/actions/settings.ts`) มี `company_id` จาก session ครบ; probe read-only: `company_id` มีจริงใน journal_entries/reminders/expenses/invoices/users/contacts | **ปิดประเด็น Dashboard แล้ว 16/12** — integration test "dashboard does not disclose another company's records" ผ่าน (disposable DB, มี positive control) ใน harness 17/17+2/2 | 🟢 (เฉพาะ Dashboard ที่อ้างในรายงานเดิม) | เปิดเผยได้ว่า dashboard scope ครบและมีเทสต์ runtime ยืนยันเฉพาะเส้นทางนี้แล้ว; ไม่ได้แปลว่าทุก route/widget ในทั้งระบบผ่าน cross-tenant test — งานเฝ้าระวังต่อเนื่องยังจำเป็น |
| S-02 | IDOR บน invoices/expenses | `discuss.md` อ้าง audit 2026-12-12 + ปิดงาน 16/12: หน้า invoices list/edit/preview/wht50 และ expenses wht53 มี `company_id` scope ครบ (integration test เดิม assert 404 ข้ามบริษัท); ช่องที่เหลือใน actions ถูกแก้รอบนี้ — `createPayment` เพิ่ม own-check ใน transaction + `UPDATE ... AND company_id`, `getInvoiceItems` ทั้ง 2 สำเนา (`vouchers.ts`/`invoices.ts`) เพิ่ม session + own-check | **ปิดประเด็นชุดนี้แล้ว 16/12** — static guards ใหม่ + integration harness 17/17+2/2 ผ่าน (disposable DB); commit ฝั่ง Core รอ push (TOTP) | 🟢 (เฉพาะ invoices/expenses pages+actions ที่ตรวจในรอบนี้) | เปิดเผยได้ว่าแก้แล้วพร้อมหลักฐานเทสต์; ไม่ได้การันตีทุก route ในระบบ — การไล่ IDOR surfaces อื่นยังเป็นงานเฝ้าระวังต่อเนื่อง |
| S-03 | โค้ด register เคยมีคอมเมนต์ว่า email ไม่ race-proof 100% (WS-3) แต่ตรวจ schema DB ปัจจุบันแบบ read-only พบ `users_email_key` UNIQUE บน `users.email` อยู่แล้ว; ยังมีความเสี่ยง race ใน logic ระดับ app แต่ DB มี unique constraint แล้ว | `register/actions.ts` + DB read-only `information_schema.table_constraints` | **อัปเดตจาก DB read-only (2026-12-15)** | 🟢/🟠 | ลดความเสี่ยงลงจากรายงานเดิม; ยังควรรีวิว flow register ให้สอดคล้องกับ constraint |
| S-04 | Deployed preflight login ครบยังไม่ผ่าน: รัน `run-deployed-sweep.mjs` บน `*.vercel.app` แล้ว (2026-12-15) แต่ **7/7 login FAIL** ด้วย creds ใน `.env.local` (Core/Hotel รวมอยู่ด้วย; บางระบบเจอ `no-email-field`/flow ไม่ตรง). Root HTTP 9/9 ยังตอบ 200/302. | `EVIDENCE-PLAN-AND-LOG.md`, `offline-check-logs/deployed-login-preflight-20261215-182832.md` + ตรวจโค้ดประกอบ 16/12: หน้า `/login` ของ Core/Pharmacy/FNB/Hotel ใน HEAD ปัจจุบันมี `<input type="email">` ครบ — failure 15/12 อาจมาจาก deployed build เก่ากว่า HEAD ค่ำ 15/12 หรือ selector/portal ไม่ตรง (Pharmacy มี `/login`, `/owner/login`, `/staff/login`) | **ยืนยันวันนี้ 15/12 (local→deployed) + ตรวจโค้ดประกอบ 16/12** | 🟠 | ต้องสมัคร/ยืนยัน test account ใหม่ต่อระบบ แล้ว rerun sweep หลังยืนยันว่า deployed ตรง HEAD; เก็บเฉพาะ account ที่ใช้งานได้ใน `.env.local` (ไม่พิมพ์ secret ลงแชท/เอกสาร) |

---

## B) ราคา / Billing / License (อ้างอิงราคาล่าสุด = MBSuite.Dev ตามที่พี่ฆังระบุ)

| ID | รายการ | หลักฐาน | สถานะ | Severity | แนะนำเปิดเผย |
|---|---|---|---|---|---|
| B-01 | ราคาแพ็กเกจการตลาดใน Admin ไม่ตรงหน้าเว็บ MBSuite.Dev ล่าสุด (Admin 350/500/750 vs เว็บ 290–690, bundle 2,390) และชื่อแพ็กเกจคนละชุด | `PRICE-CONSISTENCY-AUDIT.md` P-01 + ตรวจซ้ำ 16/12: ราคาเว็บชุดใหม่ (290–690/2,390) อยู่เฉพาะ working tree ของ `MBSuite.Dev` **ยังไม่ commit** (HEAD `63b5013` ยังเป็น 350/500/750) — ก่อน commit+deploy ห้ามอ้างว่าราคาใหม่ live แล้ว | **ยืนยันวันนี้ (อ่านโค้ด) + ตรวจซ้ำ 16/12** | 🟠 | เปิดเผย + เสนอแก้หรือเขียนข้อยกเว้นในสัญญา; commit `MBSuite.Dev` ชุดราคาเว็บให้ตรงก่อนใช้คุยเป็นราคาปัจจุบัน |
| B-02 | ราคา Professional monthly ขัดกันเองใน Admin (500 vs 699) | `PRICE-CONSISTENCY-AUDIT.md` P-02 + ตรวจซ้ำ 16/12: `Micro-Business-Admin/lib/types.ts:142` = 500 (`MARKETING_PACKAGES`) vs `lib/license-pricing.ts:26` = 699 (`MARKETING_PACKAGES_UI`); Core tier PROFESSIONAL = 699 · **แก้แล้ว 16/12 (Admin commit `f647f1d`): `MARKETING_PACKAGES_UI` derive จาก `MARKETING_PACKAGES` แหล่งเดียว ไม่มีเลขซ้ำอีก; ค่าที่แสดงจริงไม่เปลี่ยน (500); typecheck/lint/test 58/58 ผ่าน** | **แก้แล้ว (รอ push)** | 🟠 | เปิดเผยจนกว่าจะ push; ระบุว่า 3 แพ็กเกจนี้ยังรอ map กับราคาเว็บ per-module ใหม่ |
| B-03 | ไม่มี checkout/ชำระแบบ self-serve; CTA ไป register/LINE OA และเป็น manual confirm/activation ผ่าน Admin→bridge (ตรงกับ `MBSuite.Dev/PLAN/price.md`) | `PRICE-CONSISTENCY-AUDIT.md` P-03 | **ยืนยันวันนี้** | 🟠 | เปิดเผยให้ชัด (กัน Genesis คาดว่ามี recurring billing) |
| B-04 | mapping แพ็กเกจการตลาด→Core tier ยังไม่ยืนยัน (`mapping_unconfirmed`) | `PRICE-CONSISTENCY-AUDIT.md` P-04 | **ยืนยันวันนี้** | 🟠 | เปิดเผย |
| B-05 | License Authority ไป MBA: โค้ดทั้ง 6 โมดูลเรียก MBA verify ผ่าน `MBA_LICENSE_VERIFY_URL` แล้ว ไม่มี local fallback authority (env ไม่ครบ = error) | `lib/license.ts` ทุกโมดูล (เช่น FNB:55, Retail:49) + Contracts README 15/12; คำกล่าวเดิม “FNB ค้างย้าย” มาจาก `discuss.md` ความเห็นอัล | **อัปเดต 16/12: โค้ดพร้อมทั้ง 6 โมดูล — เหลือยืนยัน env/runtime บน deployed ต่อโมดูล** | 🟠 | ระบุในขอบเขตโอน/ส่งมอบว่าต้องรวม MBA และตั้งค่า verify URL/token ทุกโมดูล (ขายโมดูลโดยไม่มี MBA โดยไม่ตั้งค่านี้ = ใช้ไม่ได้) |
| B-06 | หน้าเว็บ MBSuite.Dev (th/en) ตรงกัน และมีข้อความ "ยืนยันราคาก่อนชำระ" + `PLAN/price.md` ระบุชัดว่าเป็นราคาแนะนำและต้อง align billing ก่อนรับเงิน | `PRICE-CONSISTENCY-AUDIT.md` 2.1 | **ยืนยันวันนี้** | 🟢 | ใช้เป็นจุดแข็งได้ (แต่ต้องคู่กับ B-01..B-05) |

---

## C) ความพร้อม / หลักฐานทดสอบ

| ID | รายการ | หลักฐาน | สถานะ | Severity | แนะนำเปิดเผย |
|---|---|---|---|---|---|
| T-01 | 6 โมดูลไม่มีสคริปต์ `test` (มีแต่ `test:tenant`) | `EVIDENCE-PLAN-AND-LOG.md` D | **ยืนยันวันนี้ (อ่าน package.json)** | 🟠 | เปิดเผย; อธิบายว่า "regression 62/62" ครอบเฉพาะบาง repo |
| T-02 | Core lint 0 error / 331 warning | `EVIDENCE-PLAN-AND-LOG.md` | **ยืนยันวันนี้ (รันจริง)** | 🟠 | เปิดเผยว่าไม่ใช่ clean quality gate |
| T-03 | ไม่มี offline pilot evidence (เน็ตตัด/ไฟดับ/sync ไม่ซ้ำไม่ชน) | `OFFLINE-PILOT-ACCEPTANCE-TEST.md`, `EVIDENCE-PLAN-AND-LOG.md` | **NO EVIDENCE** | 🔴 สำหรับคำว่า "Offline สมบูรณ์" | **ห้ามใช้คำนั้น**; ใช้ "On-Premise/Offline บางส่วน อยู่ระหว่างพิสูจน์" (ลูกค้าใช้งานแบบติดตั้งสาขาอยู่แล้ว แต่ยังไม่มีผลทดสอบรับรอง) |
| T-04 | ไม่มี Golden E2E ข้ามระบบบน disposable/staging | `EVIDENCE-PLAN-AND-LOG.md` C2 | NO EVIDENCE | 🟠 | เปิดเผยว่า local test ไม่เท่ากับ cross-system; ถ้าจะรันบน deployed จริงต้องมี test account ที่ยืนยัน + ขอบเขต read-only หรือ disposable data (เสี่ยงแตะข้อมูลจริง) |
| T-05 | schema verify บน DB จริงทำได้เฉพาะ read-only และต้องยืนยัน target; ตรวจล่าสุดพบตาราง Core+6 โมดูลอยู่ใน DB เดียวกัน แต่ยังไม่ใช่ staging แยกและไม่ใช่ full prod-proof | `EVIDENCE-PLAN-AND-LOG.md` | PARTIAL (read-only) | 🟠 | ระบุว่าเป็น snapshot read-only ไม่ใช่ proof การพร้อมใช้ production/offline |
| T-06 | FNB เคยถูกรายงานว่าขาดคอลัมน์ `shop_type`, `queue_number` (audit 2026-12-12) แต่ตรวจ schema ปัจจุบันแบบ read-only พบว่าคอลัมน์มีอยู่แล้ว (`mbs_fnb_shops.shop_type`, `mbs_fnb_orders.queue_number`) · 16/12 ตรวจซ้ำ enum: `mbs_fnb_role` = admin/kitchen/cashier/**waiter** (migration `mbs_fnb_add_waiter_role` apply ใน DB ที่ตรวจแล้ว; 17 ตาราง `mbs_fnb_*`) | DB read-only information_schema + SELECT `pg_enum` 16/12 + `discuss.md` | **สถานะเปลี่ยน: ไม่พบหลักฐานขาดคอลัมน์/enum ใน DB ที่ตรวจ (waiter drift 25/11 resolve ระดับ DB)** | 🟢 | อัปเดตเป็น “เคยรายงาน/ปัจจุบันไม่พบใน schema ที่ตรวจ” — ยังไม่เท่ากับ flow ใช้งานผ่าน (ต้องคลิก UI สร้างเด็กเสิร์ฟจริง) |

---

## D) กฎหมาย / IP / ส่งมอบ

| ID | รายการ | หลักฐาน | สถานะ | Severity | แนะนำเปิดเผย |
|---|---|---|---|---|---|
| L-01 | มี LICENSE file ชัดเจนเฉพาะ Core (Apache-2.0); repo อื่นไม่มี license field/file | `EVIDENCE-PLAN-AND-LOG.md` D + offline check 19:46 + ตรวจซ้ำ 16/12 (`ls LICENSE*` + `package.json:license` ทุก repo — มีเฉพาะ Core) | **ยืนยันวันนี้ + ตรวจซ้ำ 16/12** | 🟠 | ต้องให้ owner/ที่ปรึกษากฎหมายตัดสินก่อนเสนอ "โอน IP ซื้อขาด" (ปัจจุบันทิศทางคือไม่ขาย IP — ให้ระบุรูปแบบสิทธิ์ใช้งานแทนในสัญญา) |
| L-02 | dependency/license inventory เป็น metadata เท่านั้น ยังไม่ตรวจ transitive/asset/ฟอนต์ | `DEPENDENCY-LICENSE-INVENTORY.md` | NO EVIDENCE | 🟠 | เปิดเผยว่าเป็น due-diligence ค้าง |
| L-03 | secret rotation / handover plan ยังไม่มี | `EVIDENCE-PLAN-AND-LOG.md` C3 | NO EVIDENCE | 🟠 | เปิดเผยเป็นเงื่อนไขส่งมอบ (ห้ามใส่ secret จริงใน data room) |
| L-04 | MCP อยู่ใน Admin (superadmin tools) ไม่ใช่ customer-facing MCP server | `discuss.md` ความเห็น ChatGPT | รายงานเดิม | 🟢 | ระบุให้ชัดกันถูกตีราคาเกิน |
| L-05 | working tree ของหลาย repo มีไฟล์ dirty ก่อนหน้านี้แล้ว | `GENESIS-HANDOFF-DETAIL.md` 4.6.4 + offline check `git_dirty_count` | **ยืนยันวันนี้ (อ่านอย่างเดียว)** | 🟠 | ต้องตกลงว่าอะไรคือ "source ที่โอน" — ห้าม revert ของเดิมโดยพลการ |

---

## E) วิธีใช้ตารางนี้ในห้องประชุม

1. เริ่มด้วย **S-01/S-02/T-03** (ของจริงที่ผู้ซื้อจะเจอแน่) → พูดตรง ๆ ว่ากำลังเปิดเผย ไม่ได้ปกปิด
2. ตามด้วย **B-01..B-06** → เสนอทางเลือก "แก้ก่อนส่งมอบ" หรือ "เขียนข้อยกเว้นในสัญญา"
3. ปิดด้วย **L-01..L-05** → บอกว่าขอบเขต IP/secret ต้อง owner ตัดสิน (P0 decision sheet)
4. **ห้าม**พูดว่า "พร้อม 100%" หรือ "Offline สมบูรณ์" — ไม่มีหลักฐานรองรับ (T-03)

อัปเดตสถานะทุกครั้งที่รันทดสอบใหม่ใน `EVIDENCE-PLAN-AND-LOG.md` → มาอัปเดต ID เดิมที่นี่ด้วย (ห้ามสร้าง ID ซ้ำ)
