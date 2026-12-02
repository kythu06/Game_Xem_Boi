# Kế Hoạch Kiến Trúc & Lộ Trình Kỹ Thuật (Architecture & Roadmap)

## 1. Kiến trúc 4 tầng tách biệt (`src/`)

```text
src/
├── app/        # Next.js App Router mỏng (pages gọi @/frontend/pages, API routes gọi @/backend/services)
├── shared/     # Hợp đồng DTO & hằng số dùng chung FE/BE (không phụ thuộc framework/secret)
├── backend/    # Server-only: domain/ (thuần túy) + data/ + ai/ + services/ + lib/
└── frontend/   # Client-only: game/ (Three.js Chùa Linh 3D) + components/ + hooks/ + tts/ + services/api-client.ts
```

### Quy tắc kiểm soát ranh giới (`npm run check:boundaries`)
- `src/frontend/` **cấm** import `src/backend/` hoặc truy cập `GEMINI_API_KEY`; mọi giao tiếp đi qua `src/frontend/services/api-client.ts` (`/api/*`).
- `src/backend/` **cấm** import `src/frontend/` hoặc `react`.
- `src/backend/domain/` **cấm** import `src/backend/ai/`, `next/*`, hoặc `fetch()`.
- `src/shared/` **cấm** import `src/frontend/`, `src/backend/`, hoặc `next/*`.

---

## 2. Main Flow End-to-End

```mermaid
flowchart LR
  A["Chùa Linh 3D / Sub-page Form"] -->|"POST /api/reading"| B["src/app/api/reading/route.ts"]
  B --> C["allowRequest (rate-limit.ts)"]
  C --> D["checkQuestion (guardrails.ts)"]
  D -->|"Tự hại / Chủ đề cấm"| E["Trả lời an toàn (x-blocked: 1)"]
  D -->|"Hợp lệ"| F["compute (src/backend/domain/)"]
  F --> G["Trả ngay HTTP 200 + x-computed (< 50ms)"]
  G --> H["streamGemini (gemini-3.5-flash-lite)"]
  H -->|"Stream từng chữ"| I["useReadingStream (Frontend)"]
  I --> J["ResultView (Lá số / Bảng / Thẻ bài) + Văn bản stream"]
  J -->|"Người dùng bấm Nghe"| K["takeSentences + cleanForSpeech -> Web Speech TTS + Tô sáng câu"]
```

---

## 3. Lộ trình nâng cấp kỹ thuật (Roadmap)

### Phase 1 — MVP Đã hoàn thành
- Tách tầng FE/BE/Shared & script `check-boundaries.mjs`.
- Hoàn thiện 7 bộ môn (Xin quẻ, Tử vi 12 cung, Cân xương, Bát tự, Tarot, Cung hoàng đạo, Thần số học) với dữ liệu sách cổ chuẩn hóa.
- Tích hợp 3D Chùa Linh (`TempleGameClient.tsx`) + sub-pages đồng bộ giao diện đỏ–vàng–giấy kem.
- Triển khai Gemini streaming (`maxDuration = 60` cho Vercel) + Web Speech TTS tô sáng câu.

### Phase 2 — Production Scale & Auth
- **Database & Auth**: Thêm PostgreSQL/Prisma + Google OAuth (NextAuth/Auth.js) để lưu lịch sử đa thiết bị (mã hóa AES-GCM phía server).
- **Rate Limiting phân tán**: Thay `Map` bộ nhớ trong `src/backend/lib/rate-limit.ts` bằng Upstash Redis theo IP và theo User ID.
- **Gemini TTS Server**: Hiện thực `synthesizeTts` tại `/api/tts` làm lựa chọn dự phòng khi trình duyệt không hỗ trợ giọng `vi-VN` tự nhiên.

### Phase 3 — Social & Multi-language
- Xuất ảnh PNG lá số Tử vi / Quẻ xăm (`html-to-image` / Canvas) để chia sẻ.
- Bộ từ điển đa ngôn ngữ (`vi`, `en`) và phòng hành hương tương tác.
