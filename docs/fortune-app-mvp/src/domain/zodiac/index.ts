export type ZodiacPeriod = "day" | "week" | "month";

export interface ZodiacInput {
  m: number;
  d: number;
  period: ZodiacPeriod;
}

export interface ZodiacResult {
  sign: string;
  english: string;
  period: ZodiacPeriod;
  dateLabel: string;
}

// [tháng bắt đầu, ngày bắt đầu, tên VI, tên EN] — sắp xếp theo thời gian trong năm.
const STARTS: ReadonlyArray<readonly [number, number, string, string]> = [
  [1, 20, "Bảo Bình", "Aquarius"],
  [2, 19, "Song Ngư", "Pisces"],
  [3, 21, "Bạch Dương", "Aries"],
  [4, 20, "Kim Ngưu", "Taurus"],
  [5, 21, "Song Tử", "Gemini"],
  [6, 21, "Cự Giải", "Cancer"],
  [7, 23, "Sư Tử", "Leo"],
  [8, 23, "Xử Nữ", "Virgo"],
  [9, 23, "Thiên Bình", "Libra"],
  [10, 23, "Bọ Cạp", "Scorpio"],
  [11, 22, "Nhân Mã", "Sagittarius"],
  [12, 22, "Ma Kết", "Capricorn"],
];

export function zodiacSign(m: number, d: number): { vi: string; en: string } {
  let found: readonly [number, number, string, string] = [12, 22, "Ma Kết", "Capricorn"]; // 1/1–1/19
  for (const s of STARTS) {
    if (m > s[0] || (m === s[0] && d >= s[1])) found = s;
  }
  return { vi: found[2], en: found[3] };
}

export function computeZodiac(input: ZodiacInput, now: Date = new Date()): ZodiacResult {
  const s = zodiacSign(input.m, input.d);
  return {
    sign: s.vi,
    english: s.en,
    period: input.period,
    dateLabel: now.toLocaleDateString("vi-VN"),
  };
}
