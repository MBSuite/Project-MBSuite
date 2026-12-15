# Evidence Plan & Log (Genesis Handoff)

> อัปเดต: 2026-12-15  
> เป้าหมาย: ทำให้ทุกข้ออ้างเรื่อง “พร้อมขาย/พร้อมส่งมอบ” มีหลักฐานตรวจย้อนกลับได้  
> กติกา: ไม่แตะ prod DB / ไม่ deploy / ไม่ push / ไม่ login Vercel / ไม่เปิด secret

## ป้ายระดับหลักฐาน
- `LOCAL/MOCK` = รันในเครื่อง, disposable DB/mock, ไม่ใช่ production
- `DEPLOYED READ-ONLY` = ตรวจระบบ deploy แบบไม่แก้ข้อมูล
- `PRODUCTION VERIFIED` = ตรวจ production พร้อมหลักฐานและการอนุมัติ
- `NO EVIDENCE` = ยังไม่รัน/ไม่มีหลักฐาน
- `BLOCKED` = รันไม่ได้เพราะต้องใช้สิทธิ์/secret/prod/การตัดสินใจ

## A) ผลที่รันสดวันนี้ (2026-12-15)

| เวลา (โดยประมาณ) | รายการ | คำสั่ง | สภาพแวดล้อม | ผล | ระดับ | หลักฐาน/หมายเหตุ |
|---|---|---|---|---|---|---|
| 2026-12-15 | Contracts schema validation | `cd 00-PRODUCTS/Micro-Business-Contracts && npm run validate` | local machine, no DB/prod | PASS (`ผ่าน 22 / ล้มเหลว 0`) | LOCAL/MOCK | output เก็บใน chat log; log เดิมมีที่ `04-ARTIFACTS/logs-2026-12/contracts-validate.log` |
| 2026-12-15 | Contracts test script | `cd 00-PRODUCTS/Micro-Business-Contracts && npm test` | local machine, no DB/prod | PASS (`ผ่าน 22 / ล้มเหลว 0`) | LOCAL/MOCK | script เดียวกับ validate ใน repo นี้ |
| 2026-12-15 | Admin unit/integration-local tests | `cd 00-PRODUCTS/Micro-Business-Admin && pnpm test` | local machine, `node --import tsx --test tests/*.mts` | PASS (`tests 58, pass 58, fail 0`) | LOCAL/MOCK | ครอบ env guard, mcp/admin tools schemas/parsers, auth/CSRF/permission guards ตามชุด test ของ repo; ไม่ใช่ E2E production |
| 2026-12-15 | Admin typecheck | `cd 00-PRODUCTS/Micro-Business-Admin && pnpm typecheck` | local machine | PASS | LOCAL/MOCK | `tsc --noEmit` |
| 2026-12-15 | Admin lint | `cd 00-PRODUCTS/Micro-Business-Admin && pnpm lint` | local machine | PASS | LOCAL/MOCK | `eslint` ไม่มี error |
| 2026-12-15 | Admin build | `cd 00-PRODUCTS/Micro-Business-Admin && pnpm build` | local machine | PASS | LOCAL/MOCK | Next.js 16.4.6 build สำเร็จ; มี dynamic API routes ตามปกติ |
| 2026-12-15 | MBSuite.Dev lint | `cd 00-PRODUCTS/MBSuite.Dev && pnpm lint` | local machine | PASS | LOCAL/MOCK | `oxlint` |
| 2026-12-15 | MBSuite.Dev build | `cd 00-PRODUCTS/MBSuite.Dev && pnpm build` | local machine | PASS | LOCAL/MOCK | `tsc -b && vite build` สำเร็จ |
| 2026-12-15 | Retail typecheck | `cd 00-PRODUCTS/Micro-Business-Retail && pnpm typecheck` | local machine | PASS | LOCAL/MOCK | `tsc --noEmit` |
| 2026-12-15 | Retail lint | `cd 00-PRODUCTS/Micro-Business-Retail && pnpm lint` | local machine | PASS (0 errors, 6 warnings) | LOCAL/MOCK | warnings: unused vars + prisma.config unused import |
| 2026-12-15 | Service typecheck | `cd 00-PRODUCTS/Micro-Business-Service && pnpm typecheck` | local machine | PASS | LOCAL/MOCK | `tsc --noEmit` |
| 2026-12-15 | Service lint | `cd 00-PRODUCTS/Micro-Business-Service && pnpm lint` | local machine | PASS (0 errors, 5 warnings) | LOCAL/MOCK | warnings: next/image + unused vars |
| 2026-12-15 | FNB typecheck | `cd 00-PRODUCTS/Micro-Business-FNB && pnpm typecheck` | local machine | PASS | LOCAL/MOCK | `tsc --noEmit` |
| 2026-12-15 | FNB lint | `cd 00-PRODUCTS/Micro-Business-FNB && pnpm lint` | local machine | PASS (0 errors, 3 warnings) | LOCAL/MOCK | warnings: next/image |
| 2026-12-15 | Hotel typecheck | `cd 00-PRODUCTS/Micro-Business-Hotel && pnpm typecheck` | local machine | PASS | LOCAL/MOCK | `tsc --noEmit` |
| 2026-12-15 | Hotel lint | `cd 00-PRODUCTS/Micro-Business-Hotel && pnpm lint` | local machine | PASS (0 errors, 3 warnings) | LOCAL/MOCK | warnings: unused vars |
| 2026-12-15 | Rental typecheck | `cd 00-PRODUCTS/Micro-Business-Rental && pnpm typecheck` | local machine | PASS | LOCAL/MOCK | `tsc --noEmit` |
| 2026-12-15 | Rental lint | `cd 00-PRODUCTS/Micro-Business-Rental && pnpm lint` | local machine | PASS (0 errors, 0 warnings) | LOCAL/MOCK | eslint clean |
| 2026-12-15 | Pharmacy typecheck | `cd 00-PRODUCTS/Micro-Business-Pharmacy && pnpm typecheck` | local machine | PASS | LOCAL/MOCK | `tsc --noEmit` |
| 2026-12-15 | Pharmacy lint | `cd 00-PRODUCTS/Micro-Business-Pharmacy && pnpm lint` | local machine | PASS (0 errors, 5 warnings) | LOCAL/MOCK | warnings: next/image + unused vars ใน seed script |
| 2026-12-15 | Core typecheck | `cd 00-PRODUCTS/Micro-Business-Suite && pnpm typecheck` | local machine | PASS | LOCAL/MOCK | `tsc --noEmit` |
| 2026-12-15 | Core lint | `cd 00-PRODUCTS/Micro-Business-Suite && pnpm lint` | local machine | PASS (0 errors, 331 warnings) | LOCAL/MOCK | ไม่มี error แต่ warning เยอะมาก; ยังไม่ใช่ clean quality gate |
| 2026-12-15 | Workspace evidence inventory | อ่านไฟล์ handoff/discuss/g0-4/contracts report | local filesystem read-only | COMPLETE | LOCAL/MOCK | ใช้ประกอบเอกสาร data room |
| 2026-12-15 19:46 | Core DB-safe tests | `cd 00-PRODUCTS/Micro-Business-Suite && npm test` | local machine, `DATABASE_URL=postgresql://test:test@127.0.0.1:1/test` (พอร์ต 1 ไม่มี DB จริง) | PASS — `node --test`: 84 pass/0 fail (104 tests), `tsx --test`: 53 pass/0 fail | LOCAL/MOCK | log: `offline-check-logs/core-test-20261215.log`; **ไม่รวม `test:integration`** |
| 2026-12-15 19:47 | Build สด 10 repo | `pnpm build` ต่อ repo ใน `00-PRODUCTS/` | local machine, timeout 240s/repo | **9 PASS**, Contracts `FAIL(1)` = `Command "build" not found` (ไม่มีสคริปต์ build — ปกติ ไม่ใช่ defect) | LOCAL/MOCK | `offline-check-logs/builds-20261215.summary` + `build-<repo>-20261215.log` |
| 2026-12-15 19:54 | Offline script final baseline | `python3 offline_readiness_check.py` | local filesystem, stdlib only | 10/10 repo, **13/13 docs** | LOCAL/MOCK | `offline-check-logs/offline-check-20261215-195433.md/.json`; py_compile PASS |
| 2026-12-15 19:48 | Offline script + safe commands | `python3 offline_readiness_check.py --run-safe-commands` | local machine, ไม่ติดตั้งแพ็กเกจ/ไม่แตะ prod | **21/21 คำสั่ง PASS, 0 FAIL** | LOCAL/MOCK | `offline-check-logs/offline-check-20261215-194851.md/.json`; รวม Core `npm test` แล้ว |
| 2026-12-15 20:32 | Offline script + safe commands (รันโดยพี่ฆัง) | `python3 "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py" --run-safe-commands` | local machine (พี่ฆังรันเอง), ไม่ติดตั้งแพ็กเกจ/ไม่แตะ prod | **21/21 คำสั่ง PASS, 0 FAIL** | LOCAL/MOCK | `offline-check-logs/offline-check-20261215-203211.md/.json` |
| 2026-12-15 20:33 | Offline script + safe commands + builds (รันโดยพี่ฆัง) | `python3 "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py" --run-safe-commands --run-builds` | local machine (พี่ฆังรันเอง), ไม่ติดตั้งแพ็กเกจ/ไม่แตะ prod; network probe DNS failed (expected offline) | **21/21 คำสั่ง PASS, 0 FAIL; build 9/9 PASS, 0 FAIL** (Contracts ไม่มีสคริปต์ build จึงไม่ถูกรัน — ไม่ใช่ defect) | LOCAL/MOCK | `offline-check-logs/offline-check-20261215-203320.md/.json` — log ล่าสุด |
| 2026-12-15 (หลังพี่ฆังแจ้ง push/deploy ล่าสุด) | Vercel public HTTP recheck (read-only, ไม่ login) | `curl` GET หน้า root ของ production URL 9 โปรเจกต์ | public internet, no login, no data mutation | **9/9 ตอบสนอง**: suite/admin/fnb/hotel/pharmacy/rental/retail/service = HTTP 200, mb-suite-dev = HTTP 302 | DEPLOYED READ-ONLY (ผิวหน้าเท่านั้น) | หลักฐานแชท session นี้; **ไม่พิสูจน์** login/DB/business flow/offline; ไม่ใช่หลักฐานหลัง deploy ว่าฟีเจอร์ถูกต้องครบ |
| 2026-12-15 (พี่ฆังอนุมัติให้ตรวจเลย) | DB schema verify แบบ read-only (`information_schema`) | `psql "$DATABASE_URL" -c "SELECT ... FROM information_schema.tables/columns/table_constraints/pg_enum ..."` (SELECT เท่านั้น) | DB ตาม `00-PRODUCTS/Micro-Business-Suite/.env.local` (Neon PostgreSQL, read-only query) | พบ 160 ตาราง public; มีตาราง `mbs_*` ครบทุกโมดูล; `mbs_fnb_orders.queue_number` มีอยู่; `mbs_fnb_shops.shop_type` มีอยู่ (enum coffee/rice); `users.email` มี UNIQUE (`users_email_key`); มี companies/users จริงใน DB (ไม่นับรายละเอียด) | DEPLOYED/CONFIGURED DB READ-ONLY SNAPSHOT (ไม่ใช่ staging แยก, ไม่ใช่ production-proof) | ยืนยันโครงสร้างที่ถูกอ้างว่า “ขาด” บางส่วนไม่ตรงกับ DB ที่ตรวจ; **ไม่ใช่** offline proof, ไม่ใช่ full migration parity proof, ไม่แตะ/ไม่แก้ข้อมูล |
| 2026-12-15 (local, หลังคำสั่งทำต่อ) | G0-4 static+DB regression harness | `node Developer-Team/dev-queue/g0-4/run-regressions.mjs` (local disposable PG 127.0.0.1:54329) | local machine, disposable test DB | 62/62 PASS (`offline-check-logs/g0-4-regressions-20261215.log`) | LOCAL/MOCK | ครอบคลุม guard/rbac/proxy/read-only/DB checks ตาม harness; ไม่ใช่ Golden E2E ข้ามระบบ/ไม่ใช่ deployed proof |
| 2026-12-15 (local) | Offline pilot bot (browser-offline simulation) | `offline_pilot_bot.mjs` + local Retail app (`localhost:4314`, disposable `retail_g03_test`, mock MBA 5999) + Playwright `context.setOffline(true)` | local machine only, test data/local disposable DB | PASS OFF-00/01a/05/08; **FAIL OFF-01 reload while offline** (`ERR_INTERNET_DISCONNECTED`), **FAIL OFF-02 create-flow while offline** (no control found) | LOCAL/MOCK (simulation) | หลักฐานว่า browser-offline reload/create flow ยังไม่ผ่านในสภาพทดสอบนี้; **ไม่ใช่** OFF-01..08 สาขาจริง/ไฟดับ/sync/idempotency. log: `offline-check-logs/offline-pilot-20261215-170419-retail.md` |
| 2026-12-15 (local) | Deployed login preflight attempt | `run-deployed-sweep.mjs` (เตรียมสคริปต์) + curl probe | local machine | **BLOCKED ตอนแรก**: `*.mbssuite.com` resolve ไป 127.0.0.1 จาก DNS/public (ไม่ใช่เน็ตหลุด) จึงรันผ่านโดเมนนั้นไม่ได้ | BLOCKED (โดเมน) | ไม่ได้ login/ไม่สร้างข้อมูล deployed; ไม่มีการแก้ Vercel/env/prod |
| 2026-12-15 (local→deployed vercel.app) | Deployed login preflight (read-only nav) | `run-deployed-sweep.mjs` (patched: vercel.app + playwright resolve) | deployed `*.vercel.app` URLs, local test creds จาก `.env.local` | **7/7 LOGIN FAIL** ด้วย creds ใน env local (FNB/Retail/Service/Rental/Pharmacy/Core/Hotel). Pharmacy/Core บางเคส `no-email-field` (login form ไม่ตรง selector/flow) | DEPLOYED READ-ONLY (login attempt) | log: `offline-check-logs/deployed-login-preflight-20261215-182832.md`. ไม่พิมพ์ secret; ไม่สร้างข้อมูลธุรกิจ; ยืนยันว่า creds local ชุดเดิม stale/ไม่ match กับ deployed |
| 2026-12-15 | Billing/price consistency audit | อ่านโค้ด: `Pricing.tsx`, `th.json/en.json`, `register/actions.ts`, Admin `lib/types.ts`, `lib/license-pricing.ts`, `LicenseTable.tsx` | local filesystem read-only | พบ 5 ประเด็น (B-01..B-05) + 1 จุดแข็ง (B-06) | LOCAL/MOCK | `PRICE-CONSISTENCY-AUDIT.md`; **ยังไม่ได้คลิก UI จริง** |
| 2026-12-15 | Defect & disclosure register | รวม `discuss.md` + audit วันนี้ + ผล test | local read-only | 19 รายการ (S 4 / B 6 / T 6 / L 5) | LOCAL/MOCK | `DEFECT-REGISTER.md`; แยก "ยืนยันวันนี้" vs "รายงานเดิม" |
| 2026-12-15 | 1-page agenda + talk track | เรียบเรียงจาก evidence วันนี้ | local document | COMPLETE | LOCAL/MOCK | `GENESIS-MEETING-AGENDA-AND-TALK-TRACK.md` |
| 2026-12-16 | Admin tests รันซ้ำที่ HEAD ค่ำ 15/12 | `cd 00-PRODUCTS/Micro-Business-Admin && pnpm test` | local machine, HEAD `53c43b4` | PASS — tests 58, pass 58, fail 0 | LOCAL/MOCK | ตัวเลขเท่าเดิมหลัง commit `53c43b4`; ชุดนี้ครอบ mcp tools/auth/CSRF/permission guards |
| 2026-12-16 | Contracts validate รันซ้ำที่ HEAD ค่ำ 15/12 | `cd 00-PRODUCTS/Micro-Business-Contracts && npm run validate` | local machine, HEAD `390ef13` | PASS — ผ่าน 22 / ล้มเหลว 0 | LOCAL/MOCK | |
| 2026-12-16 | FNB waiter enum (read-only SELECT) | `psql` SELECT `pg_enum` ของ `mbs_fnb_role` (DB เดียวกับรอบ 15/12 ผ่าน Core `.env.local`; ไม่พิมพ์ secret/ค่า credential) | DB read-only snapshot | labels = `admin, kitchen, cashier, waiter` — **waiter มีใน DB แล้ว** (17 ตาราง `mbs_fnb_*`) | DEPLOYED/CONFIGURED DB READ-ONLY SNAPSHOT | drift ที่บันทึก 25/11 (migration มีใน repo แต่ DB ไม่มี waiter) **resolve แล้วระดับ DB**; โค้ด FNB (`lib/staff-accounts.ts`) มี guard ข้าม role ถ้า enum ยังไม่ apply อยู่แล้ว |
| 2026-12-16 | Git state 10 repo (supersede ข้อความ "ยังไม่ push" เดิม) | `git status --short --branch` + `git branch -r --contains HEAD` ต่อ repo | local refs ณ เวลาตรวจ (ไม่ได้ fetch ใหม่) | 9 repo สะอาดและ HEAD อยู่ใน `origin/main|master`; `MBSuite.Dev` dirty 7 ไฟล์ (งานราคาเว็บ) HEAD `63b5013` | LOCAL | commit ชุดค่ำ 15/12 เวลา 21:28–21:29 อยู่หลังรอบ evidence 19:46–20:33 — ตัวเลข Admin/Contracts รันซ้ำวันนี้ยืนยันแล้วยังตรง |
| 2026-12-16 | Code inventory เทียบข้ออ้างในเอกสาร | grep/read โค้ด: Admin `lib/mcp-core`, Core quota/intl, FNB intl emits, ราคา Admin/Dev, LICENSE/scripts, login forms, license verify ทุกโมดูล | local filesystem read-only | MCP 10 tools ไม่มี delete/revoke · Core `assertCompanyQuota` 24 route files + `lib/company-gate.ts` · INTL emits ตามรายการใน STATUS (recipes/settings/register/menu/upload/orders-create ยังไม่ emit) · ราคา Professional ขัด 500 (`types.ts:142`) vs 699 (`license-pricing.ts:26`) จริง · LICENSE มีเฉพาะ Core · 6 โมดูลไม่มี script `test` · `/login` ทุกแอปที่สุ่มตรวจมี input `type=email` ใน HEAD ปัจจุบัน · 6/6 โมดูลเรียก MBA verify ผ่าน `MBA_LICENSE_VERIFY_URL` | LOCAL/MOCK | รายละเอียดต่อข้อใน `Developer-Team/dev-queue/STATUS-2026-12-14.md` (ภาคผนวก 16/12), `DEFECT-REGISTER.md`, `PRICE-CONSISTENCY-AUDIT.md` §5 |
| 2026-12-16 | รีวิวอิสระ MCP (อัล ระบบ/guard + ธาร security read-only) | ตรวจโค้ด + รัน `pnpm typecheck`/`pnpm test` (อัล); security review แยก (ธาร) | Admin @ `53c43b4` (origin ณ เวลารีวิว) | POC `roll_dice`: อัลผ่าน + ธารไม่พบประเด็นใน POC → **ปิดรีวิว POC แล้ว**; Phase 1 ผ่านทั้งคู่; Phase 1.3: อัลผ่านเบื้องต้น, **ธารพบ 🟠 HIGH** — non-superadmin ที่มี `users.create/update` ตั้ง role `admin` ได้ (guard เดิมกันเฉพาะ `superadmin`) | LOCAL/MOCK | `Developer-Team/tasks/MCP-P0-POC-ADMIN-ROLLDICE.md` (Independent review), รายงาน P1.3 §8 |
| 2026-12-16 | แก้ HIGH + รัน gates ซ้ำที่ HEAD ใหม่ | commit `cc94e2a` (MCP guards + REST users routes: สร้าง/ให้ role `admin|superadmin` เฉพาะ superadmin) แล้ว `pnpm typecheck && pnpm lint && pnpm test` | Admin HEAD `cc94e2a` (พี่ฆัง push แล้ว — origin ตรง HEAD) | PASS typecheck/lint · test **58/58** (รวมเคส grant `admin` โดย non-superadmin = blocked) | LOCAL/MOCK | สถานะ **CLOSED 16/12 ตามผลรีวิว/ตัดสินของอัล+ธารและพี่ฆังยืนยัน** (ธารรีเทสไม่พบช่องโหว่เพิ่ม · live E2E HTTP หลัง fix 9/9 disposable DB · Iceman/ฌอนตรวจ local gates เสริม — หลักฐานของ Dev ไม่ใช่การตัดสินสถานะงาน) |
| 2026-12-16 | Core BACKLOG P1/P3/P4: ปิดรู actions + sync harness | แก้ `createPayment` own-check + `getInvoiceItems` (2 ไฟล์) + static guards `tests/tenant-scope-guards.test.mjs` + integration cases (vouchers API/dashboard) + sync seed/expectation (member-delete trial_end, registration owner-admin/409) แล้ว `npm test` + `npm run test:integration` | Core local (disposable PG `mbs-integration-pg` :54329 + dev :3199 เท่านั้น ไม่แตะ prod DB) | PASS: typecheck ✓ · lint 0 errors (331 warnings เดิม) · unit/static ผ่านรวม guards ใหม่ 6/6 · **integration 17/17 + registration 2/2 exit 0** | LOCAL/MOCK (disposable DB) | ปิด P1 (dashboard) / P3 (invoices-expenses IDOR ชุดที่ตรวจ) / P4 (vouchers API) ใน `Micro-Business-Suite/docs/BACKLOG.md`; P2 rebrand ยังเลื่อน; commit Core รอ push (TOTP) |
| 2026-12-16 | INTL managed-sync implementation validation | Core typecheck + test (91 pass/0 fail/22 skipped; TS tests 55/55) + changed-file ESLint; FNB typecheck + changed-file ESLint + INTL tests 6/6; Node syntax checks; control-plane schema tested on disposable PG; local HTTP E2E through mTLS gateway verified poll/push ACK + token rotate/confirm/revoke | Local code + `mbs-integration-pg` / `mbs_test` disposable DB; no deploy | PASS locally: temporary branch cert/record, signed gateway proof, queue ACK and token lifecycle; test branch/role and temporary PKI cleaned up | LOCAL/MOCK — ไม่ใช่ pilot/deployed evidence | `OFFLINE-PILOT-ACCEPTANCE-TEST.md` T-03 remains **NO EVIDENCE**; no WAN/power/restart/deployed pilot or conflict acceptance |
| 2026-12-16 | INTL control-plane schema apply | Verified target via Neon API + read-only DB identity/privilege checks; created snapshot branch, then applied `003_intl_sync_control_plane_draft.sql` in one transaction; post-apply verified both tables and both indexes | Neon project `mbsuite` (`ancient-hat-36029518`), branch `main` (`br-wispy-cherry-b3x1ylxv`), database `neondb`, schema `public`; snapshot `intl-sync-pre-apply-20261216` (`br-autumn-math-b37o2o0q`) | PASS: additive DDL only; no application deployment, branch certificate provisioning, or endpoint traffic | PRODUCTION SCHEMA WRITE — owner-approved; TOTP not used | T-03 remains **NO EVIDENCE**; deployed mTLS E2E and real branch onboarding are still pending |

## B) หลักฐานเดิมที่มีอยู่ (ยังมีประโยชน์ แต่ต้องระบุอายุ/ขอบเขต)

| วันที่ในหลักฐาน | รายการ | ผล | ระดับ | Path | ข้อจำกัด |
|---|---|---|---|---|---|
| 2026-12-04 | Contracts validate log | PASS 22/0 | LOCAL/MOCK | `04-ARTIFACTS/logs-2026-12/contracts-validate.log` | เก่า; ยืนยันซ้ำสดวันนี้แล้ว |
| 2026-12-13 | G0-4 regression harness | PASS 62/62 | LOCAL/MOCK | `Developer-Team/dev-queue/g0-4/README.md` | disposable DB/mock; ไม่ใช่ prod |
| 2026-12-13/14 | Playwright forced-state/local evidence | PASS บางเคส / partial | LOCAL/MOCK | `Developer-Team/dev-queue/g0-4/evidence-*.png`, README | ไม่ครบทุก flow; มี mock MBA |
| 2026-12-14 | Deployed pre-flight sweep (read-only) | partial | DEPLOYED READ-ONLY | `Developer-Team/dev-queue/g0-4/README.md`, `deployed-sweep.mjs` | Core/Hotel login ไม่ได้ด้วย credential ที่มี; ไม่ใช่ full UAT |
| 2026-12-14 | Admin MCP P1.3 report | typecheck/lint/test 56/56/build ผ่าน (ตามรายงาน) | LOCAL/MOCK | `Developer-Team/reports/MCP-P1.3-MUTATION-ADMIN-TOOLS.md` | รายงานเดิม; วันนี้ยืนยัน test ชุดปัจจุบันผ่าน 58/58 |

## C) แผน Evidence ที่ต้องทำถัดไป (ลำดับแนะนำ)

### C1. Safe local checks (ทำได้ทันที)
| Priority | รายการ | คำสั่ง/วิธี | เป้าหมาย | สถานะ |
|---|---|---|---|---|
| P1 | Core safe tests (คัดเฉพาะไม่แตะ DB/prod) | `npm test` (DATABASE_URL พอร์ต 1; ไม่รวม `test:integration`) | เพิ่มความเชื่อมั่น logic | **DONE 2026-12-15** — 84+53 pass, 0 fail |
| P1 | Admin typecheck/lint/build | `pnpm typecheck && pnpm lint && pnpm build` ใน Admin | ยืนยัน buildability สด | **DONE 2026-12-15** — ทั้ง 3 PASS |
| P1 | Core typecheck/lint/build | `pnpm typecheck && pnpm lint && pnpm build` | ยืนยัน buildability สด | **DONE 2026-12-15** — ทั้ง 3 PASS (lint 331 warnings) |
| P1 | 6 โมดูล typecheck/lint/build | `pnpm typecheck && pnpm lint && pnpm build` ต่อโมดูล | ยืนยันความพร้อมรายโมดูล | **DONE 2026-12-15** — 6/6 build PASS, typecheck/lint PASS |
| P1 | MBSuite.Dev lint/build | `pnpm lint && pnpm build` | ยืนยันเว็บ docs/marketing build ได้ | **DONE 2026-12-15** — ทั้ง 2 PASS |
| P1 | Offline-capable Python checker | `python3 offline_readiness_check.py --run-safe-commands [--run-builds]` | เก็บหลักฐานตอนเน็ตตัด แล้วอ่าน log ตอนออนไลน์ | **DONE 2026-12-15** — 21/21 PASS; วิธีใช้ใน `OFFLINE-CHECK-README.md` |
| P1 | Contracts validate rerun + record commit/hash | `npm run validate` + บันทึก hash | มี evidence สดใน log ทางการ | DONE (วันนี้) |

### C2. Disposable/staging evidence (ต้องจัดสภาพแวดล้อม)
| Priority | รายการ | วิธี | เงื่อนไข | สถานะ |
|---|---|---|---|---|
| P1 | Golden E2E ข้ามระบบ | สมัคร tenant -> MBA issue license -> โมดูล verify -> ทำธุรกรรม -> bridge sync -> Core รับผล | disposable DB/mock MBA หรือ staging ที่อนุมัติ + test account ยืนยัน + ขอบเขต read-only/disposable | NO EVIDENCE (ยังไม่ได้รัน; deployed จริงเสี่ยงแตะข้อมูลจริง) |
| P1 | Offline pilot (Retail/FNB) | ตาม `OFFLINE-PILOT-ACCEPTANCE-TEST.md` | ต้องมีเครื่อง/สภาพแวดล้อมทดสอบจริง | NO EVIDENCE |
| P2 | Read-only DB schema verify | `information_schema` queries บน target DB | พี่ฆังอนุมัติให้ตรวจเลย (2026-12-15) | **PARTIAL DONE (read-only SELECT)** — ดูแถว A ด้านบน; ไม่ใช่ staging แยก/ไม่ใช่ full parity proof |
| P2 | Deployed read-only preflight พร้อม credential ยืนยัน | login/เมนูหลัก/console/network errors | ต้องมี test accounts ที่ owner ยืนยัน | PARTIAL/BLOCKED (2026-12-15) — เตรียมสคริปต์ `run-deployed-sweep.mjs` แล้ว; รันจริงติดเงื่อนไข: (1) จากเครื่องนี้ตอนนี้เข้าโดเมน `*.mbssuite.com` ไม่ได้ (curl ได้ 000/connection fail) จึง login deployed ไม่ได้จาก environment นี้ (2) sweep เดิมระบุ Core/Hotel login ไม่ได้ด้วยบัญชีใน env local (3) ก่อนรัน login/create-test-data บน deployed จริงต้องผ่าน TOTP ตามกฎ owner-auth เพราะเป็นการ login ระบบภายนอก/อาจสร้างข้อมูลทดสอบจริง · **อัปเดตตรวจโค้ด 16/12:** login form ทุกแอปที่สุ่มตรวจมี input `type=email` ใน HEAD ปัจจุบัน — รันซ้ำต้องยืนยัน deployed == HEAD + ใช้ test account ชุดใหม่ที่ owner ยืนยัน + ผ่าน TOTP ก่อน |

### C3. Owner decision / legal / business evidence
| Priority | รายการ | เจ้าของ | สถานะ |
|---|---|---|---|
| P0 | เป้าหมายดีล + ขอบเขตทรัพย์สินที่โอน | พี่ฆัง | OWNER DECISION REQUIRED |
| P0 | Walk-away price / pricing options | พี่ฆัง | OWNER DECISION REQUIRED |
| P0 | คำพูดเรื่อง offline/billing ที่ใช้ขาย | พี่ฆัง | OWNER DECISION REQUIRED |
| P1 | License/asset/IP ownership review | พี่ฆัง + ที่ปรึกษากฎหมาย | NO EVIDENCE |
| P1 | Secret rotation/handover plan | พี่ฆัง/DevOps | NO EVIDENCE |

## D) Known Gaps ที่พบจากการตรวจวันนี้

- 6 โมดูล (FNB/Hotel/Pharmacy/Rental/Retail/Service) มี `test:tenant` แต่ **ไม่มีสคริปต์ `test` รวม** ใน package.json (ยืนยันจากการอ่าน package.json 2026-12-15).
- มี LICENSE file ชัดเจนเฉพาะ `Micro-Business-Suite` (Apache-2.0). Repo อื่นยังไม่มี LICENSE file และ package.json ไม่ระบุ license.
- หลักฐาน deployed preflight เดิมยัง login ไม่ได้ครบ (Core/Hotel credential ไม่ยืนยัน) จึงยังไม่ใช่หลักฐานใช้งานจริงครบชุด. (อัปเดต 2026-12-15: root HTTP 9/9 ตอบสนองหลัง deploy ล่าสุด แต่ยังไม่ใช่ login/flow proof)
- “Offline สมบูรณ์” ยังไม่มี acceptance test จริง. โครงสร้างปัจจุบันเป็น cloud-first + bridge sync event; ต้องพิสูจน์ local queue/sync conflict/idempotency ก่อนขายคำนี้. ลูกค้าใช้งานแบบติดตั้งที่สาขาเป็นหลัก แต่คำว่านี้ยังต้องมี acceptance evidence แยกต่างหาก.
- Billing/checkout ยังมีความเสี่ยงไม่ตรงราคาหน้าเว็บ (โดยเฉพาะ Admin mapping vs MBSuite.Dev) — อัปเดต 2026-12-15 โดยยึด `MBSuite.Dev` เป็นราคาล่าสุด: หน้าเว็บ th/en ตรงกันและมีข้อความ manual-confirm แล้ว แต่ Admin ยังมีเลขไม่ตรง/ขัดกันเองและไม่มี self-serve checkout.

## E) รูปแบบบันทึกผลรันครั้งถัดไป (Template)

```md
| วันที่/เวลา | Repo/ระบบ | Commit | คำสั่ง | Env/DB target | ผล | ระดับ | หลักฐาน | หมายเหตุ |
|---|---|---|---|---|---|---|---|---|
| 2026-12-15 HH:MM +07 | Micro-Business-Admin | <hash> | pnpm test | local | PASS 58/58 | LOCAL/MOCK | terminal log | ... |
```
