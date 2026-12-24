# Pharmacy Audit Context (code-truth)

> อัปเดต 2026-12-24 — ให้ตรงกับ CODE ล่าสุดใน `00-PRODUCTS/Micro-Business-Pharmacy` (HEAD local `98da67d`, มี commit บน origin ถึง `83255ab` + fix นี้ยังไม่ push). เอกสารนี้เป็นสรุปสถานะปัจจุบัน ไม่ใช่ source audit 2026-12-03

## ขอบเขต
- เป้า: https://micro-business-pharmacy.vercel.app
- Code: `00-PRODUCTS/Micro-Business-Pharmacy`
- บัญชีทดสอบ (TEST-DATA-MASTER): `owner.pharm@exc.example.test` / `pharmacist@exc.example.test` / `cashier.pharm@exc.example.test` ร้าน `RPCDAAX` (`ร้านทดสอบ Pharmacy (ขายยา)`) + owner ร้าน `RPCDBBX`, `RPUAAAX` · signup `SG05 signup.pharmacy@signup.example.test` / `RPRGE4C` — login API ผ่านหลัง seed/MBA DB fix (2026-12-24)

## สิ่งที่ปิดแล้ว (ตรงกับ code)
| รายการ | สถานะ code | อ้างอิง |
|---|---|---|
| Role gate ระดับหน้า staff (cashier/pharmacist เปิดหน้าผ่าน URL ไม่ได้) | แก้แล้ว | `proxy.ts` role gate (`83255ab`) |
| รายงาน default วันใช้ UTC ทำให้ 00:00-07:00 ICT เพี้ยน | แก้แล้ว | `app/staff/(workspace)/reports/page.tsx` ใช้ Asia/Bangkok (`83255ab`) |
| `/staff/products` โหลดช้า (2 request แยก) | แก้แล้ว | `app/api/products/route.ts?include=categories` + หน้าโหลดครั้งเดียว (`98da67d`, local) |
| JWT revoke เมื่อ logout/deactivate | มีแล้ว | `tokenVersion` ใน JWT+DB check (`22df0cc`, `lib/auth/*`) |
| Rate limit shared store | มีแล้ว (Postgres `mbs_pharmacy_rate_limits` + in-memory fallback เมื่อ DB ล่ม) | `lib/rate-limit.ts` (`d8bcaca`) |
| License key เข้ารหัส at-rest | มีแล้ว | `lib/license.ts` (AES-256-GCM; legacy plaintext อ่านได้) |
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
| RLS ยังไม่เปิด (พึ่ง `companyId` ในโค้ด) | 🟠 | ต้อง adopt ตามแผน RLS/MBA policy |
| Subscription/billing ยังไม่ implement ในแอป | 🔴 | มีแค่ scaffold ตัวอย่าง |
| รูปสินค้า `/api/images/*` public by design (`product-images/` เท่านั้น) | 🟠 | by design; ไม่เก็บเอกสารส่วนตัว |
| ไม่มีอีเมลยืนยัน/CAPTCHA/รีเซ็ตรหัสผ่าน | 🟠 | product/security hardening |
| `98da67d` ยังไม่ deploy | 🟡 | code แก้แล้ว แต่ deployed ยังไม่เปลี่ยนจนกว่าจะ deploy |

## หลักฐาน/อ้างอิง
- Sitemap (จุดอ้างอิงจำนวนหน้า): `Micro-Business-Pharmacy-SITEMAP.md`
- Security review: `Micro-Business-Pharmacy-SECURITY-REVIEW.md`
- UX acceptance: `Micro-Business-Pharmacy-UX-ACCEPTANCE.md`
- Mobile audit: `Micro-Business-Pharmacy-MOBILE-AUDIT.md`
- ภาพ: `screenshots/`, `screenshots-mobile/`
