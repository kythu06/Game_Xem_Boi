# Bảng Nghiệm Thu Sản Phẩm & QA — Chùa Linh 3D / Fortune App

**Ngày cập nhật:** 2026-12-02  
**Commit tham chiếu:** `c6f650c` (`main`)

## 1. Kiểm tra tự động (Automated Gates)

| STT | Hạng mục kiểm tra | Lệnh thực thi | Kết quả | Chi tiết |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Ranh giới FE / BE / Domain / Shared | `npm run check:boundaries` | ✅ PASS | `All frontend/backend/domain boundaries passed.` |
| 2 | Kiểm tra kiểu TypeScript Strict | `npm run typecheck` | ✅ PASS | 0 lỗi trên toàn dự án |
| 3 | Unit & Integration Tests | `npm test` | ✅ PASS | **8/8 file test, 44/44 test cases passed** |
| 4 | Build Production Next.js 15 | `npm run build` | ✅ PASS | Đóng gói sạch 13 routes tĩnh & động (`/api/*`) |
| 5 | Smoke Test API thực tế (`next start`) | `POST /api/reading`, `GET /api/health` | ✅ PASS | Trả ngay `x-computed`, chặn tự hại (`x-blocked: 1`), stream thật từ `gemini-3.5-flash-lite` |

### Danh sách bộ test đã chạy (`tests/`)
- `tests/domain/lunar.test.ts` (4 tests): Dương → Âm lịch, Can Chi năm, 12 canh giờ.
- `tests/domain/can-xuong.test.ts` (6 tests): Bảng Viên Thiên Cang, case chuẩn Giáp Tý 6 lượng 4 chỉ, thiếu giờ sinh.
- `tests/domain/tarot.test.ts` (4 tests): Bộ 78 lá không trùng, trải 3 lá & Celtic Cross 10 lá không lặp, xuôi/ngược.
- `tests/domain/zodiac.test.ts` (14 tests): Xử lý đúng ngày giáp ranh 12 cung.
- `tests/domain/xin-que.test.ts` (1 test): Rút quẻ theo chủ đề.
- `tests/domain/extended-domains.test.ts` (8 tests): Tử vi 12 cung (Ngũ Hành Cục 5×6, Bản Mệnh Nạp Âm, Âm Dương Lý, Mệnh/Thân Chủ, Tứ Hóa, Tuần/Triệt, Đại Hạn), Bát tự, Thần số học, Độ hợp 2 cung.
- `tests/ai/guardrails.test.ts` (4 tests): Chặn tự hại, chặn lô đề, Prompt 3 phần.
- `tests/frontend/sentence-splitter.test.ts` (3 tests): Tách câu khi đang stream & làm sạch Markdown/emoji.

---

## 2. Checklist nghiệm thu giao diện 3D & Trải nghiệm (Manual / Deploy)

| STT | Kịch bản kiểm tra trên trình duyệt | Kỳ vọng | Trạng thái |
| :---: | :--- | :--- | :---: |
| 1 | Màn hình tạo nhân vật tại `/` | Nhập tên (≤16 ký tự), chọn 4 trang phục, Chibi 3D đổi màu/tóc ngay lập tức | ⏳ Kiểm tra khi deploy |
| 2 | Di chuyển & Zoom trong Chùa Linh 3D | `WASD`/mũi tên, Joystick cảm ứng trên mobile, nút `+/−`, cuộn chuột, pinch 2 ngón | ⏳ Kiểm tra khi deploy |
| 3 | Thanh đi nhanh tới 5 gian 3D | Bấm pill `Xin quẻ`, `Tử vi / Bát tự`, `Cân xương`, `Tarot`, `Hoàng đạo / Thần số` đưa Chibi tới đúng gian | ⏳ Kiểm tra khi deploy |
| 4 | Hiển thị kết quả tức thì trên tờ giấy cổ | Con dấu đỏ + bảng/lá số 12 cung/lá bài hiện ngay; chữ Gemini stream từng chữ bên dưới | ⏳ Kiểm tra khi deploy |
| 5 | Trình đọc giọng nói (TTS) | Chỉ đọc sau khi bấm `🔊 Nghe đọc`; tô sáng câu đang đọc; có Tạm dừng, Tua lại 1 câu, Tốc độ, Chọn giọng | ⏳ Kiểm tra khi deploy |
| 6 | Lịch sử & Quyền riêng tư | Lưu cục bộ có mã hóa, xem/chép/xóa từng mục hoặc `Xóa toàn bộ lịch sử` | ⏳ Kiểm tra khi deploy |
| 7 | Biến môi trường Vercel | Cấu hình `GEMINI_API_KEY` và `GEMINI_MODEL=gemini-3.5-flash-lite` trong Vercel Settings | ⏳ Thiết lập khi deploy |
