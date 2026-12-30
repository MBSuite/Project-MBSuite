# GAP REPORT — Micro-Business-Retail vs Policy v1.0 (2026-12-26)

> Phase A (Docs-Only & Gap Report) — **ห้ามแก้โค้ดแอป / ห้าม migration / ห้ามแตะ Production DB / ห้าม push/deploy**
> ผู้จัดทำ: Codex (AI dev) · วันที่: 2026-12-26
> โค้ดที่ตรวจ: `00-PRODUCTS/Micro-Business-Retail` @ `448e760` (`docs(agents): align with root MBSuite register/license policy`, 2026-12-23)
> วิธีตรวจ: อ่านโค้ดจริง + `git log -10` + ตรวจเอกสารใน repo (ไม่ใช่การคลิก UAT ใหม่)

## แหล่งความจริงที่ยึด
- `MBSuite/AGENTS.md` (root) — หัวข้อ "นโยบายสมัครเปิดร้าน (/register) และโมเดล License (Standalone vs Franchise)" + DoD/UAT + Anti-Loop/Anti-Drift
- `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` (v1.0, 2026-12-25)
- `01-DOCS/MBSUITE-PRESENTATION-MASTER.md` (อ้างอิงบริบทผลิตภัณฑ์/ทิศทาง)
- `TEST-DATA-MASTER.md` (ข้อมูลทดสอบกลาง)

## Drift Report (Code vs Doc) — ก่อนลงมือ
| # | จุด | หลักฐาน | ผลกระทบ | การจัดการใน Phase A |
|---|---|---|---|---|
| D1 | `00-PRODUCTS/Micro-Business-Retail/MAINTENANCE.md` บอก self-registration "ถือเป็น drift รอทบทวน..." (อ้างเจตนา 2026-12-20) | `MAINTENANCE.md` บรรทัด ~167-169 | ขัดกับ root policy v1.0 ที่กำหนดชัดว่า `/register` ต้องเปิดเสมอ (Standalone First) | แก้เอกสารให้สอดคล้อง root policy v1.0 + ระบุว่าถ้ามีการเปลี่ยนนโยบายต้องออกคำสั่งใหม่ ไม่ใช่ตีความเอง |
| D2 | `README.md`/`MAINTENANCE.md` มีสถานะ/บริบทเก่าบางส่วน (วันที่เก่า, ข้อความ migration gate เก่า) แต่โค้ดปัจจุบันมีฟีเจอร์เพิ่มแล้ว (promotions active, bridge key per-shop ฯลฯ) | `README.md`, `MAINTENANCE.md`, โค้ด `app/api/promotions/active/route.ts`, `lib/bridge-key.ts`, `app/api/core-link/credential/route.ts` | คนอ่านอาจเข้าใจผิดว่าโค้ดยังอยู่สถานะเก่า | ปรับเอกสารให้ตรงโค้ดจริง 448e760 ระดับข้อเท็จจริงหลัก (ไม่ rewrite ทั้งไฟล์) |
| D3 | `AGENTS.md` (retail) มี policy กลางแล้ว แต่ยังไม่อ้างอิงชัดถึง POLICY-MBA-OPS-SECURITY v1.0 และ DoD/UAT ใหม่ของ root | `AGENTS.md` retail | เสี่ยงทำงานไม่ยึดเกณฑ์เดียวกัน | เพิ่มอ้างอิง policy v1.0/DoD ใน AGENTS.md |
| D4 | UI/ข้อความฝั่ง Core-link มีศัพท์/รูปแบบที่เสี่ยงสับสน (`company_id` ในข้อความ error, label `Shop Code`/`Company`, ใช้คำ "คีย์เชื่อมต่อ Core" กับ bridge credential และ "รหัสลิงก์" กับ link code ในแท็บเดียว) | `app/staff/settings/page.tsx`, `app/api/core-link/route.ts` | เสี่ยงผู้ใช้สับสน link code vs license/bridge key; ขัด DoD ข้อ 3 (UX Copy) | บันทึกเป็น Gap (RT3) — ไม่แก้โค้ดใน Phase A |

---

## 1) ตารางแยกบริบท Standalone vs Franchise

| หัวข้อ | Policy v1.0 (ต้องเป็น) | พฤติกรรมโค้ดจริง (448e760) | สถานะ | ช่องว่าง/ความเสี่ยง | แนวทางแก้ (เสนอ) |
|---|---|---|---|---|---|
| สมัครเปิดร้าน `/register` | เปิดเสมอ, Standalone First | มี `app/register/page.tsx` + `POST /api/register` สร้าง Shop ใหม่ + admin ใหม่ + `storeName` ใน transaction; สร้างรหัสร้าน `generateShopCode()` (`R+6`); ไม่ผูก Core | **Compliant** | MAINTENANCE เคยบันทึกว่าถือเป็น drift (ขัด policy ปัจจุบัน) | แก้เอกสารให้ตรง policy (ทำแล้วใน Phase A) |
| ร้านสมัครเอง = Standalone | เริ่ม Standalone, ได้ `shop_code` (`R+6`), ยังไม่ผูก Core | `Shop.code` = shop code, `coreCompanyId` ไม่ถูกตั้งตอน register; login ใช้ shop code เฉพาะ shared test email | **Compliant** | ไม่มีสถานะ "mode=standalone/franchise" explicit ใน schema (อนุมานจาก `coreCompanyId`/flow) | ไม่จำเป็นต้องเพิ่ม schema ตอนนี้; ระบุในเอกสารว่า standalone = ไม่ผูก Core |
| ขอ license ร้าน Standalone | ขอ/ต่ออายุ `license_key` โดยตรงกับ MBA (ไม่ส่ง `shop_code` ให้ CORE) | หน้า Settings > License ให้กรอก key แล้วเรียก `/api/license/configure`/`/api/license/status` ซึ่งตรวจกับ MBA (`lib/license.ts`, `verifyLicenseWithMBA`) | **Compliant (เชิงเทคนิค)** | กระบวนการ "ขอรับ key จาก MBA" เป็น off-system/process; UI ไม่ได้แยกคำแนะนำ standalone vs franchise | RT3: ปรับ UX copy ให้ชัดว่าร้าน standalone ติดต่อ MBA โดยตรง; ร้าน franchise ให้ติดต่อ CORE |
| ขอ license ร้าน Franchise | ขอผ่าน CORE แล้ว CORE ไปขอ `license_key` จาก MBA ให้ (CORE ไม่มีสิทธิ์ออก license) | Retail ไม่ได้ออก license เอง (ถูกต้อง) แต่ก็ไม่บล็อกการกรอก key ใด ๆ ที่ MBA verify ผ่าน | **Partial** | ไม่มี guard ว่าร้านที่ผูก Core ต้องรับ key ผ่าน flow CORE เท่านั้น (เป็น policy/process gap) | ระบุในเอกสาร/UX; ถ้าจะบังคับต้องออกแบบกับ CORE/MBA (ไม่ใช่แก้ลำพัง) |
| Franchise วิธีที่ 1 (สมัครเองแล้วผูก CORE) | ลูกค้าสมัครเองได้ `shop_code` -> ส่งให้ CORE -> CORE ออก `link_code` ผูกเครือ + ขอ license จาก MBA ให้ | มี `/staff/settings` tab เชื่อมต่อ Core + `POST /api/core-link` รับ code แล้ว claim กับ Core; หลัง link เก็บ `coreCompanyId` และ replay outbox | **Partial** | คำว่า "link code" ใน UI แสดงเป็น "รหัสลิงก์" (พอเข้าใจ) แต่คู่กับ "คีย์เชื่อมต่อ Core" (bridge credential) ทำให้สับสน; ไม่มีข้อความว่าไม่ใช่ license | RT3 ปรับ copy/label |
| Franchise วิธีที่ 2 (CORE สมัครให้) | CORE สมัคร/ผูก `shop_code`+`license_key` แล้วส่ง credential ให้ร้าน | ไม่มี flow นี้ใน Retail (Retail เป็นปลายทางรับใช้งาน) | **N/A (นอกขอบเขต Retail)** | ต้องพึ่ง CORE/MBA workflow | ไม่แตะโค้ด Retail; บันทึก dependency |
| Bridge sync เมื่อยังไม่ผูก Core | ต้องไม่ทำให้ standalone พัง; franchise push sync เป็นนโยบาย production | `lib/bridge-sync.ts`: ถ้าไม่มี hub config -> `ok:true, skipped:true` (ไม่เขียน outbox). ถ้ามี config แต่ไม่มี `coreCompanyId` -> เขียน outbox status `awaiting_link` และ `ok:true, skipped:true, awaitingLink:true` (ไม่ส่ง). เมื่อ link แล้ว replay ได้ | **Compliant (เชิงพฤติกรรม)** | `awaiting_link` เป็นสถานะเทคนิค; API `/api/bridge-sync` เปิดเผยสถานะ/lastError ตรง ๆ (admin-only) แต่ยังเป็นศัพท์เทคนิค | พิจารณา UX ภาษาในหน้าที่แสดงสถานะ sync (ถ้ามี UI) ในรอบโค้ด |
| คำศัพท์ `license_key` / `link_code` / `shop_code` | ต้องไม่สับสน | code ใช้ชื่อถูกบางจุด (`normalizeLinkCode`, `shop_code`) แต่ UI/settings แสดงปนกับ "คีย์เชื่อมต่อ Core" (bridge credential) | **Partial** | เสี่ยงผู้ใช้สับสน bridge key / link code / license key | RT3 |

## 2) ความปลอดภัย & Guardrails (proxy.ts, JWT/cookie session, license_read_only, bridgeKeyEnc, SEC-01..03)

| หัวข้อ | หลักฐานโค้ด | สถานะต่อ Policy/ความปลอดภัย | ความเสี่ยง | แนวทางแก้ (เสนอ, ไม่ทำใน Phase A) |
|---|---|---|---|---|
| `proxy.ts` ใช้แทน middleware | `proxy.ts` มี `export function proxy()` + matcher; ไม่มี `middleware.ts` | **Compliant** | ไม่มี | คงไว้ |
| Session/JWT/cookie | `lib/auth/session.ts`: JWT HS256, อายุ 7 วัน, cookie `httpOnly`, `sameSite=lax`, `secure` ใน production, `maxAge=0` ตอน logout; ตรวจ secret แข็งแรงใน production | **Partial** | ไม่มี revocation/session invalidation ฝั่ง server (SEC-04 เดิม); อายุ 7 วันนาน | พิจารณา session version/revoke/TTL สั้น (งาน code กลาง/ต้องออกแบบ) |
| License read-only enforcement | `proxy.ts` ใส่ `x-mbs-write:1` ให้ write methods (ยกเว้น `/api/license/*`, `/api/auth/*`) และลบ header ปลอมจาก client; `lib/auth/rbac.ts` อ่าน header นี้แล้วบังคับ `getShopLicenseCached` + `isLicenseReadOnly` | **Compliant ตาม design ปัจจุบัน** | fail-open ตอน MBA ติดต่อไม่ได้/ตรวจไม่ได้ตาม logic license (`unverified` path ใน verify/signed offline) — ตั้งใจลด lock ร้านผิด แต่ต้องสื่อสารชัด | ตรวจ copy/สถานะ UI ให้แยก "ตรวจไม่ได้ชั่วคราว" vs "หมดอายุ/ถูกระงับ" (มีบางส่วนแล้วใน license logic/UI) |
| `bridgeKeyEnc` | `lib/bridge-key.ts` ถอดรหัสด้วย `SESSION_SECRET`; `lib/core-link.ts` ใช้ per-shop key ก่อน legacy token | **Partial** | ผูกความลับกับ `SESSION_SECRET`; ถ้า rotate secret กระทบ decrypt; ไม่มี audit log การเปลี่ยน key ในรายงานนี้ | ทบทวน key management/rotation/audit ในรอบถัดไป (ไม่แตะ prod) |
| RBAC tenant isolation | `lib/auth/rbac.ts` ตรวจ session companyId, user active, tenant ตรง user row, role จาก DB ปัจจุบัน | **Compliant (จุดที่ตรวจ)** | ต้องคงวินัยทุก route ใช้ `requireRole` + tenant จาก guard | คง test tenant isolation/audit ต่อเนื่อง |
| SEC-01 Upload (`/api/upload`) | ตรวจ role admin + license gate ผ่าน requireRole; ตรวจนามสกุล/magic bytes/ขนาดจริง; เก็บ Vercel Blob `private` แต่ชื่อไฟล์ใช้ `Date.now()+Math.random` และ namespace `product-images/` ไม่แยก tenant | **Partial (Medium)** | ไฟล์ปลอมลดลงมาก แต่ยังมีความเสี่ยง namespace/ชื่อไฟล์คาดเดาได้/ไม่มี tenant prefix; ไม่มี tenant ownership metadata | RT2: ใช้ `randomUUID`, ใส่ tenant prefix, พิจารณา signed URL/ownership (ต้องออกแบบ) |
| SEC-02 Image proxy (`/api/images/[...pathname]`) | อ่าน blob private แบบ public proxy; ตรวจ content-type allowlist + nosniff; **ไม่มี auth/tenant scope** | **Partial (Medium)** | ใครรู้ pathname อาจอ่านไฟล์ได้ข้ามร้าน (ไม่มี listing) | RT2: เพิ่ม auth หรือ signed URL + tenant/path validation |
| SEC-03 Rate limit login/API | `/api/auth/login` ใช้ shared DB-backed limiter (`lib/shared-rate-limit.ts`) ต่อ IP+email; `proxy.ts` ใช้ in-memory limiter 120/นาที/IP สำหรับ API; register ใช้ in-memory limiter | **Partial (Medium)** | shared limiter fail-open เมื่อ DB/ตารางมีปัญหา; XFF trust boundary; in-memory ไม่แชร์ข้าม instance; ตาราง `mbs_retail_rate_limits` ยังต้องยืนยัน prod | RT2: กำหนด trust boundary, cleanup/monitoring, ยืนยัน migration/ตาราง prod กับ MBA (ไม่แก้ prod ตอนนี้) |
| CSP/headers | `next.config.ts` มี HSTS/XFO/nosniff/referrer/permissions-policy แต่ **ไม่มี CSP** | **Gap** (สอดคล้อง SEC-05 เดิม) | XSS impact สูงขึ้นหากมีช่องโหว่ | วาง CSP ในรอบถัดไป (ต้องทดสอบไม่ให้พัง UI) |
| ไม่มี SSO/ไม่รับ tenant จาก client | login/register ไม่มี SSO; routes ใช้ tenant จาก session guard | **Compliant** | — | คงไว้ |

## 3) UX Copy Audit — `/staff/settings` แท็บ "เชื่อมต่อ Core" และ Error Messages

### หลักฐานที่ตรวจ
- `app/staff/settings/page.tsx` (แท็บ `core-link`, `license`)
- `app/api/core-link/route.ts` (ข้อความ error/success)
- `app/api/bridge-sync/route.ts` (สถานะ awaiting_link/dead/pending)

### ผลตรวจ (UX Copy / ความสับสนคำศัพท์)

| จุด | ข้อความ/พฤติกรรมปัจจุบัน | ประเมิน | ความเสี่ยง | ข้อเสนอแก้ (RT3) |
|---|---|---|---|---|
| ชื่อแท็บ | `เชื่อมต่อ Core` | ใช้ได้ แต่ต้องไม่ปนกับ license | ผู้ใช้บางคนอาจคิดว่าเป็นการเปิดใช้งาน license | เพิ่มคำอธิบายสั้น: "สำหรับเชื่อมร้านเข้ากับ Core (ไม่ใช่การเปิด License)" |
| Bridge credential | `คีย์เชื่อมต่อ Core (ของร้านนี้)` / placeholder "วางคีย์จาก Core" | เสี่ยงสับสนกับ `link_code` และ `license_key` | ผู้ใช้อาจใส่ license key ผิดช่อง หรือสับสนว่าคีย์นี้คือ license | เปลี่ยนชื่อให้ชัด เช่น "คีย์เชื่อมต่อระบบ Core (Bridge Key)" + helper ว่าไม่ใช่รหัสลิงก์และไม่ใช่ License |
| Link code | `ขอรหัสลิงก์จากผู้ดูแล Core แล้วใส่ที่นี่เพื่อเชื่อมต่อ` / `ใส่รหัสลิงก์` | ใกล้เคียง policy (`link_code`) | ยังไม่ชัดว่าเป็น "คีย์ผูกเชื่อมโยงเครือ" และไม่ใช่ license | ใช้คำว่า "รหัสเชื่อมโยงร้าน (Link Code)" + ระบุว่า CORE ออกให้เพื่อผูกเครือเท่านั้น ไม่ใช่ License |
| สถานะแสดงผล | `Shop Code: ...` / `Company: ...` | มีศัพท์อังกฤษ/technical label | ผู้ใช้ทั่วไปอาจไม่รู้ว่า Shop Code คืออะไร; label ผสมภาษา | เปลี่ยนเป็น "รหัสร้าน (Shop Code)" / "บริษัทใน Core" หรือข้อความไทยที่เข้าใจง่าย |
| Error จาก API | `Core ตอบกลับ company_id ไม่ถูกต้อง` (`app/api/core-link/route.ts`) | **มีศัพท์เทคนิคหลุด** (`company_id`) | ขัด DoD ข้อ 3 | แปลเป็นภาษาคน เช่น "ข้อมูลบริษัทที่ระบบ Core ส่งกลับมาไม่ถูกต้อง กรุณาลองใหม่หรือติดต่อผู้ดูแล" |
| Error จาก API | `ร้านนี้ยังไม่ได้เชื่อม Core` / `ยกเลิกการเชื่อมต่อไม่สำเร็จ` ฯลฯ | พอเข้าใจได้ | เล็กน้อย | ตรวจรวมรอบ RT3 |
| Error ฝั่ง UI | `เกิดข้อผิดพลาด` / `เชื่อมต่อไม่ได้ กรุณาลองใหม่` (license tab) | พอเข้าใจได้ แต่กว้าง | ไม่บอกสาเหตุที่ผู้ใช้แก้ได้ | คงข้อความกลางแต่เพิ่มคำแนะนำถัดไป (เช่น ตรวจอินเทอร์เน็ต/ลองใหม่) |
| Bridge sync statuses | API คืน `awaiting_link/pending/failed/dead` | Technical (admin API) | ถ้านำไปแสดง UI ตรง ๆ จะผิด DoD ข้อ 3 | ถ้าทำ UI ให้ map เป็นภาษาไทยที่เข้าใจง่าย |

**สรุป UX Copy Audit:** พบความเสี่ยงหลักคือ **สับสนคำศัพท์ 3 ชนิด** (bridge credential / link code / license key) และมี **ศัพท์เทคนิคหลุด** อย่างน้อย `company_id` ใน error message. ยังไม่พบคำว่า JSON/401/outbox หลุดในหน้า settings โดยตรง แต่สถานะ sync เป็นคำเทคนิคใน API.

## 4) ความเสี่ยง DB / Migration / Grants ที่ต้องยืนยันกับ MBA

| รายการ | สิ่งที่พบจากโค้ด/เอกสาร | ความเสี่ยง | ต้องยืนยันกับ MBA/Owner |
|---|---|---|---|
| ตาราง `mbs_retail_rate_limits` (shared rate limit) | `lib/shared-rate-limit.ts` ใช้ตาราง `mbs_retail_rate_limits`; ถ้าไม่มี/DB ล่มจะ fail-open (`console.error` แล้วอนุญาตผ่าน) | บน production อาจยังไม่มีตาราง/สิทธิ์ ทำให้ rate limit ไม่ทำงานจริงโดยไม่เตือนผู้ใช้ | ยืนยันว่า migration/table มีอยู่บน prod หรือยัง; ใครเป็น migrator role; grants ให้ `mbs_retail_app` ครบ; ห้ามแก้ prod โดยไม่อนุมัติ |
| `mbs_retail_receipt_sequences` / migration receipt | README ระบุ migration `mbs_retail_add_receipt_sequences` ยังไม่ apply บน production (ข้อความเก่า 2026-11-25) แต่โค้ดปัจจุบันพึ่งตารางนี้และมี fallback ใน payments | ถ้า prod ยังไม่มีตาราง จะ fallback เลขใบเสร็จแบบไม่ atomic/ไม่เป็น sequence เดิม; เสี่ยงรูปแบบเลขไม่ตรงคาด | ยืนยันสถานะ migration จริงบน Neon/prod กับ MBA/owner (read-only check) ก่อนแตะ |
| Migration drift รวม | README ระบุ dev/prod migration status ไม่ครบ/ไม่ยืนยันหลายรายการ (ข้อความเก่า) | เอกสารสถานะ migration อาจล้าสมัยมาก เสี่ยงสั่งงานผิด | ขอรายงานสถานะ migration จริงจาก DBA/MBA (ไม่ใช่เดา) |
| Grants สำหรับตารางใหม่ | มีตารางใหม่หลายตัวใน schema (`promotions`, `bridge_sync_events`, `receipt_sequences` ฯลฯ) | ถ้า grant ไม่ครบ app role จะ INSERT/UPDATE ไม่ได้หรือ fail-open บางส่วน | ยืนยัน grants ของ `mbs_retail_app` บนทุกตาราง `mbs_retail_*` |
| สิทธิ์ cross-app DB | Policy MBA กำหนด CORE read-only + RLS/views เฉพาะร้านที่ผูก | ยังไม่ได้ตรวจใน phase นี้ว่า view/RLS สำหรับ retail ฝั่ง CORE ตรงนโยบาย | ให้ MBA ตรวจตาม POLICY v1.0 (ไม่ใช่งาน retail app code) |
| Franchise Push Sync | Policy ใหม่ระบุ franchise/offline push ขึ้น Neon; MBA ไม่ดึงรายวัน | `bridge-sync.ts` เป็น outbox ไป Core bridge (คนละเรื่องกับ Neon push sync) — ชื่อ/ความเข้าใจอาจปน | ต้องแยกคำว่า "bridge sync ไป Core" ออกจาก "franchise push sync ขึ้น Neon" ในเอกสาร/สื่อสาร |
| Backup/secret redaction | Policy MBA กำหนด backup ต้อง redact ความลับ | นอกขอบเขตโค้ด retail นี้โดยตรง แต่เกี่ยวกับข้อมูลร้านที่ซิงค์/สำรอง | ยืนยันกับ MBA ว่า backup flow redact แล้ว |

## สรุปสถานะ Gap (Phase A)
- **Compliant/ส่วนใหญ่ตรง:** `/register` เปิด (Standalone First), shop code `R+6`, license ตรวจผ่าน MBA (ไม่ออกเอง), proxy แทน middleware, tenant guard ใน RBAC, bridge outbox ไม่ทำให้ standalone พังเมื่อไม่ผูก Core
- **Partial/ต้องแก้ในรอบถัดไป (รออนุมัติ):** UX copy สับสน bridge key / link code / license (RT3), error message มีศัพท์เทคนิค `company_id` (RT3), SEC-01/02/03 residual (RT2), CSP ไม่มี (SEC-05), session revocation ไม่มี (SEC-04)
- **ต้องยืนยันกับ MBA/Owner:** สถานะ migration/grants จริงบน prod (`mbs_retail_rate_limits`, `mbs_retail_receipt_sequences` ฯลฯ), trust boundary/rate-limit deployment, ความหมาย franchise push sync vs bridge sync

## ข้อเสนอแผนแก้ (รออนุมัติพี่ฆัง ก่อนลงโค้ด)
- **RT1 (Docs/Policy alignment):** ปรับ AGENTS/README/MAINTENANCE ให้ตรง root policy v1.0 และโค้ดจริง 448e760 (ทำใน Phase A นี้)
- **RT2 (Security residual):** แก้ SEC-01/02/03 แบบจำกัดขอบเขต (upload tenant prefix + randomUUID, image proxy auth/signed URL, rate-limit hardening/monitoring/migration confirm) — ต้องแยกงานย่อย + UAT
- **RT3 (UX Copy):** แก้แท็บเชื่อมต่อ Core ให้แยก "Bridge Key / รหัสเชื่อมโยงร้าน (Link Code) / License Key" ชัดเจน + ลบศัพท์เทคนิคใน error — ต้องทดสอบคลิกจริง
- **RT4 (DB confirmation):** ทำรายงานตรวจ migration/grants กับ MBA (read-only) ก่อนแตะ prod

## Verification (Phase A)
- `pnpm typecheck`: **PASS** (exit 0)
- `pnpm build`: **PASS** (exit 0, Next.js 16.4.6 Turbopack; มี warning เดิมเรื่อง middleware->proxy deprecation และ baseline-browser-mapping อายุ)
- ไม่ได้แก้โค้ดแอป, ไม่ได้รัน migration, ไม่ได้แตะ production DB, ไม่ได้ push/deploy

## รายงานสถานะ
**Dev Complete (Docs-Only, รอพี่ฆังตรวจ)** — ไม่ใช่ "ผ่าน" งานฟีเจอร์/ความปลอดภัย เพราะเป็น Phase A เอกสารเท่านั้น และยังไม่ได้ UAT คลิกจริงตาม DoD ใหม่

## Follow-up: Local security remediation (2026-12-28)

- `app/api/auth/logout/route.ts` no longer suppresses a failed `tokenVersion` update; the cookie is cleared only after revocation succeeds.
- `app/api/auth/me/route.ts` now uses `requireRole()` and returns no user for a revoked, inactive, or tenant-mismatched session. This supersedes the Phase A note that session revocation was absent for guarded API routes; the `/api/auth/me` bypass was independently reproduced during Local testing.
- Implementation is in the current worktree and remains uncommitted per the task's no-commit constraint. Post-change runtime replay/UAT remain pending; this addendum does not mark the task `[DONE]`.
