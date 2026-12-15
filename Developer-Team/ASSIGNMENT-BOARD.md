# ASSIGNMENT BOARD — Developer Team (สถานะปัจจุบัน)

- อัปเดตโดย: ฌอน
- อัปเดต: 2026-12-16 (ตรวจโค้ดจริงเทียบเอกสาร — ดู `dev-queue/STATUS-2026-12-14.md` ภาคผนวก 16/12)
- สถานะรวม: **คิวเก่าถูก archive แล้ว** (2026-12-14) · task card ปัจจุบันใน `tasks/`: `MCP-P0-POC-ADMIN-ROLLDICE.md` (implement แล้ว รอรีวิวอิสระ)

## กติกา (ยังบังคับ)
- ห้าม push/deploy/login Vercel/แตะ prod DB/แตะ secrets โดยพลการ (TOTP สำหรับงานทำลายระบบ)
- ทำเฉพาะ task card ที่อนุมัติ; ถ้าโควต้าใกล้หมดส่ง Handoff Packet 3 บรรทัด (commit ล่าสุด / งานที่เหลือ / คำสั่งตรวจรับ)
- Track A (Core) ทำทีละงาน; Track B (UI) ทำขนานได้
- DoD: โค้ด + ตรวจจริง + อัปเดตเอกสารครบ
- **กฎ commit ก่อนส่งงาน (พี่ฆังสั่ง 16/12/2569 — บังคับ):** ก่อนส่งงาน/สรุปงานทุกครั้งต้อง `git commit` ในเครื่องให้เรียบร้อยก่อน (งานโค้ด → repo ของโปรเจกต์นั้น; งานเอกสาร BMSuite → repo `BMSuite` root ที่ตั้ง 16/12) แล้วรายงาน commit hash ในสรุป — `git push`/deploy ยังต้อง TOTP ตามกฎเดิม ห้ามถือว่า commit = push

## งานปัจจุบัน (active)
| งาน | เจ้าของ | สถานะ | อ้างอิง |
|---|---|---|---|
| MCP Phase 0.1 Discovery (Admin) | ฌอน (Opencode, read-only) | **เสร็จแล้ว** | `Developer-Team/reports/DISCOVERY-MCP-P0-Admin.md` |
| MCP Phase 0 มติประชุม (auth/proxy/pnpm/scope) | ฌอน/อัล/Kiro/ธาร | **พี่ฆังยืนยันแล้ว (2026-12-14)** | `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/discuss.md`, `.../2026-12-14-แผน-MBS-MCP-Server-รวมฉบับ.md` |
| MCP-P0-POC-ADMIN-ROLLDICE task card (Step 0.2-0.4) | ฌอน draft / ฌอน+อัลรีวิว | **Implement แล้ว (POC) — DoD ผ่านครบ; รับตรวจรับ (self-review ของ Flint 2026-12-14; รอ confirmation จาก Antigravity/Copilot)** | `Developer-Team/tasks/MCP-P0-POC-ADMIN-ROLLDICE.md`, `Developer-Team/reports/MCP-P0-POC-ADMIN-ROLLDICE.md` |
| MCP POC — รีวิวอิสระ (auth/guard/CSRF + security) | **อัล** (ระบบ/guard) + **ธาร** (security read-only) | **รีวิวอิสระครบและปิดแล้ว 16/12**: อัลผ่าน (POST-only, envelope validate, `withMcpAuth`/TOTP/CSRF, เทสต์ 58/58) · ธารตรวจ security แล้วไม่พบประเด็นใน POC `roll_dice` (finding เดียวอยู่ Phase 1.3) | task card `MCP-P0-POC-ADMIN-ROLLDICE.md` (Independent review) + report + commits `c7cfbb7` / `7e03453` / `0b35786` |
| MCP Phase 1 read-only admin tools (Step 1.2) | Flint (OpenCode) | **รีวิวแล้ว: อัลผ่าน 5/5 · ธารพบ MEDIUM 1 ข้อ → แก้แล้ว `171fde2` → รีเทสยืนยัน FIXED (2026-12-14)** | `Developer-Team/reports/MCP-P1-ADMIN-TOOLS.md`, commits `350f69b` / `171fde2` |
| MCP Phase 1.3 mutation admin tools (create/update) | Flint (OpenCode) | **FIXED (รอรีเทสยืนยันโดยธาร)** — รีวิว 16/12: อัลผ่านเบื้องต้น · ธารพบ 🟠 HIGH (non-superadmin ตั้ง role `admin` ได้ที่ `53c43b4`/origin) → แก้แล้ว `cc94e2a` (MCP+REST, local ahead origin 1 ยังไม่ push) · ฌอนตรวจซ้ำ typecheck/lint/test 58/58 ✓ · **ห้าม push/deploy จนธารยืนยัน + live E2E HTTP รอบใหม่ (push ต้อง TOTP)** | `Developer-Team/reports/MCP-P1.3-MUTATION-ADMIN-TOOLS.md` §8, commits `a915310` → `cc94e2a` |
| G0-3 forced-state/E2E quota ที่ยังไม่ปิด | ชุด 1/2 ตาม roster | **ค้าง (ดู PLAN)** — ตรวจโค้ด 16/12: `assertCompanyQuota` อยู่ 24 route files + `lib/company-gate.ts`; F-01 deployed confirm ยังค้าง | `Developer-Team/dev-queue/PLAN-2026-12-13.md` |
| G0-4 Playwright E2E/forced-state เต็ม | ชุด 1/2 ตาม roster | **ค้าง** — ตรวจโค้ด 16/12: scripts/evidence ครบใน `dev-queue/g0-4/` (28 PNG); load-failure automation เต็ม + flows นอก `/staff/users` ยังค้าง | `Developer-Team/dev-queue/PLAN-2026-12-13.md`, `dev-queue/g0-4/` |
| Kiro INTL Offline (Phase 1 F&B PoC ต่อ) | ชุด 1/2 ตาม roster | **PoC draft ค้าง** | `dev-queue/PLAN-2026-12-13.md`, `dev-queue/2026-12-13-PLAN-KIRO-Offline-Backup-Mode.md` |

## ที่เก็บหลักฐาน/ประวัติ (ห้ามอ่านซ้ำเป็นงานค้าง)
- Archive รอบเก่า: `Developer-Team/_archive/2026-12-10_12-legacy/`
- Dev queue (source of truth งานค้างเทคนิค): `Developer-Team/dev-queue/PLAN-2026-12-13.md`
- สถานะ dev queue ล่าสุด: `Developer-Team/dev-queue/STATUS-2026-12-14.md`
