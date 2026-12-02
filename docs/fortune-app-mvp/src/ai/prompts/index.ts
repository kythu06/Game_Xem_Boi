import type { FortuneType } from "../../types";

const TASK: Record<FortuneType, string> = {
  "can-xuong":
    "Luận giải cốt cách và vận số dựa trên tổng trọng lượng xương đã tính. Nếu có bài thơ trong dữ liệu thì giải nghĩa dễ hiểu; nếu không có thì chỉ nhận định chung theo mức nặng nhẹ, không bịa bài thơ.",
  zodiac:
    "Viết lời xem cung hoàng đạo cho khoảng thời gian trong dữ liệu, gồm tình cảm, công việc và một lời khuyên nhỏ.",
  tarot:
    "Diễn giải từng lá bài theo vị trí và chiều xuôi/ngược, rồi tổng hợp thành một thông điệp liên quan đến câu hỏi.",
};

export function buildPrompt(type: FortuneType, computed: unknown, question?: string): string {
  const q = question?.trim() ? question.trim().slice(0, 300) : "(không có câu hỏi cụ thể, hãy xem tổng quan)";
  return [
    `NHIỆM VỤ: ${TASK[type]}`,
    `DỮ LIỆU ĐÃ TÍNH:\n${JSON.stringify(computed, null, 2)}`,
    `CÂU HỎI CỦA NGƯỜI DÙNG: ${q}`,
  ].join("\n\n");
}
