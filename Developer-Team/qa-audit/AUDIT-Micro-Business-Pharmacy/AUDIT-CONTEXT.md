# Pharmacy Audit Context (code-truth)

> อัปเดต 2026-12-26 (Anti-Drift docs-only) — ให้ตรงกับ CODE ล่าสุดใน `00-PRODUCTS/Micro-Business-Pharmacy` ที่ HEAD `e29b238` (`master` = `origin/master`, ตรวจ 2026-12-26). เอกสารนี้เป็นสรุปสถานะปัจจุบัน ไม่ใช่ source audit ประวัติ
> อ้างอิงก่อนหน้า: snapshot เก่าของไฟล์นี้เคยอ้าง HEAD `98da67d`; `98da67d` ยังเป็น ancestor ของ `e29b238` แต่ไม่ใช่ HEAD ปัจจุบัน

## ขอบเขต
- เป้า: https://micro-business-pharmacy.vercel.app (สถานะ deploy จริงต้องตรวจแยกเมื่อถึงคิว)
- Code: `00-PRODUCTS/Micro-Business-Pharmacy` (HEAD `e29b238`)
- เอกสารประวัติในโฟลเดอร์นี้: `AUDIT.md` เป็น **Source Audit 2026-12-03/04** (historical) — **ห้ามใช้เป็นสถานะปัจจุบันเพียงลำพัง**; ให้เทียบกับไฟล์นี้ + `GAP-REPORT-POLICY-v1.0-2026-12-26.md` + โค้ดจริง
- บัญชีทดสอบ (TEST-DATA-MASTER): `owner.pharm@exc.example.test` / `pharmacist@exc.example.test` / `cashier.pharm@exc.example.test` ร้าน `RPCDAAX` (`ร้านทดสอบ Pharmacy (ขายยา)`) + owner ร้าน `RPCDBBX`, `RPUAAAX` · signup `SG05 signup.pharmacy@signup.example.test` / `RPRGE4C` — login API ผ่านหลัง seed/MBA DB fix (2026-12-24)

## สิ่งที่ปิดแล้ว / ยืนยันได้ (ตรงกับ code ณ HEAD e29b238)

| รายการ | สถานะ code | อ้างอิง |
|---|---|---|
| Role gate ระดับหน้า staff (cashier/pharmacist เปิดหน้าผ่าน URL ไม่ได้) | แก้แล้ว | `proxy.ts` role gate (`83255ab`) |
| รายงาน default วันใช้ UTC ทำให้ 00:00-07:00 ICT เพี้ยน | แก้แล้ว | `app/staff/(workspace)/reports/page.tsx` ใช้ Asia/Bangkok (`83255ab`) |
| `/staff/products` โหลดช้า (2 request แยก) | แก้แล้ว | `app/api/products/route.ts?include=categories` + หน้าโหลดครั้งเดียว (`98da67d`) |
| P1-P4 shop mode gate + core-link UX + standalone no outbox row | แก้แล้ว | `e29b238` (`lib/shop-mode.ts`, `lib/bridge-sync.ts`, `app/api/bridge-sync/route.ts`, `app/api/core-link/*`, `app/staff/(workspace)/settings/page.tsx`, `app/login/LoginForm.tsx`, docs) |
| Core-link UX copy leak (`MBS_HUB_URL`, `Company ID`) + แยกคำว่า link code ≠ license key | **เคยพบก่อน e29b238 → แก้แล้วที่ e29b238** | `app/staff/(workspace)/settings/page.tsx` (ลบ `MBS_HUB_URL`/`Company ID`, เพิ่มข้อความ link code ไม่ใช่ license key); `app/api/core-link/route.ts` คืนข้อความไทย generic |
| Login catch error ไม่หลุดข้อความดิบ | **เคยพบก่อน e29b238 → แก้แล้วที่ e29b238** | `app/login/LoginForm.tsx` เปลี่ยนเป็น `ไม่สามารถเชื่อมต่อระบบได้ในขณะนี้ กรุณาลองใหม่` |
| JWT revoke เมื่อ logout/deactivate | มีแล้ว (เชิงโครงสร้าง) | `tokenVersion` ใน JWT+DB check (`22df0cc`, `lib/auth/*`, `prisma/schema.prisma`) |
| Rate limit shared store | มีแล้ว (Postgres `mbs_pharmacy_rate_limits` + in-memory fallback เมื่อ DB ล่ม) | `lib/rate-limit.ts` (`d8bcaca`) **แต่ไม่มี model/migration ใน repo สำหรับตารางนี้** (ดูเปิดอยู่) |
| License key เข้ารหัส at-rest | มีแล้ว | `lib/license.ts` (AES-256-GCM envelope; legacy plaintext อ่านได้) |
| Owner sidebar มาตรฐาน MBSuite | มีแล้ว | `components/owner/shell.tsx` (`a98180f`) |
| ตารางล็อตยา dashboard มี scroll semantics | มีแล้ว | `role="region" aria-label tabIndex=0` (`app/staff/(workspace)/dashboard/page.tsx`) |
| Drawer มือถือมี aria-expanded/controls + Escape + inert | มีแล้ว | `components/staff/shell.tsx` |
| dvh/safe-area | มีแล้ว | `app/globals.css` (`100dvh`, safe-area insets) |
| `/legal` อยู่ใน staff nav | มีแล้ว | `components/staff/shell.tsx` |
| Reports toolbar wrap มือถือ | มีแล้ว | `flex-wrap` ใน `app/staff/(workspace)/reports/page.tsx` |
| Contrast ข้อความรองปรับขึ้น | มีแล้ว (ใช้ `text-neutral-600` ในหน้าหลัก) | (`aabadfc`) |
| Login/master seed บน Neon | แก้แล้ว (DB) | seed + MBA handoff (`Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/`) |

## เปิดอยู่ (จริง ตาม code/deployed boundary)

| รายการ | ระดับ | หมายเหตุ |
|---|---|---|
| RLS ยังไม่เปิด (พึ่ง `companyId` ในโค้ด) | 🟠 | ต้อง adopt ตามแผน RLS/MBA policy; schema ไม่มี policy |
| Subscription/billing ยังไม่ implement ในแอป | 🔴 | มีแค่ scaffold ตัวอย่าง; ไม่มี Plan/Subscription/Invoice จริง |
| รูปสินค้า `/api/images/*` public by design (`product-images/` เท่านั้น) | 🟠 | by design; ไม่เก็บเอกสารส่วนตัว |
| ไม่มีอีเมลยืนยัน/CAPTCHA/รีเซ็ตรหัสผ่าน | 🟠 | product/security hardening |
| `mbs_pharmacy_rate_limits` ไม่มี model/migration ใน repo | 🟠 | โค้ดใช้ raw SQL + fallback in-memory; ต้องตรวจ DB จริง/แผน migration source-of-truth |
| Migration drift (repo vs Neon prod) | 🟠 | Repo มี 11 migration folders + `migration_lock.toml` (12 รายการ). ผลตรวจ MBA (user-relayed): Neon prod apply แล้ว 10 รายการ และ `20261224_users_unique_per_company_email` **ยังไม่ apply** — ต้องตรวจ/ดำเนินการตาม policy โดยเจ้าของ/MBA |
| License read-only guard coverage ยังไม่ยืนยันครบทุก write route | 🟡 | มีกลไกกลาง `proxy.ts` (`x-mbs-write`) + `lib/auth/rbac.ts`; ยังไม่ได้ไล่ coverage ทุก route ในรอบนี้ |
| สถานะ Vercel deploy production ปัจจุบัน | 🟡 | ต้องตรวจแยกเมื่อถึงคิว deploy/QA |

## พฤติกรรม Bridge/Outbox (ข้อเท็จจริงที่ต้องตีความให้ตรง)

- **Path ใหม่ (standalone):** เมื่อไม่มี hub config หรือร้านยังไม่ผูก Core (`shop mode = standalone`) โค้ดจะ **ไม่สร้าง/ไม่อัปเดต outbox row** และคืนผลแบบ skipped (`lib/bridge-sync.ts`, P2; `app/api/bridge-sync/route.ts` บล็อก standalone จาก GET/POST)
- **Legacy/backward-compat:** query replay/list ยังรองรับสถานะ `awaiting_link` ที่อาจค้างอยู่จากพฤติกรรมเดิมได้ (`lib/bridge-sync.ts`, `app/api/bridge-sync/route.ts` filter) — เอกสารเก่าที่กล่าวถึง `awaiting_link` ให้ตีความเป็น legacy/backward-compat ไม่ใช่พฤติกรรมสร้างแถวใหม่ของ standalone path ปัจจุบัน

## หลักฐาน/อ้างอิง
- Sitemap (จุดอ้างอิงจำนวนหน้า): `Micro-Business-Pharmacy-SITEMAP.md`
- Security review: `Micro-Business-Pharmacy-SECURITY-REVIEW.md`
- UX acceptance: `Micro-Business-Pharmacy-UX-ACCEPTANCE.md`
- Mobile audit: `Micro-Business-Pharmacy-MOBILE-AUDIT.md`
- Gap/Policy: `GAP-REPORT-POLICY-v1.0-2026-12-26.md`
- ภาพ: `screenshots/`, `screenshots-mobile/`, `evidence/`
