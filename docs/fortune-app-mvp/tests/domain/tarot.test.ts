import { describe, expect, it } from "vitest";
import { DECK, drawTarot } from "../../src/domain/tarot";

describe("tarot", () => {
  it("bộ bài có 78 lá, không trùng tên", () => {
    expect(DECK).toHaveLength(78);
    expect(new Set(DECK.map((c) => c.name)).size).toBe(78);
  });
  it("trải 3 lá không lặp (BR-07)", () => {
    for (let i = 0; i < 200; i++) {
      const r = drawTarot("three");
      expect(new Set(r.cards.map((c) => c.name)).size).toBe(3);
    }
  });
});
