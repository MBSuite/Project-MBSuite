# รายงานตรวจสอบความปลอดภัย มาตรฐานโค้ด และโครงสร้างระบบ

**ผู้ตรวจ:** ธาร (Tharn)  
**วันที่ตรวจ:** 2026-12-12  
**ขอบเขต:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS`  
**รูปแบบ:** Static source review และตรวจสัญญา/เอกสารที่มีอยู่ ไม่ได้ทดสอบเจาะระบบหรือเชื่อมฐานข้อมูลจริง

## 1. ขอบเขตและวิธีตรวจ

ตรวจ inventory ของผลิตภัณฑ์ 10 ส่วน:

- `MBSuite.Dev`
- `Micro-Business-Admin` (MBA)
- `Micro-Business-Contracts`
- `Micro-Business-FNB`
- `Micro-Business-Hotel`
- `Micro-Business-Pharmacy`
- `Micro-Business-Rental`
- `Micro-Business-Retail`
- `Micro-Business-Service`
- `Micro-Business-Suite` (Core)

นับไฟล์ 6,028 รายการหลังตัด `node_modules`, `dist`, `.next` และ `.git` ออกจาก inventory; ตัวเลขนี้ไม่ใช่จำนวนไฟล์ที่อ่านทีละบรรทัด การ review เชิงลึกเน้น API, auth/RBAC, tenant scope, license, Bridge, schema/ธุรกรรม และรายงาน audit เดิม โดยตรวจ cross-reference กับ `AGENTS.md`, `README.md`, `AUDIT.md` และรายงานทีมที่มีอยู่

### ข้อจำกัด

- ไม่อ่านค่า `.env`, token, key หรือ credential และไม่เปิดเผยข้อมูลลับ
- ไม่เชื่อม production/Dev database, ไม่ทำ migration, ไม่ deploy และไม่ทำ browser/E2E
- ไม่ได้รัน full lint/build/test ทุกผลิตภัณฑ์; ผลเดิมในเอกสารแต่ละโครงการไม่ถือเป็นการยืนยันซ้ำในการตรวจครั้งนี้
- ประเด็นที่อาศัยสถานะ deployment, การตั้งค่า secret หรือพฤติกรรมฐานข้อมูลจริง จะระบุเป็นเงื่อนไขหรือยังไม่ยืนยัน

## 2. ภาพรวมความสัมพันธ์เชิงโครงสร้าง

```text
MBSuite.Dev (เว็บไซต์ข้อมูล/หน้าขาย)
                 │ ลิงก์ไปยังผลิตภัณฑ์
                 ▼
Micro-Business-Suite / Core ◄──── Bridge API + outbox ──── 6 standalone modules
       ▲                                                    FNB / Hotel / Pharmacy
       │                                                    Rental / Retail / Service
       │
Micro-Business-Admin (MBA) ── license authority / verify ──► modules

Micro-Business-Contracts: สัญญา Bridge, event และ license ที่ใช้ร่วมกัน
```

- จาก source และเอกสาร โมดูล 6 ตัวมี login/session และ tenant data ของตนเอง ไม่ควรต้องพึ่ง Core เพื่อให้ทำรายการธุรกิจหลักได้ การเชื่อม Core ทำผ่าน Bridge API และ outbox ไม่ใช่การอ่านฐานข้อมูลของ Core โดยตรง
- MBA ถูกกำหนดให้เป็น authority เดียวของการออก/ต่ออายุ/ระงับ license; Core เหลือ endpoint สำหรับ `VERIFY` และปฏิเสธ `ISSUE/RENEW/REVOKE` ด้วย 410 ตามโค้ดและ regression test ที่มี
- `Micro-Business-Contracts` เก็บ JSON schemas และตัวอย่างสัญญา ส่วนแอปยังมี validation ภายในของตนเอง เอกสาร Contracts ระบุเองว่ายังไม่ได้ผูก contract validation เข้า CI ของทุกแอป จึงยังมีความเสี่ยง contract drift
- `MBSuite.Dev` เป็นเว็บ Vite แยกจากระบบ Next.js/ฐานข้อมูล ส่วน `Micro-Business-Admin` เป็นเครื่องมือภายใน ไม่ใช่แอปขายให้ลูกค้าตามเอกสารโครงการ
- โมดูลมี auth, tenant guard และ Prisma client แยกชุดกัน ช่วยแยกขอบเขต แต่ทำให้การ harden/อัปเดตสัญญาต้องตรวจให้ครบทุก repo
- ชุดเครื่องมือยังไม่เป็นมาตรฐานเดียวกันทั้งหมด: 6 โมดูลใช้ Node 26/pnpm 12.21.0; Core ใช้ pnpm 10.34.5 และไม่ระบุ Node engine; MBA ไม่ระบุ `engines`/`packageManager` ใน `package.json` ประเด็นนี้เป็นความเสี่ยงด้าน reproducibility ไม่ใช่ช่องโหว่ที่ยืนยันแล้ว

## 3. สรุปผลที่ยืนยันจาก source

| # | ระดับ | ประเด็น | สถานะ |
|---|---|---|---|
| SEC-01 | 🟠 HIGH | หน้ารายการ recurring billing ของ Core อ่านข้อมูล recurring และ contact ข้าม tenant ได้สำหรับผู้ใช้ที่ login แล้ว | ยืนยันจาก query/source |
| SEC-02 | 🟠 HIGH | Bridge shared-token mode ยอมรับ `company_id` จาก request เมื่อไม่มี tenant mapping ทำให้ token เดียวระบุ tenant ปลายทางได้ | ยืนยันจาก source; ความเสี่ยงจริงขึ้นกับการตั้งค่า token |
| POLICY-01/02 | 🟡 MEDIUM | การ enforce license ไม่ครอบคลุม API ของ 6 โมดูล; 4 โมดูลไม่มี verifier ส่วน Retail/Pharmacy ตรวจเฉพาะ staff layout | ยืนยันจาก code path; ต้องยืนยันนโยบายผลิตภัณฑ์ก่อนกำหนดผลบังคับ |
| DATA-01 | 🟠 HIGH | สร้างใบสั่งยาเป็น `completed` ได้โดยไม่ผ่าน FEFO deduction/stock movement | ยืนยันจาก handler |
| DATA-02 | 🟠 HIGH | การจ่าย stock ใช้สถานะ/รายการก่อน transaction และไม่มี atomic claim/locking ที่ป้องกันคำขอพร้อมกัน | ยืนยันจาก static flow; ยังไม่ได้ runtime concurrency test |
| DATA-04 | 🟡 MEDIUM | การปรับ qty ใช้ค่าเดิมที่อ่านก่อน transaction จึงเสี่ยงยอด stock กับ movement ไม่ตรงเมื่อมี concurrent update | ยืนยันจาก static flow; ยังไม่ได้ runtime concurrency test |
| DATA-03 | 🟡 MEDIUM | เปลี่ยน completed prescription กลับเป็นสถานะอื่นหรือลบได้ โดยไม่มีการคืน stock/ชดเชย movement | ยืนยันจาก handler |
| DATA-05 | ⚪ LOW | ลบ stock batch ไม่ได้หลังสร้างตาม flow ปกติ เพราะการสร้าง batch บันทึก `receive` movement ทันที | ยืนยันจาก API |
| DATA-06 | 🟡 MEDIUM | PATCH promotion ตรวจเฉพาะค่าที่ส่ง ไม่ตรวจ object หลัง merge กับค่าที่มีอยู่ | ยืนยันจาก handler |
| DATA-07 | 🟡 MEDIUM | POST room/booking รับ status เป็น string อิสระ แต่ PATCH จำกัด enum | ยืนยันจาก schemas |
| DATA-08/09/10 | 🟡 MEDIUM | Hotel booking ไม่มี state-transition guard; checkout ซ้ำสร้าง housekeeping ซ้ำ, ไม่เติมวัน checkout อัตโนมัติ และเปลี่ยนห้องแล้วไม่ปรับสถานะห้องเดิม; งานแม่บ้านเสร็จแล้วห้องยังเป็น cleaning | ยืนยันจาก handlers |
| RENTAL-01 | 🟡 MEDIUM | Modal สร้างงวดค่าเช่าไม่ render เมื่อรายการที่กรองว่าง; พบ comment เดิมใน source ระบุอาการนี้แล้ว | ยืนยันจาก source |
| STD-01 | ⚪ LOW | หน้า recurring billing กลืน query/schema error แล้วแสดงผลเป็นรายการว่าง | ยืนยันจาก source |

รายละเอียดหลักฐานอยู่ในหัวข้อ 4 และมี audit comments ใกล้ตำแหน่งที่เกี่ยวข้องใน source เท่าที่เหมาะสม ความเห็นในไฟล์โค้ดเป็น annotation เท่านั้น ไม่ได้เปลี่ยน logic.

## 4. รายละเอียดประเด็น

### SEC-01 — Core: recurring billing ข้าม tenant

**ไฟล์:** [`Micro-Business-Suite/app/recurring/page.tsx`](../00-PRODUCTS/Micro-Business-Suite/app/recurring/page.tsx#L30)  
**ระดับ:** 🟠 HIGH · **ความมั่นใจ:** 9/10

หน้าเรียก `auth()` แต่ไม่ได้บังคับ role/admin หรือ resolve company ของ session ก่อน query; SQL ใช้ `WHERE 1=1` และอ่าน `recurring_invoices` ทั้งตาราง พร้อม join ชื่อ/อีเมล contact. `proxy.ts` ยืนยันว่ามี session แต่ไม่ได้จำกัดหน้า `/recurring` ให้ admin. ผู้ใช้ที่ login แล้วจึงอาจเห็นข้อมูลลูกค้าของ tenant อื่น.

**แนวทาง:** บังคับ role ที่เหมาะสม และเพิ่ม tenant key/filter ที่เชื่อถือได้ใน recurring record/query ก่อนแสดงข้อมูล.

### SEC-02 — Core Bridge: shared token กับ tenant ที่ client ระบุ

**ไฟล์:** [`Micro-Business-Suite/app/api/bridge/sync/route.ts`](../00-PRODUCTS/Micro-Business-Suite/app/api/bridge/sync/route.ts#L54)  
**ระดับ:** 🟠 HIGH · **ความมั่นใจ:** 8/10

เมื่อ bearer token ผ่าน `MBS_BRIDGE_TOKEN` แต่ `resolveBridgeIdentity()` ไม่ได้ tenant mapping ที่ตรงกัน handler ใช้ `company_id` จาก body เป็น tenant ของ event. ผู้ถือ shared token จึงสามารถอ้าง tenant อื่นได้; เสี่ยงข้อมูลรายรับ/บัญชีถูกบันทึกผิดบริษัท. โค้ด comment เรียกโหมดนี้ว่า legacy/transition และแนะนำ token map แล้ว แต่ source ยังเปิดทางดังกล่าว.

**เงื่อนไข:** ไม่ได้ตรวจค่าหรือการตั้งค่าของ token ใน environment; ผลกระทบขึ้นกับว่า production ยังเปิด shared-token fallback หรือไม่.

**แนวทาง:** ปิด fallback และบังคับ tenant-bound token map; หากต้องมี token ระดับ module ให้กำหนดขอบเขต tenant/module ฝั่ง server และไม่เชื่อ `company_id` จาก payload.

### POLICY-01/02 — License ตรวจที่ UI แต่ไม่ครบ API

**ไฟล์หลัก:** `lib/auth/rbac.ts` ของทั้ง 6 โมดูล: FNB, Hotel, Pharmacy, Rental, Retail, Service. ตัวอย่าง: [`Pharmacy/lib/auth/rbac.ts`](../00-PRODUCTS/Micro-Business-Pharmacy/lib/auth/rbac.ts#L23), [`Hotel/lib/auth/rbac.ts`](../00-PRODUCTS/Micro-Business-Hotel/lib/auth/rbac.ts#L23).

- FNB, Hotel, Rental, Service ไม่มี license verifier ที่ใช้กับการ authorize business APIs
- Retail และ Pharmacy เรียก MBA จาก staff layout และแสดง gate เมื่อ MBA ตอบว่า key ใช้ไม่ได้ แต่ API `requireRole()` ไม่ตรวจ license; ผู้ใช้ที่ยังมี session/role สามารถเรียก API โดยตรง

**ระดับ:** 🟡 MEDIUM · **ความมั่นใจ:** 8/10 (เป็น policy/entitlement gap; ยืนยันการตัดสินใจด้าน licensing กับเจ้าของก่อนเปลี่ยนพฤติกรรม)

**แนวทาง:** ยืนยันพฤติกรรมสำหรับ standalone/ไม่มี key และ license หมดอายุ จากนั้นบังคับ entitlement ที่ API/service layer กลาง ไม่พึ่ง UI gate เพียงอย่างเดียว. อย่า fail-close ช่วง MBA outage หากนโยบายธุรกิจยังไม่ได้กำหนด.

### DATA-01/02/03/04/05 — Pharmacy: stock, prescription และ ledger

**ไฟล์:**
- [`Pharmacy/app/api/prescriptions/route.ts`](../00-PRODUCTS/Micro-Business-Pharmacy/app/api/prescriptions/route.ts#L9)
- [`Pharmacy/app/api/prescriptions/[id]/route.ts`](../00-PRODUCTS/Micro-Business-Pharmacy/app/api/prescriptions/%5Bid%5D/route.ts#L47)
- [`Pharmacy/app/api/stock-batches/[id]/route.ts`](../00-PRODUCTS/Micro-Business-Pharmacy/app/api/stock-batches/%5Bid%5D/route.ts#L54)

1. **DATA-01 — สร้าง completed โดยไม่จ่าย stock (🟠 HIGH, 9/10):** POST schema รับ `status: "completed"` และสร้างรายการทันที; FEFO/StockMovement ทำเฉพาะ PATCH transition. จึงสร้าง prescription completed ได้โดยไม่ลด stock/ไม่เขียน dispense ledger.
2. **DATA-02 — concurrency และ transition ซ้ำ (🟠 HIGH, 8/10):** PATCH อ่าน status/items ก่อน transaction. การ update batch ใช้ qty ที่อ่านก่อนหน้าและไม่ได้ claim transition แบบ atomic/lock. คำขอพร้อมกันอาจสร้าง movement ซ้ำหรือเขียนยอด batch ทับกัน. อีกทั้ง completed→pending/cancelled ทำได้โดยไม่ reverse stock; กลับมา completed ภายหลังจ่ายซ้ำ.
3. **DATA-03 — ลบ completed แล้วยอด movement ค้าง (🟡 MEDIUM, 9/10):** DELETE ลบ prescription/items แบบ cascade แต่ไม่ reverse `dispense` movement ทำให้ความสัมพันธ์ระหว่างหลักฐานการจ่ายกับใบสั่งยาหาย.
4. **DATA-04 — ปรับ qty พร้อม dispense (🟡 MEDIUM, 8/10):** PATCH stock batch อ่าน `existing.qty` ก่อน transaction แล้ว update เป็นจำนวนใหม่และบันทึก delta จากค่าที่อ่านไว้; concurrent dispense/adjustment ทำให้ qty กับ ledger movement ไม่ตรงกันได้.
5. **DATA-05 — batch ใหม่ลบไม่ได้ (⚪ LOW, 10/10):** POST สร้าง `receive` movement เสมอ ขณะที่ DELETE ปฏิเสธ batch ทุกตัวที่มี movement. ไม่มี route สำหรับ reversal/soft-delete.

**แนวทาง:** จำกัด status ที่ POST, กำหนด state machine/compensation policy, ทำ dispense และ claim สถานะใน transaction ที่ serialize/ใช้ conditional update, ทดสอบ concurrent requests บน disposable DB และออกแบบ reversal ที่รักษา ledger.

### DATA-06 — Retail: PATCH promotion ไม่ validate final state

**ไฟล์:** [`Retail/app/api/promotions/[id]/route.ts`](../00-PRODUCTS/Micro-Business-Retail/app/api/promotions/%5Bid%5D/route.ts#L54)  
**ระดับ:** 🟡 MEDIUM · **ความมั่นใจ:** 9/10

โค้ดโหลด existing record เฉพาะ `id` และตรวจวันที่/เปอร์เซ็นต์จาก fields ที่ส่งมาเท่านั้น. PATCH ที่ส่งเฉพาะ `startDate` อาจทำให้วันเริ่มเกิน `existing.endDate`; สลับ `promoType` เป็น percent โดยไม่ส่ง value อาจคงค่าเดิมที่เกิน 100. ควร validate object หลัง merge ค่าปัจจุบันกับ patch.

### DATA-07 — Hotel: status ตอน create กว้างกว่า update

**ไฟล์:** [`Hotel/app/api/rooms/route.ts`](../00-PRODUCTS/Micro-Business-Hotel/app/api/rooms/route.ts#L10), [`Hotel/app/api/bookings/route.ts`](../00-PRODUCTS/Micro-Business-Hotel/app/api/bookings/route.ts#L11)  
**ระดับ:** 🟡 MEDIUM · **ความมั่นใจ:** 10/10

POST schemas ใช้ `z.string()` แต่ PATCH schemas ใช้ enum ที่จำกัดสถานะ. Create จึงรับค่า arbitrary ที่ handlers/UI อื่นอาจไม่รู้จัก. ควรใช้ enum/สถานะ canonical ร่วมกัน.

### DATA-08/09/10 — Hotel: booking/housekeeping state consistency

**ไฟล์:** [`Hotel/app/api/bookings/[id]/route.ts`](../00-PRODUCTS/Micro-Business-Hotel/app/api/bookings/%5Bid%5D/route.ts#L73), [`Hotel/app/api/housekeeping/[id]/route.ts`](../00-PRODUCTS/Micro-Business-Hotel/app/api/housekeeping/%5Bid%5D/route.ts#L36)  
**ระดับ:** 🟡 MEDIUM · **ความมั่นใจ:** 9/10

- ไม่ตรวจ allowed transition จากสถานะปัจจุบัน; ตัวอย่างเช่นการ checkout ซ้ำยังผ่านและสร้าง housekeeping task ใหม่ทุกครั้ง
- ส่ง `status: "checked_out"` โดยไม่ส่ง `checkOut` แล้ว DB ไม่ได้เติมวัน checkout อัตโนมัติ
- เปลี่ยน `roomId` โดย checkout/check-in แล้วปรับสถานะห้องใหม่ แต่ไม่คืนสถานะห้องเดิม
- เมื่อ housekeeping เปลี่ยนเป็น completed โค้ดอัปเดตเฉพาะ task; ห้องที่เป็น `cleaning` ไม่กลับเป็น `available`

**แนวทาง:** กำหนด state machine และ side-effect แบบ idempotent ใน transaction; ตัดสินใจกรณีเปลี่ยนห้อง/ยกเลิก/checkout ซ้ำ และทดสอบ flow checkout→cleaning→available.

### RENTAL-01 — สร้างงวดค่าเช่าเมื่อรายการว่าง

**ไฟล์:** [`Rental/app/staff/rents/page.tsx`](../00-PRODUCTS/Micro-Business-Rental/app/staff/rents/page.tsx#L292)  
**ระดับ:** 🟡 MEDIUM · **ความมั่นใจ:** 10/10

ปุ่มเปิด modal ได้ แต่ modal ถูก render อยู่ใน branch ที่ต้องมี `filtered` อย่างน้อยหนึ่งรายการ. เมื่อร้านยังไม่มีงวด หรือ filter แล้วไม่พบรายการ modal จึงไม่ปรากฏ. มี comment เดิมใน source บันทึกอาการ/ข้อเสนอแก้แล้ว; ธารไม่ได้แก้หรือเขียนทับ source ส่วนนั้น.

### STD-01 — กลืน error แล้วแสดงรายการว่าง

**ไฟล์:** [`Micro-Business-Suite/app/recurring/page.tsx`](../00-PRODUCTS/Micro-Business-Suite/app/recurring/page.tsx#L52)  
**ระดับ:** ⚪ LOW · **ความมั่นใจ:** 10/10

catch ครอบ query/schema แล้วกำหนด `records = []`; ผู้ดูแลจึงแยกไม่ได้ว่าไม่มีรายการจริงหรือระบบ query ล้มเหลว. ควรส่ง error state ที่เห็นได้และบันทึก log ที่ไม่เปิดเผยข้อมูลลับ.

## 5. ประเด็นที่ยังไม่ยืนยัน / ไม่จัดเป็น finding

- FNB `app/api/images/[...pathname]/route.ts` เปิด public และใช้ pathname ที่ request ส่งมา; ยังไม่มีหลักฐานจาก source ที่ตรวจว่ามี private/sensitive object อยู่ใน Blob store เดียวกันหรือไม่ จึงยังสรุปการเปิดเผยข้อมูลไม่ได้.
- `Micro-Business-Suite/app/api/recurring/generate/route.ts` query recurring records แบบ global. อย่างไรก็ดี flow ที่อ่านมี invoice creation call ซึ่งดูเหมือนไม่ส่ง `items` ให้ helper; ยังไม่ได้พิสูจน์ผล cross-tenant ด้วย runtime จึงไม่จัดเป็น confirmed exploit.
- ไม่ตรวจ production environment, role grants, deployed routes, CDN/proxy config หรือการตั้งค่า token จริง จึงห้ามนำผลนี้ไปกล่าวอ้างว่า production ถูก exploit แล้ว.

## 6. เอกสารและมาตรฐานที่เกี่ยวข้อง

- `Micro-Business-Hotel`, `Micro-Business-Pharmacy`, `Micro-Business-Rental` มีข้อความสถานะเก่าใน `AGENTS.md`/`README.md`/`AUDIT.md` ที่ขัดกับ source ที่เปลี่ยนล่าสุด; มีบันทึก Seaglass ระบุ docs drift อยู่แล้ว. เอกสารเหล่านี้ไม่ได้แก้ในงานนี้ เนื่องจากคำขอจำกัดให้เพิ่ม comment ใน code เท่านั้น.
- `Micro-Business-Contracts` มี validation ของตัวอย่างสัญญา แต่เอกสารระบุว่าแต่ละ module ยังไม่ได้ผูก shared validation/CI เต็มรูปแบบ. การเปลี่ยน schema จึงเสี่ยงไม่ทำให้ app consumers fail ก่อน deploy.
- แยกให้ชัดระหว่าง implementation, test บน disposable DB, runtime/E2E และ production verification; audit/build เดิมไม่เท่ากับการยืนยัน production ปัจจุบัน.

## 7. การแก้ไขและการตรวจยืนยันในรอบนี้

- เพิ่ม audit comments ที่จุด source ซึ่งพบประเด็น; **ไม่มีการเปลี่ยน logic, schema, migration, configuration หรือ dependency**.
- ไม่แก้/ลบ changes ที่มีอยู่ก่อนใน `AGENTS.md`, `README.md`, `AUDIT.md` และ `Rental/app/staff/rents/page.tsx`.
- `Micro-Business-Contracts`: `npm test` ผ่าน **22**, fail **0**.
- `pnpm typecheck`: ผ่านใน Core, Pharmacy, Retail, Hotel, Rental, FNB และ Service.
- ตรวจ whitespace ของ diff ผ่าน; Core recurring file ใช้ CRLF จึงตรวจด้วย `core.whitespace=cr-at-eol`.
- ไม่รัน DB integration, tenant-isolation, concurrency, click/E2E หรือ production tests; ผล runtime เหล่านี้ยังต้องทดสอบใน disposable/approved environment.

**สรุปโดยธาร:** พบ access-control/tenant-boundary risk ที่ควรจัดการก่อน sign-off และ data-integrity issues ใน Pharmacy/Hotel รวมถึง partial validation ใน Retail. งานรอบนี้เป็นการตรวจและบันทึกเท่านั้น ไม่ได้แก้พฤติกรรมของระบบ.
