# MBSuite.Dev deployed probe 2026-12-20

คำสั่ง: `curl -s -o /dev/null -w "%{http_code}"` (read-only, ไม่ได้ login)

```
https://mb-suite-dev-pi.vercel.app/            => 200
https://mb-suite-dev-pi.vercel.app/marketplace => 200
```

- หน้าแรกและ marketplace ของ MBSuite.Dev ตอบ 200 (ยืนยัน F-13 ที่เคยแก้ link เสีย)
- MBSuite.Dev เป็นเว็บ static ไม่มี DB/flow ธุรกิจให้ทดสอบเพิ่ม
