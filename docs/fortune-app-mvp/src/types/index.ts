export type FortuneType = "can-xuong" | "zodiac" | "tarot";

export interface ReadingRequest {
  type: FortuneType;
  input: Record<string, unknown>;
  question?: string;
}
