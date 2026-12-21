# แก้ตามรายงาน Site Map Rental (2026-12-21)

| ID | การแก้ | สถานะ |
|---|---|---|
| RENTAL-21-01 Terms/Privacy sidebar | ตรวจโค้ดแล้วมีครบ (`/terms`, `/privacy`, `/help`) | มีแล้ว (รายงานอาจเก่า) |
| RENTAL-21-03 ชื่อแบรนด์ไม่ตรง | เปลี่ยน `FIELDNOTE / RENTAL` → `Rental Suite / MBSuite` (`85d399e`) | แก้แล้ว |
| RENTAL-21-06 touch target | CSS `@media (pointer: coarse)` ≥ 44px | แก้แล้ว |
| RENTAL-21-07 safe area | `viewport-fit=cover` + `env(safe-area-inset-*)` | แก้แล้ว |
| RENTAL-21-08 contrast | ยังไม่แก้ (ต้องไล่สีทั้งแอป) | ค้าง |
| RENTAL-21-09 focus indicator | เพิ่ม `:focus-visible` outline global | แก้แล้ว |
| RENTAL-21-10 ข้อความอังกฤษปน | หน้ารายการมี map แปลอยู่แล้ว; ยังมีบางจุด | บางส่วน |
| RENTAL-21-04 /staff/login ซ้อน | ยังไม่แก้ | ค้าง |
| RENTAL-21-05 /legal ไม่มีใน sidebar | ยังไม่เพิ่ม | ค้าง |
| SEC-01 image ไม่มี auth | จำกัด content-type + nosniff + cache private | บางส่วน (tenant auth ค้าง) |
| SEC-02 ไม่มี CSP | เพิ่ม CSP + XFO=DENY | แก้แล้ว |
| SEC-03/04 rate limit / JWT revoke | ยังไม่แก้ | ค้าง |

Commit Rental: `85d399e` · deploy Production แล้ว
