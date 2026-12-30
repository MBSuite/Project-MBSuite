# GAP REPORT — นโยบาย MBA v1.0 เทียบระบบจริง (2026-12-25)

> วิธีตรวจ: อ่านโค้ด + SELECT บน Neon อย่างเดียว · **ไม่มีการแก้โค้ด/DB/Production ในรอบนี้**
> นโยบายต้นฉบับ: `POLICY-MBA-OPS-SECURITY-v1.0.md`
> อัปเดต 2026-12-25 (รอบ 2): ปรับสถานะให้ตรงแผน/โค้ดจริง — ข้อ 2 มีโค้ด step-up ใน repo และ deploy production แล้ว แต่ยังไม่ enroll/ทดสอบ; ข้อ 4 มีสคริปต์ redact แล้ว แต่ยังต้องใช้สม่ำเสมอ

## 1. Compliant (ตรงนโยบายแล้ว)
- **DBA/จุดเดียว:** Neon เป็น DB กลางเครื่องเดียวทุกโมดูล · Docker local 6 container mirror จาก Neon ด้วย `scripts/sync-docker-from-neon.sh` (เครื่องมือ dev mirror เท่านั้น) และตรวจนับแถวตรงกันแล้ว — **ทิศทาง production เปลี่ยนเป็น Franchise Push Sync ตามนโยบายที่แก้ไข 2026-12-25 แล้ว ดู POLICY-MBA-OPS-SECURITY-v1.0.md ข้อ 2**
- **License authority อยู่กับ MBA (และเอกสารเดิมทันสมัยแล้ว):** `LICENSE_STANDARD.md` N1 (อัปเดต 2026-12-10) ระบุ MBA เป็น authority เดียวตั้งแต่วันที่ 2026-11-25 · Core `/api/bridge/admin-license` ตอบ **410** สำหรับ ISSUE/RENEW/REVOKE และเหลือเฉพาะ VERIFY — **ไม่ใช่ 501 ตามหมายเหตุในร่างนโยบาย** จึงเป็นจุดที่ตรงแล้ว ไม่ใช่ช่องว่างปัจจุบัน
- **Dual control ระดับงาน DB:** งานเขียน Neon/Docker ของ MBA ผ่าน TOTP เจ้าของทุกครั้ง (verify.sh ครั้งเดียว) — ใช้จริงต่อเนื่อง 2026-12-23..25
- **app/migrator roles แยกต่อโมดูล:** มี `mbs_<module>_app` + `mbs_<module>_migrator` ครบ 6 โมดูล ให้สิทธิ์ตารางครบตามจำนวนตารางของโมดูล และตั้ง default privileges (ตารางใหม่ได้สิทธิ์ app อัตโนมัติ)
- **proxy.ts + CSP prod:** MBA/Suite มี `proxy.ts` (ไม่มี `middleware.ts`) · CSP ใส่ `unsafe-eval` เฉพาะ non-production
- **No SSO:** แต่ละโมดูลมี session ของตัวเอง ไม่แชร์ session ข้ามโมดูล
- **company_id ≠ shop code:** เอกสารและโค้ดแยกสองค่านี้ชัดเจน (link ใช้เลข Core company_id หลัง claim เท่านั้น)
- **ไม่คืน secret ใน API:** ตรวจ route หลักของ MBA ไม่พบการคืน password/totp_secret ใน response (hotel credential endpoint คืนแค่ boolean `has_key`)

## 2. Gaps & Conflicts (ไม่ตรง/ขัดแย้ง)
1. **CORE ยังมีสิทธิ์เต็ม ไม่ใช่ Read-Only + ไม่มีการแยกด้วย Views/RLS** — Core ต่อ `neondb` ด้วย `neondb_owner` (เจ้าของ 83 ตารางรวม `companies`/`users`) · ไม่มี view ใด ๆ ใน schema และ RLS ไม่เปิดบนตารางที่ตรวจ (`companies`, `users`, `mbs_*_shops`) → CORE ในทางเทคนิคแตะร้าน Standalone/ทุกตารางได้ ขัดข้อ 2 โดยตรง
2. **2FA step-up ของแอป MBA ยังไม่บังคับใช้งานจริง** — โค้ดแบบ A มีใน repo และ **deploy production แล้ว** (2026-12-25, `micro-business-admin` READY) แต่ **ยังไม่ enroll U01 / ยังไม่ทดสอบบน deployed** และผู้ใช้ยังไม่ enroll (ตรวจรอบก่อน 0/55 เปิด TOTP). จึงยังไม่ถือว่าบังคับจริง.
3. **Dual control ยังเป็นคนเดียว:** ผู้อนุมัติ TOTP คือเจ้าของคนเดียว ตามที่ร่างนโยบายยอมรับไว้ ("แผนแยกในอนาคต") — ถือเป็น gap ที่ทราบและยอมรับชั่วคราว ไม่ใช่ compliant เต็ม
4. **Backup redact มีสคริปต์แล้ว แต่ยังต้องบังคับใช้สม่ำเสมอ:** มี `backup-neon-redacted.sh` แล้ว (schema-only default / `--data` redact) แต่ไฟล์ dump sync ชั่วคราวที่เคยพบมี password hash จริงอยู่ครบ — ต้องยึดกระบวนการใหม่และลบไฟล์ชั่วคราวหลังใช้ทุกครั้ง
5. **TLS ไม่ได้บังคับชัดทุกrepo:** พบ `sslmode=require` ชัดเจนเฉพาะบาง `.env` (เช่น MBA, Pharmacy) — ตัวอื่นพึ่งค่าเริ่มต้นของ pooler ควรตั้ง explicit ให้ครบทุกโมดูล (ฝั่ง `.env.example` ปิดแล้ว; env จริงใน Vercel ยังรอเจ้าของ)
6. **Sync ไม่มี Audit Log:** สคริปต์ sync เก็บบันทึกแค่ไฟล์ error ใน /tmp ไม่มีตาราง audit/log ถาวรของการซิงค์แต่ละครั้ง (สำเร็จ/ล้มเหลว/ใครสั่ง) — *อัปเดตแผน: 1.3 ระบุว่าปิดแล้วบน Neon+script; ถ้ายืนยันสภาพ production sync flow แล้วให้ย้ายข้อนี้ออกจาก Gap พร้อมหลักฐาน*
7. **เข้ารหัส AES-256-GCM มีเป็นจุด ๆ ไม่ทั่ว:** bridge key ของร้านเข้ารหัสแล้ว (hotel/pharmacy) แต่ยังไม่มีนโยบาย/จุดเดียวว่า secret ชนิดใดต้องเข้ารหัสระดับคอลัมน์บ้าง (token/session ปัจจุบันพึ่งการแฮช/ignore ไม่ใช่เข้ารหัส)
8. **เอกสาร License เดิมบางจุดล้าสมัย:** เอกสารเก่าใน MBA บางฉบับยังพูดถึง bridge/Core เป็นทางออก license — ต้องทำเครื่องหมาย historical ให้หมด กัน dev ทำตามเอกสารเก่า

## 3. Technical Blockers (อุปสรรค/ความเสี่ยงถ้าปรับทันที)
- **แยกสิทธิ์ CORE เป็น Read-Only:** ต้องสร้าง DB user เฉพาะ Core + โอนสิทธิ์ตารางของ Core (`companies/users/...` 83 ตารางเป็นของ `neondb_owner`) + แก้ env โปรเจกต์ Core — ทำผิดจังหวะ = Core deployed ล่มทันที ต้องทำแบบมี rollback และนอกชั่วโมงใช้งาน
- **Views/RLS แยกร้าน Standalone:** ต้องออกแบบนิยาม "ร้านที่ผูกคีย์ใต้ CORE" ให้ชัดก่อน (module_links.status/active + core_company_id เป็นเลข) ไม่งั้น RLS กรองผิด = ข้อมูลหายจากมุมมอง
- **บังคับ 2FA ในแอป MBA:** ผู้ใช้ปัจจุบัน 55 บัญชีไม่มี TOTP — ต้องมี flow enroll + recovery codes ก่อนบังคับ ไม่งั้น admin ล็อกตัวเองออกจากระบบ (โค้ด+deploy พร้อมแล้ว แต่ยังไม่ enroll/ทดสอบ)
- **Implement ฝั่งรับ Franchise Push Sync ยังไม่ครบ (อัปเดต 2026-12-30):** ทิศทาง production ตามนโยบายแม่ข้อ 2 คือ **Franchise Push Sync** (สาขา Push ขึ้น Neon เมื่อออนไลน์; MBA ไม่ดึงรายวัน · `sync-docker-from-neon.sh` = dev mirror Neon→Docker เท่านั้น **ไม่ใช่** กลไก production sync) · อุปสรรคคือยังต้อง implement endpoint/monitor/alert ฝั่งรับ Push และให้ Audit Log ครอบคลุมเหตุการณ์ push/ส่งล้มเหลว — งานนี้รอเจ้าของอนุมัติเป็นรายข้อตาม `POLICY-IMPROVEMENT-PLAN.md` (ห้ามตีความสคริปต์ dev mirror ว่าทิศทางตรงนโยบายแล้ว)
- **Redact backup:** dump เพื่อ restore ต้องมี hash/token จริง ไม่งั้น restore แล้ว login ไม่ได้ — ต้องแยกไฟล์ "backup เก็บถาวร (redacted)" ออกจาก "ไฟล์ sync ชั่วคราว"

## 4. Proposed Fix (เสนอ รออนุมัติ — ยังไม่ลงมือ)
| # | แนวทาง | ขอบเขต | ความเสี่ยง | สถานะ |
|---|---|---|---|---|
| 1 | สร้าง role `mbs_core_app` แบบ read-only เฉพาะตาราง Core + views/RLS กรองร้านที่ link แล้ว; เปลี่ยน DATABASE_URL ของ Core | Core + Neon grants | สูง (Core ล่มได้) — ทำแบบ feature-flag/rollback | ⏳ ยังไม่ทำ (รออนุมัติ) |
| 2 | บังคับ TOTP step-up เฉพาะหน้า issue/renew/revoke license ใน MBA (enroll ก่อน + recovery codes) | MBA app + users | กลาง (ล็อก admin ได้ถ้า enroll ไม่ครบ) | ✅ โค้ดใน repo + deploy production / ⏳ enroll+ทดสอบ deployed |
| 3 | เพิ่มตาราง audit `mba_audit_log` เก็บทุกการแก้ DB/sync (ใคร/เมื่อ/คำสั่ง) และให้สคริปต์ sync เขียน log ทุกครั้ง | Neon + script | ต่ำ | ✅ ปิดแล้ว (แผน 1.3) |
| 4 | ตั้ง `sslmode=require` ให้ DATABASE_URL ทุก repo + ตรวจด้วย check script | env ทุก repo | ต่ำ | ✅ .env.example / ⏳ env จริง Vercel |
| 5 | ไฟล์ backup ถาวรต้อง redact (password_hash, totp_secret, bridge_key_enc, tokens) ก่อนเก็บ; ไฟล์ sync ชั่วคราวลบหลังใช้ | script/process | ต่ำ | ✅ สคริปต์พร้อม / ต้องใช้สม่ำเสมอ |
| 6 | ทำเครื่องหมายเอกสาร license เก่าเป็น historical ทั้งหมด ชี้ไป LICENSE_STANDARD N1 ปัจจุบัน | docs | ไม่มี | ✅ ปิดแล้ว (Phase 0) |
| 7 | กำหนดรายการ secret ที่ต้องเข้ารหัสระดับคอลัมน์ (bridge keys ฯลฯ) เป็นมาตรฐานเดียว | docs + ทีละโมดูล | ต่ำ-กลาง | ⏳ ยังไม่ทำ |

> คำขออนุมัติ: เลือกข้อที่จะให้ทำก่อน (MBA แนะนำ 4(env จริง Vercel ฝั่งเจ้าของ) → 2 deploy+enroll+ทดสอบ → 1 ตามลำดับความเสี่ยง) แล้วจึงเริ่มลงมือข้อละครั้งพร้อม TOTP ครับ
