# ผลตรวจสอบข้อเท็จจริง PLAN-2026-12-13.md + test credentials

บันทึกโดย: ฌอน (OpenCode / SubQ Savant)  
วันที่: 2026-12-13  
สถานะ: **รออัลตรวจสอบต่อ**  
วิธีตรวจ: อ่าน code จริง / git log-diff จริง / SELECT read-only บน Neon (project mbsuite `ancient-hat-36029518`, branch main `br-wispy-cherry-b3x1ylxv`) / `psql` read-only กับ DB ที่ env ชี้  
ข้อจำกัด: **ไม่พิมพ์ secret/password ใด ๆ** — เอกสารนี้ระบุเฉพาะชื่อ key และผล yes/no

---

## 1. คำถาม: "ทั้งหมดใน PLAN-2026-12-13.md ถูกแก้ไขหมดแล้ว" จริงหรือเท็จ?

### คำตอบ: **เท็จ** (ยังไม่ครบทั้งหมด)

ข้อเท็จจริง ณ เวลาตรวจ:

- checkbox ในไฟล์ล่าสุด (mtime 2026-12-13 04:04): `[x]` 44 รายการ, `[ ]` 4 รายการ, `[~]` 2 หัวข้อ (ราคา Admin / quota audit)
- **ข้อที่ยังไม่ปิด (`[ ]`):**
  1. ยืนยัน 3 เคส F-01 Rental บน env ที่มี commit `8453eaf` (บรรทัด 154)
  2. หลัง push + redeploy: recheck Hotel booking / Service CI / Rental F-01 บน deployed ใหม่ (บรรทัด 155)
  3. ยังไม่ยืนยัน runtime/click QA หลังแก้ (บรรทัด 284)
  4. FNB root cause จริง (โต๊ะ/เมนูไม่ขึ้น) ยังต้องพิสูจน์ด้วยหลักฐาน runtime/env (บรรทัด 291)
- **ข้อที่ยังไม่จบ (`[~]`):**
  - Admin ราคา 699 vs 500 (บรรทัด 299) — **ตรวจซ้ำล่าสุด: แก้แล้วใน commit `10102ad`** `lib/license-pricing.ts` เป็น 699 ทั้งหมด และหน้า issue แสดง 699/ด. แล้ว → แผนยังไม่ได้อัปเดตสถานะนี้
  - Quota enforcement audit (บรรทัด 315-319) — ยังเป็นงานต่อ (Core `max_users=1` ขัดกฎ "เจ้าของ+พนักงาน 1 = 2 user", module อื่นยังไม่พบ server-side quota check)
- **ข้อที่ фиксแล้วแต่ยังไม่ deploy:** commit fix รอบนี้เป็น local commit (ahead 1, Admin ahead 2) ยังไม่ push → เว็บ deployed ยังไม่มี fix เหล่านี้

### ข้ออ้าง `[x]` ที่ตรวจแล้วว่า "จริง"
- Commit ในตาราง (8453eaf, 9725a9f, 6914ae0, 77a711c, b947473, 4ef85c8, 76ce678) มีจริงและเป็นของวันที่ 2026-12-12 (ตอนตรวจรอบก่อน push แล้ว; ปัจจุบันมี commit fix ใหม่ต่อทับอีกชั้น)
- Core: `app/register/actions.ts` สร้าง user ด้วย role `admin`; `register/page.tsx` → `/login?registered=1&email=...`; `login/page.tsx` prefill; `app/page.tsx` แก้ `กระแสนเงินสด`→`กระแสเงินสด` + สถานะ `เท่าทุน`; `app/settings/page.tsx` แสดงข้อความไม่มีสิทธิ์แทน redirect เงียบ
- Core tests: รัน `pnpm test` จริง → `tests 51, pass 51, fail 0`
- Retail: payment fallback ออกเลขใบเสร็จ, category guidance, login Suspense fallback
- FNB: order modal ตรวจ `res.ok` + แสดง error, แก้ `เค้าเตอร์`→`เคาน์เตอร์` (ไม่พบคำผิดทั้งแอป), ไม่ auto-redirect ไป recipes
- Pharmacy: กันเพิ่มยาเมื่อหมวดหมู่ว่าง + ลิงก์ไป settings; auto-fill ราคาใบสั่งยาเมื่อเลือกยา
- Service: กันเพิ่มบริการเมื่อหมวดหมู่ว่าง; สถานะนัดหมายภาษาไทย; login มี loading indicator (`กำลังเข้าสู่ระบบ...`) อยู่แล้ว
- Hotel: auto-calc ยอดรวมจอง, ปุ่มสมัครหน้าแรก, prefill shopCode หลังสมัคร, แก้ข้อความหลุดโดเมน, Suspense fallback
- Admin: แสดง/ซ่อนรหัสผ่าน, ลิงก์ Core, badge `Active (หมดอายุ)`, ตาราง overflow-x-auto + min-w, ราคา 699 consistent (หลัง `10102ad`)
- Rental: dashboard CTA, modal labels, แก้ข้อความหลุดโดเมน
- DB: users id 2,3,4,12,15 = `admin`; user id 14 ผูก `company_id=14`; ตาราง `mbs_retail_receipt_sequences` มีจริง
- Shop code ที่แผนอ้างว่าสมัครใหม่ผ่าน UI (ตรวจใน DB): FNB `R733CNW`, Retail `RGA9978`, Hotel `R4VMJLV`, Service `RRTD76L`, Rental `R895BC4`, Pharmacy `RYTZ5YJ` — **มีครบทุกตัว**

### จุดที่เคยไม่ตรงและถูกแก้ในไฟล์ PLAN รอบ 04:04
- หัวข้อเดิม "local ยังไม่ commit/push/deploy" → ตอนนี้ตรงแล้วว่า commit local (ยังไม่ push)
- ตาราง "commits ยังไม่ push" (บรรทัด 17-28) ยังล้าสมัย: commits 2026-12-12 push แล้ว
- ราคา Admin 699 (บรรทัด 299) → แก้ code แล้วแต่แผนยังไม่ tick

---

## 2. Test credentials ใน .env / .env.local (ไม่แสดงค่า secret)

ไฟล์ที่พบ: `.env` ครบทั้ง 8 แอป; `.env.local` ใน FNB, Hotel, Rental, Retail, Service, Suite  
**ไม่มี key login ใดมีค่าว่าง** (ที่ว่างคือ `MBS_HUB_URL`, `MBS_BRIDGE_TOKEN`, `BLOB_READ_WRITE_TOKEN`)

| แอป | คู่ user/pass | shop code | ผลตรวจกับ DB |
|---|---|---|---|
| FNB | `TEST_QA_OWNER_EMAIL/PASSWORD` ✓ | `TEST_QA_SHOP_CODE` ✓ | user + shop มีจริง; **cashier/kitchen มีแค่อีเมล ไม่มี password** |
| Hotel | `TEST_QA_OWNER_EMAIL/PASSWORD` ✓ | `TEST_QA_SHOP_CODE` ✓ | user + shop มีจริง |
| Retail | `TEST_USER_ADMIN/TEST_PASS_ADMIN` + `TEST_QA_OWNER_*` ✓ | `TEST_QA_SHOP_CODE` ✓ | มีจริง |
| Service | เหมือน Retail ✓ | `TEST_QA_SHOP_CODE` ✓ | มีจริง |
| Rental | `TEST_USER_ADMIN/TEST_PASS_ADMIN` ✓ | ไม่มี key shop code | user มีจริง; shop code ไม่มี (login รับ optional แต่ต้องมีถ้าอีเมลใช้ร่วมหลายร้าน) |
| Pharmacy | ADMIN/CASHIER/PHARMACIST + password ครบ | `TEST_SHOP_CODE` | **TEST_ADMIN_EMAIL + TEST_SHOP_CODE ไม่พบใน DB ที่ DATABASE_URL ชี้ (ทั้ง 2 ค่า)** — น่าจะเป็น seed สำหรับ local (AGENTS.md ของ Pharmacy ระบุ test data เป็น local-only) |
| Suite (Core) | `USER_ADMIN/PASS_ADMIN` **ซ้ำ 7 คู่** | ไม่ต้องใช้ | มีแค่คู่ที่ 1 ที่ user อยู่ใน DB; dotenv ใช้ค่าสุดท้าย (คู่ที่ 7) ซึ่งไม่พบใน DB |
| Admin | `USER_ADMIN/PASS_ADMIN` **ซ้ำ 8 คู่** | ไม่ต้องใช้ | คู่ที่ 1 และ 8 มีใน DB |

**ข้อควรระวัง**
1. key ซ้ำในไฟล์เดียว (Suite x7, Admin x8): dotenv เอาค่าสุดท้าย → เสี่ยงจับคู่อีเมลกับรหัสผ่านคนละบัญชี
2. Pharmacy creds ไม่ตรง DB ที่ env ชี้
3. FNB cashier/kitchen ไม่มี password ใน `.env.local`
4. ไม่สามารถยืนยันรหัสผ่านได้ (DB เก็บ hash) โดยไม่อ้างว่ารหัสถูกโดยไม่ทดสอบ

---

## 3. สิ่งที่ขอให้อัลตรวจต่อ (ต้องคลิกจริง)
- [ ] F-01 Rental 3 เคส บน env ที่มี commit `8453eaf` (และ fix ล่าสุด)
- [ ] FNB order flow หลัง fix: `/staff/server` + `/staff/cashier` สั่งอาหารได้จริง
- [ ] Retail POS ชำระเงิน (เงินสด/QR) หลัง deploy fix
- [ ] Pharmacy/Service เพิ่มรายการแรกเมื่อยังไม่มีหมวดหมู่: ข้อความชี้ทางชัด
- [ ] Hotel booking auto-calc + login prefill shopCode
- [ ] Core `/recurring`, `/admin/coa`, `/settings` ด้วยบัญชีสมัครใหม่จริง
- [ ] Admin login UX + ตาราง + badge หมดอายุ + ราคา 699

หมายเหตุ: การตรวจครั้งนี้ "ห้ามแก้โค้ด/ห้ามแตะ secrets" และไม่ได้เปิด browser เอง ยกเว้นข้ออ้าง click ที่แผนอ้าง (ถือเป็นข้ออ้างที่ยังไม่ได้รับการยืนยันซ้ำจากผม).
