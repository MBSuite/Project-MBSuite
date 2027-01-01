# OWASP L2 — Status Items 1-5 (2026-12-31, local)

สถานะ: **In progress / ไม่ประกาศผ่าน L2 ทั้งระบบ**

## 1) E2E runtime retest idempotency 6 โมดูล (local Docker) — PASS (real code path)
ทดสอบฟังก์ชันจริง (`syncOrderPaid`/`syncContractPaid`) บน local Docker DB + dummy hub (`http://127.0.0.1:9`) (เขียน outbox, ส่งไม่ออก — เน้น guard/idempotency)

| โมดูล | Case1 same orderId ต่างบริษัท → 2 rows namespaced key | Case2 legacy key บริษัท A ซ้ำกับ B → reject collision, ไม่ overwrite | Case3 same-company retry idempotent | Evidence |
|---|---|---|---|---|
| FNB | PASS (`fnb:order.paid:91001/91002:e2e-order-same`) | PASS (`Idempotency key collision across company/tenant`) | PASS | `AUDIT-Micro-Business-FNB/EVIDENCE-2026-12-31-idempotency-cross-company.md` |
| Retail | PASS | PASS | PASS | `AUDIT-Micro-Business-Retail/EVIDENCE-2026-12-31-idempotency-cross-company.md` |
| Service | PASS (`service.contract.paid` event) | PASS | PASS | `AUDIT-Micro-Business-Service/EVIDENCE-2026-12-31-idempotency-cross-company.md` |
| Rental | PASS | PASS | PASS | `AUDIT-Micro-Business-Rental/EVIDENCE-2026-12-31-idempotency-cross-company.md` |
| Hotel | PASS | PASS | PASS | `AUDIT-Micro-Business-Hotel/EVIDENCE-2026-12-31-idempotency-cross-company.md` |
| Pharmacy | PASS (`pharmacy.sale.paid` event) | PASS | PASS | `AUDIT-Micro-Business-Pharmacy/EVIDENCE-2026-12-31-idempotency-cross-company.md` |

หมายเหตุ: status failed/pending/dead บางเคสเกิดจาก dummy hub (ตั้งใจ) ไม่ใช่ bug idempotency. ยังไม่ใช่ HTTP endpoint เต็ม/production flow.

## 2) Suite harness หลัง apply migration — PASS (local) / Prod pending
- Local disposable DB: **20/20 PASS** (integration-security) รวม TOTP replay/race, cross-company invoice edit 404, bridge metadata
- Migration `user_totp_used_steps` apply แล้ว: local test DB และ env ที่พี่ฆังอนุมัติ (additive RC=0)
- Prod/env เป้าหมาย: ยังไม่ได้รัน harness ยืนยันบน env นั้น (ต้องทำแบบ owner-controlled/safe)

## 3) A01/A07 access matrix + tenant isolation (เบื้องต้น→smoke เพิ่ม)
- Suite: integration-security harness ครอบคลุม unauth 401, cross-company invoice/contact/edit no-disclosure, 2FA race/replay — PASS local
- MBA: มี OWARP evidence ชุด A01/A07 ใน `AUDIT-Micro-Business-Admin/OWARP/`
- FNB/Retail/Service/Rental/Hotel/Pharmacy: เพิ่ม **unauth HTTP smoke matrix** + **authenticated tenant-isolation smoke** + **A01/A07 runtime smoke** (local Docker + next dev + login จริง) ✅
  - หลักฐาน: `OWASP-A01-A07-RUNTIME-EVIDENCE-2026-12-31.md`, `AUDIT-Micro-Business-*/A01-A07-ACCESS-MATRIX-2026-12-31.md`
  - ผ่าน: tenant list scoped, cross-tenant GET/DELETE/PUT by id (404/405/403), low-role blocked (403; Service ไม่มี low-role enum), invalidated session หลัง tokenVersion bump (401), login rate-limit (429), evil Origin blocked (403)
  - ข้อสังเกต FNB: `GET /api/orders` ไม่มี tableId คืน 400 ก่อน auth (flow QR/table; ไม่พบ data leak แต่ควร review defense-in-depth)
- เพิ่มเติม (runtime+code): logout invalidation runtime PASS (FNB), expired JWT runtime PASS (FNB, jose exp), password/active change bumps tokenVersion (code ทุกโมดูล), static route-auth scan ทุกโมดูล (FNB 4 routes ใช้ auth แบบอื่น: customer session/HMAC sync/tracking token), rate-limit มีบน login/register (code) + login 429 runtime ทุกโมดูล
- Residual (เปิดไว้): ยังไม่ runtime-test ทุก endpoint ทุกโมดูล (แต่มี code scan), Service role เดียว (design), ไม่มี CSRF token (ใช้ SameSite+Origin guard), rate limit ไม่ได้ runtime-test ทุก endpoint, CORS `*` ยังมีผลบน deployed MBA, production end-to-end ยังไม่ verify

## 4) A03 dependency scan (`pnpm audit --prod`, สรุป) + remediation attempt
| โมดูล | info | low | moderate | high | critical |
|---|---:|---:|---:|---:|---:|
| Suite | 0 | 1 | 5 | 0 | 0 |
| Admin (MBA) | 0 | 0 | 0 | 0 | 0 |
| FNB | 0 | 0 | 0 | 1 | 0 |
| Retail | 0 | 0 | 0 | 1 | 0 |
| Service | 0 | 0 | 0 | 1 | 0 |
| Rental | 0 | 0 | 0 | 1 | 0 |
| Hotel | 0 | 0 | 0 | 1 | 0 |
| Pharmacy | 0 | 0 | 0 | 1 | 0 |
| MBSuite.Dev | 0 | 0 | 0 | 0 | 0 |

หมายเหตุ: เป็นสรุป metadata จาก pnpm audit (prod). ยังไม่ได้ triage ราย package/CVE/patch plan ต่อโมดูล.

## 5) A02/A09/A10 evidence pack — ยังไม่ครบ
- A02 config checklist (deployed): ค้าง owner action (Vercel/env/headers/cookies) — ห้าม AI login Vercel
- A09 audit/log: MBA มีหลักฐานบางส่วน (OWARP A02/A08/A09/A10 evidence); โมดูลอื่นยังไม่รวบรวม
- A10 error handling: มีพฤติกรรม fail-safe บางส่วนจาก test/harness (401/404/notFound) แต่ยังไม่มี matrix เต็มทุกโมดูล

## สรุป
- ปิดได้จริง: item 1 (6 โมดูล E2E runtime local), item 2 local harness/migration local+approved env apply
- ยังต้องทำต่อ: item 3 matrix เต็มต่อโมดูล, item 4 triage ราย package, item 5 config/log/error evidence เต็ม, production verification, owner checklist

## 6) Owner decisions (รับทราบ/สั่งทำแล้ว 2026-12-31)
- Audit log: เลือก **fail-closed เฉพาะ action วิกฤต** (ทำแล้วใน MBA `175fcd7`) — `mba_audit_log` ตรวจแล้วว่ามีอยู่บน DB ตาม MBA env (77 rows, schema พร้อม) ✅; ยังไม่ deploy โค้ดนี้
- A03: เลือก **Remediate จริง** (ยังไม่ปิด — prisma/mysql2 transitive ต้องแผน bump ควบคุม; ทดสอบ bump prisma 8.0.1 ใน FNB แล้ว revert เพราะ major risk)
- CSP: เลือก **ลด unsafe-inline แบบค่อยเป็นค่อยไป** (ทำขั้นแรกในโค้ด MBA: เพิ่ม `object-src 'none'`, `worker-src 'self' blob:`) — ยังไม่ deploy
- CORS: เลือก **allowlist** (ทำแล้วในโค้ด MBA proxy.ts: same-origin + allowlist MBSuite domains + env `CORS_ALLOWED_ORIGINS`) — ยังไม่ deploy; deployed ยังเห็น `access-control-allow-origin: *` (ตรวจ 2026-12-31)

## 7) Code changes รอบนี้
- MBA `175fcd7` `fix(security): fail-closed critical audit log, CORS allowlist, tighten CSP`
- 6 modules A03 dep override commits: `b7a41d5`,`4489258`,`11004ef`,`fb33d39`,`1179f3d`,`0e61a0f`
- Suite A03 override commit: `3570d4e`
