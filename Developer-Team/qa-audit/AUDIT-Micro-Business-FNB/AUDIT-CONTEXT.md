# Audit Context — Micro-Business-FNB · 2026-12-23

> ใช้เป็นบริบทตั้งต้นเวลาสานงาน audit ต่อ (ห้ามเดา: ยืนยันสถานะล่าสุดด้วยการอ่านโค้ด/คลิก/ทดสอบทุกครั้ง)
>
> **รีเช็ค 2026-12-23 (checkout `workspaces/employee1/MBSuite`):** ตรวจซ้ำกับ deployed https://micro-business-fnb.vercel.app + ซอร์สล่าสุด (`1891bc2` — `git -C 00-PRODUCTS/Micro-Business-FNB log -1 --oneline`) ตามตารางด้านล่าง
>
> **ลำดับหลักฐาน (รอบปรับเอกสาร 2026-12-23 ตามคำสั่งเจ้าของ):** หลักฐานสูงสุดคือ **โค้ดจริงที่ปรากฏในเครื่อง** (`00-PRODUCTS/Micro-Business-FNB/`) → รองลงมา git / live read-only → เอกสาร historical เดิม **รอบนี้แก้เอกสารให้ตรงกับโค้ดเท่านั้น ไม่ได้แก้โค้ดแอป** ; ข้อสังเกตที่พบในโค้ดแต่ยังไม่แก้ (เช่น `phone: ""`, `"บริษัท บริษัท ..."`) บันทึกเป็น Finding ไว้ในเอกสาร

## หลักฐานการตรวจสอบข้อเท็จจริงกับ CODE (2026-12-23)

> ทุกข้อมูลในตารางด้านล่างมาจากคำสั่งที่รันจริง / การอ่านไฟล์โค้ดพร้อมบรรทัด สามารถรันซ้ำให้ผลเดิมได้

| คำสั่ง / ไฟล์โค้ดที่อ่าน | ผลที่ได้จริง | ข้อที่ยืนยัน |
|---|---|---|
| `read 00-PRODUCTS/Micro-Business-FNB/lib/legal-content.ts:11-18` | `COMPANY_INFO.phone = ""` ; ชื่อ/ที่อยู่/อีเมล/เลขผู้เสียภาษีมีค่า ; `:25,:101` ขึ้นต้น `"บริษัท บริษัท ไมโครทรอนิก..."` | FNB-21-02 ไม่มี `[เบอร์โทร]` แต่มีช่องว่าง `··` ; Finding ใหม่: ซ้ำคำ "บริษัท บริษัท" |
| `git show 078789e -- lib/legal-content.ts` | `- phone: "[เบอร์โทร]"` → `+ phone: ""` | โค้ดที่ลบ placeholder คือ `078789e` (ไม่ใช่ `53abf20`) |
| `git show --stat 53abf20` | แก้เฉพาะ `AUDIT-CONTEXT.md` (11 insertions, 5 deletions) | `53abf20` = commit เอกสารบันทึกหลัง deploy |
| `read 00-PRODUCTS/Micro-Business-FNB/lib/counter-channel.ts` | `COUNTER_TABLE_NAME = "เคาน์เตอร์"` + `LEGACY_COUNTER_TABLE_NAME = "เค้าเตอร์"` (คงไว้เทียบแถวเก่า) | FNB-21-06 โค้ดสะกดถูกแล้ว (อัปเดต 2026-12-24; ข้อความเดิมว่า `"เค้าเตอร์"` เป็นสถานะเก่า) |
| `read 00-PRODUCTS/Micro-Business-FNB/lib/auth/session.ts:8,26` | `MAX_AGE = 60*60*24*7` / `.setExpirationTime("7d")` | BACKLOG S1: FNB JWT อายุ 7 วัน ไม่ใช่ 1 วัน |
| `read 00-PRODUCTS/Micro-Business-FNB/lib/rate-limit.ts:7-36` | `buckets = new Map` ; `getClientIp` คืน `"unknown"` เมื่อไม่ตั้ง `TRUST_PROXY_HEADERS=1` | BACKLOG S4: FNB ยัง in-memory |
| `read 00-PRODUCTS/Micro-Business-FNB/app/api/auth/login/route.ts:34-35` | `checkRateLimit` IP 30/5นาที + email 10/5นาที ; `:58` คืน `SHOP_CODE_REQUIRED` | FNB-21-05 / security login limit |
| `read 00-PRODUCTS/Micro-Business-FNB/app/login/page.tsx:45` | `if (data.code === "SHOP_CODE_REQUIRED") setNeedsShopCode(true)` | ช่องรหัสร้านโชว์เฉพาะอีเมลใช้ร่วมหลายร้าน |
| `read 00-PRODUCTS/Micro-Business-FNB/app/api/images/[...pathname]/route.ts` | allowlist raster + `nosniff` + `requireRole` + ตรวจ prefix `product-images/<shop>` + cache private (FNB `c096ef6`) | security: `/api/images` แก้ tenant auth แล้วและ deploy (401 เมื่อไม่ล็อกอิน) |
| `read 00-PRODUCTS/Micro-Business-FNB/app/api/upload/route.ts:25-31,36-41,81-86` | `isRealImage` ตรวจ magic bytes JPG/PNG/GIF/WebP/AVIF + `requireRole("admin")` + 4MB | BACKLOG S6: FNB ตรวจครบแล้ว ไม่ใช่ "บางส่วน" |
| `read 00-PRODUCTS/Micro-Business-FNB/components/staff/shell.tsx:94,107` | `min-h-[44px]` / `min-h-11` ; `:73-83` ไม่มี Escape/focus trap | BACKLOG U3 (FNB ทำแล้วบางส่วน) / U2 (ยังไม่ทำ) |
| `read 00-PRODUCTS/Micro-Business-FNB/app/order/page.tsx:22-33`, `components/order/takeaway-counter-notice.tsx`, `lib/data/qr.ts:52-59`, `git show c52e898` | เจ้าของตัดสินใจ 2026-12-17 ปิด takeaway self-order ผ่าน QR → หน้า `/order?channel=takeaway` แสดง "สั่งกลับบ้านที่เคาน์เตอร์" | AUDIT.md §8.1 เป็น historical (มติเปลี่ยน ไม่ใช่ defect เปิด) |
| `read 00-PRODUCTS/Micro-Business-FNB/app/staff/tables/page.tsx:27-28,138,162-175`, `app/api/tables/route.ts:44-52` | ร้านกาแฟ (`shopType=coffee`) ปิด QR โต๊ะ ; `qrToken` ส่งให้ admin เท่านั้น ; ร้านข้าว (`rice`) ใช้ QR ได้ | Sitemap §1/§9 ต้องระบุ shopType + role |
| `read 00-PRODUCTS/Micro-Business-FNB/prisma/schema.prisma:14`, `components/staff/shell.tsx:10`, `app/staff/tables/page.tsx:295-325` | มี `enum Role { waiter }`, `/staff/server`, QR canvas + copy/download/print | AUDIT.md §2 / §8.3 / §8.5 ปิดแล้ว |
| `node -v` / `read 00-PRODUCTS/Micro-Business-FNB/package.json` | `v26.13.1` ; `engines.node = "26"` | AUDIT.md §4 Node 24.18.0 เป็น historical ณ 2026-11-22 |
| `ls 00-PRODUCTS/Micro-Business-FNB/prisma/migrations \| wc -l` | 22 รายการ = 21 migration + `migration_lock.toml` | AUDIT.md §4 "9 migrations" เป็น historical ณ 2026-11-22 |
| `ls Developer-Team/qa-audit/AUDIT-Micro-Business-FNB/screenshots \| wc -l` | 32 ไฟล์ | Sitemap "31/31 ภาพ" ต้องเป็น 32 ไฟล์ |
| `git status --short` (MBSuite root) | `D 01-DOCS/sitemap/Micro-Business-FNB/Micro-Business-FNB-SITEMAP.md` | ไฟล์อ้างอิงเดิมถูกลบ → ชี้ไปสำเนาในโฟลเดอร์นี้ |
| `curl -sI https://micro-business-fnb.vercel.app/` + `curl -s .../legal`, `.../order`, `.../help` | headers ครบ ; `/legal` มี `grids@microtronic.biz · · https://microtronic.biz` ; `/order` ขึ้น "สั่งกลับบ้านที่เคาน์เตอร์" ; `/help` มี `grids@microtronic.biz` | ยืนยันโค้ดถูก deploy ตรงกัน (live read-only) |

## ระบบ
- แอป: Micro-Business-FNB (โมดูลร้านอาหาร/คาเฟ่) — repo `Micro-Business-FNB`
- URL: https://micro-business-fnb.vercel.app
- สภาพแวดล้อม: deployed
- บัญชีทดสอบ: ใช้ชุดกลางตาม `Developer-Team/README.md` / `TEST-DATA-MASTER.md` (ชุด QA Owner เดิม `R733CNW` ถูกยกเลิกแล้ว) · ร้านที่ล็อกอินได้ตอนตรวจ: `RLBZU6N` (`signup.happy@signup.example.test`)

## ขอบเขตที่ตรวจแล้ว
31 route patterns · ภาพ 31 route + 1 sidebar (`sidebar__legal-links.png`) = **32 ไฟล์ใน `screenshots/`** · overflow 904px (ไม่พบ) · security review · **คลิกจริง 2026-12-23: 18 เมนู sidebar + QR flow + ฟอร์มเพิ่มเมนู/โต๊ะ + แท็บตั้งค่า** (รายละเอียด §9 ใน sitemap)

## Findings (สถานะล่าสุด · รีเช็ค 2026-12-23)
| FNB-21-01 sidebar legal | ✅ มี Terms/Privacy/Help ใน sidebar |
| FNB-21-02 placeholder | ✅ deployed `/legal` ไม่มี `[เบอร์โทร]` แล้ว — **โค้ดที่แก้คือ `078789e`** (`lib/legal-content.ts:17` `"[เบอร์โทร]"` → `""`) ; `53abf20` เป็นเพียง commit เอกสารที่บันทึกหลัง deploy ; ตรวจ live 2026-12-23 เห็น `ติดต่อ grids@microtronic.biz · · https://microtronic.biz` (**ไม่มีเบอร์โทร → มี `··` ว่าง ไม่ใช่ "ข้อมูลครบทุกช่องทาง"**) |
| FNB-21-03 IP/refund | ✅ |
| FNB-21-04 help channel | ✅ deployed มีอีเมล `grids@microtronic.biz` + ฟอร์มส่งเรื่องถึงทีมงาน |
| FNB-21-06 ชื่อโต๊ะ | ✅ **ปิดแล้ว 2026-12-24** — DB แก้โดย MBA (`เคาน์เตอร์` 10 แถว, `เค้าเตอร์` = 0) + โค้ดถูก (`lib/counter-channel.ts`) + รีเทส deployed ด้วยออเดอร์จริง `6650176e`: บัตรคิวแสดง "ช่องทาง เคาน์เตอร์" และใบเสร็จแสดง "โต๊ะ / รหัสรับ เคาน์เตอร์" ไม่พบ "เค้าเตอร์" |
| FNB-21-07 ฟอร์มเพิ่มโต๊ะ | ✅ ปิดแล้ว — มีปุ่มยกเลิก + Escape ปิด (ยืนยัน deployed รอบ 8) |
| FNB-21-08 ซ้ำ "บริษัท บริษัท" | ✅ **ปิดแล้ว 2026-12-24** — แก้ `lib/legal-content.ts` (commit FNB `d150da7`) และพี่ฆัง deploy แล้ว; ตรวจ deployed `/terms` และ `/privacy` = 0 จุดที่ขึ้นต้นซ้ำ |

## สิ่งที่แก้แล้วในรอบนี้
`after()` (`6e0762c`), legal + sidebar (`4c4b3cc`,`92b6ad7`), headers/login limit/image allowlist (`f53df8b`), E2E INV008
เพิ่มเติม (`8978ee6`, `f17695c`, `2fd6fc3`, `40fa114`, `078789e`): ชื่อนิติบุคคล/ที่อยู่/เลขผู้เสียภาษีจริง · Help มีอีเมลจริง + ฟอร์มส่งเรื่อง · เติม jurisdiction/retention · ลบ placeholder เบอร์โทร (ซอร์ส) · ช่องรหัสร้านในหน้า login (ซอร์ส) · /legal ใน sidebar

## ยังเปิดอยู่ / ยังไม่ได้ตรวจ
- `/api/images` แก้ tenant auth แล้วและ deploy (FNB `c096ef6`): ไม่ล็อกอิน = 401
- shared rate limit (in-memory) · JWT revoke
- ~~deployed `/login` ไม่มีช่อง "รหัสร้าน"~~ → **ตรวจ live แล้วไม่ใช่บั๊ก:** ช่อง "รหัสร้าน" ปรากฏหลังกดล็อกอินด้วย shared email (เช่น `admin@menu.local`) ตามที่ออกแบบ
- contrast/keyboard/screen reader ยังไม่ครบ

## Backlog รวมที่ยังเปิด (2026-12-23)
> อ้างอิง `Developer-Team/dev-queue/BACKLOG-2026-12-23.md` (commit `3474638`) — เฉพาะส่วนที่เกี่ยวกับ FNB/แอปนี้:

**ความปลอดภัย**
- JWT revoke (ทุกแอป)
- CSP แบบไม่มี `unsafe-inline` (ต้องทำ nonce)
- Image proxy tenant auth
- Shared rate limit (FNB ยังไม่ทำ; Rental กับ MBA ทำแล้ว)
- Upload magic bytes บางโมดูล
- Access review / vendor DPA / monitoring alert

**UX / Accessibility**
- Contrast ข้อความรอง
- Drawer focus trap
- Touch target / keyboard / screen reader / zoom 200%
- PWA icons 192/512

**Legal / Support**
- Discord bot (รอ token + guild)
- DPO contact ชัดเจน
- ทนายตรวจเนื้อหา

**License / Test data**
- ออก license ให้แต่ละร้านผ่าน MBA
- Backup คีย์ master
- Seed master ส่วนที่เหลือลง disposable DB

## ข้อมูลในระบบตอนตรวจ (2026-12-23)
ร้านทดสอบ `RLBZU6N` มีข้อมูลจริงบน deployed: โต๊ะ 1 (**"โต๊ะ เค้าเตอร์"** ตามที่ระบบสร้าง) · พนักงาน 4 บัญชี · เมนู 0 · วัตถุดิบ 0 · สูตร 0 · สมาชิก 0 · ออเดอร์/บิล 0 · ยอดขายวันนี้ ฿0.00 (คลิกดูแต่ละหน้าแล้ว)

## รีวิวรอบ 6 (2026-12-23, browser จริง)
- ลบ screenshot เก่าทั้งหมดใน `screenshots/` แล้วถ่ายใหม่ครบ 32 ไฟล์ (ชื่อเดิมตาม sitemap) จาก deployed `https://micro-business-fnb.vercel.app`
- เปิด/ตรวจทุก route ใน sitemap; คลิกจริงและกรอกข้อมูลจริงบนฟอร์มหลัก (staff login form, customer login/register, help, add menu/ingredient/recipe/expense/user/customer, settings tabs/category, add-table form)
- ยืนยันยังเปิด: FNB-21-06 ("เค้าเตอร์") และ FNB-21-07 (ฟอร์มเพิ่มโต๊ะไม่มีปุ่มยกเลิก/Escape ไม่ปิดเมื่อกด Escape)
- ข้อจำกัด: `queue/c82598f7` และ `receipt/c82598f7` redirect (ไม่มีออเดอร์จริงในร้าน RLBZU6N) จึงเก็บภาพสถานะจริงที่เกิดขึ้น; `menu__97a04553.png` / `staff__tables__97a04553__print.png` ใช้ token/ID เดิมตามชื่อไฟล์ (อาจคนละร้าน)

## รีวิวรอบ 7 (2026-12-23, ผู้ตรวจสอบ)
- ล็อกอิน U04 (`owner.fnb@exa.example.test`, RFAABCX) ผ่าน deployed; เข้า/คลิก/กรอกข้อมูลทดสอบทุกหน้า staff + public/auth/customer/print/queue/receipt ครบ; ถ่าย screenshot ใหม่ทับชื่อเดิม 32 ไฟล์
- ยืนยัน FNB-21-06/07 ยังเปิด; queue/receipt ID เดิม redirect (ไม่มีออเดอร์จริง); ไม่พบ crash ใหม่

> หมายเหตุ: ภาพใน `screenshots/` ถูกแทนที่ด้วยภาพใหม่รอบ 6 (2026-12-23) แล้ว ชื่อไฟล์คงเดิมเพื่อให้ลิงก์ใน sitemap ใช้ได้ต่อเนื่อง

## ไฟล์อ้างอิง
`Micro-Business-FNB-SITEMAP.md` (สำเนาในโฟลเดอร์นี้ ; ต้นฉบับเดิม `01-DOCS/sitemap/Micro-Business-FNB/` ถูกลบแล้วตาม `git status`) · `FNB-SITEMAP-FIXES-2026-12-21.md`
