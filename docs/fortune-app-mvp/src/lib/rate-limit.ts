// Giới hạn tạm trong bộ nhớ (BR-20). Production nên dùng Redis/Upstash.
const hits = new Map<string, { day: string; count: number }>();

export function allow(key: string): boolean {
  const limit = Number(process.env.RATE_LIMIT_PER_DAY ?? 10);
  const day = new Date().toISOString().slice(0, 10);
  const cur = hits.get(key);
  if (!cur || cur.day !== day) {
    hits.set(key, { day, count: 1 });
    return true;
  }
  if (cur.count >= limit) return false;
  cur.count++;
  return true;
}
