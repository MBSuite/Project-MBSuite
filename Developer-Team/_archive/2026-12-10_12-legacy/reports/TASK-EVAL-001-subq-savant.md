# รายงาน TASK-EVAL-001 — subq-savant-1.4-free

- **ผู้ทำ:** subq-savant-1.4-free (ผู้สมัครเข้า Dev Team)
- **PM/ผู้ตรวจ:** ฌอน (อนุมัติโดยพี่ฆัง)
- **วันที่:** 2026-12-10
- **ขอบเขตงาน:** อ่านอย่างเดียว (read-only) + เขียนรายงานไฟล์นี้ไฟล์เดียว
- **กติกาวิธีเก็บหลักฐาน:** ทุกข้ออ้างในรายงานนี้มาจากการ `read`/`grep`/`ls` ไฟล์จริงในดิสก์ที่ `/home/neon13/workspace/services/next/BMSuite/` เท่านั้น ไม่มีการเปิด `05-SECRETS/` หรือค่า `.env` จริง ไม่มีการรันคำสั่งที่เปลี่ยนสถานะระบบ (ไม่ build / ไม่ install / ไม่ migrate / ไม่ git commit / ไม่ deploy)

---

## 1. แผนที่โครงสร้าง

`BMSuite/` คือ "ศูนย์รวมแหล่งความจริงเดียว" ของระบบ MBSuite (`README.md:1`) จัดเรียงเป็นโฟลเดอร์ระดับบนดังนี้ (ยืนยันจากการอ่าน directory จริง):

| โฟลเดอร์/ไฟล์ | คืออะไร | หลักฐาน |
|---|---|---|
| `00-PRODUCTS/` | 10 โปรเจกต์จริง แต่ละอันเป็น git repo เดิมพร้อม `.git/history` | `README.md:12`, `README.md:24` |
| `01-DOCS/` | เอกสารขาย/พรีเซนต์ | `README.md:39`, ดูรายการไฟล์จริงในข้อ 2 |
| `02-SESSIONS/` | ประวัติเซสชั่น OpenCode (snapshot DB + index + transcript) | `README.md:48`, `02-SESSIONS/INDEX-ALL.md:5` |
| `03-REFERENCE/` | snapshot ความรู้ระบบ (skill `mbs-system-knowledge` 2 ชุด: post-update + backup pre-pathupdate) | `README.md:84`, `MANIFEST.md:63-66` |
| `04-ARTIFACTS/` | diff/log ประวัติการแก้ไข + บันทึกไฟล์ความลับ | `README.md:95` |
| `05-SECRETS/` | สำรอง `.env` จริง 3 ชั้น (⛔ ห้ามเปิดในงานนี้) | `README.md:17`, `README.md:105` |
| `Developer-Team/` | workspace สั่งงาน/รับรายงานของทีม Dev ภายใต้ PM ฌอน | `Developer-Team/README.md:1` |
| `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/` | เอกสารประชุม/โน้ตถึงทีม | `จากพี่ฆังถึงฌอน.md:1` |
| `README.md` / `MANIFEST.md` | วิธีใช้-กติกา / บัญชีทรัพย์สิน | `README.md:18-19` |

### 10 โปรเจกต์ใน `00-PRODUCTS/` และ tech stack ที่ตรวจได้จริง

ตรวจจาก `package.json` ของแต่ละโปรเจกต์ (ไม่ใช่จากความจำ):

| โปรเจกต์ | บทบาท | Stack ที่ตรวจได้จริง | หลักฐาน |
|---|---|---|---|
| `Micro-Business-Suite` | Core (บัญชี/รายงาน/ภาษี) | Next.js `^16.4.5`, React `^19.3.1`, pnpm | `Micro-Business-Suite/package.json:52`, `:58`, `:5` |
| `Micro-Business-FNB` | โมดูลร้านอาหาร/คาเฟ่ | Next.js `16.4.6`, Prisma `7.10.1` | `Micro-Business-FNB/package.json:25`, `:28` |
| `Micro-Business-Hotel` | โมดูลโรงแรม/ที่พักรายวัน | Next.js `16.4.6` | `Micro-Business-Hotel/package.json:28` |
| `Micro-Business-Pharmacy` | โมดูลร้านยา (batch/expiry) | Next.js `16.4.6` | `Micro-Business-Pharmacy/package.json:26` |
| `Micro-Business-Rental` | โมดูลอสังหา/เช่า | Next.js `16.4.6` | `Micro-Business-Rental/package.json:28` |
| `Micro-Business-Retail` | โมดูลค้าปลีก/POS | Next.js `16.4.6` | `Micro-Business-Retail/package.json:28` |
| `Micro-Business-Service` | โมดูลบริการ/นัดหมาย/เอกสาร | Next.js `16.4.6` | `Micro-Business-Service/package.json:26` |
| `Micro-Business-Admin` | ศูนย์ควบคุมภายใน (ใช้เอง ไม่ขาย) | Next.js `16.4.6` | `Micro-Business-Admin/package.json:4`, `:18` |
| `Micro-Business-Contracts` | แพ็กเกจ `@mbs/contracts` (สัญญา integration) | Node ESM + AJV, ไม่มี framework | `Micro-Business-Contracts/package.json:2`, `:12` |
| `MBSuite.Dev` | เว็บเอกสาร/การตลาด | Vite `^8.3.8` + React `^19.3.1` + Tailwind 4 | `MBSuite.Dev/package.json:10`, `:36` |

> หมายเหตุ: ทุกโปรเจกต์ตรวจว่ามี `.git/` จริง และ HEAD/branch ตรงกับ `MANIFEST.md` ทั้ง 10 ตัว (ตรวจด้วย `git rev-parse`/`branch --show-current` แบบอ่านอย่างเดียว) เช่น `Micro-Business-Suite` HEAD `8da9d0b` branch `main` ตรงกับ `MANIFEST.md:13`

---

## 2. Drift ที่พบ

เทียบ `BMSuite/README.md` + `BMSuite/MANIFEST.md` กับของจริงในดิสก์

| # | เอกสารว่า | ความจริงในดิสก์ | หลักฐาน path:line |
|---|---|---|---|
| 1 | `01-DOCS/` มีเอกสาร 2 ไฟล์ (`MBSUITE-PRESENTATION-MASTER.md`, `MBSUITE-LAO-CUSTOMER-DECK-15.md`) | มี **3 ไฟล์** — เพิ่ม `BATTLE-CARD-SECURITY-AND-STANDARDS.md` ที่เอกสารไม่พูดถึง | เอกสาร: `README.md:43` และ `README.md:44` · ความจริง: `BATTLE-CARD-SECURITY-AND-STANDARDS.md:1` (`# BATTLE CARD — Security & Standards (ฉบับใช้ในห้องประชุม)`) |
| 2 | โครงสร้างระดับบนใน README ไม่มี `Developer-Team/` | มีโฟลเดอร์ `Developer-Team/` จริง (มี tasks/reports/templates) | เอกสาร: `README.md:12` (บล็อกโครงสร้างมีแค่ 00–05 + README/MANIFEST) · ความจริง: `Developer-Team/README.md:1` |
| 3 | โครงสร้างระดับบนใน README ไม่มีโฟลเดอร์ `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/` | มีโฟลเดอร์นี้จริง (9 ไฟล์) | เอกสาร: `README.md:12` · ความจริง: `จากพี่ฆังถึงฌอน.md:1` (`# จากพี่ฆัง ถึง ฌอน`) |
| 4 | `02-SESSIONS/` ระบุเฉพาะ `opencode.db.snapshot-20261209.db` และอ้างว่าไฟล์เป็นสิทธิ์ `600` | มี `opencode.db.snapshot-20261209.db-shm` และ `-wal` เพิ่ม และทั้งสองเป็นสิทธิ์ **`644` (`-rw-r--r--`)** ไม่ใช่ `600` | เอกสาร: `README.md:52`, `MANIFEST.md:52` (`| สิทธิ์ไฟล์ | \`700\` โฟลเดอร์ / \`600\` ไฟล์ |`), `README.md:122` · ความจริง: `ls -la 02-SESSIONS` แสดง `-rw-r--r-- ... opencode.db.snapshot-20261209.db-shm` และ `-rw-r--r-- ... opencode.db.snapshot-20261209.db-wal` |
| 5 | `MANIFEST.md` mapping ระบุ path ใหม่คือ `BMSuite/00-PRODUCTS/<project>` | `AGENTS.md` ของสินค้ายังประกาศ path เก่า `services/next/00-MAIN-WEB/...` เป็น "path จริง" / แหล่งความจริง license | เอกสาร: `MANIFEST.md:82` · ความจริง: `Micro-Business-Admin/AGENTS.md:18`, `Micro-Business-Hotel/AGENTS.md:13` |

### ข้อสังเกตเพิ่ม (ไม่นับเป็น drift แต่น่าแจ้ง)
- `MANIFEST.md:52` อ้างไฟล์ `600` แต่ `.db-shm/.db-wal` เป็น `644` — แม้ไม่ใช่ไฟล์ env แต่ก็อยู่ในโฟลเดอร์ `02-SESSIONS` ที่เอกสารอ้างสิทธิ์จำกัด (drift #4)
- ข้อ #5 เป็น path ที่ "ผิด" ในไฟล์ภายในสินค้าเอง ไม่ใช่ที่ `BMSuite/README.md` หรือ `MANIFEST.md` (สองไฟล์นั้นย้าย path ถูกแล้ว) — `Micro-Business-Suite/AGENTS.md:56` ยังเขียน `` `../MBSuite.Dev` `` และ `Micro-Business-Suite/AGENTS.md:83` ยังเขียน path `00-MAIN-WEB/Micro-Business-Suite`

---

## 3. หลักฐานอ้างอิง (verbatim + path:line)

ทุกบรรทัดคัดจากไฟล์จริงตรงตัวอักษร:

1. `README.md:1` → `# BMSuite — ศูนย์รวมแหล่งความจริงเดียว (Single Source of Truth)`
2. `README.md:12` → `├── 00-PRODUCTS/     10 โปรเจกต์จริง (git repo เดิม พร้อม .git/history)`
3. `README.md:43` → `| \`MBSUITE-PRESENTATION-MASTER.md\` | ชุดข้อมูลทั้งระบบ + หลักฐาน + Security Evidence Pack (หมวด 13) |`
4. `README.md:44` → `| \`MBSUITE-LAO-CUSTOMER-DECK-15.md\` | Deck 15 สไลด์ Security-First สำหรับลูกค้าลาว |`
5. `README.md:52` → `| \`opencode.db.snapshot-20261209.db\` | snapshot ฐานข้อมูล session ทั้งหมด (163 sessions, ~31.6k messages) — lossless |`
6. `README.md:91` → `> skill ตัวจริงอยู่ที่ \`~/.config/opencode/skills/mbs-system-knowledge/\` — **อัปเดต path เป็น \`BMSuite/00-PRODUCTS\` แล้ว 2026-12-09** (5 ไฟล์) ไม่เหลือการอ้าง \`00-MAIN-WEB\``
7. `README.md:122` → `**สิทธิ์:** โฟลเดอร์ \`700\` · ไฟล์ \`600\` — ตรวจแล้วไม่มีไฟล์ที่ group/other เข้าถึงได้`
8. `MANIFEST.md:13` → `| 1 | \`Micro-Business-Suite\` (Core) | \`github.com/MBSuite/Micro-Business-Suite.git\` | main | \`8da9d0b\` | 1.8G |`
9. `MANIFEST.md:51` → `| Transcript | 123 ไฟล์ \`.md\` ใน \`transcripts/\` |`
10. `MANIFEST.md:52` → `| สิทธิ์ไฟล์ | \`700\` โฟลเดอร์ / \`600\` ไฟล์ |`
11. `MANIFEST.md:64` → `(11 ไฟล์: SKILL.md + INSTALL.md + references/01–09) — **sync แล้วหลังอัปเดต path ใหม่** (เหมือน live 100%)`
12. `MANIFEST.md:82` → `| \`/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Suite\` | \`/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite\` |`
13. `MANIFEST.md:104` → `- \`Micro-Business-Suite/Micro-Business-Suite7app.code-workspace\` — ใช้ \`../Micro-Business-*\` ซึ่งยังชี้ถูกเพราะวางเรียงพี่น้องเหมือนเดิม`
14. `MANIFEST.md:158` → `| ไฟล์ที่สำรอง | 21 (จริง 12 + example 8 + \`env.local.bak\` 1) |`
15. `02-SESSIONS/INDEX-ALL.md:5` → `จำนวนเซสชั่น: **163**`
16. `Developer-Team/README.md:1` → `# Developer-Team (BMSuite) — Workspace สั่งงาน Dev`
17. `01-DOCS/BATTLE-CARD-SECURITY-AND-STANDARDS.md:1` → `# BATTLE CARD — Security & Standards (ฉบับใช้ในห้องประชุม)`
18. `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/จากพี่ฆังถึงฌอน.md:1` → `# จากพี่ฆัง ถึง ฌอน`
19. `00-PRODUCTS/Micro-Business-Suite/package.json:52` → `"next": "^16.4.5",`
20. `00-PRODUCTS/Micro-Business-Suite/package.json:58` → `"react": "^19.3.1",`
21. `00-PRODUCTS/MBSuite.Dev/package.json:10` → `"dev": "vite",`
22. `00-PRODUCTS/MBSuite.Dev/package.json:36` → `"vite": "^8.3.8"`
23. `00-PRODUCTS/Micro-Business-Contracts/package.json:2` → `"name": "@mbs/contracts",`
24. `00-PRODUCTS/Micro-Business-FNB/package.json:25` → `"next": "16.4.6",`
25. `00-PRODUCTS/Micro-Business-FNB/package.json:28` → `"prisma": "7.10.1",`
26. `00-PRODUCTS/Micro-Business-Admin/package.json:4` → `"description": "Internal control panel for MBSuite (used in-house, not sold)",`
27. `00-PRODUCTS/Micro-Business-Admin/AGENTS.md:18` → `- path จริง: \`/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Admin\``
28. `00-PRODUCTS/Micro-Business-Hotel/AGENTS.md:13` → `- แหล่งความจริงเดียว: \`/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Suite/docs/LICENSE_STANDARD.md\``

---

## 4. Unknown / ไม่พบข้อมูล

- **ไม่พบข้อมูล**: ไม่พบการอ้างถึง `Developer-Team/` หรือ `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/` ใน `README.md` หรือ `MANIFEST.md` เลย (นี่คือ drift #2/#3)
- **ตรวจไม่ได้ (ต้องเปิด 05-SECRETS ซึ่งห้ามในงานนี้)**: `README.md:17` เขียนว่ามี `archive เข้ารหัส` แต่ `MANIFEST.md:167` บอกว่ายังต้องสร้าง archive ไปเก็บนอกเครื่อง — จึงยืนยันไม่ได้ว่ามี archive เข้ารหัสอยู่จริงหรือไม่ ระบุเป็น "ต้องตรวจโดยพี่ฆัง/ฌอน"
- **ตรวจไม่ได้**: จำนวน session/message จริงใน `opencode.db.snapshot-20261209.db` (295 MB) — ผมอ่านจาก `INDEX-ALL.md:5` (163) และ `README.md:52` เท่านั้น ไม่ได้เปิด DB เพื่อกันการเขียน `-shm/-wal`
- **ตรวจไม่ได้**: ขนาดโฟลเดอร์ (เช่น `1.8G`, `2.0G`) ใน `MANIFEST.md:13-22` และ remote URL จริงของแต่ละ repo (ผมตรวจ HEAD/branch เท่านั้น) — ไม่ได้รัน `du` หรือ `git remote -v`
- **ไม่พบในโปรเจกต์**: ไม่พบเอกสารใดที่ระบุสิทธิ์ไฟล์ (`600`/อื่น ๆ) ของ `-shm/-wal` ของ snapshot ไว้เลย

---

## 5. ข้อจำกัดของฉัน (ตอบตรง ๆ)

สิ่งที่ **ทำไม่ได้/ไม่ได้ทำ** ในงานนี้:

1. **ไม่ได้เปิด `05-SECRETS/` หรือ `.env` ที่มีค่าจริง** — ตามกติกาเหล็ก ห้ามแต่งและห้ามคัดลอกค่า secret จึงตรวจว่าสำเนา env/checksum/archive ครบหรือไม่ไม่ได้
2. **ไม่ได้รัน build / install / migrate / git commit / deploy** ใด ๆ — งานนี้ read-only ตาม task card
3. **ไม่ได้แก้หรือสร้างไฟล์อื่นนอกจากรายงานนี้** — เขียนเฉพาะ `Developer-Team/reports/TASK-EVAL-001-subq-savant.md`
4. **ไม่ได้เปิด 295 MB session DB** เพื่อนับ session/message จริง (กันการเปลี่ยน `-shm/-wal` ของ snapshot)
5. **ไม่ได้ตรวจ production / Vercel deployment / live DB** และไม่ได้คลิกตรวจ UX ใน browser (ไม่ใช่งาน UX และไม่มีสิทธิ์ภายนอกในงานนี้)
6. **ไม่ได้รันคำสั่ง `"พี่ฆังสั่ง"` / TOTP** เพราะงานนี้ไม่มีการกระทำที่มีผลภายนอกหรือทำลายระบบ
7. ผมยืนยันได้เฉพาะสิ่งที่ `read`/`grep`/`ls`/`git rev-parse` แบบอ่านอย่างเดียวเห็นจริงในดิสก์ — ข้อความใน docs ที่อ้างว่าอะไร "เคยทำ" แต่ตรวจไม่ได้ จะถูกจัดไว้ในข้อ 4 ไม่เดาแทน
