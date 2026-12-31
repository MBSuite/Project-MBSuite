# A08/A09 — Audit Event Matrix (2026-12-31)

> MODE: DEV/ตรวจสอบเชิงหลักฐาน (code inspection + read-only DB query)  
> วันที่: 2026-12-31  
> DB: Neon (read-only SELECT) — ไม่แสดง actor/target/details/PII, แสดงเฉพาะ action/status/count/last_seen

## Observed ใน `mba_audit_log` (จริง)

| action | status | count | last_seen (UTC) | หมายเหตุ |
|---|---|---:|---|---|
| `google.login.success` | done | 16 | 2026-12-31 13:42:37 | มีจริง |
| `google.login.*` (failure variants) | - | 0 observed | - | โค้ดมี logging แต่ยังไม่เห็น event ใน DB ชุดนี้ |
| `totp.enroll.begin` | done | 10 | 2026-12-31 15:47:20 | มีจริง |
| `totp.enroll.confirm` | done | 7 | 2026-12-31 15:47:45 | มีจริง |
| `totp.disable` | done | 5 | 2026-12-31 15:46:12 | มีจริง |
| `totp.stepup.failed` | failed | 9 | 2026-12-31 15:40:12 | มีจริง (รวมการทดสอบรหัสไม่ตรงในรอบนี้) |
| `totp.stepup.success` | - | 0 observed | - | **โค้ดไม่ได้ log** (ดูช่องว่างด้านล่าง) |
| `alert.test` | - | 0 observed | - | โค้ดมี logging แต่ยังไม่เคยทดสอบสำเร็จ/ล้มจริงผ่าน endpoint จนเขียน log (รอบนี้ถูก block ที่ Google step-up) |
| `license.issue/renew/revoke` | - | 0 observed | - | **โค้ดไม่ได้ log ลง `mba_audit_log`** |

## Matrix ตามเหตุการณ์สำคัญ

| เหตุการณ์ | โค้ด log (`writeMbaAuditLog`) | Observed ใน DB | หลักฐาน/หมายเหตุ | สถานะ |
|---|---|---|---|---|
| Password login success | ไม่พบ | ไม่พบ | `app/api/auth/login/route.ts` ไม่มี audit log | GAP |
| Password login fail | ไม่พบ | ไม่พบ | ไม่มี audit log | GAP |
| Google login success | มี (`google.login.success`) | มี (16) | `app/api/auth/google/callback/route.ts` + DB observed | PASS |
| Google login fail/deny | มี (`google.login.*` ใน code path) | ไม่พบในชุดนี้ | มีโค้ด แต่ยังไม่มี observed sample ใน DB snapshot นี้ | PARTIAL |
| TOTP enroll begin | มี | มี (10) | `app/api/admin/security/enroll/route.ts` | PASS |
| TOTP enroll confirm | มี | มี (7) | enroll route | PASS |
| TOTP disable | มี | มี (5) | enroll route | PASS |
| TOTP step-up fail | มี (`totp.stepup.failed`) | มี (9) | `app/api/admin/security/step-up/route.ts` | PASS |
| TOTP step-up success | **ไม่มี** | ไม่มี | ช่องว่างโค้ด: step-up success ไม่ถูกบันทึก | GAP (code) |
| License issue | ไม่พบ | ไม่มี | `app/api/admin/licenses/route.ts` + `lib/license-service.ts` ไม่มี `writeMbaAuditLog` | GAP |
| License renew | ไม่พบ | ไม่มี | route renew ไม่มี audit log | GAP |
| License revoke | ไม่พบ | ไม่มี | route revoke ไม่มี audit log | GAP |
| Console alert test (success/fail) | มี (`alert.test`) | ไม่พบ | route มี log แต่ยังไม่ได้ trigger จนถึงจุดเขียน (รอบนี้ถูก block ก่อนโดย Google step-up) | PARTIAL (code มี, observed ไม่มี) |
| Logout / session revoke event | ไม่พบ | ไม่พบ | ไม่พบ audit log เฉพาะ | GAP |
| Admin user CRUD | ไม่พบ | ไม่พบ | ไม่พบ audit log เฉพาะ | GAP |

## สถานะหลังแก้โค้ด (2026-12-31, local code — ยังไม่ commit)

| ช่องว่าง | การแก้ | สถานะ |
|---|---|---|
| `totp.stepup.success` | เพิ่มใน `app/api/admin/security/step-up/route.ts` (ทั้ง success ปกติและ reused) | แก้แล้วในโค้ด (รอ observed หลัง deploy/run) |
| `license.issue/renew/revoke` | เพิ่มใน `app/api/admin/licenses/route.ts`, `.../renew/route.ts`, `.../revoke/route.ts` (ไม่ log license_key) | แก้แล้วในโค้ด |
| password login success/fail | เพิ่มใน `app/api/auth/login/route.ts` (`auth.login.success` / `auth.login.failed`) | แก้แล้วในโค้ด |
| logout | เพิ่มใน `app/api/auth/logout/route.ts` (`auth.logout`) | แก้แล้วในโค้ด |
| admin user CRUD | เพิ่มใน `app/api/admin/users/route.ts`, `app/api/admin/users/[id]/route.ts` (`admin.user.create/update/delete`) | แก้แล้วในโค้ด |
| `alert.test` observed | code มีอยู่แล้ว | **ยังไม่มี observed** — ติด Google step-up จริง + การส่ง Telegram จริง (external side effect) ต้องเจ้าของกดยืนยัน |
| Fail-open (`lib/audit-log.ts`) | ไม่เปลี่ยน | **คง fail-open โดยตั้งใจชั่วคราว** (เปลี่ยนเป็น fail-closed อาจทำให้ flow สำคัญล้มถ้า audit DB มีปัญหา; ต้องตัดสินใจเชิงนโยบาย)

## ข้อค้นพบสำคัญ (L2-2.2)
1. Pipeline `writeMbaAuditLog -> mba_audit_log` ใช้งานได้จริง (มี INSERT privilege + observed events จริง)
2. ก่อนแก้มี coverage gap ใหญ่ (license/step-up success/login/logout/CRUD ไม่ถูก log) — แก้ในโค้ดแล้ว
3. หลังแก้ยังต้องเก็บ observed evidence บน env ที่รันโค้ดชุดนี้ (local/deployed)
4. `alert.test` ยังต้องทดสอบด้วย Google step-up จริง (external Telegram side effect)
