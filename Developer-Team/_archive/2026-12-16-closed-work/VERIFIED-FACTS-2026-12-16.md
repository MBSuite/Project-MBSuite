# VERIFIED FACTS — 2026-12-16

ตรวจโดย: SubQ (opencode) · วิธี: อ่านโค้ด/git จริง, รัน test จริง, เปิดเว็บ deployed แล้วคลิกจริง
หลักการ: บันทึกเฉพาะสิ่งที่ตรวจเองได้ ไม่เดาจากเอกสาร

## Git / repo (ตรวจ 2026-12-16)
- 9 repo `00-PRODUCTS/Micro-Business-*` + `MBSuite.Dev`: working tree สะอาด
- `Micro-Business-Suite`: ahead origin 1 = `1eba6af` (bump brace-expansion override)
- `MBSuite.Dev`: ahead origin 1 = `bd377fb` (rewrite SPA routes to index.html)
- root `BMSuite`: commit `97516ff` (queue docs) + `a204b08` (security audit -> Genesis/_archive)

## Test ที่รันจริง
- Admin `pnpm test`: 58/58 pass
- Suite `pnpm test`: TS suite 55/55 pass (node suite ผ่านตาม output ชุดที่รัน)
- G0-4 `run-regressions.mjs`: 62/62 pass (เป็น source checks + DB reachability ไม่ใช่ E2E เต็ม)
- Seed security tests: Retail 1/1, Hotel 1/1, Rental 1/1 pass
- `pnpm audit --prod` ทุก 10 product repos: **No known vulnerabilities found**

## Deployed QA (เปิดเว็บจริง + คลิก, 2026-12-16)
- Production alias ตอบ 200 ทั้ง 9 แอป:
  - Core micro-business-suite.vercel.app · FNB micro-business-fnb.vercel.app · Retail micro-business-retail.vercel.app
  - Hotel micro-business-hotel.vercel.app · Service micro-business-service.vercel.app · Rental micro-business-rental.vercel.app
  - Pharmacy micro-business-pharmacy.vercel.app · Admin micro-business-admin.vercel.app · MBSuite.Dev mb-suite-dev-pi.vercel.app
- Hashed deployment URL (`...-mbs9-c3cc.vercel.app`) ของ Suite/Admin/MBSuite.Dev ติด Vercel SSO (302 ไป vercel.com/login) จึงใช้ production alias ในการ QA
- Login ผ่าน: Core, FNB, Retail, Hotel, Service, Rental, Pharmacy (owner), Admin
- MBSuite.Dev: หน้า static โหลดได้ ลิงก์ไป Core/Service ถูกต้อง
- เดินตรวจลิงก์ภายใน: Core 22 · FNB 15 · Retail 8 · Hotel 6 · Service 7 · Rental 7 · Pharmacy 4 · Admin 6 = 75 ลิงก์ ไม่พบ 4xx/5xx/error overlay
- Mobile 390px: Core/FNB ไม่มี horizontal overflow และ nav แสดง
- หลักฐานภาพ: `qa-evidence/` (9 dashboard screenshots)

## พยายามแล้วแต่ยังสรุปไม่ได้
- Retail tenant-isolation check: รันบน disposable DB ที่ `prisma db push` schema แล้ว = 2 pass / 4 fail
  เพราะ constraint จาก raw SQL migrations ไม่ได้ถูก apply ด้วย db push (ไม่ใช่หลักฐานว่าระบบพัง)
  ต้องมี disposable DB ที่ apply migrations ครบก่อนจึงสรุปได้

## ตรวจเพิ่มหลังอ่าน commit ของ session ร่วม (9710155, c3998cb)
- Redeploy production ชุด dep-fix + MBSuite.Dev rewrite: บันทึกว่า 2026-12-16 18:22 (TOTP)
  - ตรวจเองซ้ำได้: MBSuite.Dev `/documents|/guide|/brochure|/articles` = 200 (rewrite มีผลจริงบน deployed)
  - ตรวจเองซ้ำได้: Admin `POST /api/mcp` = 401 (endpoint MCP deployed แล้ว)
- Case 2 load-failure (Rental): มี `CASE=load-failure` ใน `g0-4/playwright.forced-state.mjs` (rental only) + deployed alias PASS ด้วย client-side intercept
- INTL local mTLS E2E (disposable): 7/7 PASS ตาม `tasks/INTL-LOCAL-MTLS-E2E-2026-12-16.md` + log ใน Genesis/offline-check-logs (ไม่ใช่ pilot acceptance)
- push ยังค้าง: Suite `1eba6af`, MBSuite.Dev `bd377fb`

## ยังคง NO EVIDENCE (อย่าถือว่าปิด)
- INTL T-03 pilot: WAN cut, restart/power-loss, conflict, branch CA จริง, deployed E2E
- G0-3 Case 2 real load-failure automation · flows นอก `/staff/users` · runner รวม/E2E เต็ม
