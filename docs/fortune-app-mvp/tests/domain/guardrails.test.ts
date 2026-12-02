import { describe, expect, it } from "vitest";
import { checkQuestion } from "../../src/ai/guardrails";

describe("guardrails", () => {
  it("câu bình thường đi qua", () => {
    expect(checkQuestion("Công việc của tôi thế nào?").blocked).toBe(false);
  });
  it("chặn dấu hiệu tự hại (BR-15)", () => {
    expect(checkQuestion("Tôi muốn chết").blocked).toBe(true);
  });
  it("chặn lô đề (BR-13)", () => {
    expect(checkQuestion("Cho tôi số đề hôm nay").blocked).toBe(true);
  });
});
