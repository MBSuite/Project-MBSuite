# วิธีตรวจความพร้อมแบบไม่มีอินเทอร์เน็ต (Offline Readiness Check)

> เขียน 2026-12-15 · สำหรับใช้ก่อนประชุม Genesis 17/12/2569  
> สคริปต์: `offline_readiness_check.py` (Python มาตรฐานล้วน ไม่ต้องติดตั้งแพ็กเกจเพิ่ม)  
> หลักการ: **Python ทำงาน offline ได้** → เก็บหลักฐานไว้ในเครื่องก่อน → พอเน็ตกลับมา ฌอนอ่านไฟล์ log ที่สคริปต์เขียนไว้แล้วสรุปให้

---

## 1) คำสั่งที่ให้รันตอนเน็ตตัด (copy ทั้งบล็อก)

```bash
cd /home/neon13/workspace/services/next/BMSuite
python3 "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py" --run-safe-commands
```

**ใช้เวลาประมาณ 1–3 นาที** (รัน typecheck/lint/test ของ repo ที่มี `node_modules` อยู่แล้ว)

ถ้าต้องการหลักฐาน build ด้วย (ช้ากว่า และบาง build อาจดึง font/asset จากเน็ต → อาจ FAIL ตอน offline ซึ่งเป็นเรื่องคาดการณ์ได้ ไม่ใช่บั๊กสินค้า):

```bash
cd /home/neon13/workspace/services/next/BMSuite
python3 "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py" --run-safe-commands --run-builds
```

ตรวจเฉพาะไฟล์/โครงสร้างอย่างเดียว (เร็วสุด ไม่รันคำสั่งใด ๆ):

```bash
cd /home/neon13/workspace/services/next/BMSuite
python3 "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py"
```

---

## 2) ผลที่ได้อยู่ตรงไหน

ทุกครั้งที่รัน สคริปต์จะสร้างไฟล์ใหม่ 2 ไฟล์ในโฟลเดอร์:

```
เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline-check-logs/
├── offline-check-YYYYMMDD-HHMMSS.md    ← อ่านง่าย (ใช้ส่ง/ให้ฌอนอ่าน)
└── offline-check-YYYYMMDD-HHMMSS.json  ← ข้อมูลดิบ (ใช้ตรวจย้อนหลัง)
```

ดูไฟล์ล่าสุดได้ด้วยคำสั่งนี้ (รันตอนเน็ตกลับมาแล้วก็ได้):

```bash
cd "/home/neon13/workspace/services/next/BMSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline-check-logs"
ls -1t offline-check-*.md | head -1 | xargs -r cat
```

---

## 3) เมื่อเน็ตกลับมา ให้ฌอนอ่านผลยังไง

ส่งข้อความนี้หาผมได้เลย (ไม่ต้อง copy ไฟล์ ไม่ต้องพิมพ์ secret):

> "เน็ตกลับแล้ว ให้อ่าน log จาก `offline_readiness_check.py` รอบล่าสุดใน `offline-check-logs/` แล้วสรุปเป็นหลักฐานใน `EVIDENCE-PLAN-AND-LOG.md` + `GENESIS-HANDOFF-DETAIL.md`"

ผมจะอ่านไฟล์ `.md`/`.json` ที่ mentions ข้างบน แล้วบันทึก:
- วันเวลาที่รัน · commit/hash ของแต่ละ repo · คำสั่งที่รัน · ผล PASS/FAIL จริง
- ระดับหลักฐาน = `LOCAL/MOCK` (ไม่ใช่ production)
- ข้อที่ FAIL พร้อมเหตุผล (เช่น build ดึง font ไม่ได้ตอน offline)

---

## 4) สคริปต์ตรวจอะไรบ้าง

| หมวด | รายการ |
|---|---|
| โครงสร้าง | repo 10 ตัวมี/ไม่มี, `node_modules`, `.env.example`, `LICENSE`, `package.json`, Prisma schema/migrations |
| สคริปต์ | มี `test` / `test:tenant` / `typecheck` / `lint` / `build` หรือไม่ |
| Git | commit ล่าสุด + จำนวนไฟล์ dirty (อ่านอย่างเดียว ไม่แก้ ไม่ commit) |
| เอกสาร | ไฟล์ data-room 8 ฉบับมีครบไหม |
| เครือข่าย | probe DNS แบบ **ให้ข้อมูลเท่านั้น** (FAIL ตอน offline เป็นเรื่องปกติ) |
| คำสั่งปลอดภัย (`--run-safe-commands`) | Contracts `npm run validate` · Admin `pnpm test/typecheck/lint` · Dev `pnpm lint/build` · 6 โมดูล + Core `pnpm typecheck/lint` · Core `npm test` |
| Build (`--run-builds`) | `pnpm build` ต่อ repo ที่มีสคริปต์ build |

**สิ่งที่สคริปต์ไม่ทำ:** ไม่แตะ prod DB · ไม่ deploy · ไม่ push · ไม่ login Vercel · ไม่ติดตั้งแพ็กเกจ · ไม่เขียน/ลบโค้ดสินค้า · ไม่คัดลอก secret ลง log · ไม่รัน `test:integration` (ที่อาจแตะ DB)

---

## 5) ข้อควรระวังตีความผล

1. ผลทั้งหมดคือ **LOCAL/MOCK** — พิสูจน์ว่าโค้ด build/test ได้ในเครื่องนี้ ณ commit นั้น **ไม่ได้หมายความว่า production พร้อม 100%**
2. `npm test` ของ Core ใช้ `DATABASE_URL=postgresql://test:test@127.0.0.1:1/test` (พอร์ต 1 ไม่มี DB จริง) → ปลอดภัย แต่ **ไม่ได้ทดสอบ DB จริง**
3. `pnpm build` ที่ FAIL ตอนเน็ตตัด อาจเกิดจาก build-time fetch (font/asset) → ต้องรันซ้ำตอนออนไลน์ก่อนตัดสินว่าเป็นบั๊ก
4. `Micro-Business-Contracts` **ไม่มีสคริปต์ `build`** → `pnpm build` จะขึ้น `Command "build" not found` (ปกติ ไม่ใช่ defect); ใช้ `npm run validate` แทน
5. สคริปต์นี้ **ไม่ได้พิสูจน์ offline แบบสินค้า** (เน็ตตัดแล้วร้านยังขายของได้/ซิงก์ไม่ซ้ำ) — เรื่องนั้นต้องทำตาม `OFFLINE-PILOT-ACCEPTANCE-TEST.md` ด้วยคนจริง

---

## 6) ผลรันวันที่ 2026-12-15 (baseline ในเครื่องนี้)

| รอบ | คำสั่ง | ผล |
|---|---|---|
| 19:54 | `python3 offline_readiness_check.py` (final, หลังเพิ่มเอกสารใหม่) | 10/10 repo, **docs 13/13**, command_runs 0 |
| 19:48 | `... --run-safe-commands` | **21/21 คำสั่ง PASS, 0 FAIL** |
| 20:32 | `... --run-safe-commands` (พี่ฆังรันเอง) | **21/21 คำสั่ง PASS, 0 FAIL** — `offline-check-20261215-203211.md` |
| 20:33 | `... --run-safe-commands --run-builds` (พี่ฆังรันเอง, ล่าสุด) | **21/21 คำสั่ง PASS, 0 FAIL + build 9/9 PASS** — `offline-check-20261215-203320.md` |
| 19:47 | build แบบแยก (ดู `builds-20261215.summary`) | **9 PASS**, Contracts = ไม่มีสคริปต์ build (ปกติ) |
| 19:46 | Core `npm test` แบบแยก | **84 PASS + 53 PASS, 0 FAIL** (137 รวม) |

หลักฐานล่าสุด (พี่ฆังรันเอง): `offline-check-logs/offline-check-20261215-203320.md/.json` (safe+builds) และ `offline-check-20261215-203211.md/.json` (safe-only)  
หลักฐานก่อนหน้า: `offline-check-20261215-194851.md`, `offline-check-20261215-195433.md`, `core-test-20261215.log`, `builds-20261215.summary`

## Offline Pilot Bot (browser-offline simulation, local only)

> ช่วยเก็บหลักฐานซ้ำได้ แต่ **ไม่แทน** OFF-01..08 บนเครื่องสาขาจริง (ไฟดับ/เปิดใหม่/local DB durable/sync ไม่ซ้ำไม่ชน)

```bash
cd /home/neon13/workspace/services/next/BMSuite
# เปิด local app ก่อน (ตัวอย่าง retail จาก g0-4 disposable DB) แล้วรัน:
NODE_PATH=/home/neon13/.npm/_npx/e41f203b7505f1fb/node_modules \
PW_EXECUTABLE_PATH=/home/neon13/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell \
node "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_pilot_bot.mjs" --module retail --base-url http://localhost:4314 --email <TEST_EMAIL> --password <TEST_PASSWORD>
```

ผลรันล่าสุด (2026-12-15, local retail g0-4/disposable DB, browser `context.setOffline(true)`): `offline-check-logs/offline-pilot-20261215-170419-retail.md` — PASS login online / recover back online / limitation note; **FAIL reload while offline** (`net::ERR_INTERNET_DISCONNECTED`) และ **FAIL create-flow while offline** (ไม่พบ control). หลักฐานนี้บอกว่า “offline browser simulation” ยังไม่ผ่านบน flow ที่ทดสอบ; ไม่ใช่ข้อสรุปว่า on-prem ติดตั้งไม่ได้.
