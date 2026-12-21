# ปรับหน้า /help ตาม SUPPORT-CHANNEL-POLICY (2026-12-21)

อ้างอิง: `01-DOCS/SUPPORT-CHANNEL-POLICY-2026-12-21.md`

## สิ่งที่ปรับ (9 repo)
- ถอดการแสดง LINE และเบอร์โทรออกจากหน้า `/help` (นโยบาย D3/D4)
- เปลี่ยนข้อความอีเมลเป็น "หรือส่งอีเมลโดยตรง: grids@microtronic.biz" (D5) ไม่กล่าวว่าส่งแล้ว (D6)
- MBSuite.Dev: ใส่ CONTACT_EMAIL จริง

## Commit
| repo | commit |
|---|---|
| Core | `57e9129` |
| MBA | `c7ba13c` |
| Service | `9316035` |
| FNB | `f17695c` |
| Retail | `3da8725` |
| Rental | `d910190` |
| Hotel | `6af85b3` |
| Pharmacy | `ebaacad` |
| MBSuite.Dev | `a7c0eed`, `031026c` |

## หลักฐาน
ภาพหน้า `/help` ครบ 9 แอปถูกถ่ายจากหน้า deployed จริง (MBSuite.Dev จาก local dev server) ในบทสนทนา

## ยังเหลือตามนโยบาย
- Phase 1: ฟอร์ม "ส่งข้อความถึงทีมงาน" → Support Inbox (`provider=inapp`) พร้อมเลขที่คำขอ
- Phase 2: บอท Discord two-way
- ค่า `[ที่อยู่]` ใน COMPANY_INFO ยังรอเจ้าของ
