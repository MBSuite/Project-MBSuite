# แก้ตามรายงาน Site Map Hotel (2026-12-21)

> **HISTORICAL LOG (2026-12-21) — ไม่ใช่สถานะปัจจุบัน.** ตารางนี้บันทึกสถานะ ณ วันนั้น; หลายข้อที่เขียน "ยังไม่ทำ" ถูกแก้ภายหลังแล้วในโค้ด (เช่น contrast `6b66001`, token_version `46ab317`, shared rate limit + upload magic bytes `02bf024`, manifest `6d58edf`, CSP `412b20d`, image proxy `c63b72d`) · สถานะล่าสุด: `Developer-Team/qa-audit/AUDIT-Micro-Business-Hotel/AUDIT-CONTEXT.md`

| ID | การแก้ | หลักฐาน/สถานะ |
|---|---|---|
| HOTEL-21-01 sidebar Terms/Privacy | เพิ่มเมนูทั้งสอง (commit `ed3a4cf` ฝั่ง shell) | code + typecheck |
| HOTEL-21-02 ขาด IP/คืนเงิน | เพิ่มหัวข้อทรัพย์สินทางปัญญา + การคืนเงิน/ยกเลิก | deployed `/terms` พบทั้งสอง |
| HOTEL-21-03 placeholder | ชื่อบริษัท/ที่อยู่/เลขผู้เสียภาษี/อีเมลใส่จริงแล้ว | deployed พบ "ไมโครทรอนิก (ไทยแลนด์)" · `[เบอร์โทร]` ยังไม่มีข้อมูล |
| HOTEL-21-04 Help contact | แสดง `grids@microtronic.biz` แทนข้อความลอย; ฟอร์ม support ส่งเข้า Inbox ได้ | deployed `/help` |
| HOTEL-21-05 tap target | เพิ่ม CSS `@media (pointer: coarse)` บังคับ min 44px | code |
| HOTEL-21-06 input ไม่มี label | เพิ่ม `aria-label` ครบ (5 จุด) | code |
| HOTEL-21-07 manifest/SW | **ยังไม่ทำ** (ต้องตัดสินว่าเป็น PWA) | — |
| UX-21-01 contrast | **ยังไม่แก้** (ต้องไล่สีข้อความรองทั้งแอป) | — |
| UX-21-05 LCP ~2.5s | **ยังไม่แก้** | — |
| SEC-21-01 login rate limit | เพิ่มแล้ว แต่ทดสอบ deployed 12 ครั้งยังไม่ 429 เพราะเป็น in-memory ไม่แชร์ข้าม instance (ตรงกับ SEC-21-03) | ทดสอบจริง: 401 x12 |
| SEC-21-02 image tenant | จำกัด content-type เป็น raster + nosniff + cache private แล้ว · ตรวจ tenant ยังค้าง (customer menu เป็น public) | code |
| SEC-21-04 JWT revoke | **ยังไม่ทำ** | — |
| SEC-21-05 CSP | เพิ่มแล้ว `frame-ancestors 'none'`; XFO=DENY | deployed header ตรวจแล้ว |
| SEC-21-06 password ขั้นต่ำ 6 | แก้เป็น 8 | code |
| SEC-21-08 upload magic bytes | **ยังไม่ทำ** | — |

Commit Hotel: `08e9d25` (security/UX batch), `412b20d` (CSP)
