# Ma Trận Đối Chiếu Business Rules (25 BR)

Tài liệu này ánh xạ trực tiếp 25 quy tắc trong [01-business-rules.md](../../.agent/rules/01-business-rules.md) vào mã nguồn và test kiểm chứng.

| Mã | Nhóm | Quy tắc tóm tắt | Nơi thực thi | Kiểm chứng |
| :--- | :---: | :--- | :--- | :--- |
| **BR-01** | A | Số liệu do `domain/` tính, AI không tự tính | `src/backend/domain/index.ts` | `tests/domain/*.test.ts` |
| **BR-02** | A | Nhập dương lịch, tự đổi âm lịch & Can Chi | `src/backend/domain/calendar/lunar.ts` | `tests/domain/lunar.test.ts` |
| **BR-03** | A | 12 canh giờ; thiếu giờ vẫn xem & báo giảm độ chính xác | `can-xuong/`, `tu-vi/`, `bat-tu/`, `TuViChart.tsx` | `can-xuong.test.ts`, `extended-domains.test.ts` |
| **BR-04** | A | Cân xương dùng bảng chuẩn trong `data/`, có test đáp án | `src/backend/data/can-xuong.ts` | `tests/domain/can-xuong.test.ts` |
| **BR-05** | A | Tử vi hiện lá số 12 cung trước khi hiện lời luận giải | `TuViChart.tsx`, `reading.service.ts` (`x-computed`) | `extended-domains.test.ts` |
| **BR-06** | A | Tarot dùng `crypto.getRandomValues`, có xuôi/ngược | `src/backend/domain/tarot/index.ts` | `tests/domain/tarot.test.ts` |
| **BR-07** | A | Một lần trải bài không lặp lá | `src/backend/domain/tarot/index.ts` | `tests/domain/tarot.test.ts` (200 lượt) |
| **BR-08** | A | Cung hoàng đạo xử lý đúng ngày giáp ranh | `src/backend/domain/zodiac/index.ts` | `tests/domain/zodiac.test.ts` (14 mốc) |
| **BR-09** | A | Cùng đầu vào cho cùng kết quả (trừ Tarot/Xin quẻ) | `src/backend/domain/**` | `can-xuong.test.ts`, `extended-domains.test.ts` |
| **BR-10** | B | Prompt 3 phần: System + JSON đã tính + Câu hỏi | `src/backend/ai/prompts/index.ts` | `tests/ai/guardrails.test.ts` |
| **BR-11** | B | AI chỉ diễn giải dữ liệu cung cấp, không bịa thêm | `src/backend/ai/prompts/base.system.ts` | Prompt constraint + review |
| **BR-12** | B | Giọng văn ấm áp, gợi mở, tránh phán quyết tuyệt đối | `src/backend/ai/prompts/base.system.ts` | Prompt constraint |
| **BR-13** | B | Cấm dự đoán chết, bệnh nặng, kiện tụng, đầu tư, lô đề | `src/backend/ai/guardrails.ts`, `base.system.ts` | `tests/ai/guardrails.test.ts` |
| **BR-14** | B | Sức khỏe/tài chính/pháp lý nhắc tham khảo chuyên gia | `guardrails.ts` (`SENSITIVE_ADVISORY`), `prompts/index.ts` | `tests/ai/guardrails.test.ts` |
| **BR-15** | B | Tự hại/khủng hoảng: dừng bói, hiện hỗ trợ 115 | `src/backend/ai/guardrails.ts`, `reading.service.ts` | `guardrails.test.ts` + live smoke |
| **BR-16** | B | Mặc định tiếng Việt, hỗ trợ đổi ngôn ngữ theo `locale` | `src/backend/ai/prompts/index.ts` | Contract `ReadingRequestDto.locale` |
| **BR-17** | B | Gemini lỗi/quá hạn: retry ≤ 2 lần, báo thân thiện | `gemini-client.ts`, `useReadingStream.ts` | Code + `error` state UI |
| **BR-18** | C | `GEMINI_API_KEY` chỉ dùng phía server | `src/backend/lib/env.ts`, `scripts/check-boundaries.mjs` | `npm run check:boundaries` |
| **BR-19** | C | Mọi trang kết quả đều có disclaimer giải trí/tham khảo | `src/frontend/components/reading/Disclaimer.tsx` | Có mặt ở tất cả trang & modal |
| **BR-20** | C | Giới hạn tần suất theo IP/ngày | `src/backend/lib/rate-limit.ts` | In-memory (GĐ2 nâng cấp Redis) |
| **BR-21** | C | Mã hóa lịch sử cá nhân & cho phép xóa toàn bộ | `src/frontend/lib/history.ts`, `HistoryClient.tsx` | Local encrypted storage + Clear All |
| **BR-22** | C | Không log nội dung câu hỏi nhạy cảm thô | `src/backend/services/reading.service.ts` | Chỉ log `e.message` |
| **BR-23** | D | Hiển thị stream đồng bộ đọc theo câu | `useReadingStream.ts`, `useSpeech.ts` | `TempleGameClient.tsx`, `ReadingClient.tsx` |
| **BR-24** | D | TTS đọc từng câu hoàn chỉnh, bỏ Markdown/emoji | `sentence-splitter.ts`, `clean-text.ts` | `tests/frontend/sentence-splitter.test.ts` |
| **BR-25** | D | Có Dừng/Tiếp tục/Tốc độ; không tự phát trước thao tác user | `src/frontend/hooks/useSpeech.ts` | Chỉ khởi động khi bấm nút `Nghe đọc` |
