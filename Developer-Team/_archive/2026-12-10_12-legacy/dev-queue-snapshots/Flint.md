# คิวงาน Flint (ทำก่อน)

**บทบาท:** Dev (แก้โค้ดได้ในเครื่อง) — รับงาน UI/validation/page-level fixes และช่วยรีวิวงานค้างใน working tree
**ห้าม:** push/deploy/login Vercel/แตะ prod DB/แตะ `.env*`/`05-SECRETS`

## เริ่มงาน (บังคับ)
```bash
cd /home/neon13/workspace/services/next/MBSuite
# อ่านคิวก่อน
sed -n '1,220p' Developer-Team/dev-queue/README.md
# ดูสถานะจริง
git -C 00-PRODUCTS/Micro-Business-Rental status --short && git -C 00-PRODUCTS/Micro-Business-Rental diff --stat
git -C 00-PRODUCTS/Micro-Business-Pharmacy status --short && git -C 00-PRODUCTS/Micro-Business-Pharmacy diff --stat
git -C 00-PRODUCTS/Micro-Business-Suite status --short && git -C 00-PRODUCTS/Micro-Business-Suite diff --stat
```

## งาน Flint (เรียงลำดับ)

### F-01 (P0) — รีวิวงานค้าง QW1-1 Rental rents modal ✅ รายงานปิดในเครื่อง (2026-12-12, runtime-not-run)
- Repo: `00-PRODUCTS/Micro-Business-Rental`
- ไฟล์หลัก: `app/staff/rents/page.tsx`
- เป้าหมาย: ยืนยันว่า modal "สร้างงวดค่าเช่า" เปิดได้แม้ `filtered.length === 0` และกรองแล้วว่าง
- ตรวจเพิ่ม:
  - `openCreateModal()` เปิด modal แม้โหลด contracts fail (ต้องไม่ block UI)
  - error/success มองเห็นเหนือ modal (`z-index` พอ)
  - ไม่ชน logic ของ Iceman/Flint เดิมเรื่อง `paidDate -> paidAt` / ฟอร์มสร้างงวด
- คำสั่ง:
```bash
cd 00-PRODUCTS/Micro-Business-Rental
pnpm typecheck && pnpm lint && pnpm build
```

### F-02 (P0) — รีวิวงานค้าง QW1-5 Core recurring tenant scope
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- ไฟล์หลัก: `app/recurring/page.tsx`
- เป้าหมาย: ไม่มี cross-tenant leak; error ไม่กลืนเป็นรายการว่าง
- ตรวจเพิ่ม:
  - query ใช้ company scope ที่ถูกต้องกับ schema จริง (`contacts.company_id` / recurring relation)
  - role gate เป็น admin เท่านั้น (ตามนโยบายปัจจุบัน)
  - ข้อความ error ไม่เปิดเผยข้อมูลลับ
- คำสั่ง:
```bash
cd 00-PRODUCTS/Micro-Business-Suite
pnpm typecheck && pnpm lint && pnpm build
```

### F-03 (P0) — ช่วยรีวิว QW1-2/QW1-3 Pharmacy (pair กับ Iceman)
- Repo: `00-PRODUCTS/Micro-Business-Pharmacy`
- ไฟล์: `app/api/prescriptions/route.ts`, `app/api/prescriptions/[id]/route.ts`
- โฟกัส: UX/API contract
  - POST สร้างได้เฉพาะ pending — error message ชัด
  - transition ผิดส่ง 409 ที่ UI เข้าใจได้
  - ข้อความไทยสะกดถูก (เช่น "จ่ายยา")
- คำสั่ง:
```bash
cd 00-PRODUCTS/Micro-Business-Pharmacy
pnpm typecheck && pnpm lint && pnpm build
```

### F-04 (P1) — Hotel POST status enum ให้ตรง PATCH ✅ แก้ในเครื่องแล้ว (2026-12-12, runtime-not-run)
- Repo: `00-PRODUCTS/Micro-Business-Hotel`
- ไฟล์: `app/api/rooms/route.ts`, `app/api/bookings/route.ts`
- เป้าหมาย: POST รับเฉพาะสถานะ canonical เดียวกับ PATCH (ห้าม string อิสระ)
- คำสั่ง: `pnpm typecheck && pnpm lint && pnpm build`

### F-05 (P1) — Retail promotions PATCH merged-object validation ✅ แก้ในเครื่องแล้ว (2026-12-12, runtime-not-run; test cases อยู่ในรายงานส่งมอบ)
- Repo: `00-PRODUCTS/Micro-Business-Retail`
- ไฟล์: `app/api/promotions/[id]/route.ts`
- เป้าหมาย: validate object หลัง merge existing+patch (type/value/startDate/endDate ห้ามทำให้ state invalid)
- เพิ่ม test case design ในรายงาน (ถ้าไม่มี test harness ให้เขียน cases ชัดเจน)

### F-06 (P1) — Housekeeping completed -> room available (เฉพาะเมื่อ policy ชัด)
- Repo: `00-PRODUCTS/Micro-Business-Hotel`
- ไฟล์: `app/api/housekeeping/[id]/route.ts` (+ อาจต้องอ่าน booking flow)
- ต้องทำแบบ idempotent; ถ้า policy ไม่ชัดให้เสนอทางเลือก ไม่เดา

### F-07 (P1) — Docs drift (ทำหลัง code stabilize)
- Repo: Rental/Pharmacy/Hotel/Core ที่ไฟล์เปลี่ยน
- อัปเดต README/AGENTS/AUDIT ให้ระบุ: implemented / verified local / runtime-not-run / intentional remaining

## ส่งมอบให้พี่ฆัง/ฌอน
- สรุปสั้น ๆ: ทำ F-0x ไหนเสร็จ, ไฟล์ไหนแตะ, ผล typecheck/lint/build
- ถ้าพบว่า diff เป็นของ Iceman อยู่แล้ว ให้ระบุ "reviewed, no extra code change"
