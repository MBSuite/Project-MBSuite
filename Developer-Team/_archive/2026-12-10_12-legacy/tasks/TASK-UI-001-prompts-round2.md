# TASK-UI-001 — Prompt รอบ 2 (แก้ภาพที่ไม่ผ่านเกณฑ์) · 2026-12-11

> ที่มา: `Developer-Team/reports/RECHECK-2026-12-11-7-apps.md` §1.2 — ภาพ 3 ใบไม่ผ่าน §2 ของ `TASK-UI-001`
> เป้าหมาย: ได้ prompt ที่ **ลดโอกาสเกิดตัวอักษรในภาพให้เหลือน้อยที่สุด** + ขนาด/อัตราส่วนตรงสเปก
> ขอบเขต: 3 ภาพ (Pharmacy / Service / Rental) + brief อัปเกรด 3 ภาพเดิม (Hotel / Retail / FNB)

---

## 0. บทเรียนจากรอบแรก (ทำไม prompt เดิมได้ภาพมีป้าย)

| ปัญหา | สาเหตุ | วิธีแก้ในรอบ 2 |
|---|---|---|
| Pharmacy/Service ออกมาเป็น **หน้าร้าน + ป้ายชื่อร้าน** | prompt เดิมบอก "interior" แต่โมเดลชอบใส่ facade/ป้ายเพื่อสื่อธุรกิจ | **ห้ามมี facade/ประตูร้าน/ป้าย** ใช้ภาพระยะประชิด (tight crop) ในร้าน/บนโต๊ะเท่านั้น |
| Rental ออกมาเป็น **CGI** | prompt ไม่ได้ห้ามเรนเดอร์ชัดเจน | เติม `shot on 35mm film, photographic, not CGI, no 3D render` + ระบุ film stock |
| ตัวอักษรโผล่บนกล่อง/ฉลาก | กล่องยาสื่อ "pharmacy" ได้ดี แต่มีพื้นที่ให้เขียน | **ตัดกล่อง/ฉลากออก** ใช้ขวดแก้วเปล่า เครื่องชั่ง มอร์ตาร์ แทน |
| ความละเอียด 1344×756 | เครื่องมือ gen ไม่รับ size param | ระบุใน prompt + **post-process ด้วย ffmpeg** เป็น 2048×1152 / 1600×2000 exact |

---

## 1. NEGATIVE BLOCK (ต่อท้ายทุก prompt — คัดลอกทั้งบล็อก)

```
NEGATIVE: any text, letters, numbers, typography, handwriting, signage, posters, price tags,
labels, stickers, logos, brand marks, watermarks, storefront, shop facade, signboard, screens,
monitors, phone UI, documents with writing, packaging with print, people, faces, hands, animals,
cartoon, illustration, 3D render, CGI, digital painting, oversaturated, HDR glow, chromatic
aberration, lens flare, harsh specular highlights, cluttered pattern, tilted horizon, warped
geometry, duplicate objects.
```

---

## 2. Prompt รอบ 2 — พร้อมคัดลอก

### 2.1 Pharmacy — `background-pharmacy.jpg` (การ์ดขวา · **4:5** · 1600×2000 · ≤400 KB)

```
Editorial photograph, tight interior detail of a calm modern pharmacy, shot at counter height.
Three unlabeled amber glass apothecary bottles of different heights, a small brass balance
scale, a white ceramic mortar and pestle, all resting on a matte white stone counter. Behind
them, a softly out-of-focus mint-white wall with a single glass shelf holding plain glass jars.
Shallow depth of field so every surface reads as soft texture and no print is legible anywhere.
50mm lens at f/2.8, soft north-window daylight from the right, feathered shadows, matte
highlights, muted film-like color grade, fine 35mm film grain. Palette: deep green (#17685c),
mint white (#eff6f4), pale sage (#dbece7). Composition: objects grouped in the lower right
two-thirds, the upper left third is clean empty wall for overlay text. Photographic, not CGI.
No storefront, no shopfront, no signboard, no packaging with print.
+ NEGATIVE BLOCK (§1)
Output: 4:5 vertical, 1600x2000.
```

**ถ้าออกมามีตัวอักษรอีก:** เปลี่ยนจาก "ขวดยา" เป็น `frosted glass bottles with no labels at all` และเพิ่ม `all labels removed, surfaces completely blank, text out of focus beyond recognition` แล้ว gen ใหม่ (ห้ามแก้ด้วย Photoshop)

---

### 2.2 Service — `background-service.jpg` (การ์ดขวา · **4:5** · 1600×2000 · ≤400 KB)

```
Editorial photograph of a quiet service-business workspace, close crop from desk height.
The edge of a closed matte laptop, an open linen folder with completely blank pages, a
fountain pen lying parallel to the folder, one ceramic cup with a thin steam wisp, and a small
potted olive plant on a warm off-white desk against a sage-green plaster wall. Soft directional
daylight from the left, gentle long shadows, low-contrast mid-tones, no harsh highlights.
50mm lens at f/2.8, muted film-like color grade, matte finish, fine 35mm film grain.
Palette: sage (#345b52), warm off-white (#f4f3ef), muted stone (#d8d5cc). Composition:
objects sit in the lower half and right side, the upper left is calm empty wall for text.
Photographic, not CGI. Nothing on the desk carries writing, printing or logos.
+ NEGATIVE BLOCK (§1)
Output: 4:5 vertical, 1600x2000.
```

---

### 2.3 Rental — `background-rental.jpg` (ภาพซ้อนการ์ดเข้ม · **16:9** · 2048×1152 · ≤400 KB)

```
Editorial photograph of a rental handover moment, no people present. Three plain brass keys on
a bare leather fob rest on a dark wooden side table beside a folded blank lease folder and a
small brass desk lamp that is switched off. Warm late-afternoon sunlight falls through
venetian blinds, striping the sand-colored plaster wall behind. 35mm lens at f/2.8, hard warm
sunlight with soft bounce fill, matte highlights, muted film-like color grade, fine film grain,
photographic realism. Palette: dark olive (#292b25), sand (#f5f2ed), warm tan (#d3a674).
Composition: table, keys and folder in the right third, the left two-thirds is an empty sunlit
wall with calm negative space for headline text. Not a 3D render, not CGI, not an illustration.
No key tags with writing, no text on the folder, no signage.
+ NEGATIVE BLOCK (§1)
Output: 16:9 horizontal, 2048x1152.
```

---

## 3. Brief อัปเกรด 3 ภาพเดิม (ไม่ต้องเปลี่ยนองค์ประกอบ)

| repo | งาน | เกณฑ์ |
|---|---|---|
| Hotel | คงภาพวิลล่าริมทะเล (หรือเปลี่ยนเป็นล็อบบี้บูทีคตาม §3.2) | 2048×1152, ≤400 K, photographic |
| Retail | คงภาพหน้าร้าน (ตัด/หลบหุ่นโชว์ที่ไม่จำเป็น) | 2048×1152, ≤400 K, photographic |
| FNB | คงองค์ประกอบร้านกาแฟเดิม | 2048×1152, **ลด 740 K → ≤400 K**, ระบุ photographic (ปัจจุบันเป็น CGI) |

> ถ้าไม่ต้องการ gen ใหม่ทั้ง 3: ใช้ ffmpeg upscale + re-encode (q≈4) ได้ แต่รายละเอียดจะไม่เพิ่มจริง — คุณภาพจะดีขึ้นแค่เรื่องน้ำหนักไฟล์

---

## 4. ขั้นตอนหลังได้ภาพ (ทำเมื่อพี่ฆังอนุมัติภาพ)

1. ตรวจภาพด้วย vision: ต้องไม่มี text/logo/people และต้องไม่ใช่ CGI
2. ครอป/สเกล exact: `ffmpeg -i in.jpg -vf "scale=1600:2000:force_original_aspect_ratio=increase,crop=1600:2000" -q:v 4 out.jpg`
3. ตรวจขนาด/น้ำหนัก: `file` + `du -h` (ต้อง ≤400 K)
4. แทนไฟล์ใน `public/` ของ repo นั้น → `pnpm typecheck && pnpm lint` → commit แยก repo
5. อัปเดต `TASK-UI-001` §9 เป็นผลตรวจใหม่ + ส่ง click-check (อัล/พี่ฆัง)

**ห้าม:** เปลี่ยนชื่อไฟล์ (โค้ดอ้าง path เดิม) · แก้ `app/page.tsx` · push/deploy

---

## 5. Prompt รอบ 3 — Hotel / Retail (luxury direction) · 2026-12-12

> ที่มา: พี่ฆังขอภาพแนว **luxury** สำหรับ 2 ภาพที่ยังไม่ผ่านสเปก (Hotel วิลล่าริมทะเลเก่า / Retail มีหุ่นโชว์)
> ทั้งคู่ใช้ **16:9 · 2048×1152 · ≤400 KB** และ **ห้ามมีตัวอักษร/โลโก้/ป้าย/คน** ตาม §2 ของ `TASK-UI-001`
>
> หมายเหตุเลย์เอาต์:
> - **Hotel** = ภาพแบนเนอร์เต็มความกว้าง ใต้ hero ไม่มีข้อความทับ → เน้นความกว้างและบรรยากาศ
> - **Retail** = ภาพพื้นหลังการ์ด ถูกวางที่ `opacity-25` + gradient เขียวจากซ้าย → **วางวัตถุไว้ฝั่งขวา** และให้ฝั่งซ้ายเป็นผนังเรียบ เพื่อไม่ชนพาดหัว

### 5.1 Hotel — `background-hotel.jpg` (แบนเนอร์ · **16:9** · 2048×1152 · ≤400 KB)

```
Quiet-luxury boutique hotel lobby lounge, editorial interior photograph, wide 16:9 composition,
eye-level view from the lounge. A curved honed travertine reception desk with no signage, one
sculptural unlacquered brass floor lamp, a deep navy velvet armchair, a low walnut coffee table
with a single blank ceramic vase and a folded ivory linen throw, a tall olive tree in a
hand-thrown pot. Late-afternoon sunlight diffuses through full-height sheer linen curtains and
falls in long soft bands across a travertine floor. Palette: warm ivory, sand, walnut,
unlacquered brass, one deep navy accent (#334c70). Medium-format digital, 45mm lens at f/4,
soft natural window light, feathered shadows, matte highlights, low-contrast film-like grade,
fine grain. Mood: calm, expensive, understated. Composition: lounge and desk on the right
two-thirds; the left third is open sunlit travertine wall for breathing room; horizon perfectly
level; no clutter. Photographic, not CGI.
No text, no letters, no numbers, no signage, no logo, no watermark, no people, no luggage tags
with writing, no magazines, no menus, no screens. Nothing in the scene carries print.
+ NEGATIVE BLOCK (§1)
Output: 16:9 horizontal, 2048x1152.
```

**ถ้าออกมาโล่งเกินไป:** เพิ่ม `one large abstract bronze sculpture on a travertine plinth` — ห้ามเพิ่มป้าย/ป้ายชื่อโรงแรม

### 5.2 Retail — `background-retail.jpg` (พื้นหลังการ์ด · **16:9** · 2048×1152 · ≤400 KB)

```
Quiet-luxury concept store interior, editorial photograph, wide 16:9, medium-close view across a
display table. Honed travertine plinths holding folded undyed cashmere and raw linen textiles,
two blank sculptural ceramic vessels, an unlacquered brass rail with empty wooden hangers, a deep
forest-green limewash wall (#176b45) behind, one skylight washing the scene with soft top light.
Palette: warm cream, stone, unlacquered brass, deep forest green. Medium-format digital, 35mm
lens at f/4, soft directional daylight, matte highlights, gentle long shadows, muted film-like
grade, fine grain. Strong tonal separation between the pale plinths and the deep green wall so
the image still reads at 25% opacity. Composition: textiles, plinths and brass rail on the right
two-thirds; the left third is a calm, softly lit green wall (it will sit under a green gradient
and headline); horizon level; no clutter. Photographic, not CGI.
No text, no letters, no numbers, no price tags, no labels, no packaging print, no brand marks,
no logo, no watermark, no people, no mannequins, no hangers with writing, no screens, no signage.
+ NEGATIVE BLOCK (§1)
Output: 16:9 horizontal, 2048x1152.
```

**ถ้าภาพยังกลืนกับการ์ดเขียว:** เพิ่ม `bright cream travertine and soft skylight fill the right side, clear contrast against the dark green wall` แล้ว gen ใหม่

### 5.3 วิธีเจนที่ Gemini (ฟรี) + หลังบ้าน

1. วาง prompt ทั้งบล็อก (รวม NEGATIVE) → ขอ `16:9` และความละเอียดสูงสุด → เจน 2–4 แบบ
2. เลือกใบที่ **ไม่มีตัวอักษร/คน** และฝั่งซ้ายโล่งตามที่ระบุ
3. ส่งไฟล์มาให้ผมตรวจด้วย vision + `file`/`du` ก่อนติดตั้ง (ห้ามเขียนทับ `public/` ก่อนตรวจ)
4. ผมจะครอป/สเกล exact ด้วย `ffmpeg ... crop=2048:1152 -q:v 4` ให้ ≤400 KB แล้ว commit แยก repo (ไม่ push)

---

## 6. Prompt รอบ 3 — Pharmacy / Service (luxury direction) · 2026-12-12

> ที่มา: พี่ฆังขอเปลี่ยนภาพ 2 ใบนี้เป็นแนว luxury ให้เข้าชุดกับ Hotel/Retail
> **สถานะปัจจุบัน: ภาพ 2 ใบนี้ผ่านสเปกแล้ว** (ไม่มี text/คน, ขนาด/น้ำหนักผ่าน) — รอบนี้เป็น *อัปเกรดสไตล์* ไม่ใช่แก้ของเสีย
>
> ⚠️ เลย์เอาต์จริง: ทั้งคู่เป็น **การ์ดขวา 4:5** และมี `<div className="absolute inset-0 bg-white/85" />` ทับอยู่ → ภาพเห็นเพียง ~15% เป็น texture จาง ๆ
> - prompt จึงต้องเน้น **รูปทรง/คอนทราสต์/แสง** ไม่ใช่รายละเอียดเล็ก
> - ถ้าอยากให้ภาพเด่นขึ้น ต้องลด overlay เป็น `bg-white/75` หรือ `bg-white/70` (แก้โค้ด 1 บรรทัด/หน้า) — ต้องให้พี่ฆังอนุมัติก่อน

### 6.1 Pharmacy — `background-pharmacy.jpg` (**4:5** · 1600×2000 · ≤400 KB)

```
Quiet-luxury apothecary still life, editorial photograph, vertical 4:5 composition. A honed
travertine counter with three unlabeled amber glass apothecary bottles of different heights, a
small unlacquered brass balance scale, a white marble mortar and pestle, and one sprig of dried
eucalyptus. Behind them, a deep forest-green limewash wall with soft tonal variation. Soft
north-window daylight from the left, long feathered shadows, matte highlights, muted film-like
color grade, fine 35mm grain. Medium format, 50mm lens at f/2.8, shallow depth of field.
Palette: deep green (#17685c), mint white (#eff6f4), pale sage (#dbece7), warm brass. Strong
tonal separation and clean silhouettes so the scene still reads behind a light overlay.
Composition: objects grouped in the lower-right two-thirds; the upper-left third is calm empty
wall. Photographic, not CGI. All bottles and surfaces completely blank.
No text, no letters, no numbers, no labels, no stickers, no packaging print, no logo, no
watermark, no people, no faces, no hands, no storefront, no signage, no screens, no pills with
imprint.
+ NEGATIVE BLOCK (§1)
Output: 4:5 vertical, 1600x2000.
```

### 6.2 Service — `background-service.jpg` (**4:5** · 1600×2000 · ≤400 KB)

```
Quiet-luxury consultant's desk, editorial photograph, vertical 4:5 composition. A warm walnut desk
with the edge of a closed matte laptop, an open linen folder with completely blank pages, a
fountain pen lying parallel to the folder, a ceramic cup with a thin steam wisp, and a small
olive tree in a hand-thrown pot. Behind, a sage-green plaster wall with soft texture. Soft
directional daylight from the left, gentle long shadows, matte highlights, low-contrast film-like
grade, fine 35mm grain. Medium format, 50mm lens at f/2.8, shallow depth of field. Palette: sage
(#345b52), warm off-white (#f4f3ef), muted stone (#d8d5cc), unlacquered brass. Strong shapes and
clean negative space so the scene still reads behind a light overlay.
Composition: objects in the lower half and right side; the upper-left third is calm empty wall.
Photographic, not CGI. Nothing on the desk carries writing, printing or logos.
No text, no letters, no numbers, no labels, no logo, no watermark, no people, no faces, no hands,
no documents with writing, no screens with UI, no signage, no packaging print.
+ NEGATIVE BLOCK (§1)
Output: 4:5 vertical, 1600x2000.
```

### 6.3 หลังได้ภาพ
ตรวจ vision → ครอป/สเกล `scale=1600:2000:force_original_aspect_ratio=increase,crop=1600:2000 -q:v 4` → ≤400 KB → แทนไฟล์ → typecheck/build → commit แยก repo (ไม่ push) · ภาพเดิมยังใช้ได้จนกว่าภาพใหม่จะผ่าน
