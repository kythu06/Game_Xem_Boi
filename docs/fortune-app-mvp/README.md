# Fortune App (MVP)

Xem bói online: **Cân xương, Tarot, Cung hoàng đạo**. Gemini diễn giải, hiển thị theo luồng và đọc thành tiếng (Web Speech API).

## Chạy thử
```bash
npm install
cp .env.example .env.local   # điền GEMINI_API_KEY
npm run dev                  # http://localhost:3000
npm test && npm run typecheck
```

## Cấu trúc
- `src/domain/` logic thuần (lịch âm, cân xương, tarot, cung hoàng đạo) + test
- `src/ai/` prompt, guardrail, client Gemini (chỉ server)
- `src/app/api/reading/route.ts` tính → prompt → stream
- `src/tts/`, `src/hooks/` hàng đợi câu, Web Speech, đọc stream
- `.agent/`, `docs/`, `AGENTS.md` ngữ cảnh cho Antigravity

## ⚠️ Việc phải làm trước khi phát hành
1. **Đối chiếu bảng cân xương** (`domain/can-xuong/data.ts`) với nguồn uy tín và thêm test đáp án chuẩn (BR-04). Bảng hiện chưa được kiểm chứng.
2. Điền `POEMS` (bài thơ cân xương) từ nguồn đã kiểm chứng.
3. Kiểm chứng tên model Gemini hiện hành (`GEMINI_MODEL`) và danh sách đường dây hỗ trợ trong `guardrails.ts`.
4. Thay rate limit bộ nhớ bằng Redis; thêm timeout cho lời gọi Gemini.

## Lộ trình
Giai đoạn 2: Tử vi (lá số 12 cung), đăng nhập + lịch sử, hỏi tiếp, tô sáng câu đang đọc, Gemini TTS. Giai đoạn 3: Bát tự, thần số học, hợp cung.
