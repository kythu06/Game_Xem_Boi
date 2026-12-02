import { describe, expect, it } from "vitest";
import { DAY_WEIGHT, HOUR_WEIGHT, MONTH_WEIGHT, YEAR_WEIGHT } from "../../src/domain/can-xuong/data";
import { computeCanXuong, formatWeight } from "../../src/domain/can-xuong";

describe("can-xuong", () => {
  it("bảng có đủ số phần tử", () => {
    expect(YEAR_WEIGHT).toHaveLength(60);
    expect(MONTH_WEIGHT).toHaveLength(12);
    expect(DAY_WEIGHT).toHaveLength(30);
    expect(HOUR_WEIGHT).toHaveLength(12);
  });
  it("định dạng lượng/chỉ", () => {
    expect(formatWeight(32)).toBe("3 lượng 2 chỉ");
    expect(formatWeight(30)).toBe("3 lượng");
  });
  it("không biết giờ sinh vẫn tính được (BR-03)", () => {
    const r = computeCanXuong({ y: 1990, m: 5, d: 15, hour: null });
    expect(r.hourKnown).toBe(false);
    expect(r.parts.hour).toBeNull();
    expect(r.totalTien).toBe(r.parts.year + r.parts.month + r.parts.day);
  });
  it("cùng đầu vào cho cùng kết quả (BR-09)", () => {
    const a = computeCanXuong({ y: 1990, m: 5, d: 15, hour: 10 });
    const b = computeCanXuong({ y: 1990, m: 5, d: 15, hour: 10 });
    expect(a).toEqual(b);
  });
  // TODO(BR-04): thêm test với các mốc có đáp án chuẩn sau khi đối chiếu bảng dữ liệu.
});
