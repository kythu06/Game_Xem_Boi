# Tài Liệu Kế Hoạch Sản Phẩm (Product Plan) — Chùa Linh 3D / Fortune App

Tài liệu chính thức mô tả tầm nhìn sản phẩm, yêu cầu nghiệp vụ, kiến trúc kỹ thuật và bảng nghiệm thu cho ứng dụng xem bói đa thể loại kết hợp không gian **Chùa Linh 3D**, thuật toán huyền học thuần xác định, **Gemini AI Streaming** và **Text-to-Speech tiếng Việt**.

## Cấu trúc thư mục `docs/`

| Tài liệu | Vai trò |
| :--- | :--- |
| [product/product-plan-srs.md](./product/product-plan-srs.md) | **Product Plan & SRS**: Tầm nhìn, chân dung người dùng, phạm vi 7 bộ môn, luồng trải nghiệm 3D + AI + TTS, lộ trình Giai đoạn 1–3 |
| [product/business-rules-matrix.md](./product/business-rules-matrix.md) | **Ma trận Business Rules (BR-01 → BR-25)**: Ánh xạ từng luật nghiệp vụ vào file thực thi và test kiểm chứng |
| [plans/architecture-roadmap.md](./plans/architecture-roadmap.md) | **Kế hoạch Kiến trúc & Triển khai**: Tách tầng FE/BE/Shared, Main Flow, lộ trình nâng cấp lên Redis / OAuth / Gemini TTS |
| [qa/acceptance-checklist.md](./qa/acceptance-checklist.md) | **Bảng Nghiệm Thu QA**: Trạng thái test tự động (8 files / 44 tests), build, kiểm tra ranh giới và checklist kiểm thử thủ công 3D |
| [user-stories.md](./user-stories.md) | **25 User Stories (US-01 → US-25)** kèm trạng thái hiện thực |
| [api-contract.md](./api-contract.md) | **Hợp đồng HTTP / Streaming API** giữa Frontend và Backend |
| [prompts-spec.md](./prompts-spec.md) | **Quy ước Prompt 3 phần** & bộ lọc an toàn nội dung |
| [development-report.md](./development-report.md) | **Báo cáo tổng kết quá trình phát triển** |
