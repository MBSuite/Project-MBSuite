# TASK-UI-001 — รายงานผล (เฟส 1 + 2)

**ผู้ทำ:** ฌอน (PM) · **วันที่:** 2026-12-10
**สถานะ:** ✅ โค้ด + ภาพครบ 5 โมดูล · **commit local แล้ว · ยังไม่ push (พี่ฆัง push เอง)**

---

## 1. ที่มาของภาพ (พี่ฆัง Gen เอง)

`เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/`

| ไฟล์ต้นทาง | → ปลายทาง | repo |
|---|---|---|
| `Condo.jpeg` | `public/background-rental.jpg` | Micro-Business-Rental |
| `Hotel.jpeg` | `public/background-hotel.jpg` | Micro-Business-Hotel |
| `phamacy.jpeg` | `public/background-pharmacy.jpg` | Micro-Business-Pharmacy |
| `retail.jpeg` | `public/background-retail.jpg` | Micro-Business-Retail |
| `service.jpeg` | `public/background-service.jpg` | Micro-Business-Service |

**F&B (Micro-Business-FNB) ไม่แตะ** — พี่ฆังสั่งว่าไม่ต้องเปลี่ยน BG (มี `background-home.jpg` อยู่แล้ว)

## 2. การแปลงไฟล์

```bash
ffmpeg -i <src> -q:v 3 -map_metadata -1 <dst>
```

| ไฟล์ | ขนาด | มิติ |
|---|---|---|
| `background-hotel.jpg` | 184 KB | 1344×756 |
| `background-pharmacy.jpg` | 204 KB | 1344×756 |
| `background-retail.jpg` | 171 KB | 1344×756 |
| `background-rental.jpg` | 187 KB | 1344×756 |
| `background-service.jpg` | 192 KB | 1344×756 |

- ทุกไฟล์ ≤ 400 KB ตามเกณฑ์, ตัด EXIF/metadata ออกแล้ว, ต้นฉบับ 300 DPI ไม่ถูกฝัง
- **ไม่ upscale** (ต้นฉบับ 1344×756 เล็กกว่าเป้า 2048×1152 — upscale จะได้แค่ไฟล์ใหญ่ขึ้นโดยไม่คมขึ้น)

## 3. การเชื่อมกับหน้าเว็บ

ทุก repo ใช้ `<Image fill className="object-cover">` อยู่แล้วจากเฟส 1 — งานรอบนี้คือวางไฟล์ + ลบ TODO comment ที่ค้าง

| repo | overlay | หมายเหตุ |
|---|---|---|
| Hotel | ไม่มี overlay (ภาพเต็ม) | 16:9 เต็มความกว้าง |
| Retail | `opacity-25` + gradient ขวา | ตัวหนังสือยังอ่านได้ |
| Rental | `opacity-25` + gradient ขวา | ตัวหนังสือยังอ่านได้ |
| Pharmacy | `bg-white/85` | 16:9 (มือถือ) / 4:5 (md+) |
| Service | `bg-white/85` | 16:9 (มือถือ) / 4:5 (md+) |

**ส่วนที่เบี่ยงจาก task card (ตั้งใจ):** card ระบุ Pharmacy/Service เป็น 4:5 (1600×2000) แต่โค้ดจริงใช้ `aspect-[16/9]` บนมือถือ และ `md:aspect-[4/5]` บนเดสก์ท็อป → ส่งภาพ 16:9 ต้นฉบับแล้วให้ `object-cover` ครอปเอง ดีกว่าครอปทิ้งก่อนโดยไม่เห็นองค์ประกอบ

## 4. Commit (local เท่านั้น)

| repo | commit | ไฟล์ที่เปลี่ยน |
|---|---|---|
| Hotel | `9412a55` | `app/page.tsx`, `public/background-hotel.jpg` |
| Pharmacy | `ee20dbe` | `app/page.tsx`, `public/background-pharmacy.jpg` |
| Retail | `3396a83` | `app/page.tsx`, `public/background-retail.jpg` |
| Rental | `2fdf97f` | `app/page.tsx`, `public/background-rental.jpg` |
| Service | `8e73545` | `app/page.tsx`, `public/background-service.jpg` |

ทั้ง 5 repo อยู่สถานะ `ahead 1` — **ไม่มี push**

## 5. สิ่งที่ตรวจแล้ว / ยังไม่ได้ตรวจ

✅ `pnpm typecheck` ผ่านทั้ง 5 repo
✅ `pnpm lint` ผ่านทั้ง 5 repo
✅ `git status` มีแค่ `app/page.tsx` + ไฟล์ภาพ (ไม่มี `.env`, `node_modules`, ไฟล์อื่นหลุด)
✅ ภาพถูกลดขนาด + ตัด metadata

❌ ยังไม่ได้วัด contrast ratio เป็นตัวเลข (≥ 4.5:1) และ LCP จริง — ต้องรอ deploy

✅ **ตรวจด้วยตาแล้ว 2026-12-10** — เปิด `next dev` จริงทีละ repo (3111–3115) แล้วจับ screenshot 1440×900 + 390×844 ทั้ง 5 หน้า ตรวจด้วย vision MCP (รายละเอียด §6)

---

## 6. ผลตรวจด้วยตา (Playwright + vision MCP)

### 6.1 ภาพโหลดจริงทุกใบ

| repo | rendered src | natural size | box (desktop) | complete |
|---|---|---|---|---|
| Hotel | `/background-hotel.jpg` | 1008×567 | 1200×675 | ✅ |
| Pharmacy | `/background-pharmacy.jpg` | 576×324 | 494×618 | ✅ |
| Retail | `/background-retail.jpg` | 864×486 | 686×414 | ✅ |
| Rental | `/background-rental.jpg` | 864×486 | 1200×476 | ✅ |
| Service | `/background-service.jpg` | 576×324 | 442×552 | ✅ |

ไม่มี 404 / ไม่มี broken image / ไม่มี layout shift จากภาพ (ทุกตัวมี `aspect-*` หรือ `fill` ในกรอบที่กำหนด)

### 6.2 ระดับปัญหา

| repo | desktop | mobile | ปัญหาที่เจอ |
|---|---|---|---|
| Hotel | 🟢 OK | 🟢 OK | ไม่มี — แต่ภาพเป็นแถบเปล่าไม่มีข้อความ/CTA ทับ |
| Pharmacy | 🟠 MINOR | 🟠 MINOR | ภาพถูก `bg-white/85` ทับจน **แทบมองไม่เห็น** — ลงทุน Gen ภาพแต่ผู้ใช้ไม่เห็น |
| Retail | 🟢 OK | 🟢 OK | ตัวอักษรขาวบนเขียวเข้มอ่านชัด |
| Rental | 🟠 MINOR | 🟢 OK | ข้อความบรรยายใต้หัวเรื่อง contrast ต่ำบน gradient |
| Service | 🟠 MINOR | 🟠 MINOR | ภาพถูก `white/85` ทับเหมือน Pharmacy + ข้อความขั้น 02/03 contrast ต่ำ |

### 6.3 ปัญหาเชิงระบบ: 5 หน้าใช้ "background" คนละแบบ

| repo | วิธีใช้ภาพ |
|---|---|
| Hotel | แถบภาพเดี่ยว `aspect-[16/9]` **ไม่มีข้อความทับ** |
| Retail / Rental | ภาพทับใน hero card ที่ `opacity-25` + gradient เข้ม → อ่านชัด |
| Pharmacy / Service | ภาพใน side card + `bg-white/85` → **ภาพจางจนไร้ความหมาย** |

→ **ข้อเสนอสำหรับเฟส 2:** รวมเป็นแบบเดียวกับ Retail/Rental (ภาพ 25–40% + gradient ด้านข้อความ) หรือถ้าอยากคงสว่างให้ลดเป็น `bg-white/70` + gradient ไล่จากซ้ายทึบ → ขวาโปร่ง

### 6.4 หมายเหตุภาพ signage

`service.jpeg` มีตัวอักษรบนตัวอาคาร "PREMIER SERVICES & SALON / CONCIERGE & BESPOKE SERVICES" และ `phamacy.jpeg` มี "APOTHECARY & WELLNESS" — **ไม่ใช่ลายน้ำ** เป็นป้ายในฉากที่ Gen มา
ที่ `bg-white/85` ทับอยู่ ตรวจแล้ว **มองไม่เห็น** → ไม่ต้องแก้
แต่ถ้าเฟส 2 ลด overlay ลง ตัวอักษรอังกฤษพวกนี้จะเริ่มโผล่ → ต้องเลือกภาพใหม่หรือคง overlay ≥ 75%

### 6.5 ภาพหลักฐาน

`/home/neon13/workspace/services/next/MBSuite/.playwright-mcp/v-<repo>-<desktop|mobile>.png`

### 6.6 หมายเหตุ: `next dev` แก้ AGENTS.md เอง

รัน `next dev` แล้ว Next.js จะเขียน `AGENTS.md` ใหม่ (เปลี่ยน `#` เป็น `##` ที่บรรทัด "This is NOT the Next.js you know") ใน Hotel + Rental — **revert แล้ว** ไม่ให้ปนกับงาน UI
ถ้าใครรัน dev แล้ว `git status` มี `M AGENTS.md` ให้ `git checkout -- AGENTS.md` ทิ้ง

---

## 7. §7 รอบ 2 — ทวนสถานะจริง (ตรวจ 2026-12-10, CodeBuddy)

task card §7 สั่ง: commit phase 1 เป็น **code เท่านั้น** — message `TASK-UI-001 phase 1: homepage background layer (image pending)`, diff มีแค่ `app/page.tsx`, มี `// TODO(TASK-UI-001)` + fallback สีพื้น — แล้วค่อยทำภาพทีหลัง

**สถานะจริงที่ตรวจพบ (ไม่เดา):** 5 repo ทำเฟส 1 + เฟส 2 รวมกันใน commit เดียวไปแล้ว (โดย ฌอน, เวลา `2026-12-10 17:03 +0700`) — `app/page.tsx` อ้าง `src="/background-*.jpg"` ตรงๆ ไม่มี TODO/fallback และไฟล์ภาพอยู่ใน commit เดียวกัน จึงขัด §7.2–3 ตรงๆ

**การตัดสินใจ:** พี่ฆังเลือก **ยอมรับตามสถานะปัจจุบัน** (Accept existing as-is) — ไม่แก้ประวัติ commit เพื่อ split phase 1/2, ไม่ push, ไม่สร้างไฟล์ใหม่ เพราะ code + ภาพครบและผ่านเกณฑ์อยู่แล้ว รายงานจึงใช้ hash เดิมของ §4

### 7.1 ผล `pnpm typecheck && pnpm lint` (รันจริงบน HEAD ปัจจุบัน)

| repo | typecheck | lint | หมายเหตุ |
|---|---|---|---|
| Hotel | ✅ rc=0 | ✅ rc=0 (7 warning, 0 error) | warning ที่ `app/staff/*`, `components/staff/*`, `prisma.config.ts` — ไม่เกี่ยว `app/page.tsx` |
| Pharmacy | ✅ rc=0 | ✅ rc=0 (5 warning, 0 error) | warning ที่ `app/staff/(workspace)/products/page.tsx`, `scripts/seed-manual-testdata.mjs` |
| Retail | ✅ rc=0 | ✅ rc=0 (6 warning, 0 error) | warning ที่ `app/staff/*`, `db/seed.ts`, `prisma.config.ts` |
| Rental | ✅ rc=0 | ✅ rc=0 (3 warning, 0 error) | warning ที่ `app/menu/[tableId]/customer-menu.tsx`, `app/staff/products/page.tsx` |
| Service | ✅ rc=0 | ✅ rc=0 (5 warning, 0 error) | warning ที่ `app/staff/*`, `prisma.config.ts` |

> warning ทั้งหมดเป็น `@next/next/no-img-element` (ใช้ `<img>` ในหน้า staff/menu ที่มีอยู่เดิม) และ `@typescript-eslint/no-unused-vars` — **ไม่ใช่ใน `app/page.tsx` ที่ TASK-UI-001 แตะ** จึงไม่บล็อก

### 7.2 hash + diff stat (HEAD ของแต่ละ repo, รับรองตรงกับ §4)

| repo | hash (full) | ไฟล์ที่เปลี่ยน | stat |
|---|---|---|---|
| Hotel | `9412a552862cc537010e305b7008606043b49e0c` | `app/page.tsx`, `public/background-hotel.jpg` | 2 files, +12 / −0 (jpg Bin 0 → 188112 B) |
| Pharmacy | `ee20dbe599bfa921ea9819247f72432997a6678f` | `app/page.tsx`, `public/background-pharmacy.jpg` | 2 files, +30 / −18 (jpg Bin 0 → 209075 B) |
| Retail | `3396a83029b412e0073a3eb06361467dafab4774` | `app/page.tsx`, `public/background-retail.jpg` | 2 files, +29 / −17 (jpg Bin 0 → 174699 B) |
| Rental | `2fdf97f9553b42875c05bfdf3ffe781ea0d76528` | `app/page.tsx`, `public/background-rental.jpg` | 2 files, +10 / −0 (jpg Bin 0 → 191897 B) |
| Service | `8e73545208ef4a8be01498e1a3450dad184fcb8e` | `app/page.tsx`, `public/background-service.jpg` | 2 files, +23 / −11 (jpg Bin 0 → 196604 B) |

- **ไม่มี push/deploy** — ทุก repo `ahead of origin/master by 1 commit`, working tree clean, branch `master`
- **ไม่แตะ Core, ไม่แก้ `.env`, ไม่สร้างไฟล์ภาพใหม่** (ไฟล์ภาพที่อยู่ใน commit เป็นของเฟส 2 ที่ ฌอนทำไว้ก่อนหน้านี้)
- FNB ไม่ถูกแตะตามคำสั่ง

### 7.3 ข้อตกลงกับ §7 ที่เปลี่ยนจาก task card

- §7.2 message `TASK-UI-001 phase 1: ... (image pending)` → ใช้ message จริงของ commit ที่ทำไว้แล้ว: `TASK-UI-001: homepage background layer + <module> image`
- §7.3 diff มีแค่ `app/page.tsx` → diff จริงมี `app/page.tsx` + `public/background-*.jpg` (เฟส 1+2 รวมใน commit เดียว)
- §7 "TODO fallback + สีพื้น" → `app/page.tsx` อ้าง `src` ภาพตรงๆ (ไม่มี fallback) เพราะไฟล์ภาพอยู่ใน commit เดียวกัน หน้าเว็บไม่พัง (ยืนยันด้วยผลตรวจด้วยตาใน §6 — ภาพโหลดจริงทุกใบ)

> หากพี่ฆังต้องการ split commit ให้เป็น phase 1 (code only) + phase 2 (image) ทีหลัง สามารถสั่งใหม่ได้ — เป็น history rewrite ของ commit ที่ยังไม่ push เท่านั้น
