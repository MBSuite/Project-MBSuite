---
name: mbs-system-knowledge
description: ความรู้ทั้งระบบ MBSuite (Core + 6 modules + Contracts + micro-admin) — ใช้เมื่อต้องทำงานกับโปรเจกต์ใดใน /home/neon13/workspace/services/next/BMSuite/00-PRODUCTS, ก่อนแตะ auth/license/DB/migration, หรือเมื่อต้องฟื้นความจำหลัง context หมด อ่านพร้อม references/ เพื่อเป็นผู้เชี่ยวชาญทั้งระบบก่อนลงมือ
---

# MBS System Knowledge — สมองร่วมของทั้งระบบ

> **ฐานข้อมูลความรู้ที่อนุมัติแล้ว 2026-11-21** · เก็บไว้เพื่อป้องกันความคลาดเคลื่อนและฟื้นความจำเมื่อ context หมด
> ร่างโดย: ฌอน (Plan mode) · เจ้าของ: พี่ฆัง
> **กฎเหล็ก: เอกสารนี้เป็น "ดัชนี + สิ่งที่ต้องจำให้ขึ้นใจ" รายละเอียดอยู่ใน `references/` — ถ้าขัดกับ canonical source จริง ให้เชื่อ canonical source + ตรวจโค้ด/DB จริงเสมอ (Zero Guessing)**
> **📛 RENAME 2026-11-21 (อ่านก่อน):** คำว่า `micro-admin` / `Micro-Admin-MBSuite` ในเอกสารนี้
> คือแอปเดียวกับ **Micro-Business-Admin** — path ใหม่
> `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Admin`
> (package `micro-business-admin`) · **ใช้เองภายใน ไม่ได้ขาย** (ศูนย์ควบคุม shops/users/signin/license
> ของโปรเจกต์ที่เหลือ) — ให้แปลคำว่า "micro-admin" ใน `references/` เป็นชื่อใหม่นี้เสมอ

---

## 1. เมื่อไหร่ต้องโหลด skill นี้

- ก่อนแก้โค้ด/license/auth/DB/migration ใน **repo ใดก็ตาม** ใต้ `BMSuite/00-PRODUCTS`
- ก่อนตัดสินใจว่าจะแตะ repo อื่นนอกเหนือจากที่พี่ฆังอนุญาต
- เมื่อเริ่ม session ใหม่หลัง context หมด / ต้องทำงานต่อจากแผนเดิม
- เมื่อมีคำถามว่า "ใครเป็นเจ้าของตาราง/endpoint นี้", "standard ไหนเป็นแหล่งความจริง", "ทำไมห้ามทำแบบนี้"

---

## 2. สิ่งที่ต้องจำให้ขึ้นใจ (อ่านบรรทัดนี้ก่อนแตะอะไรก็ตาม)

| # | Invariant | เหตุผล |
|---|---|---|
| C1 | **มี Core เดียว** = `Micro-Business-Suite`; 6 module standalone + Contracts package + micro-admin | Core เป็น Accounting Hub ไม่ใช่ runtime dependency ของ module |
| C2 | **ไม่มี SSO** — ทุกแอปล็อกอินเอง out session เอง; `core_user_id` เป็นข้อมูล dead | `AUTH_RULES.md` §4 / `DECISIONS.md` 2026-11-09 |
| C3 | **ห้าม `middleware.ts`** — ใช้ `proxy.ts` + `jose` + cookie `session-token` (Core/micro-admin) | `AUTH_RULES.md`; micro-admin เปลี่ยนแล้ว 2026-11-21 (`middleware.ts` ถูกลบ) |
| C4 | **ห้าม cross-database** — module ส่ง finance event ผ่าน authenticated Bridge `/api/bridge/sync` เท่านั้น | Core `AGENTS.md:17`, `LICENSE_STANDARD.md` N7 |
| C5 | **License logic อยู่ที่ Core เท่านั้น** (`lib/license.ts`) — ห้าม copy ไป repo อื่น | `LICENSE_STANDARD.md` N1 (Authoritative) |
| C6 | **Production DB = Neon `ep-delicate-base-b31rx7ol`** (ap-southeast-1) — ตรวจซ้ำก่อน write ทุกครั้ง | `DECISIONS.md` Gate 3 ตรวจจาก live 2026-11-21 |
| C7 | **ห้าม push / deploy / login Vercel / แก้ prod DB** โดยไม่มีอนุมัติจากพี่ฆัง | Global AGENTS.md + Core AGENTS.md:72 + N10 |
| C8 | **ห้ามแตะ 8 repo หลัก** ในงาน micro-admin (อ่าน/study ได้) — ถ้าจำเป็นต้องแจ้ง + เขียนเอกสารผลกระทบ + รออนุมัติ | คำสั่งพี่ฆัง 2026-11-21 |
| C9 | **Role ต้อง lowercase** `superadmin`/`admin`/`user`; privilege จาก `users.role` ไม่ใช่ group 1 | `CORE_RULES.md:10,311` |
| C10 | **`backup.sql` เป็น snapshot เก่า** — อย่าเชื่อเป็น schema live; ต้อง `SELECT ... information_schema` ก่อน | พบ discrepancy (ดู `references/05-database.md`) |
| C11 | **Kiro = UI, OpenCode = backend** ใน多数 repo; **Service repo = OpenCode ทั้ง UI+backend** (owner 2026-11-21) | แต่ละ repo AGENTS.md |
| C12 | **Anti-Drift**: แก้โค้ดแล้วต้องอัปเดต docs ให้ตรง 100% ก่อนสรุป + ตรวจ `git diff` | Global AGENTS.md + workspace AGENTS.md |

---

## 3. แผนที่ reference (โหลดตามงาน)

| ไฟล์ | ใช้เมื่อ |
|---|---|
| `references/01-system-map.md` | ต้องรู้ว่า repo ไหนทำอะไร / URL / ใครเป็นเจ้าของ / baseline 8 repo |
| `references/02-canonical-sources.md` | ต้องตัดสินว่าเอกสารไหน_authoritative_ / ลำดับความสำคัญ / path แน่นอน |
| `references/03-auth-contract.md` | แตะ login/logout/session/proxy/JWT/2FA/role guard |
| `references/04-license-standard.md` | แตะ license/tier/key/companies/Bridge/endpoint เกี่ยวข้อง |
| `references/05-database.md` | แตะ schema/query/migration/table prefix/migrator role/TLS |
| `references/06-guardrails.md` | ก่อนจะทำอะไรที่เสี่ยง / ถามว่าอะไรทำได้ทันที vs ต้องอนุมัติ |
| `references/07-micro-admin.md` | งานปัจจุบัน (micro-admin hardening) — root cause, decisions, plan |
| `references/08-verification-playbook.md` | ท้ายงาน — ตรวจความจริง, baseline 8 repo, DoD, คำสั่งที่ใช้ได้ |
| `references/09-data-dictionary.md` | **คำจำกัดความตาราง/คอลัมน์ + รหัสร้าน vs Company ID** — ต้องอ่านก่อนเพิ่ม col/ตีความข้อมูล |
| `INSTALL.md` | ตอน switch build mode — วิธี install skill นี้เข้าระบบจริง |

---

## 4. Fresh-session recovery checklist (ทำ 5 นาทีแรกของ session ใหม่)

```bash
# 1) ยืนยันตัวตน/ที่อยู่/branch ของทุก repo (ห้ามเดา)
base=/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS
for r in Micro-Business-Suite Micro-Business-Contracts Micro-Business-FNB \
  Micro-Business-Hotel Micro-Business-Pharmacy Micro-Business-Rental \
  Micro-Business-Retail Micro-Business-Service Micro-Business-Admin; do
  echo "=== $r ==="; git -C "$base/$r" status --short | head -10
  git -C "$base/$r" log -1 --format='%h %ad %s' --date=short
done

# 2) อ่าน canonical sources ใหม่ (absolute path — ห้ามอ้างความจำ)
#    → references/02-canonical-sources.md

# 3) ตรวจ target ของ DB ก่อน write ใด ๆ (read-only)
#    → references/08-verification-playbook.md

# 4) โหลด plan ปัจจุบัน
cat /home/neon13/.opencode/plan/micro-admin-security-hardening.md
```

**ห้าม** เริ่มแก้โค้ดก่อนครบ 4 ขั้นตอนนี้

---

## 5. Installation note (✅ ติดตั้งแล้ว 2026-11-21)

ชุดนี้ install ที่ `~/.config/opencode/skills/mbs-system-knowledge/` แล้ว (ครอบ 9 repo)
ต้นฉบับ/backup อยู่ที่ `/home/neon13/.opencode/plan/skills/mbs-system-knowledge/` — **สองชุดต้องตรงกันเสมอ**
ตอน switch agent/fresh session ไม่ต้อง install ซ้ำ แค่โหลด skill นี้

---

## 6. สถานะ ณ 2026-11-22 (อัปเดตจากงานจริง)

- ✅ **Favicon MBA**: ใช้ `public/favicon.png` ผ่าน `app/layout.tsx` metadata.icons (ลบ `app/favicon.ico` ที่ทับ)
- ✅ **Users col รหัสร้าน (แก้ถูกต้องแล้ว)**: แสดงรหัสร้านจริงจาก `mbs_*_shops.code` เช่น `FNB: RLB9FBC` ผ่าน `lib/shop-codes.ts` + `app/api/admin/users/route.ts`; **ห้ามใช้ `#company_id` เป็นรหัสร้าน**
- ⚠️ **Lesson learned**: เคยตีความผิดว่า company_id = รหัสร้าน — ผิด 100%. รหัสร้าน = `mbs_*_shops.code`; Company ID = `companies.id/users.company_id`.
- ✅ **FNB prod DB ยืนยันล่าสุด (2026-11-25)**: prod มี 17 FNB migrations ถึง `mbs_fnb_add_order_queue_number` (เพิ่ม 2 ตัวหลังตรวจรอบก่อน: `mbs_fnb_add_shop_type`, `mbs_fnb_add_order_queue_number`), 17 ตาราง `mbs_fnb_*`, owner `mbs_fnb_migrator`, `mbs_fnb_app` มี DML ครบ. เห็น `shops.shop_type` (enum `rice,coffee`) และ `orders.queue_number` + index `mbs_fnb_orders_queue_idx`. ดู `references/09-data-dictionary.md`.
- ⚠️ **Drift ที่ต้องจับตา**: repo FNB มี migration `mbs_fnb_add_waiter_role` แต่ prod ยังไม่ apply และ `mbs_fnb_role` ยังไม่มี `waiter`. อย่า deploy โค้ดที่พึ่ง waiter ก่อน apply+GRANT ตาม runbook.
- ยังไม่ commit/push/deploy; ห้าม push/login Vercel/แก้ prod DB โดยไม่มีอนุมัติ

## 7. สถานะ ณ 2026-11-21 (หลัง hardening)

- ✅ **micro-admin ผ่านรอบ hardening แล้ว** (แก้ทับบน working tree เดิมที่พี่ฆังอนุมัติ "ทับได้เลย") — **ยังไม่ commit, ไม่ push**
- แหล่งความจริงล่าสุด: `docs/SECURITY-HARDENING-2026-11-21.md` ใน repo micro-admin (`references/07-micro-admin.md` มี historical record อยู่ด้านล่าง)
- ตรวจผ่าน: `pnpm run typecheck` · `pnpm run lint` (0 error) · `pnpm test` (10/10) · `pnpm run build`
- ทดสอบ browser จริงแล้ว: `/login` ฟอร์มทำงานจริง, `/admin` redirect login, console สะอาด
- ✅ **Login จริงกับ Neon ผ่านแล้ว (20:26):** credential ใน `.env` บรรทัด 202–203 (`USER_ADMIN`/`PASS_ADMIN` — ห้าม commit), เข้า `/admin` Dashboard/sidebar/Logout ได้, `GET /api/admin/users` คืนข้อมูลจริง ✅
- ⚠️ CSP: `unsafe-eval` เฉพาะ dev เท่านั้น (React dev ต้องการ eval) — production ห้ามเด็ดขาด; มี regression test กันอยู่
- dev server เดิมรันที่ `localhost:3000` — อย่า start ซ้ำ
- Decision ที่ implement จริง: **License write ระงับ (501)**, **`middleware.ts`→`proxy.ts`**, **Core groups/session จริง**, **ไม่แตะ 8 repo**
- 8 repo อื่นตรง baseline P0.5 (Core + Pharmacy มี uncommitted เดิม — อ่านอย่างเดียว ห้ามแตะ)
- Open items ที่เหลือ: 2FA ใน micro-admin, `PRODUCT_MODE` บน Vercel (พี่ฆังตรวจเอง), group/module ของ user ทั่วไปยังไม่มีใน Core → 403, Core docs อ้าง PRD 4 จุด (ห้ามเปลี่ยนความหมาย)
- **ห้าม** push / deploy / login Vercel / DDL-DML บน Neon / commit จนกว่าพี่ฆังสั่ง
