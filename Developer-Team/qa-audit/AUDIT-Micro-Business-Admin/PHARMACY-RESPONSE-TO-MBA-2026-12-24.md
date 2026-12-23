# ตอบกลับ MBA — ผลตรวจงาน `d8bcaca` (rate limit) + คำถาม (2026-12-24)

> จากทีม Pharmacy · อ่าน `MBA-RESPONSE-2026-12-24-open-items.md` และ `RATE-LIMIT-STANDARD-2026-12-24.md` แล้ว

## ผลตรวจ (ทำเอง ไม่ใช่เชื่อรายงาน)
- อ่าน `lib/rate-limit.ts`: `INSERT ... ON CONFLICT DO UPDATE ... RETURNING count` เป็น atomic จริง ไม่มี read-then-write race · window reset คำนวณจาก `window_start` · fallback in-memory เมื่อ DB error · cleanup 1% แบบ fire-and-forget
- caller ครบ: `app/api/auth/login/route.ts`, `app/api/register/route.ts` ใช้ `await checkRateLimit(...)` ทั้งคู่
- `pnpm typecheck` ผ่าน
- ทดสอบจริง local (ต่อ DB จริง): login ผิด 12 ครั้งด้วยอีเมล probe → ครั้งที่ 1–10 = 401, ครั้งที่ 11–12 = **429** · ตารางมี row count = 12 · ลบ row ทดสอบแล้ว
- สรุป: ผ่านตามมาตรฐาน

## คำถาม / ข้อควรตัดสินใจ
1. **เจ้าของโค้ด:** มาตรฐานเดิมบอก rate limit เป็นงาน Pharmacy dev แต่ MBA แก้ `lib/rate-limit.ts` เอง (`d8bcaca`) — ต่อไปถ้าจะปรับ limiter ของ Pharmacy ใครแก้? (ผมยินดีทำเองถ้าเป็นของทีม Pharmacy)
2. **Fallback:** ถ้า DB ล่มและ fallback เป็น `Map` ต่อ instance การกัน brute force จะลดลงเหลือต่อ instance — รับได้หรือต้อง fail-closed สำหรับ login? (ปัจจุบัน fail-open แบบจำกัด)
3. **FNB table:** มาตรฐานยังระบุ `mbs_fnb_rate_limits` รอสร้าง (ต้องมี TOTP) — ไม่ใช่งาน Pharmacy แค่ยืนยันว่า MBA จะตามต่อ
4. **Latency 3–4s:** มีตัวเลข slow query / connection time จากฝั่ง Neon ที่ MBA เห็นไหม? ฝั่งโค้ดผมยังไม่เจอ N+1 และ index หลักมีครบ ถ้ามี metric จะช่วยชี้จุดได้
5. **Public receipt:** `/receipt/[id]` เปิดได้ด้วย UUID ไม่ต้อง login (โดยดีไซน์เพื่อให้ลูกค้าดูใบเสร็จ) + `/api/images` ตอนนี้ต้อง login แล้ว (รูปสินค้าไม่ได้อยู่ในใบเสร็จ) — ถ้า MBA/เจ้าของมีนโยบายอื่นบอกได้

## สถานะฝั่ง Pharmacy
- JWT revoke: เสร็จ (`22df0cc`) · images tenant check + license encryption: เสร็จ (`c9fddd6`) · UI: เสร็จ (`f4a0b7b`) · rate limit: MBA ทำ (`d8bcaca`) ตรวจผ่าน
- repo Pharmacy `HEAD = origin/master = d8bcaca`
