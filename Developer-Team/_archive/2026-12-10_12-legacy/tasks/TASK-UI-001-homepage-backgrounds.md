# TASK-UI-001 — ภาพพื้นหลังหน้าแรก 6 โมดูล (Gemini) + วิธีติดตั้ง

- ออกโดย: ฌอน (PM)
- วันที่: 2026-12-10
- คำสั่งพี่ฆัง: *"อยากให้ปรับปรุงส่วนของ UI หน้าแรกเพิ่มทั้ง 6 Repo ย่อย ใช้รูปภาพที่ Gen ผ่าน Gemini มาทำ BG เหมือน FNB"*
- ขอบเขต: **เฉพาะหน้าแรก (`app/page.tsx`) + ไฟล์ภาพใน `public/`** — ห้ามแตะ layout อื่น/ห้ามแก้ logic
- ผู้รับงาน: Trae / CodeBuddy (UI) — ต้องมี reviewer (ฌอน) ก่อน merge

---

## 1. สถานะจริงของแต่ละ repo (ตรวจ 2026-12-10)

| repo | ธีมหน้าแรก | มีภาพ BG | สีหลักที่ใช้จริงใน `app/page.tsx` | ข้อแนะนำการวางภาพ |
|---|---|---|---|---|
| FNB | มืด (full-bleed) | ✅ `public/background-home.jpg` 1376×768, 740 KB | `#e5b85c` ทอง · `#f6f1e7` ครีม · `#241e12` | คงแบบเดิม — อัปเกรดความละเอียดเท่านั้น |
| Hotel | สว่าง (`bg-[#f6f5f1]`) | ❌ | `#334c70` กรมท่า · `#e8edf3` · `#d6dee8` | แถบภาพกว้างใต้ hero (ไม่ทับตัวอักษร) |
| Pharmacy | สว่าง (`bg-[#eff6f4]`) | ❌ | `#17685c` เขียวเข้ม · `#dbece7` | การ์ดภาพด้านขวาของ hero (`md:grid-cols-[1fr_0.8fr]`) |
| Retail | สว่าง + การ์ดเขียว | ❌ | `#176b45` เขียว · `#f3f6f1` | ภาพซ้อนใน **การ์ดเขียว** ด้านซ้าย + overlay เขียว |
| Rental | สว่าง + การ์ดเข้ม | ❌ | `#292b25` เข้ม · `#d3a674` ทราย · `#f5f2ed` | ภาพซ้อนใน **การ์ดเข้ม** (`bg-[#292b25]`) + overlay เข้ม |
| Service | สว่าง โปร่ง | ❌ | `#345b52` เซจ · `#f4f3ef` · `#d8d5cc` | การ์ดภาพด้านขวา (`md:grid-cols-[1.2fr_0.8fr]`) |

> เหตุผลที่ **ไม่** ทำ full-bleed ทั้ง 6: 5 repo เป็นธีมสว่าง ตัวอักษรสีเข้ม — ถ้าใส่ภาพเต็มจอต้องกลับสีทั้งหน้า เสี่ยงต่ำกว่าและได้ภาพชุดเดียวกันทั้งหมด

---

## 2. ข้อกำหนดภาพ (ทุกไฟล์)

| หัวข้อ | ค่า |
|---|---|
| อัตราส่วน | 16:9 (เต็มจอ/แถบ) · 4:5 (การ์ดด้านข้าง) |
| ความละเอียด | 2048×1152 (16:9) · 1600×2000 (4:5) |
| น้ำหนัก | ≤ 400 KB/ไฟล์ (JPEG q80, sRGB, strip EXIF) หรือ WebP q82 |
| ชื่อไฟล์ | `public/background-home.jpg` (FNB เดิม) · `background-hotel.jpg` · `background-pharmacy.jpg` · `background-retail.jpg` · `background-rental.jpg` · `background-service.jpg` |
| ห้ามมี | ตัวอักษร ป้ายLogo แบรนด์ ลายน้ำ ใบหน้าคน |
| ต้องมี | พื้นที่ว่างสำหรับวางข้อความ (เฉพาะภาพที่ใช้เป็นพื้นหลังข้อความ) |

**ชุดคำสั่งลบ (negative prompt) — ใช้ทุกภาพ:**
```
text, letters, numbers, signage, brand names, logos, watermark, captions, UI elements,
people, faces, hands, cartoon, illustration, 3D render, CGI, oversaturated, HDR glow,
chromatic aberration, low resolution, cluttered foreground, duplicate objects,
warped geometry, tilted horizon
```

**สไตล์ร่วม (ให้ 6 ภาพดูเป็นครอบครัวเดียวกัน):**
```
editorial architectural photography, 35mm lens, f/2.8, natural available light,
muted film-like color grade, matte highlights, soft contrast, shallow depth of field,
photorealistic, clean composition, no people, no text
```

---

## 3. Prompt พร้อมใช้ (คัดลอกทั้งบล็อก)

### 3.1 F&B — `background-home.jpg` (16:9, มี overlay ดำ 50% + ข้อความฝั่งซ้าย)

```
Editorial interior photograph of an empty modern Thai-fusion restaurant dining room at dusk.
Warm tungsten pendant lights and brass accents, dark wood tables set with linen napkins and
glassware, a blurred pass-to-kitchen counter with soft bokeh in the background, deep charcoal
shadows with amber highlights (#e5b85c), cream linen (#f6f1e7) and dark brown wood (#241e12).
Composition: the main subject sits on the right two-thirds, the left third is calm and
uncluttered for headline text. 35mm lens, f/2.8, natural dusk light with practical lamps,
muted film-like color grade, matte highlights, shallow depth of field, photorealistic.
No people, no text, no signage, no logos, no watermark. 16:9, 2048x1152.
```

### 3.2 Hotel — `background-hotel.jpg` (16:9, ใช้เป็นแถบภาพใต้ hero)

```
Editorial photograph of a quiet boutique hotel lobby in early morning light. Cool daylight
through tall windows, soft shadows on a pale stone floor, a linen sofa with folded towels,
a marble reception counter with a subtle brass bell, a few keys on a tray. Palette: navy
(#334c70), off-white (#f6f5f1), pale blue-grey (#e8edf3). Wide airy composition, generous
negative space on the left. 35mm lens, f/4, natural window light, muted film-like color grade,
matte highlights, photorealistic. No people, no text, no signage, no logos, no watermark.
16:9, 2048x1152.
```

### 3.3 Pharmacy — `background-pharmacy.jpg` (4:5, การ์ดด้านขวา)

```
Editorial photograph of a clean modern pharmacy interior. White shelving with neatly aligned
plain unbranded medicine boxes and bottles in white and deep green packaging, glass counter
with a small brass scale, soft daylight from the side, dust-free minimal surfaces. Palette:
deep green (#17685c), mint white (#eff6f4), pale sage (#dbece7). Calm, orderly, clinical yet
warm. 50mm lens, f/2.8, soft daylight, muted film-like color grade, photorealistic.
All packaging must be blank and unlabeled — no letters or numbers anywhere. No people, no text,
no signage, no logos, no watermark. 4:5 vertical, 1600x2000.
```

### 3.4 Retail — `background-retail.jpg` (16:9, ใช้เป็นภาพซ้อนในการ์ดเขียว)

```
Editorial photograph of a small wholesale retail shop interior. Neatly stacked plain kraft
cardboard boxes and tidy shelving with unbranded goods, a wooden counter with a handheld
barcode scanner and a small receipt printer, bright natural daylight, clean floor. Palette:
deep green (#176b45), off-white (#f3f6f1), fresh light green (#ddf0e2). Wide shot with depth,
orderly and busy-but-clean. 35mm lens, f/4, natural daylight, muted film-like color grade,
photorealistic. All boxes and packaging must be blank — no letters, no numbers, no labels.
No people, no text, no signage, no logos, no watermark. 16:9, 2048x1152.
```

### 3.5 Rental — `background-rental.jpg` (16:9, ภาพซ้อนในการ์ดเข้ม `#292b25`)

```
Editorial photograph of a warm minimalist rental property interior. Sunlight stripes through
venetian blinds across a sand-colored wall, a dark wooden side table with a brass keyring of
three keys and a folded lease document folder (blank), a hint of a rattan chair. Palette:
dark olive (#292b25), sand (#f5f2ed), warm tan (#d3a674). Quiet, tactile, slightly nostalgic.
Composition: subject on the right, soft empty wall on the left. 35mm lens, f/2.8, hard warm
sunlight with soft fill, muted film-like color grade, matte highlights, photorealistic.
No people, no text, no numbers, no signage, no logos, no watermark. 16:9, 2048x1152.
```

### 3.6 Service — `background-service.jpg` (4:5, การ์ดด้านขวา)

```
Editorial photograph of a calm consulting workspace. A closed matte laptop, an open notebook
with blank pages, a fountain pen, two ceramic cups, a small potted plant, soft window light
falling across a sage-green wall. Palette: sage (#345b52), warm off-white (#f4f3ef),
muted stone (#d8d5cc). Refined, unhurried, professional. 50mm lens, f/2.8, soft directional
daylight, muted film-like color grade, matte highlights, photorealistic. Everything on the
desk must be blank — no letters or numbers. No people, no text, no signage, no logos,
no watermark. 4:5 vertical, 1600x2000.
```

**ถ้าภาพออกมามีตัวอักษรบนกล่อง/ป้าย:** เติมคำว่า `unbranded, unlabeled, plain matte surfaces, blur all labels into soft bokeh` แล้ว generate ใหม่ (อย่าไปแก้ด้วย Photoshop เพราะจะดูปลอม)

---

## 4. วิธีติดตั้ง (ตามแบบ FNB ที่มีอยู่แล้ว)

### 4.1 Full-bleed (FNB — ทำอยู่แล้ว)
```tsx
<Image src="/background-home.jpg" alt="" fill priority
       className="fixed inset-0 -z-10 object-cover" sizes="100vw" />
<div className="absolute inset-0 -z-10 bg-black/50" />
```

### 4.2 ภาพซ้อนในการ์ด (Retail / Rental)
```tsx
<section className="relative overflow-hidden rounded-[2rem] bg-[#176b45]">
  <Image src="/background-retail.jpg" alt="" fill priority
         className="object-cover opacity-25" sizes="(min-width: 1024px) 60vw, 100vw" />
  <div className="absolute inset-0 bg-gradient-to-r from-[#176b45] via-[#176b45]/85 to-transparent" />
  <div className="relative p-8 sm:p-12">{/* เนื้อหาเดิม */}</div>
</section>
```
> Retail/Rental ใช้ overlay หนา (opacity 20–25% ของภาพ) เพื่อคง contrast ตัวอักษร ≥ 4.5:1

### 4.3 แถบภาพ / การ์ดภาพ (Hotel / Pharmacy / Service)
```tsx
<div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] md:aspect-[4/5]">
  <Image src="/background-hotel.jpg" alt="" fill
         className="object-cover" sizes="(min-width: 768px) 40vw, 100vw" />
</div>
```
- ใช้ `priority` **เฉพาะ** FNB (ภาพอยู่บนสุดของ viewport) — ที่เหลือปล่อย lazy
- `alt=""` (decorative) + ถ้าภาพสื่อความหมายให้ใส่ alt จริงเป็นภาษาไทย

---

## 5. เกณฑ์ตรวจรับ

- [ ] ภาพทั้ง 6 ไฟล์ ≤ 400 KB, ขนาดตรงสเปก, ไม่มีตัวอักษร/แบรนด์/ใบหน้าคน
- [ ] หน้าแรกทั้ง 6 ยัง **อ่านง่าย** — ตัวอักษรคม ไม่ทับลายภาพ (ตรวจ contrast ≥ 4.5:1)
- [ ] ไม่มี layout shift: ใช้ `fill` + container มี aspect ratio หรือ min-height
- [ ] LCP หน้าแรกไม่แย่ลง (วัดก่อน/หลังด้วย DevTools)
- [ ] ภาพ 6 ใบดูเป็นชุดเดียวกัน (โทน/แสง/เกรดสี) แต่แยกสีตามโมดูลได้ชัด
- [ ] ไม่แตะ logic/ข้อมูล — diff ต้องมีแค่ `app/page.tsx` + `public/*.jpg`

## 6. ห้ามทำ

- ห้ามใช้ภาพ stock ที่มีลายน้ำหรือใบอนุญาตไม่ชัด
- ห้ามใช้ภาพที่มีคน/ใบหน้า (ปัญหาสิทธิ์ + หลอกตาว่าเป็นลูกค้าจริง)
- ห้ามเปลี่ยนสีแบรนด์/โทนหน้าแรกไปจากเดิมโดยไม่แจ้ง
- ห้าม commit ภาพต้นฉบับความละเอียดสูง (4K+) ลง repo

---

## 7. รอบ 2 — commit เฟส 1 ทันที (2026-12-10)

> **✅ เสร็จแล้ว 2026-12-10 (ฌอน):** ภาพจากพี่ฆังลงครบ 5 repo + commit local แล้ว — Hotel `9412a55`, Pharmacy `ee20dbe`, Retail `3396a83`, Rental `2fdf97f`, Service `8e73545` · **FNB ไม่แตะตามคำสั่ง** · ยังไม่ push · รายละเอียดใน `Developer-Team/reports/TASK-UI-001-report.md`

**สถานะจริงที่ตรวจแล้ว:** 5 repo ยังมี `M app/page.tsx` ค้าง **ไม่ถูก commit**

```
Micro-Business-Hotel      M app/page.tsx
Micro-Business-Pharmacy   M app/page.tsx
Micro-Business-Retail     M app/page.tsx
Micro-Business-Rental     M app/page.tsx
Micro-Business-Service    M app/page.tsx
Micro-Business-FNB        (สะอาด — commit แล้ว)
```

**ต้องทำก่อนแตะเฟส 2:**

1. ในแต่ละ 5 repo รัน `pnpm typecheck && pnpm lint` ให้ผ่าน แล้ว **commit ทันที** (แยก commit ต่อ repo)
2. ข้อความ commit มาตรฐาน:
   `TASK-UI-001 phase 1: homepage background layer (image pending)`
3. ตรวจว่า diff **มีแค่** `app/page.tsx` — ห้ามมี `public/*.jpg`, `.env*`, `package-lock` หลุดเข้ามา
4. รายงาน hash ทั้ง 5 repo ใน `Developer-Team/reports/TASK-UI-001-report.md`

**ห้ามเดา:** ถ้า `app/page.tsx` ของ repo ใดอ้าง path ภาพที่ยังไม่มีไฟล์ ให้คง `// TODO(TASK-UI-001)` ไว้และใช้ fallback สีพื้นเดิม — **ห้ามให้หน้าเว็บพังตอนยังไม่มีภาพ**

---

## 8. ปิดงาน — เฟส 1 + เฟส 2 รวมเป็น commit เดียว (ตรวจ 2026-12-11)

> **สถานะ: CLOSED (local, ยังไม่ push)** — เนื้อหา §7 ด้านบนเป็น *แผนก่อนลงมือ* ซึ่งไม่ตรงกับสิ่งที่ทำจริงแล้ว (คงไว้เป็นประวัติ ห้ามลบ)

| ตรวจ | ผล (Trae รายงาน + ฌอนยืนยันตัวเลข hash ตรงกับที่บันทึกไว้) |
|---|---|
| 5 repo worktree | clean ทั้งหมด — ไม่มี diff ค้าง |
| ภาพ `public/background-*.jpg` | มีครบ 5 ตัว |
| `TODO(TASK-UI-001)` ใน `app/page.tsx` | 0 จุด |
| เลย์เอาต์ | Retail/Rental = ภาพซ้อนการ์ด · Hotel = แถบใต้ hero · Pharmacy/Service = การ์ด 4:5 |
| typecheck / lint | exit 0 ทั้ง 5 repo (warning เป็นของเดิม) |
| hash | Hotel `9412a55` · Pharmacy `ee20dbe` · Retail `3396a83` · Rental `2fdf97f` · Service `8e73545` |
| FNB | ไม่แตะ ✅ |

**ข้อสรุป:** ไม่มี "เฟส 2" แยก — ภาพ + เลย์เอาต์ถูก commit พร้อมกันวันที่ 10 ธ.ค. → **ห้ามสั่งงานซ้ำ**

**ยังเหลือ (ไม่ใช่งานโค้ด):** ตรวจด้วยตาบน URL ที่ deploy จริง (3 วินาที/3 คลิก + contrast/LCP) → มอบให้ อัล ใน Final Gate 15–16/12

---

## 9. ตรวจซ้ำภาพถ่ายจริง (vision) — 2026-12-11 · **ยังไม่ผ่านเกณฑ์ภาพ**

> ก่อนหน้านี้ §8 ปิดจาก "ไฟล์มี + hash ตรง + layout ถูก" แต่ยังไม่เคยตรวจ *เนื้อในภาพ* — ตรวจแล้วพบว่าผิดข้อกำหนด §2

| repo | ผลตรวจภาพ (vision) | ผิดข้อ | ต้องทำ |
|---|---|---|---|
| Pharmacy | มีตัวอักษร "APOTHECARY & WELLNESS" บนป้ายหน้าร้าน | §2 ห้ามมีตัวอักษร/ป้าย/โลโก้ | สร้างใหม่ ไม่มีตัวอักษร |
| Service | ป้าย "PREMIER SERVICES & SALON" + "CONCIERGE & BESPOKE SERVICES" และเป็นงานเรนเดอร์ | §2 ตัวอักษร + CGI | สร้างใหม่ photographic |
| Rental | เป็นภาพเรนเดอร์ 3D (CGI) | §2 ห้าม 3D render | สร้างใหม่ photographic |
| Hotel | ภาพถ่ายจริง วิลล่าริมทะเล | prompt §3.2 ระบุล็อบบี้บูทีค | (ไม่ blocker) พิจารณาเปลี่ยน |
| Retail | ภาพถ่ายจริง มีหุ่นโชว์ไม่มีหัว | ขอบ §2 "no people" | (ไม่ blocker) พิจารณาเปลี่ยน |
| FNB | งานเรนเดอร์ 3D, 740K, 1376×768 | §2 (FNB = คงเดิม+อัปความละเอียด) | อัปความละเอียด/ลดน้ำหนัก |

**ขนาดภาพ:** ทั้ง 5 ไฟล์ = 1344×756 (สเปก 2048×1152 = 66%) · น้ำหนักผ่าน ≤400K ทุกไฟล์ (ยกเว้น FNB 740K)

**สถานะใหม่: CLOSED-CODE / OPEN-IMAGE** — โค้ดและเลย์เอาต์ผ่าน แต่ต้องเปลี่ยนภาพ 3 ใบ + อัปความละเอียดก่อนนับเป็น "ผ่าน" · ยังต้อง click-check บน deploy

### 9.1 อัปเดต 2026-12-12 — ภาพ 3 ใบใหม่ผ่านสเปกแล้ว (local, ยังไม่ push)

พี่ฆังส่งภาพใหม่ 3 ไฟล์ (Gemini) · ตรวจด้วย vision + `file`/`du` แล้ว **ผ่าน §2** และ post-process เป็นขนาด exact ด้วย ffmpeg

| repo | ภาพใหม่ | ขนาด | น้ำหนัก | ผล vision | commit (local) |
|---|---|---|---|---|---|
| Pharmacy | ขวดแก้ว amber + เครื่องชั่งทองเหลือง + มอร์ตาร์ บนเคาน์เตอร์หิน | 1600×2000 (4:5) | 111 KB | ไม่มี text/logo/คน · photographic | `5f84a77` |
| Rental | กุญแจทองเหลือง + โต๊ะไม้ + แสงผ่านมู่ลี่ | 2048×1152 (16:9) | 139 KB | ไม่มี text/logo/คน · photographic | `1fd5a7f` |
| Service | โต๊ะทำงาน + โน้ตบุ๊ก + แก้ว + ต้นมะกอก ผนังเขียว | 1600×2000 (4:5) | 129 KB | ไม่มี text/logo/คน · photographic | `b65ffb6` |

- typecheck + build ผ่านทั้ง 3 repo หลังติดภาพ
- **ต้นเหตุ deploy ถูกบล็อก:** commit UI-001 เดิม (ทั้ง 5 repo) ใช้ author `Sean (PM) <sean@local>` ซึ่ง Vercel ไม่รู้จัก → แก้ด้วย commit ใหม่ที่ author `MBSuite <employee.testuser.001@gmail.com>` (Pharmacy/Rental/Service = commit ภาพจริง, Hotel/Retail = empty commit re-trigger `c820ac0`/`01af690`) · **รอ push + ตรวจ deploy จริง**
- **ยังค้าง:** Hotel + Retail ยังเป็นภาพเดิม 1344×756 → prompt luxury อยู่ที่ `TASK-UI-001-prompts-round2.md` §5 · FNB ยังเป็น 3D render 740 K
- click-check บน deploy ยังไม่ทำ (Final Gate 15–16/12)
