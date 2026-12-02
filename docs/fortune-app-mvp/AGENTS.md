# AGENTS.md — Fortune App

Trước khi viết code, đọc theo thứ tự:
1. `.agent/rules/*.md` (luật bắt buộc, đặc biệt `01-business-rules.md`)
2. `docs/user-stories.md`
3. `README.md` (kiến trúc và lộ trình)

## Luật nhanh
- `src/domain/` là logic thuần: KHÔNG import AI, React hay Next. Sửa domain phải có test trong `tests/domain/`.
- AI chỉ diễn giải dữ liệu mà domain đã tính (BR-01, BR-11).
- `GEMINI_API_KEY` chỉ dùng trong `src/ai/` và `src/app/api/` (BR-18).
- Mọi trang kết quả phải có `<Disclaimer />` (BR-19).
- TTS chỉ bắt đầu sau thao tác của người dùng (BR-25).
- Giao việc theo từng US, ví dụ: "Hiện thực US-09 tuân theo BR-01, BR-04". Viết test trước.
- Trước khi kết thúc: chạy `npm run typecheck && npm test`.
