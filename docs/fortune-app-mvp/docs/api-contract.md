# POST /api/reading
Body: `{ "type": "can-xuong" | "zodiac" | "tarot", "input": {...}, "question"?: string }`
- can-xuong: `input = { y, m, d, hour: number|null }` (dương lịch, hour 0–23)
- zodiac: `input = { m, d, period: "day"|"week"|"month" }`
- tarot: `input = { spread: "single"|"three" }`, `question` khuyến khích

Response 200: `text/plain` stream. Header `x-computed` = encodeURIComponent(JSON kết quả tính).
Lỗi: JSON `{ "error": "thông báo thân thiện" }` với 400/429/503.
Câu hỏi bị guardrail chặn: 200 + header `x-blocked: 1`, body là lời hỗ trợ.
