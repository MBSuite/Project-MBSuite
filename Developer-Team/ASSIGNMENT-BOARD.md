# ASSIGNMENT BOARD — Developer Team (สถานะปัจจุบัน)

- อัปเดต: 2026-12-16 (ตรวจโค้ด/เว็บจริง; ย้ายงานปิดเข้า archive)
- หลักฐานการปิดงาน: `Developer-Team/_archive/2026-12-16-closed-work/VERIFIED-FACTS-2026-12-16.md`
- งานค้างจริง (source of truth): `Developer-Team/dev-queue/PLAN-2026-12-13.md`

## กติกา (ยังบังคับ)
- ห้าม push/deploy/login Vercel/แตะ prod DB/แตะ secrets โดยพลการ (TOTP สำหรับงานทำลายระบบ)
- ทำเฉพาะ task card ที่อนุมัติ
- DoD: โค้ด + ตรวจจริง + อัปเดตเอกสารครบ แล้ว commit ก่อนส่งงาน (push/deploy ยังต้อง TOTP)
- ระดับการตรวจ: งานทั่วไป/เอกสาร → SubQ ตรวจเอง ; งานซับซ้อน/เสี่ยง (security, prod/DB, E2E, license) → ธาร (security) + อัล (audit/review) ก่อนปิด

## งานที่ยังเปิด (active)
| งาน | เจ้าของ | สถานะ | อ้างอิง |
|---|---|---|---|
| Push commit ค้าง: Suite `1eba6af` + MBSuite.Dev `bd377fb` | พี่ฆัง | **ค้าง (owner action)** | `dev-queue/PLAN-2026-12-13.md` §A |
| G0-4 ขอบเขตขยาย: flows นอก `/staff/users`, runner รวม/E2E เต็ม | ชุด 1/2 ตาม roster | **ค้าง** | `dev-queue/PLAN-2026-12-13.md` §B, `dev-queue/g0-4/` |
| INTL Offline: T-03 pilot (NO EVIDENCE), env/mTLS/DB role/deploy gated, domain-apply event อื่น | **ธาร** | **ค้าง** | `dev-queue/PLAN-2026-12-13.md` §C, `OFFLINE-PILOT-ACCEPTANCE-TEST.md` |
| Tenant-isolation check บน disposable DB ที่ apply migrations ครบ | SubQ | **ค้าง** | `dev-queue/PLAN-2026-12-13.md` §D |

## ปิดแล้ว 2026-12-16 (ห้ามเปิดทำซ้ำ)
- Deploy prod 9 แอป + redeploy ชุด dep-fix/MBSuite.Dev rewrite (18:22) + post-login QA deployed 8 แอปผ่าน + MBSuite.Dev static OK
- Dep fixes ทุก repo + `pnpm audit --prod` clean ทั้ง 10 repos
- MCP Admin Phase 0/1/1.3 (โค้ด+รีวิว+เทสต์ 58/58) + deployed แล้ว
- G0-3 Case 1/3 local automation + F-01 Rental load-failure (automation + deployed alias) + G0-4 regression 62/62
- INTL local mTLS E2E (disposable) 7/7 — ไม่ใช่ pilot acceptance
- รายละเอียด/หลักฐาน: `Developer-Team/_archive/2026-12-16-closed-work/`

## ที่เก็บหลักฐาน/ประวัติ
- Archive รอบนี้: `Developer-Team/_archive/2026-12-16-closed-work/`
- Archive รอบเก่า: `Developer-Team/_archive/2026-12-10_12-legacy/`
- Dev queue: `Developer-Team/dev-queue/`
