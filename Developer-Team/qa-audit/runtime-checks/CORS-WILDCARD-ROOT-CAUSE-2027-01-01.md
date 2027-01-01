# Root Cause — `Access-Control-Allow-Origin: *` บน deployed (2027-01-01)

## สรุปสั้น ๆ
`*` **ไม่ได้มาจากโค้ดแอป และไม่ได้มาจาก Vercel project response-header config**
แต่มาจาก **Vercel Edge CDN ที่เติม `Access-Control-Allow-Origin: *` ให้กับ static/prerendered response ที่ถูกเก็บใน cache** (`x-nextjs-prerender: 1` + `x-vercel-cache: HIT/PRERENDER` + `content-disposition: inline`)

## หลักฐาน (public curl, ไม่ login, ไม่ใช้ secret)
| URL | ACAO | x-vercel-cache | x-nextjs-prerender | content-disposition |
|---|---|---|---|---|
| Admin `/login` | `*` | HIT | 1 | inline |
| Admin `/terms` | `*` | PRERENDER | 1 | inline |
| FNB `/terms` | `*` | PRERENDER | 1 | inline |
| Retail `/terms` | `*` | PRERENDER | 1 | inline |
| Service `/terms` | `*` | PRERENDER | 1 | inline |
| Pharmacy `/terms` | `*` | PRERENDER | 1 | inline |
| Retail `/login` | ไม่มี | MISS | ไม่มี | ไม่มี |
| Suite `/login` | ไม่มี | MISS | ไม่มี | ไม่มี |
| Admin `/api/health` (Origin evil.example) | ไม่มี | - | - | - |
| FNB `/api/health` (Origin evil.example) | ไม่มี | - | - | - |

- ทุก response ที่มี `*` เป็น **static/prerendered cache HIT/PRERENDER** เท่านั้น
- ไม่พบ `Access-Control-Allow-Credentials: true` คู่กับ `*`
- เมื่อส่ง `Origin: https://micro-business-suite.vercel.app` ไป Admin API → ได้ `Access-Control-Allow-Origin: https://micro-business-suite.vercel.app` (proxy allowlist ทำงาน)
- เมื่อส่ง `Origin: https://evil.example` ไป API → **ไม่ได้ ACAO** (ปฎิเสธ origin นอก allowlist)

## ตรวจฝั่ง Vercel (read-only, หลังพี่ฆังสั่ง + TOTP `OK`, logout แล้ว)
- `vercel project ls`: 8 โปรเจกต์ MBSuite อยู่ภายใต้ team `mbs9-c3cc` (MBSuite)
- `vercel api /v9/projects/{id}` และ `/v13/deployments/{id}`:
  - ไม่มีฟิลด์ `headers` / `routes` / CORS config ระดับโปรเจกต์หรือ deployment
  - `projectSettings` มีแค่ build/dev/framework/output/speedInsights/webAnalytics/nodeVersion
  - `/v9/projects/{id}/response-headers` → 404 (ไม่มี response-header rules)
  - `ssoProtection` (team default) = `all_except_custom_domains` (คนละเรื่องกับ CORS)
- โค้ด 8 โมดูลไม่พบการตั้ง `Access-Control-Allow-Origin: *` (proxy ทุกตัวใช้ allowlist 8 โดเมน + `CORS_ALLOWED_ORIGINS`)

## ประเมินความเสี่ยง
- หน้าที่เจอ `*` คือ **หน้าสาธารณะ/ข้อมูลที่เปิดให้คนทั่วไปอ่านอยู่แล้ว** (login/terms) และไม่มี `Access-Control-Allow-Credentials: true` → เว็บอื่นอ่าน HTML สาธารณะได้ แต่ **ไม่สามารถใช้ cookie/session ข้ามโดเมนผ่าน CORS**
- API ที่มีข้อมูล/สิทธิ์ เป็น dynamic response ที่ proxy คุม allowlist อยู่แล้ว (evil origin ไม่ได้ ACAO) และมี CSRF guard

## ทางเลือก (รอพี่ฆังตัดสินใจ)
1. **ยอมรับ residual เฉพาะ static/prerendered (แนะนำ):** ไม่กระทบ performance,Risk ต่ำเพราะเป็นหน้าสาธารณะ + ไม่มี credentials; บันทึก accepted risk + ทบทวนเมื่อ Vercel เปลี่ยนพฤติกรรม
2. **บังคับให้หน้าเหล่านั้นไม่ถูก prerender/cache** (`export const dynamic = "force-dynamic"` หรือ `Cache-Control: no-store`):
   - ทำให้ proxy คุม header ได้ทุก response แต่เสีย Vercel edge cache บนหน้า public (ช้าขึ้น/ค่าใช้จ่ายเพิ่ม) และยังต้องทดสอบทุกหน้า
3. **เพิ่ม Vercel Firewall/Response Header rule เพื่อ override ACAO** (ถ้ามี feathers แพ็กเกจ/แผนที่รองรับ) — ต้องตรวจใน Dashboard ของพี่ฆัง

## สถานะ
- ต้นตอระบุแล้ว ✅
- ยังไม่แก้ `*` บน static/prerendered (รอเลือกข้อ 1/2/3) ⏳
- Vercel CLI: logout + ยืนยัน `Logged out` แล้ว ✅
