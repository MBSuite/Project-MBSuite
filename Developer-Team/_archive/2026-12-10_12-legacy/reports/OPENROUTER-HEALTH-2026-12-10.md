# OPENROUTER HEALTH CHECK — 2026-12-10

- ผู้ตรวจ: ฌอน (PM)
- คำสั่งจากพี่ฆัง: "โมเดลใน OpenRouter ใช้งานไม่ได้เลยซักตัว … ตรวจว่าตัวไหนใช้ได้ ระบุชื่อให้ ถ้าใช้ไม่ได้ก็ปิดไปเถอะ เก็บเฉพาะที่ใช้ได้"
- วิธีทดสอบ: (1) `GET /api/v1/key` (2) `POST /api/v1/chat/completions` ธรรมดา (3) ยิงซ้ำพร้อม `tools` array (4) ทดสอบ end-to-end ผ่าน `opencode run -m <model>`
- ข้อจำกัด: ทดสอบเฉพาะ **โมเดลฟรี** (9 ตัว) ไม่ได้ทดสอบโมเดลเสียเงินทั้งหมด — และผลอาจเปลี่ยนตามโควต้าวันของ OpenRouter

## 1) สรุปคำตอบ

**Key ไม่เสีย, OpenRouter ไม่ได้พัง, โมเดลฟรีใช้ได้ 8/9 ตัว**
ตัวที่ล้มจริงคือ alias `openrouter/fusion` เพราะ **เครดิตในบัญชีเหลือน้อยมาก** (ระบบบอก "can only afford 148 tokens" ขณะที่ OpenCode ขอ max_tokens 128,000)

## 2) หลักฐาน

| # | การทดสอบ | ผล |
|---|---|---|
| 1 | `/api/v1/key` | ✅ ใช้ได้ · limit: unlimited · usage: $0.177 · `free_tier: true` |
| 2 | `opencode auth list` | `OpenRouter → environment` (อ่าน key จาก `~/.bashrc:127` ชื่อ `OPENROUTER_API_KEY`) |
| 3 | ยิง 9 โมเดลฟรีแบบข้อความสั้น | ✅ 8 ตัวผ่าน · ❌ `scaledown/toolcall:free` ตอบ 400 เพราะโมเดลนี้ต้องมี `tools` เท่านั้น |
| 4 | ยิงซ้ำพร้อม `tools` | ✅ ผ่านทั้ง 9 (endpoint รับ tools ได้) |
| 5 | `opencode run -m openrouter/<model>` | ✅ ผ่าน 7 ตัว · ❌ `openrouter/fusion` = "requires more credits" · ⚠️ `scaledown/toolcall:free` พยายามสั่ง Edit ไฟล์ (เป็น tool-only model) |

## 3) รายชื่อโมเดลฟรีที่ใช้ได้ (พร้อมใช้ทันที)

ใช้รูปแบบ `-m openrouter/<model_id>`

| Model id | Context | Max output | ผ่าน CLI |
|---|---|---|---|
| `meta/muse-ember-1.1:free` | 1,048,576 | 524,288 | ✅ |
| `recursive/flint-v1.1:free` | 262,144 | 235,929 | ✅ |
| `liquid/lfm-3-1.7b:free` | 262,144 | 8,192 | ✅ |
| `nvidia/nemotron-3.5-super-vl:free` | 1,000,000 | 131,072 | ✅ |
| `nvidia/nemotron-3.5-lightning:free` | 1,000,000 | 65,536 | ✅ (ยิง tool call ได้จริง) |
| `nvidia/nemotron-3-ultra-550b-a55b:free` | 1,000,000 | 65,536 | ✅ |
| `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | 256,000 | 65,536 | ✅ |
| `google/gemma-4-26b-a4b-it:free` | 262,144 | 32,768 | ยังไม่ทดสอบผ่าน CLI |
| `google/gemma-4-31b-it:free` | 262,144 | 32,768 | ยังไม่ทดสอบผ่าน CLI |

**ควรปิด/ไม่ใช้**
- `openrouter/fusion` — ล้มด้วย error เครดิต (alias ที่ขอ max_tokens สูงมาก)
- `scaledown/toolcall:free` — ไม่ใช่โมเดลแชท (ต้องมี tools array และพยายามแก้ไฟล์เอง) เสี่ยงเกินไปสำหรับงานจริง

## 4) ต้นเหตุที่ "ใช้ไม่ได้ทุกตัว"

OpenCode ขอ `max_tokens` เท่ากับเพดาน output ของโมเดล (เช่น 128,000) แต่ OpenRouter คิดเครดิตล่วงหน้าตามจำนวนนั้น
เมื่อเครดิตเหลือน้อย → ปฏิเสธทุกโมเดลที่เพดานสูง ด้วยข้อความ `requires more credits, or fewer max_tokens`

## 5) ทางแก้ (เรียงจากถูกที่สุด)

1. **จำกัด output ต่อโมเดลใน config** (ฟรี, ทำได้เลย) — เพิ่มใน `~/.config/opencode/opencode.json`:

```json
"provider": {
  "openrouter": {
    "models": {
      "meta/muse-ember-1.1:free":              { "limit": { "context": 131072, "output": 8192 } },
      "recursive/flint-v1.1:free":             { "limit": { "context": 131072, "output": 8192 } },
      "liquid/lfm-3-1.7b:free":                { "limit": { "context": 131072, "output": 8192 } },
      "nvidia/nemotron-3.5-super-vl:free":     { "limit": { "context": 131072, "output": 8192 } },
      "nvidia/nemotron-3.5-lightning:free":    { "limit": { "context": 131072, "output": 8192 } },
      "nvidia/nemotron-3-ultra-550b-a55b:free":{ "limit": { "context": 131072, "output": 8192 } },
      "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free": { "limit": { "context": 131072, "output": 8192 } }
    }
  }
}
```

2. **เติมเครดิต** ที่ https://openrouter.ai/settings/credits — จะแก้ปัญหา alias/โมเดลเพดานสูงทั้งหมดพร้อมกัน

## 6) คำสั่งตรวจซ้ำด้วยตัวเอง (พี่ฆังรันได้เลย)

```bash
# ดูรายชื่อโมเดลที่ OpenCode เห็น
opencode models | grep openrouter

# ทดสอบโมเดลเดียว
opencode run "ตอบแค่คำว่า OK" -m openrouter/meta/muse-ember-1.1:free

# ทดสอบทั้งชุดฟรี (สคริปต์ที่ฌอนเตรียมไว้)
bash /tmp/opencode/openrouter-check.sh free

# ทดสอบทุกโมเดลที่ OpenRouter มี (167 ตัว, 10-20 นาที)
bash /tmp/opencode/openrouter-check.sh all
```

## 7) Unknown

- ไม่ได้ทดสอบโมเดลเสียเงิน (ต้องมีเครดิตจริง)
- ไม่ได้วัดคุณภาพคำตอบของแต่ละโมเดล (รอบนี้ตรวจแค่ว่า "เรียกใช้ได้หรือไม่")
- โควต้าฟรีรายวันของ OpenRouter เปลี่ยนได้ — ถ้าถูก 429 ให้ถือว่าเป็นข้อจำกัดของวันนั้น ไม่ใช่โมเดลเสีย
