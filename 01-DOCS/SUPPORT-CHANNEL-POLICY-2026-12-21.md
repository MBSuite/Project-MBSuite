# นโยบายและแผนช่องทางสนับสนุนลูกค้า (Support Channel Policy & Plan)

> อนุมัติทิศทางโดย: **พี่ฆัง · 2026-12-21**
> ผู้เขียน/ผู้ดูแล: ฌอน · สถานะ: **นโยบายมีผลทันทีในเรื่องทิศทาง** · การแตะ Production / env / deploy / credential ยังต้องผ่านคำสั่งเจ้าของ + TOTP ตามกฎ MBSuite
> ขอบเขต: MBSuite ทุกแอป — Core, 6 โมดูลธุรกิจ, MBA, MBSuite.Dev
> เอกสารนี้คือ **นโยบาย + แผน** ยังไม่ได้แก้โค้ดหรือตั้งค่าระบบใด ๆ

---

## 1. การตัดสินของเจ้าของ (ข้อมูลตั้งต้นที่ห้ามเปลี่ยนโดยลำพัง)

| ID | การตัดสิน | เหตุผล |
|---|---|---|
| D1 | แยก **ซัพพอร์ต** ออกจาก **ขาย** เต็มรูปแบบ | คนละวัตถุประสงค์ คนละจุดวัดผล อย่าให้ปุ่มเดียวทำสองงาน |
| D2 | **ฟอร์มในแอป → Support Inbox** เป็นช่องทางหลักของปัญหาการใช้งาน | แนบบริบท (ร้าน/โมดูล/เวอร์ชัน/หน้า) ได้อัตโนมัติ และมีสถานะสำเร็จให้ผู้ใช้เห็น |
| D3 | ใช้ **LINE OA** เป็นช่องทาง **ฝ่ายขาย (Sales)** — ฝ่ายขายตอบเองใน LINE OA · วาง CTA/ลิงก์ LINE OA บน **MBSuite.Dev** (เว็บการตลาด) เป็นจุดติดต่อหลักสำหรับลูกค้าใหม่/สอบถามแพ็กเกจ | ลูกค้า SME ไทยคุ้น LINE · ฝ่ายขายตอบได้ทันที ไม่ต้องสร้างระบบใหม่ตอนนี้; แยกออกจากซัพพอร์ตในแอปชัดเจน |
| D4 | **ตัดเบอร์โทร/WhatsApp ทิ้ง** | ยังไม่มีคนรับประจำ → อย่าสร้างความคาดหวังผิด |
| D5 | อีเมล `grids@microtronic.biz` เก็บไว้เป็น **ทางรอง** | ต้องการแนบไฟล์เอง / ติดต่อตรงได้ แต่ไม่ใช่ทางเดียว |
| D6 | ทุกการส่งต้องมี **ข้อความสำเร็จ + เลขที่คำขอ** | `mailto:` เป็นแค่เปิดโปรแกรมภายนอก หน้าเว็บไม่มีทางรู้ว่าส่งจริงหรือไม่ |

**ลำดับความสำคัญของช่องทาง:** ฟอร์มในแอป (ซัพพอร์ตปัญหาการใช้งาน) > LINE OA บน MBSuite.Dev (ฝ่ายขาย/สอบถามก่อนซื้อ) > อีเมล (รอง) > ไม่มีช่องทางโทร

---

## 2. ความเป็นจริงปัจจุบัน (ตรวจจากโค้ด/เอกสาร 2026-12-21 — ไม่เดา)

| รายการ | สถานะจริง | หลักฐาน |
|---|---|---|
| หน้า `/help` | มีครบ 8 แอป แสดง `mailto:grids@microtronic.biz` เป็นช่องทางเดียวที่มองเห็น · โค้ดยังอ่าน `SUPPORT_LINE_URL` / `SUPPORT_PHONE` แต่ยังไม่ตั้งค่าจึงไม่แสดง | `00-PRODUCTS/*/app/help/page.tsx` ทุกแอป |
| Support Inbox | **มีอยู่แล้ว**: `/admin/support` + `/api/support/threads*` + ตาราง `support_channels` / `support_threads` / `support_messages` / `support_events` + สิทธิ์ `support` (read/create/update) | `docs/SUPPORT_CHANNELS.md` · `migrations/add_support_tables.sql` · `.agents/tasks/support-inbox-ui/review.md` |
| ฟอร์มฝั่งโมดูล → Inbox | **ยังไม่มี** · schema เตรียม `provider = 'inapp'` ไว้แล้ว แต่ยังไม่มี endpoint รับส่งจากแอปที่ไม่มี session ร่วมกับ Core | `support_channels.provider` = `line\|discord\|inapp` |
| Discord | **มีแค่ incoming webhook 1 ตัวต่อโปรเจกต์ (7 ตัว)** = แจ้งทางเดียวภายใน · `supportsOutbound("discord")` คืน `false` → ยังตอบกลับใน Discord ไม่ได้ **ยังไม่มีบอท two-way** (คงไว้เป็นช่องทางภายใน/แจ้งเตือน ไม่ใช่ช่องขายหลัก) | `docs/SUPPORT_CHANNELS.md` §โมเดล/§Endpoint · `lib/support-outbound.ts:31` |
| LINE | เป็นช่องทาง two-way เดียวที่ต่อเข้า Inbox (`/api/support/line/webhook`) · signature/idempotency ผ่าน E2E 11/11 + inbox 14/14 เมื่อ 2026-11-12 | `docs/SUPPORT_CHANNELS.md` §E2E |
| งานค้างเดิม | ยังไม่มี user จริงผูก group `Support` · key rotation ยังไม่ทำ | `docs/SUPPORT_CHANNELS.md:192–195` |

> **ข้อสรุป:** ไม่ต้องสร้าง Inbox ใหม่ — ต้องสร้าง **ทางเข้า (ฟอร์ม + endpoint)** สำหรับซัพพอร์ตในแอป และวาง **LINE OA CTA บน MBSuite.Dev** สำหรับฝ่ายขาย

---

## 3. โครงสร้างเป้าหมาย

```
ลูกค้าใหม่ / ผู้สนใจซื้อ (เว็บการตลาด)
   └─ MBSuite.Dev → CTA "แชท LINE OA ฝ่ายขาย" ──► LINE OA (ฝ่ายขายตอบเอง)
                                                   ├─ ถามราคา/แพ็กเกจ/ใบเสนอราคา
                                                   └─ นัดเดโม/ส่งข้อมูลสมัคร

ผู้ใช้ในแอป (8 แอป)
   └─ /help → [ส่งข้อความถึงทีมงาน] ──(provider=inapp)──► Support Inbox (Core /admin/support)
                                                          ├─ status: open|pending|closed
                                                          ├─ priority: low|normal|high|urgent
                                                          └─ ตอบกลับผ่าน inbox (ตาม provider ที่รองรับ)

อีเมล grids@microtronic.biz (รอง) ── ตอบเองโดยมนุษย์ / ไม่ auto-create ticket
Discord webhook ภายใน (มีอยู่แล้ว) ── แจ้งเตือนทีมเท่านั้น ไม่ใช่ช่องคุยลูกค้า
โทร / WhatsApp ── ❌ ไม่มี
```

**กฎเหล็ก:**
- **LINE OA = ฝ่ายขายเท่านั้น** (ถามราคา/ซื้อ/ต่ออายุ/เดโม) — ถ้าลูกค้าคุยเรื่องบั๊กการใช้งาน ให้ฝ่ายขายส่งลิงก์ `/help` ในแอปกลับมาเพื่อให้แนบรหัสร้าน/เวอร์ชันอัตโนมัติ
- **ห้าม**ให้ฝ่ายขายรับรหัสผ่าน/session token/bridge key จากลูกค้าทาง LINE
- เรื่องเฉพาะร้าน (ชื่อร้าน/รหัสร้าน/ข้อมูลลูกค้า/ยอดเงิน) **ห้าม**โพสต์ในช่องสาธารณะ

---

## 4. Discord — ห้องและบทบาทบอท

## 5. ฟอร์มในแอป → Support Inbox (ช่องทางหลัก)

### 5.1 ที่อยู่และของที่แนบอัตโนมัติ

ปุ่มหลักใน `/help` ทุกแอป: **"ส่งข้อความถึงทีมงาน"** · กดแล้วฟอร์ม + ส่ง → ได้เลขที่คำขอทันที

| ฟิลด์ | แหล่งข้อมูล | แนบอัตโนมัติ? |
|---|---|---|
| `shopCode` | session / ข้อมูลร้านในแอปนั้น | ✅ |
| `module` / `productKey` | ค่าคงที่ของแอป (`core\|fnb\|hotel\|pharmacy\|rental\|retail\|service`) | ✅ |
| `appVersion` | build/version ของแอป (MISSING: ต้องตกลงแหล่งค่าก่อน implement) | ✅ |
| `route` | หน้าที่ผู้ใช้ค้างอยู่ | ✅ |
| `timestamp` + browser/OS ย่อ | client | ✅ |
| `email` / `subject` / `message` | ผู้ใช้กรอก (หรือ email จาก session ถ้ามี) | ❌ กรอก |
| ปลายทางฝ่ายซัพพอร์ต | Support Inbox (Core) | — |

**ห้ามแนบเด็ดขาด:** session token, bridge key, `SUPPORT_TOKEN_ENCRYPTION_KEY`, password, secret, ข้อมูลส่วนตัวของลูกค้าร้าน (PDPA), เนื้อหา DB เต็ม

### 5.2 ปลายทางและการแสดงผล

- เขียนเข้า Inbox ด้วย `provider='inapp'` (schema รองรับอยู่แล้ว) → ปรากฏใน `/admin/support` เหมือน thread อื่น
- **ข้อความสำเร็จ:** `ส่งข้อความแล้ว · เลขที่คำขอ #SUP-xxxxx · เราจะตอบกลับทางอีเมลที่คุณให้ไว้`
- **ข้อความล้มเหลว:** ต้องบอกตรงว่า "ยังส่งไม่สำเร็จ" + ให้ก็อปปี้ข้อความไปส่งอีเมลแทน — **ห้ามแจ้งสำเร็จปลอม**
- ปุ่ม ≥ 44×44px · ฟอนต์เนื้อหา 16px ตาม `mbsuite-ux-skill` · ตรวจคลิกจริง 320/390/768/1280px เก็บหลักฐานก่อนปิดงาน

### 5.3 ปัญหาที่ต้องตัดสินก่อน implement (MISSING)

- โมดูลไม่มี SSO ร่วมกับ Core → ต้องเลือกวิธียืนยันตัวตนสำหรับ endpoint ส่งฟอร์ม (เช่น bridge-style API key ต่อร้าน หรือ endpoint ที่เซ็นด้วย key ของร้าน) **ห้ามใช้ session ของ Core แท้เพราะไม่มี**
- `company_id` ของร้าน standalone ที่ยังไม่ link Core = `null` → ต้องตกลงว่าจะเก็บ ticket อย่างไรโดยไม่เดา company id (ดู `TEST-DATA-MASTER.md` ข้อ 17)

---

## 6. อีเมล / โทร / LINE

| ช่องทาง | นโยบาย | การดำเนินการ |
|---|---|---|
| `grids@microtronic.biz` | เก็บเป็นทางรอง แสดงใต้ปุ่มหลักด้วยข้อความ "หรือส่งอีเมลโดยตรง" | ยังเป็น `mailto:` ได้ แต่ **ต้องมีข้อความสำเร็จจากฟอร์มอยู่เหนือมัน** · อย่าเขียนว่า "ส่งแล้ว" หลังกด mailto |
| เบอร์โทร / WhatsApp / `SUPPORT_PHONE` | ❌ ตัดทิ้ง | ลบการแสดง `tel:` ออกจาก `/help` ทั้ง 8 แอป (ตอนนี้ยังไม่ตั้งค่า → ไม่โผล่ แต่ต้องลบโค้ดด้วย) |
| LINE OA (ฝ่ายขาย) | ✅ ช่องทางขายหลักบน MBSuite.Dev | วางปุ่ม/QR/ลิงก์ LINE OA บน MBSuite.Dev (และหน้าการตลาดที่เกี่ยวข้อง) · ตั้ง Rich Menu ใน LINE OA Manager/Console · ไม่ใส่ LINE เป็นช่องทางซัพพอร์ตใน `/help` |
| LINE ใน `/help` แอป | ❌ ไม่ใช้เป็นช่องซัพพอร์ต | ไม่เพิ่ม LINE ลง `/help` ของแอป; ฝั่ง backend LINE webhook ที่ Core **ยังคงเดิมห้ามแตะ** จนกว่าจะมีแผน migration ที่อนุมัติ (แตะ env/deploy ต้องคำสั่งเจ้าของ + TOTP) |

---

## 7. แผนเป็นเฟส (Phase plan)

| เฟส | งาน | เกณฑ์ผ่าน (ตรวจได้จริง) | ต้องอนุมัติ/TOTP |
|---|---|---|---|
| **0 — ตัดสิน** | เจ้าของตอบ: (ก) endpoint auth ของฟอร์ม in-app (ข) LINE OA URL/QR + ข้อความ Rich Menu ที่อนุมัติ (ค) หน้า MBSuite.Dev ไหนจะวาง CTA (ง) ใครเป็นฝ่ายขายรับแชท | มีคำตอบบันทึกในเอกสารนี้ก่อนแตะโค้ด | — |
| **1 — LINE OA ฝ่ายขาย (MBSuite.Dev)** | วาง CTA/QR LINE OA บน MBSuite.Dev + ตั้ง Rich Menu ใน LINE OA Manager + ข้อความต้อนรับแยกขาย/ซัพพอร์ต | คลิกจากหน้า MBSuite.Dev ไป LINE OA ได้จริง · Rich Menu มีปุ่ม “สอบถามราคา/แพ็กเกจ” และ “ปัญหาการใช้งาน → ไป /help” · ตรวจ UI หน้าเว็บจริง 320/390/768/1280 | deploy เว็บ = ต้อง (ตั้งค่า LINE OA ใน Console ฝ่ายขายทำได้) |
| **2 — ฟอร์ม + Inbox (ซัพพอร์ตแอป)** | ทำ `/help` 8 แอป → endpoint `provider='inapp'` → success state + ticket id → ตรวจ UX จริง | 3 คลิกจาก `/help` ได้เลขที่คำขอ · ticket ใน `/admin/support` มี `shopCode/module/version/route` ครบ 100% · ไม่มี secret ในข้อความ · คลิกผ่าน 320/390/768/1280 พร้อมภาพหลักฐาน | deploy + env = ต้อง |
| **3 — เก็บกวาด** | ตัด `tel:`/LINE ออกจาก `/help` แอป · seed user เข้ากลุ่ม `Support` · key rotation · (ถ้าจะย้าย LINE backend ไป MBA) ทำแผน migration แยก | `/help` ไม่มี LINE/โทร · inbox มีคนรับจริง · rotation บันทึก | ปิด/เปลี่ยน env / deploy = ต้อง |
| **4 — วัดผล** | ดู ticket 2 สัปดาห์แรก แยกนับ support vs sales | report แยก 2 หมวดห้ามรวม | — |

> ลำดับแนะนำ: ทำ **เฟส 1 (LINE OA sales บน MBSuite.Dev)** ได้เลยโดยไม่แตะ backend · เฟส 2 ค่อยทำเมื่อพร้อมออกแบบ endpoint auth

---

## 8. ความเสี่ยง / สิ่งที่ยัง MISSING

| รายการ | ระดับ | รายละเอียด |
|---|---|---|
| tenant leak ในช่องสาธารณะ | 🔴 | ห้ามโพสต์ข้อมูลเฉพาะร้าน (รหัสร้าน/ยอด/ลูกค้า) ในช่องสาธารณะ; ถ้าอนาคตมี Discord/ชุมชน ต้องใช้ private thread + map `company_id` |
| endpoint auth ของฟอร์ม | 🔴 | โมดูลไม่มี Core session → ยังไม่มีวิธีส่งเข้า Inbox อย่างปลอดภัย (ข้อ 5.3) |
| `appVersion` | 🟠 | ยังไม่มีแหล่งค่ากลาง ต้องตกลงก่อนแนบ |
| แหล่งราคาของฝ่ายขาย | 🟠 | ยังไม่ชี้แหล่งความจริงราคา/แพ็กเกจสำหรับ Rich Menu และข้อความตอบลูกค้า → ฝ่ายขายต้องใช้แหล่งที่เจ้าของอนุมัติเท่านั้น ห้ามแต่งราคา |
| PDPA / retention | 🟠 | ข้อความลูกค้าเป็น personal data — ยังไม่มีนโยบายเก็บกี่วัน (ค้างตั้งแต่ 2026-11-12) |
| Support group ไม่มีคน | 🟠 | ticket จะเข้า inbox แต่ไม่มีมนุษย์รับ → ต้อง seed user จริงก่อน Phase 3 |
| key rotation | 🟠 | ค้างตั้งแต่ 2026-11-12 (owner-side) |
| `grids@microtronic.biz` | 🟢 | ยังไม่มีข้อความ "สำเร็จ" เพราะ `mailto:` ไม่มีสถานะ — แก้ด้วยฟอร์มตาม D6 |

**MISSING (ต้องได้ก่อนลงมือ):** LINE OA URL/QR + ข้อความ Rich Menu ที่อนุมัติ · หน้า MBSuite.Dev ที่จะวาง CTA · แหล่งราคาที่อนุมัติ · วิธี auth endpoint ฟอร์ม in-app · แหล่ง `appVersion` · คนรับ group `Support` · SLA ตอบกลับ · retention วัน

---

## 9. เอกสารอ้างอิง

- `00-PRODUCTS/Micro-Business-Suite/docs/SUPPORT_CHANNELS.md` — **status/implementation record เดิม** (2026-11-12) ใช้ดูรายละเอียด LINE/Discord webhook, migration, E2E · **นโยบายนี้เหนือกว่าเฉพาะเรื่องทิศทางช่องทาง** ไม่ได้ลบข้อมูลเดิม
- `00-PRODUCTS/Micro-Business-Suite/lib/support-outbound.ts` — กฎ outbound ปัจจุบัน (`supportsOutbound('discord') = false`)
- `00-PRODUCTS/Micro-Business-Suite/migrations/add_support_tables.sql` — `provider = line|discord|inapp`
- `mbsuite-ux-skill` — ฟอนต์/sidebar/touch target/วิธีตรวจ UX จริง
- `TEST-DATA-MASTER.md` ข้อ 17 — mapping ร้านกับ `company_id` (ห้ามเดา standalone)

## 10. ประวัติการเปลี่ยนแปลง

| วันที่ | ผู้ทำ | รายการ |
|---|---|---|
| 2026-12-21 | ฌอน | จัดทำนโยบายตามคำตัดสินพี่ฆัง: ฟอร์ม→Inbox หลัก · Discord แทน LINE พร้อมบอทคัดกรอง · ตัดโทร/WhatsApp · อีเมลเป็นทางรองพร้อมข้อความสำเร็จ |
