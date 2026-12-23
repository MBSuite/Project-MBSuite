# UX/UI Acceptance — Core (Micro-Business-Suite) 2026-12-21

> ตรวจบน deployed https://micro-business-suite.vercel.app · MODE: TESTER · ใช้ skill `webapp-ux-ui-acceptance`
> หลักฐาน: `screenshots/` (80 หน้า) · `screenshots-retest2/` (รีเทสต์) · `screenshots-responsive/`

## 1. ผลตัดสิน: ⚠️ ผ่านมีเงื่อนไข

~~ไม่ผ่าน~~ → **อัปเดตหลังรีเทสต์ 4 (รอ 4 วินาทีก่อนตัดสิน):** S1/S2 ทั้ง 5 หน้าปิดได้จริงบน deployed (`screenshots-retest4/`) เหลือ S3 (หน้า detail ที่ id ไม่มีข้อมูล) และข้อจำกัดเรื่องความช้า 2–6 วินาทีจาก Vercel+Neon cold start

## 2. ขอบเขต

**ตรวจแล้ว:** เปิด 80 route ด้วย browser จริง · รีเทสต์หน้าที่มีปัญหาซ้ำ · responsive 320/768/1440 บนหน้าแรก (วัด `scrollWidth` เทียบ `innerWidth` = ไม่มี horizontal overflow ทั้ง 3 ขนาด) · ลำดับ Tab 6 ครั้งแรกของหน้าแรก · 3 หน้าที่สำคัญ (Terms/Privacy/Help) ทั้งเนื้อหาและตำแหน่งลิงก์

**ยังไม่ได้ตรวจ (ตามกฎความซื่อตรง):**
- ~~Contrast (A1/A2) วัดค่าจริงไม่ได้~~ → **วัดจริง 2026-12-23 (deployed, canvas-normalized): พบ 19 คู่ที่หน้าแรก · 8 ที่ `/help` · 17 ที่ `/inventory` ต่ำกว่า AA เช่น ป้ายหมวด sidebar 12px = 3.75:1**
- Screen reader (NVDA/VoiceOver) และ keyboard ครบทั้งหน้า
- Core Web Vitals จากผู้ใช้จริง (LCP/INP/CLS) — ต้องใช้ Lighthouse/field data
- zoom 200% · Safari/Edge/Firefox
- modal/drawer ทุกตัว · ฟอร์มทุกฟอร์ม · role อื่น (staff หลายบทบาท)

## 3. ข้อบกพร่อง (S1 → S4)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีแก้ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|---|
| CORE-UX-01 | S1 Blocker | `/invoices/edit/19` | main ว่างเปล่า ไม่มีฟอร์มหรือข้อความ (`screenshots-retest2/invoices__edit__19.png`) | ต้องแสดงฟอร์มแก้ไขหรือ not-found | ตรวจ data fetch + error boundary | เปิดหน้าเดิมต้องเห็นฟอร์ม/ข้อความ |
| CORE-UX-02 | S2 Major | `/payments/edit/1`, `/payments/print/1` | ค้าง "กำลังโหลด..." ตลอดไม่จบ ไม่มี error/empty state | ต้องจบเป็น success/empty/error | ใส่ timeout + not-found state | เปิดอีกครั้งต้องไม่ค้าง |
| CORE-UX-03 | S2 Major | `/admin/groups`, `/admin/members` | ค้าง "กำลังโหลด..." หลายรอบ snapshot | ต้องขึ้นรายการในเวลารับรู้ได้ | ตรวจ query/โหลดข้อมูล | เปิดใหม่ต้องขึ้นรายการ |
| CORE-UX-04 | S3 Minor | `/expenses/1/wht53`, `/inventory/edit/1` | 404 จาก id ที่ไม่มีข้อมูล และรายการต้นทางไม่แสดงลิงก์ให้เข้า | ควรเข้าจากรายการได้และ empty state ชัด | แสดงลิงก์ edit จากแถวรายการ | คลิกจากรายการต้องเข้าได้ |
| CORE-UX-05 | S4 Polish | sidebar หลายหน้า | เดิมไม่มี Terms/Privacy/Help — **แก้แล้ว** มีมุมล่าง sidebar | ต้องมี 3 ลิงก์ | - | ✅ คลิกยืนยันแล้ว |
| CORE-UX-06 | S2 Major | ทุกหน้า (sidebar/ป้ายหมวด) | **วัดจริง 2026-12-23:** ป้าย `SALES/OPERATIONS/MASTER DATA/REPORTS/ADMIN` 12px = **3.75:1** และหน้าแรกมี 19 คู่ต่ำกว่า AA | WCAG 1.4.3 ≥4.5:1 | ปรับสีข้อความรอง/ป้ายหมวดให้เข้มขึ้น | วัด contrast ใหม่ทุกหน้า |

> **อัปเดต 2026-12-23 (เปิดหน้า deployed ซ้ำ):** CORE-UX-01/02/03 ปิดแล้ว — `/invoices/edit/19` = "ไม่พบใบแจ้งหนี้" + ลิงก์กลับ · `/payments/edit/1` และ `/payments/print/1` = "ไม่พบข้อมูล" · `/admin/groups` และ `/admin/members` ขึ้นรายการภายใน 5 วินาที · CORE-UX-04 ยังยืนยันบน production ไม่ได้เพราะ `/inventory` ว่าง ("The Warehouse is Empty") และ `/inventory/edit/2` = 404 · เพิ่ม CORE-UX-06 contrast

## 4. คะแนนความสวยงาม (E1–E8, 1–5)

| ข้อ | คะแนน | เหตุผล |
|---|---|---|
| E1 ลำดับสายตา | 3 | หน้าแรกเห็นยอดเงิน/การ์ดชัด แต่บางหน้าค้างโหลดทำให้ไม่รู้ว่าอะไรต่อ |
| E2 Layout/grid | 3 | ตารางและ sidebar เป็นระเบียบ |
| E3 Spacing | 3 | ใช้ระยะสม่ำเสมอ ไม่มีจุดชนกันชัด |
| E4 Typography | 3 | เมนู 16px อ่านง่าย ไม่พบขนาดเล็กกว่า 12px จากการอ่าน snapshot |
| E5 สี | 3 | มีสถานะ ✅/🟠 ชัดเจน |
| E6 Consistency | 3 | component เดิมทั้งแอป |
| E7 ความประณีต | 3 | หน้าว่าง/สปินเนอร์ค้างปิดแล้วหลังรีเทสต์ 4 (เดิมให้ 2) |
| E8 เอกลักษณ์ | 3 | ตรงแบรนด์ธุรกิจบัญชี |

เฉลี่ย **3.0** (เกณฑ์ผ่าน ≥ 3.5 · ผ่านมีเงื่อนไข ≥ 3.0)

## 5. สิ่งที่ทำได้ดี

- Responsive 320/768/1440 ไม่มี horizontal overflow
- Tab ไล่ตามลำดับ sidebar ได้ตามธรรมชาติ
- Terms/Privacy/Help มีเนื้อหาสำคัญครบ (IP, คืนเงิน, DPO) และอยู่ใน sidebar แล้ว

## 6. ต้องแก้ก่อนรับงาน

1. ~~`/invoices/edit/19` ต้องแสดงฟอร์มหรือข้อความ not-found (S1)~~ → ✅ ปิดแล้ว (2026-12-23: "ไม่พบใบแจ้งหนี้" + ลิงก์กลับ)
2. ~~payments edit/print ต้องไม่ค้างโหลด (S2)~~ → ✅ ปิดแล้ว ("ไม่พบข้อมูล")
3. ~~groups/members ต้องโหลดเสร็จในเวลารับรู้ได้ (S2)~~ → ✅ ปิดแล้ว (ขึ้นรายการภายใน 5 วิ)
4. เพิ่ม empty/error state ให้หน้ารายละเอียดที่ไม่มีข้อมูล (S3) → ⛔ ยังเปิด (inventory edit 404 เพราะ production ไม่มีสินค้า)
5. **แก้ contrast (S2 ใหม่):** ป้ายหมวด sidebar และข้อความรองที่วัดได้ 3.75:1 (หน้าแรก 19 คู่ · `/help` 8 · `/inventory` 17) ให้ ≥4.5:1
