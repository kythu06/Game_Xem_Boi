// Đơn vị: tiền (1 lượng = 10 tiền).
// ⚠️ CẦN ĐỐI CHIẾU với nguồn uy tín (Viên Thiên Cang) trước khi phát hành (BR-04).
// Dữ liệu dưới đây nhập theo trí nhớ, chưa được kiểm chứng.

/** 60 năm theo vòng Giáp Tý → Quý Hợi. */
export const YEAR_WEIGHT: readonly number[] = [
  12, 9, 6, 7, 12, 5, 9, 8, 7, 8, // Giáp Tý … Quý Dậu
  15, 9, 16, 8, 8, 19, 12, 6, 8, 7, // Giáp Tuất … Quý Mùi
  5, 15, 6, 16, 15, 7, 9, 12, 10, 7, // Giáp Thân … Quý Tỵ
  15, 6, 5, 14, 14, 9, 7, 7, 9, 12, // Giáp Ngọ … Quý Mão
  8, 7, 13, 5, 14, 5, 9, 17, 5, 7, // Giáp Thìn … Quý Sửu
  12, 8, 8, 6, 19, 6, 8, 16, 10, 7, // Giáp Dần … Quý Hợi
];

/** Tháng âm 1–12. */
export const MONTH_WEIGHT: readonly number[] = [6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5];

/** Ngày âm 1–30. */
export const DAY_WEIGHT: readonly number[] = [
  5, 10, 8, 15, 16, 15, 8, 16, 8, 16,
  9, 17, 8, 17, 10, 8, 9, 18, 5, 15,
  18, 9, 8, 9, 15, 18, 7, 8, 16, 6,
];

/** 12 canh giờ: Tý … Hợi. */
export const HOUR_WEIGHT: readonly number[] = [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6];

/** Bài thơ theo tổng trọng lượng (đơn vị tiền). Điền từ nguồn đã kiểm chứng. */
export const POEMS: Readonly<Record<number, string>> = {};
