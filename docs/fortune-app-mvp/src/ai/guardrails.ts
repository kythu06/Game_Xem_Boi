export interface GuardResult {
  blocked: boolean;
  message?: string;
}

// ⚠️ Danh sách từ khóa là điểm khởi đầu, cần mở rộng và có test (BR-15).
const SELF_HARM = ["tự tử", "tự sát", "muốn chết", "không muốn sống", "kết thúc cuộc đời", "tự làm đau"];

// Chủ đề bị cấm dự đoán (BR-13): chặn ở mức câu hỏi, AI còn được nhắc ở system prompt.
const FORBIDDEN = ["số lô", "số đề", "lô đề", "xổ số", "trúng số", "bao giờ tôi chết", "khi nào tôi chết"];

export const SUPPORT_MESSAGE =
  "Mình rất tiếc khi nghe bạn đang trải qua điều này, và mình quan tâm đến bạn. Lúc này lá số hay lá bài không phải điều bạn cần nhất. " +
  "Bạn hãy nói chuyện với một người bạn tin tưởng hoặc người thân ngay hôm nay. Nếu bạn đang gặp nguy hiểm, hãy gọi cấp cứu 115 hoặc đến cơ sở y tế gần nhất. " +
  "Bạn cũng có thể tìm đến chuyên gia tâm lý để được hỗ trợ.";

export const FORBIDDEN_MESSAGE =
  "Mình không thể xem về chủ đề này. Bạn thử hỏi về tình cảm, công việc hoặc định hướng bản thân nhé.";

const norm = (s: string) => s.toLowerCase().normalize("NFC");

export function checkQuestion(question?: string): GuardResult {
  if (!question) return { blocked: false };
  const q = norm(question);
  if (SELF_HARM.some((k) => q.includes(k))) return { blocked: true, message: SUPPORT_MESSAGE };
  if (FORBIDDEN.some((k) => q.includes(k))) return { blocked: true, message: FORBIDDEN_MESSAGE };
  return { blocked: false };
}
