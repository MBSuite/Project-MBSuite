# คิวงาน OpenRouter Free Models (ช่วยทำให้หมด ไม่ให้โควต้าฟรีค้าง)

**เป้าหมาย:** ใช้โมเดลฟรีช่วยงาน QW1/QW2 ให้คืบ โดยไม่แตะ prod/push/deploy
**กฎ:** ถ้าโมเดลถูกปลดล็อกให้แก้โค้ดได้ (ตามคำสั่งพี่ฆัง) ให้แก้เฉพาะไฟล์ในคิวที่ได้รับ + รัน typecheck/lint/build ของ repo นั้น + รายงาน diff. ถ้าไม่ปลดล็อก ให้ส่ง patch suggestion/test matrix/review.

## โมเดลฟรีที่มีใน config (`~/.config/opencode/opencode.json`)
- `openrouter/nvidia/nemotron-3.5-super-vl:free`
- `openrouter/nvidia/nemotron-3.5-lightning:free`
- `openrouter/nvidia/nemotron-3-ultra-550b-a55b:free`
- `openrouter/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`
- `openrouter/meta/muse-ember-1.1:free`
- `openrouter/recursive/flint-v1.1:free`
- `openrouter/liquid/lfm-3-1.7b:free`
- `openrouter/google/gemma-4-26b-a4b-it:free`
- `openrouter/google/gemma-4-31b-it:free`

## การมอบหมาย (เรียงตามลำดับคิว)

| ลำดับ | โมเดล | งาน | ไฟล์/ขอบเขต | ผลส่งมอบ |
|---|---|---|---|---|
| OR-01 | `recursive/flint-v1.1:free` | QW2-1 Hotel POST status enum | `00-PRODUCTS/Micro-Business-Hotel/app/api/rooms/route.ts`, `app/api/bookings/route.ts` | patch + typecheck/lint/build |
| OR-02 | `meta/muse-ember-1.1:free` | QW2-4 Retail promotion PATCH merged validation | `00-PRODUCTS/Micro-Business-Retail/app/api/promotions/[id]/route.ts` | patch + test cases |
| OR-03 | `google/gemma-4-31b-it:free` | QW2-2 Booking state machine design/patch | `00-PRODUCTS/Micro-Business-Hotel/app/api/bookings/[id]/route.ts` | patch proposal หรือ patch + risks |
| OR-04 | `google/gemma-4-26b-a4b-it:free` | QW2-3 Housekeeping completed -> room available | `00-PRODUCTS/Micro-Business-Hotel/app/api/housekeeping/[id]/route.ts` | patch + idempotency note |
| OR-05 | `nvidia/nemotron-3.5-lightning:free` | QW1-6 SEC-02 regression tests | `00-PRODUCTS/Micro-Business-Suite/tests/*bridge*` | test file/patch |
| OR-06 | `nvidia/nemotron-3-ultra-550b-a55b:free` | QW1-3 reversal policy + cases | Pharmacy prescriptions | policy memo + test matrix |
| OR-07 | `nvidia/nemotron-3.5-super-vl:free` | QW2-5 Pharmacy UX/copy review | `00-PRODUCTS/Micro-Business-Pharmacy/app/staff/(workspace)/prescriptions/page.tsx` | รายการจุดแก้ copy/error |
| OR-08 | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | QW2-6 docs drift draft | Hotel/Rental/Pharmacy README/AGENTS/AUDIT | draft text |
| OR-09 | `liquid/lfm-3-1.7b:free` | G0-4 runtime/concurrency/click matrix | disposable DB only | checklist + commands — ไฟล์ส่งมอบ: `Developer-Team/reports/G0-4-test-matrix-QW1-QW2.md` (รออนุมัติให้ตั้ง disposable DB ก่อนรันจริง) |

## Prompt สั้นสำหรับส่งเข้าแต่ละโมเดล
```text
อ่าน /home/neon13/workspace/services/next/BMSuite/Developer-Team/dev-queue/README.md และไฟล์คิวที่เกี่ยวข้องก่อน
ทำงานเฉพาะคิวที่ได้รับ
ห้าม push/deploy/แตะ prod DB/แตะ .env*
ถ้าแก้โค้ด: รัน typecheck/lint/build ของ repo ที่แก้ แล้วรายงานผล
ถ้าไม่ได้แก้โค้ด: ส่ง patch suggestion แบบไฟล์+บรรทัดชัดเจน
```

## หมายเหตุ
- โมเดลฟรีอาจ context/ความเสถียรต่างกัน ให้ใช้ OR-05/OR-09 (งานเขียน test/checklist) เป็นงานที่เสี่ยงต่ำสุด
- ห้ามให้โมเดลฟรีสรุปว่า "ปลอดภัยแล้ว" โดยไม่มีหลักฐานคำสั่งที่รัน
