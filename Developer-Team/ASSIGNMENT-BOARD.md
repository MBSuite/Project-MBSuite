# ASSIGNMENT BOARD — Developer Team (สถานะปัจจุบัน)

- อัปเดตโดย: ฌอน
- อัปเดต: 2026-12-16 (ตรวจโค้ดจริงเทียบเอกสาร — ดู `dev-queue/STATUS-2026-12-14.md` ภาคผนวก 16/12)
- สถานะรวม: **คิวเก่าถูก archive แล้ว** (2026-12-14) · task card ปัจจุบันใน `tasks/`: `MCP-P0-POC-ADMIN-ROLLDICE.md` (implement แล้ว รอรีวิวอิสระ)

## กติกา (ยังบังคับ)
- ห้าม push/deploy/login Vercel/แตะ prod DB/แตะ secrets โดยพลการ (TOTP สำหรับงานทำลายระบบ)
- ทำเฉพาะ task card ที่อนุมัติ; ถ้าโควต้าใกล้หมดส่ง Handoff Packet 3 บรรทัด (commit ล่าสุด / งานที่เหลือ / คำสั่งตรวจรับ)
- Track A (Core) ทำทีละงาน; Track B (UI) ทำขนานได้
- DoD: โค้ด + ตรวจจริง + อัปเดตเอกสารครบ
- **ระดับการตรวจ (พี่ฆังสั่ง 16/12):** งานตรวจทั่วไป/งานเอกสาร (เช่น ตรวจงาน Iceman) → SubQ ตรวจเองได้ ; **งานซับซ้อนหรือเสี่ยง** (security, prod/DB, E2E, license) → ส่ง **ธาร** (security) + **อัล** (audit/review) ก่อนปิดงาน
- **กฎ commit ก่อนส่งงาน (พี่ฆังสั่ง 16/12/2569 — บังคับ):** ก่อนส่งงาน/สรุปงานทุกครั้งต้อง `git commit` ในเครื่องให้เรียบร้อยก่อน (งานโค้ด → repo ของโปรเจกต์นั้น; งานเอกสาร BMSuite → repo `BMSuite` root ที่ตั้ง 16/12) แล้วรายงาน commit hash ในสรุป — `git push`/deploy ยังต้อง TOTP ตามกฎเดิม ห้ามถือว่า commit = push

## งานปัจจุบัน (active)
| งาน | เจ้าของ | สถานะ | อ้างอิง |
|---|---|---|---|
| MCP Phase 0.1 Discovery (Admin) | ฌอน (Opencode, read-only) | **เสร็จแล้ว** | `Developer-Team/reports/DISCOVERY-MCP-P0-Admin.md` |
| MCP Phase 0 มติประชุม (auth/proxy/pnpm/scope) | ฌอน/อัล/Kiro/ธาร | **พี่ฆังยืนยันแล้ว (2026-12-14)** | `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/discuss.md`, `.../2026-12-14-แผน-MBS-MCP-Server-รวมฉบับ.md` |
| MCP-P0-POC-ADMIN-ROLLDICE task card (Step 0.2-0.4) | ฌอน draft / ฌอน+อัลรีวิว | **Implement แล้ว (POC) — DoD ผ่านครบ; รีวิวอิสระปิดแล้ว 16/12 (อัลผ่าน · ธารไม่พบประเด็นใน POC)** | `Developer-Team/tasks/MCP-P0-POC-ADMIN-ROLLDICE.md`, `Developer-Team/reports/MCP-P0-POC-ADMIN-ROLLDICE.md` |
| MCP POC — รีวิวอิสระ (auth/guard/CSRF + security) | **อัล** (ระบบ/guard) + **ธาร** (security read-only) | **รีวิวอิสระครบและปิดแล้ว 16/12**: อัลผ่าน (POST-only, envelope validate, `withMcpAuth`/TOTP/CSRF, เทสต์ 58/58) · ธารตรวจ security แล้วไม่พบประเด็นใน POC `roll_dice` (finding เดียวอยู่ Phase 1.3) | task card `MCP-P0-POC-ADMIN-ROLLDICE.md` (Independent review) + report + commits `c7cfbb7` / `7e03453` / `0b35786` |
| MCP Phase 1 read-only admin tools (Step 1.2) | Flint (OpenCode) | **รีวิวแล้ว: อัลผ่าน 5/5 · ธารพบ MEDIUM 1 ข้อ → แก้แล้ว `171fde2` → รีเทสยืนยัน FIXED (2026-12-14)** | `Developer-Team/reports/MCP-P1-ADMIN-TOOLS.md`, commits `350f69b` / `171fde2` |
| MCP Phase 1.3 mutation admin tools (create/update) | Flint (OpenCode) | **CLOSED (2026-12-16)** — อัล ACCEPTED · ธารรีเทส: ไม่พบช่องโหว่เพิ่ม ยืนยันปิด role escalation ครบ MCP+REST · live E2E HTTP หลัง fix 9/9 ผ่าน (disposable DB, ล้างแล้ว) · typecheck/lint/test 58/58 ✓ ที่ `cc94e2a` · เหลือ push+deploy โดยพี่ฆัง (TOTP) และตรวจ deployed ตรง HEAD | `Developer-Team/reports/MCP-P1.3-MUTATION-ADMIN-TOOLS.md` §8, commits `a915310` → `cc94e2a` |
| G0-3 forced-state/E2E quota ที่ยังไม่ปิด | ชุด 1/2 ตาม roster | **ค้างก้อนรวม (แยกชัด):** Case 1 (expired/invalid) + Case 3 (quota full) local automation ปิดแล้ว 6/6 โมดูล+Core ตั้งแต่ 14/12; ยังเปิด = deployed confirm (คลิกจริง) + Case 2 load-failure automation + Core flow อื่นนอก staff/users — F-01 Rental ปิดแล้ว (normal path deployed PASS 16/12 + load-failure PASS local; deployed load-failure ไม่ทดสอบโดยปลอดภัย) | `Developer-Team/dev-queue/PLAN-2026-12-13.md`, `dev-queue/g0-4/FORCED-STATE-RUNBOOK.md` |
| G0-4 Playwright E2E/forced-state เต็ม | ชุด 1/2 ตาม roster | **ค้าง** — ตรวจโค้ด 16/12: scripts/evidence ครบใน `dev-queue/g0-4/` (28 PNG); load-failure automation เต็ม + flows นอก `/staff/users` ยังค้าง | `Developer-Team/dev-queue/PLAN-2026-12-13.md`, `dev-queue/g0-4/` |
| Kiro INTL Offline (Phase 1 F&B PoC ต่อ) | **ธาร** | **Track B code เสร็จใน local แล้ว 16/12** (Core `60cac23`, FNB `a48dd4d`): mTLS gateway proof, pull-queue lease/ack, token rotate/confirm/revoke, emits recipes/settings/order-create/transfer · **T-03 ยัง NO EVIDENCE** — ยังไม่ทดสอบ pilot จริง (WAN cut, restart/power-loss, conflict), ไม่มี cert/branch จริง, ไม่มี deployed E2E · domain-apply ยังเฉพาะ `order.paid` | `dev-queue/PLAN-2026-12-13.md`, `dev-queue/2026-12-13-PLAN-KIRO-Offline-Backup-Mode.md`, `OFFLINE-PILOT-ACCEPTANCE-TEST.md` |

## ที่เก็บหลักฐาน/ประวัติ (ห้ามอ่านซ้ำเป็นงานค้าง)
- Archive รอบเก่า: `Developer-Team/_archive/2026-12-10_12-legacy/`
- Dev queue (source of truth งานค้างเทคนิค): `Developer-Team/dev-queue/PLAN-2026-12-13.md`
- สถานะ dev queue ล่าสุด: `Developer-Team/dev-queue/STATUS-2026-12-14.md`
