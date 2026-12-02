# Product Plan & SRS — Chùa Linh 3D (Huyền Học AI)

**Phiên bản:** 1.0 (MVP Production-Ready + Giao diện 3D Chùa Linh)  
**Ngày cập nhật:** 2026-12-02  
**Stack:** Next.js 15 (App Router) · TypeScript Strict · Three.js (`0.160.0`) · `@google/genai` (`gemini-3.5-flash-lite`) · Web Speech API · Vitest

---

## 1. Tầm nhìn & Giá trị cốt lõi (Product Vision)

Xây dựng một **không gian văn hóa – huyền học tương tác 3D** nơi người dùng có thể trải nghiệm cả **Đông phương** (Xin quẻ, Tử vi 12 cung, Cân xương, Bát tự) và **Tây phương** (Tarot, Cung hoàng đạo, Thần số học) theo nguyên tắc:

1. **Chuẩn mực & Minh bạch số liệu**: Mọi con số, lá số, trọng lượng xương, lá bài đều được tính bằng thuật toán xác định (hoặc ngẫu nhiên mật mã với Tarot/Xin quẻ) trong `src/backend/domain/`, **không để AI tự bịa số liệu** (BR-01).
2. **Trải nghiệm nhập vai & đa phương thức**: Người dùng hóa thân thành khách hành hương Chibi trong Chùa Linh 3D, tương tác tại 5 gian thờ/quầy hoặc truy cập trực tiếp từng bộ môn, xem kết quả hiện dần theo luồng và nghe đọc bằng giọng tiếng Việt (BR-23, BR-24, BR-25).
3. **An toàn tâm lý & Pháp lý**: Giọng văn ấm áp, gợi mở, không phán quyết tuyệt đối; chặn chủ đề mê tín cực đoan (lô đề, dự đoán cái chết) và dừng bói kèm đường dây hỗ trợ 115 khi phát hiện dấu hiệu khủng hoảng tâm lý (BR-13, BR-15, BR-19).

---

## 2. Nhóm người dùng mục tiêu (Target Personas)

| Nhóm | Nhu cầu chính | Điểm chạm sản phẩm |
| :--- | :--- | :--- |
| **Khách trải nghiệm nhanh (Mobile-first)** | Không cần đăng nhập, xem thử nhanh Tarot / Cung hoàng đạo / Xin quẻ bằng điện thoại | Trang chủ 3D có Joystick cảm ứng + thanh đi nhanh tới từng gian + sub-page gọn nhẹ |
| **Người quan tâm Tử vi / Huyền học cổ điển** | Muốn lập lá số 12 cung, Cân xương, Bát tự đúng sách cổ (*Tử Vi Đẩu Số Tân Biên*, *Viên Thiên Cang*) | Hiển thị đầy đủ lá số 12 cung (Mệnh/Thân/Cục/Tứ Hóa/Tuần-Triệt/Đại Hạn) trước phần luận giải |
| **Người thích nghe & chiêm nghiệm** | Vừa đọc vừa nghe giọng tiếng Việt, tạm dừng, tua lại câu, hỏi tiếp và lưu lại xem sau | Trình phát TTS đồng bộ luồng stream, tô sáng câu đang đọc, hỏi tiếp & lịch sử mã hóa |

---

## 3. Phạm vi tính năng theo giai đoạn (Release Scope)

### Giai đoạn 1 — Đã hoàn thành & phát hành (Current Release)
- **Không gian 3D Chùa Linh** (`/`): tạo nhân vật Chibi (tên + 4 trang phục truyền thống), di chuyển `WASD` / Phím mũi tên / Joystick cảm ứng, zoom `+/−` / cuộn chuột / pinch, 9 NPC (5 thầy/cô + 4 khách hành hương), 5 gian tương tác 3D + thanh đi nhanh trên HUD.
- **7 Bộ môn hoạt động đầy đủ end-to-end**:
  1. **Xin Quẻ Chùa Linh** (`xin-que`): Lắc ống xăm 3D, rút quẻ ngẫu nhiên mật mã theo 4 chủ đề.
  2. **Tử Vi 12 Cung** (`tu-vi`): Chuẩn *Tử Vi Đẩu Số Tân Biên* (Thái Thứ Lang) — Ngũ Hành Cục 5×6, Bản Mệnh Nạp Âm, Mệnh/Thân Chủ, Âm Dương Thuận/Nghịch lý, 14 chính tinh kèm độ sáng (M/V/Đ/B/H), Tứ Hóa, Tuần/Triệt, Đại hạn 10 năm & Lưu niên.
  3. **Cân Xương Tính Số** (`can-xuong`): Quy đổi dương → âm lịch (UTC+7), bảng trọng lượng Viên Thiên Cang + 52 lời đoán `POEMS` (21 → 72 tiền).
  4. **Bát Tự Tứ Trụ** (`bat-tu`): 4 trụ Năm–Tháng–Ngày–Giờ, Nhật chủ & cân bằng Ngũ hành.
  5. **Tarot** (`tarot`): Bộ 78 lá chuẩn, `crypto.getRandomValues`, xuôi/ngược, 1 lá / 3 lá / Celtic Cross (10 lá), tự chọn lá úp & hiệu ứng lật thẻ.
  6. **Cung Hoàng Đạo** (`zodiac`): Vận trình ngày/tuần/tháng (xử lý ngày giáp ranh) & kiểm tra độ hòa hợp 2 cung.
  7. **Thần Số Học** (`than-so-hoc`): Pythagoras (Số chủ đạo giữ 11/22/33, Số ngày sinh, Thái độ, Năm cá nhân, Số định mệnh).
- **AI & An toàn**: Gemini streaming (`gemini-3.5-flash-lite`), retry tối đa 2 lần, timeout 15s/lần, guardrails chặn tự hại/lô đề, nhắc chuyên gia (y tế/tài chính/pháp lý), hỏi tiếp (`followUpContext`), rate-limit theo IP.
- **TTS & Riêng tư**: Web Speech API tách câu hoàn chỉnh, bỏ Markdown/emoji, tô sáng câu đang đọc, tua lại 1 câu, đổi tốc độ/giọng; lịch sử mã hóa cục bộ + xóa toàn bộ bất cứ lúc nào.

### Giai đoạn 2 — Mở rộng tài khoản & Giọng đọc server (Next)
- Đăng nhập Google (OAuth) & đồng bộ lịch sử mã hóa AES-256 trên Database (US-03, BR-21 đa thiết bị).
- Thay rate-limit bộ nhớ bằng Redis/Upstash cho môi trường serverless đa instance (BR-20).
- Kích hoạt endpoint `POST /api/tts` (Gemini TTS / giọng nam-nữ chất lượng cao đồng nhất mọi trình duyệt).
- Xuất ảnh thẻ lá số Tử vi / quẻ xăm để chia sẻ mạng xã hội (US-25 mở rộng).

### Giai đoạn 3 — Cộng đồng & Đa ngôn ngữ
- Đa ngôn ngữ giao diện & luận giải (`vi`, `en`) theo cài đặt người dùng (BR-16).
- Phòng hành hương nhiều người chơi (Multiplayer emoji / chúc xuân đầu năm).

---

## 4. Ranh giới phi chức năng & Tuân thủ (Non-Functional & Compliance)
- **Bảo mật**: `GEMINI_API_KEY` chỉ nằm tại server (`src/backend/lib/env.ts`); không log nội dung câu hỏi nhạy cảm ở dạng thô (BR-18, BR-22).
- **Hiệu năng & Trải nghiệm**: API `/api/reading` trả ngay header `x-computed` (< 50ms) trước khi stream Gemini để UI hiển thị lá số/quẻ tức thì, tránh treo giao diện.
- **Khả năng truy cập (Accessibility)**: Tuân thủ kích thước chạm ≥ 44px, focus-visible rõ ràng, hỗ trợ `prefers-reduced-motion` cho hoạt ảnh 3D và hiệu ứng lật thẻ.
