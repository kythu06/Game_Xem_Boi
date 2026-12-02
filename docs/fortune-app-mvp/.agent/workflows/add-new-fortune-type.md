# Workflow: thêm loại bói mới
1. Tạo `src/domain/<loai>/` + test trong `tests/domain/` (đáp án chuẩn).
2. Thêm kiểu vào `src/types/index.ts` và nhánh trong `src/domain/index.ts`.
3. Thêm hàm build prompt trong `src/ai/prompts/index.ts`.
4. Thêm trường form + khối hiển thị kết quả trong `src/components/ReadingClient.tsx`.
5. Tạo trang `src/app/<loai>/page.tsx` và thẻ ở trang chủ.
6. `npm run typecheck && npm test`.
