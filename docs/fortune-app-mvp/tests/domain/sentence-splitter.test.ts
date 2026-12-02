import { describe, expect, it } from "vitest";
import { takeSentences } from "../../src/tts/sentence-splitter";
import { cleanForSpeech } from "../../src/tts/clean-text";

describe("takeSentences", () => {
  it("chỉ lấy câu đã hoàn chỉnh khi đang stream", () => {
    const r = takeSentences("Xin chào bạn. Hôm nay thật", 0, false);
    expect(r.sentences).toEqual(["Xin chào bạn."]);
    expect(r.next).toBe(13);
  });
  it("lấy phần còn lại khi kết thúc", () => {
    const r = takeSentences("Câu một. Câu hai", 0, true);
    expect(r.sentences).toEqual(["Câu một.", "Câu hai"]);
  });
  it("làm sạch markdown và emoji", () => {
    expect(cleanForSpeech("**Chào** bạn 😀 #1")).toBe("Chào bạn 1");
  });
});
