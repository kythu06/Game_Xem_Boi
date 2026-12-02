import { computeCanXuong, type CanXuongInput } from "./can-xuong";
import { computeZodiac, type ZodiacInput } from "./zodiac";
import { drawTarot, type Spread } from "./tarot";
import type { FortuneType } from "../types";

export class InputError extends Error {}

const isInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v);

function assertRealDate(y: number, m: number, d: number) {
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (y < 1900 || y > 2100 || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new InputError("Ngày sinh không hợp lệ.");
  }
}

export function compute(type: FortuneType, input: Record<string, unknown>): unknown {
  switch (type) {
    case "can-xuong": {
      const { y, m, d, hour } = input;
      if (!isInt(y) || !isInt(m) || !isInt(d)) throw new InputError("Thiếu ngày sinh.");
      if (hour !== null && !(isInt(hour) && hour >= 0 && hour <= 23)) throw new InputError("Giờ sinh không hợp lệ.");
      assertRealDate(y, m, d);
      return computeCanXuong({ y, m, d, hour: hour as number | null } satisfies CanXuongInput);
    }
    case "zodiac": {
      const { m, d, period } = input;
      if (!isInt(m) || !isInt(d)) throw new InputError("Thiếu ngày sinh.");
      if (period !== "day" && period !== "week" && period !== "month") throw new InputError("Khoảng thời gian không hợp lệ.");
      assertRealDate(2000, m, d); // năm nhuận để cho phép 29/2
      return computeZodiac({ m, d, period } satisfies ZodiacInput);
    }
    case "tarot": {
      const spread = input.spread;
      if (spread !== "single" && spread !== "three") throw new InputError("Kiểu trải bài không hợp lệ.");
      return drawTarot(spread as Spread);
    }
    default:
      throw new InputError("Loại bói không hợp lệ.");
  }
}
