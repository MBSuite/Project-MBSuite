# OWASP A03 Dependency Triage — 2026-12-31 (local scan)

ขอบเขต: `pnpm audit --prod --json` รายโมดูล (local workspace)  
สถานะ: **Triage เบื้องต้น / ยังไม่แก้ dependency / ยังไม่ประกาศผ่าน**

## สรุปผล

| โมดูล | Severity summary | Finding หลัก | แหล่ง (transitive) | การใช้งานจริงในโค้ด | แนวทาง |
|---|---|---|---|---|---|
| Micro-Business-Suite | low 1, moderate 5 | axios (<1.22.0), minimatch (<11.0.25 / <11.0.23 / <11.0.14), glob (<15.0.14), @isaacs/nonrecursive-glob-match (<1.1.11) | transitive (ต้องตรวจด้วย `pnpm why` รายตัวก่อนแก้) | ไม่พบ import ตรงใน app code จากการสแกนเร็ว; น่าจะ transitive/build/runtime deps | จัดลำดับอัปเดต dependency ต้นทางที่ดึงเข้ามา; retest build/typecheck |
| Micro-Business-Admin | 0 | - | - | - | คงเฝ้าระวัง |
| Micro-Business-FNB | high 1 | mysql2 <3.25.0 (SQL injection under NO_BACKSLASH_ESCAPES) | transitive ผ่าน `prisma@7.10.1` | ไม่พบ import/ใช้งาน mysql2 ใน app/lib; ระบบใช้ Postgres/Prisma | ติดตาม prisma bump ที่ดึง mysql2 >=3.25.0; ไม่ใช้ mysql2 โดยตรง; ประเมิน risk ว่าไม่ใช่ MySQL runtime path |
| Micro-Business-Retail | high 1 | mysql2 <3.25.0 | transitive ผ่าน `prisma@7.10.1` | ไม่พบใช้งานตรง | เหมือน FNB |
| Micro-Business-Service | high 1 | mysql2 <3.25.0 | transitive ผ่าน `prisma@7.10.1` | ไม่พบใช้งานตรง | เหมือน FNB |
| Micro-Business-Rental | high 1 | mysql2 <3.25.0 | transitive ผ่าน `prisma@7.10.1` | ไม่พบใช้งานตรง | เหมือน FNB |
| Micro-Business-Hotel | high 1 | mysql2 <3.25.0 | transitive ผ่าน `prisma@7.10.1` | ไม่พบใช้งานตรง | เหมือน FNB |
| Micro-Business-Pharmacy | high 1 | mysql2 <3.25.0 | transitive ผ่าน `prisma@7.10.1` | ไม่พบใช้งานตรง | เหมือน FNB |
| MBSuite.Dev | 0 | - | - | - | คงเฝ้าระวัง |

## รายละเอียดสำคัญ

### Suite (moderate/low)
- `axios` (moderate): allowAbsoluteUrls bypass can redirect requests from a slash-only baseURL — patched >=1.22.0
- `minimatch` (moderate): ReDoS / DFA cache eviction / cache weight issues — patched varies (>=11.0.25 covers listed cases)
- `glob` (low): childrenIgnored() bypass — patched >=15.0.14
- `@isaacs/nonrecursive-glob-match` (moderate): minimatch DFA cache eviction issue — patched >=1.1.11

### 6 โมดูล business (high แต่ transitive)
- `mysql2` high: SQL injection under server's NO_BACKSLASH_ESCAPES SQL mode — patched >=3.25.0
- พบเป็น transitive dependency ของ `prisma@7.10.1` (ตรวจยืนยันใน FNB ด้วย `pnpm why mysql2`)
- ไม่พบการ import/use `mysql2` ใน `app/` หรือ `lib/` ของโมดูลเหล่านี้
- ระบบใช้ Postgres/Prisma; mysql2 ไม่ใช่ runtime DB path ของโมดูล

## ข้อเสนอแนะ (ไม่ลงมือแก้ในรอบนี้)
1. ตรวจ `pnpm why` ให้ครบทุก finding ใน Suite ก่อน bump (หลีกเลี่ยง major break)
2. วางแผน bump Prisma ใน 6 โมดูลเมื่อมีเวอร์ชันที่ดึง mysql2 >=3.25.0 (หรือ override เฉพาะกรณีที่ปลอดภัย) แล้ว rerun typecheck/build
3. ถ้า owner รับ risk ชั่วคราว: บันทึก accepted risk (mysql2 transitive, no MySQL runtime path) พร้อมวันทบทวน
4. เพิ่ม dependency scan เป็น routine ก่อน release

## ข้อจำกัด
- เป็นการ scan local workspace ณ วันที่ 2026-12-31
- ไม่ได้แก้ package.json/lockfile (เพื่อไม่กระทบ build/runtime โดยไม่ทดสอบ)
- ไม่ได้ยืนยัน advisory ทั้งหมดเทียบ runtime path ลึกทุกโมดูล

## Remediation (2026-12-31)
- FNB: ทดลอง bump prisma 8.0.1 (major) → revert (เสี่ยงแตก)
- แก้จริงด้วย pnpm override `mysql2: ">=3.25.0"` ใน `pnpm-workspace.yaml` + `pnpm install` + typecheck/build PASS ใน 6 โมดูล:
  - FNB `b7a41d5`, Retail `4489258`, Service `11004ef`, Rental `fb33d39`, Hotel `1179f3d`, Pharmacy `0e61a0f`
- ผล: mysql2 ถูก bump เป็น 3.27.0 (transitive) ใน 6 โมดูล
- Suite: เพิ่ม `pnpm.overrides` ใน `package.json` (pnpm 10) สำหรับ axios/minimatch/glob/@isaacs/nonrecursive-glob-match + install + typecheck/build PASS (commit `3570d4e`)
- สถานะ A03: **mysql2 high ปิดใน 6 โมดูล; Suite moderate/low ถูก override แล้ว + build ผ่าน** (ยังควรติดตาม advisory ใหม่/lockfile drift)
