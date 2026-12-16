# CLOSED NOTES — 2026-12-16 (archive)

> เป้าหมาย: กัน AI ตัวอื่นทำซ้ำงานที่ปิดแล้ว / กันปิดเท็จงานที่ยังไม่มีหลักฐาน

## CLOSED (มีหลักฐาน)
1. **Redeploy production (TOTP-verified, Vercel CLI, ไม่ login ใหม่)** — 2026-12-16
   - Suite `micro-business-suite-muhjml1e5-mbs9-c3cc.vercel.app` (Ready, prod)
   - Admin `micro-business-admin-a2vp4eo3i-mbs9-c3cc.vercel.app` (Ready, prod)
   - Pharmacy `micro-business-pharmacy-jrn6ozdma-mbs9-c3cc.vercel.app` (Ready, prod)
   - Retail `micro-business-retail-ph6sikaxc-mbs9-c3cc.vercel.app` (Ready, prod)
   - Service `micro-business-service-l2h8i6rmr-mbs9-c3cc.vercel.app` (Ready, prod)
   - MBSuite.Dev `mb-suite-ki7ir0ldq-mbs9-c3cc.vercel.app` (Ready, prod) — รวม rewrite fix `/index.html`
   - หลักฐาน: `vercel inspect` target=production, status=Ready (ตรวจทุกตัว)

2. **INTL local full-stack mTLS E2E (transport/control-plane, disposable only)** — 2026-12-16
   - Task card: `_archive/2026-12-16-closed-work/tasks/INTL-LOCAL-MTLS-E2E-2026-12-16.md`
   - Evidence: `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline-check-logs/intl-e2e-20261216-183408.md`
   - PASS: no-cert reject, wrong-cert reject, push OK, poll-queue lease+ACK+last_acked_seq, rotate/confirm/old-token-rejected, revoke immediate reject, replay idempotent
   - Scope: **local/disposable only**

## NOT CLOSED (ห้ามปิด / ห้ามทำซ้ำแบบหลงทาง)
1. **T-03 real pilot acceptance = NO EVIDENCE** (ยังไม่ปิด)
   - ยังไม่มีหลักฐานจริง: WAN cut / restart / power-loss / real CA provisioning / conflict acceptance / on-site UX acceptance
   - งาน local E2E ด้านบน **ไม่ใช่** pilot acceptance

2. **G0-4 expanded scope = ยังไม่ทำ**
   - ค้าง: flow นอก `/staff/users` และ runner รวม/Playwright E2E เต็ม
   - F-01 load-failure ปิดแล้ว (ไม่ใช่ blocker นี้)
   - ห้ามปิด G0-4 ทั้งก้อนโดยไม่มีหลักฐานขอบเขตที่ค้าง

## หมายเหตุ
- อย่าแก้/แตะ production โดยไม่มี TOTP ใหม่ + ยืนยันเจ้าของ
- ห้ามเคลมว่า T-03 pilot ผ่านถ้าไม่มีหลักฐาน field จริง
