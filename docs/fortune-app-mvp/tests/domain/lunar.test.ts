import { describe, expect, it } from "vitest";
import { solarToLunar, yearCanChi, hourToChiIndex } from "../../src/domain/calendar/lunar";

describe("solarToLunar", () => {
  it("01/01/2000 = 25/11/1999 âm", () => {
    expect(solarToLunar(1, 1, 2000)).toMatchObject({ day: 25, month: 11, year: 1999, leap: false });
  });
  it("10/02/2024 = mùng 1 Tết Giáp Thìn", () => {
    expect(solarToLunar(10, 2, 2024)).toMatchObject({ day: 1, month: 1, year: 2024 });
  });
  it("Can Chi năm", () => {
    expect(yearCanChi(1984)).toBe("Giáp Tý");
    expect(yearCanChi(2024)).toBe("Giáp Thìn");
  });
  it("canh giờ", () => {
    expect(hourToChiIndex(23)).toBe(0);
    expect(hourToChiIndex(0)).toBe(0);
    expect(hourToChiIndex(12)).toBe(6);
  });
});
