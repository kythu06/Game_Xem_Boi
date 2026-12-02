# Business Rules (phạm vi MVP)

## A. Dữ liệu & tính toán
- BR-01 Mọi số liệu (trọng lượng xương, cung hoàng đạo, lá bài) do code trong `domain/` tính; AI không tự tính.
- BR-02 Ngày sinh nhập dương lịch, hệ thống tự quy đổi âm lịch và Can Chi.
- BR-03 Giờ sinh chia 12 canh giờ. Không biết giờ sinh vẫn cho xem nhưng ghi rõ độ chính xác giảm.
- BR-04 Cân xương dùng bảng chuẩn ở `domain/can-xuong/data.ts`, có test với trường hợp đã biết đáp án. Bảng phải được đối chiếu nguồn uy tín trước khi lên production.
- BR-06 Tarot xáo bài bằng `crypto.getRandomValues`, mỗi lá xuôi hoặc ngược.
- BR-07 Một lần trải bài không lặp lá.
- BR-08 Cung hoàng đạo xác định theo ngày sinh dương lịch, xử lý đúng ngày giáp ranh.
- BR-09 Cùng đầu vào thì cùng kết quả tính toán (trừ tarot: ngẫu nhiên mỗi lượt).

## B. AI & prompt
- BR-10 Prompt gồm: system (persona, giới hạn) + dữ liệu đã tính (JSON) + câu hỏi người dùng.
- BR-11 AI chỉ diễn giải dữ liệu được cung cấp, không thêm sao, lá bài, số liệu ngoài đó.
- BR-12 Giọng ấm áp, gợi mở, tránh phán quyết tuyệt đối.
- BR-13 Cấm dự đoán cái chết, bệnh nặng cụ thể, kết quả kiện tụng, đầu tư, số lô đề.
- BR-14 Câu hỏi sức khỏe/tài chính/pháp lý phải kèm lời nhắc tham khảo chuyên gia.
- BR-15 Dấu hiệu tự hại/khủng hoảng: dừng bói, hiện lời hỗ trợ.
- BR-16 Mặc định tiếng Việt.
- BR-17 Gemini lỗi: thử lại tối đa 2 lần rồi báo thân thiện, không lộ lỗi kỹ thuật.

## C. Bảo mật & pháp lý
- BR-18 `GEMINI_API_KEY` chỉ ở server.
- BR-19 Mọi trang kết quả có disclaimer giải trí/tham khảo.
- BR-20 Giới hạn lượt theo IP/ngày.
- BR-22 Không log nội dung câu hỏi nhạy cảm ở dạng thô.

## D. Hiển thị & TTS
- BR-23 Text hiển thị theo luồng.
- BR-24 TTS đọc từng câu hoàn chỉnh, bỏ Markdown/emoji.
- BR-25 Luôn có Dừng/Tiếp tục, chỉnh tốc độ; không tự phát âm thanh khi chưa có thao tác người dùng.

## Để giai đoạn sau
BR-05 (lá số tử vi), BR-21 (mã hóa & xóa lịch sử, cần đăng nhập + DB).
