import { describe, expect, it } from "vitest";
import { zodiacSign } from "../../src/domain/zodiac";

describe("zodiacSign (BR-08)", () => {
  it.each([
    [1, 1, "Ma Kết"], [1, 19, "Ma Kết"], [1, 20, "Bảo Bình"],
    [3, 20, "Song Ngư"], [3, 21, "Bạch Dương"],
    [12, 21, "Nhân Mã"], [12, 22, "Ma Kết"], [12, 31, "Ma Kết"],
  ])("%i/%i -> %s", (m, d, expected) => {
    expect(zodiacSign(m, d).vi).toBe(expected);
  });
});
