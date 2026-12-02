# Kiến trúc
Form → POST /api/reading → domain/ tính kết quả → build prompt → Gemini stream
→ text stream về client (kèm kết quả tính trong header `x-computed`)
→ useReadingStream hiển thị dần → sentence-splitter → Web Speech đọc từng câu.

Thư mục: `domain/` (thuần), `ai/` (prompt, guardrail, client Gemini), `tts/`, `hooks/`, `components/`, `app/`.
Thêm loại bói mới: xem `.agent/workflows/add-new-fortune-type.md`.
