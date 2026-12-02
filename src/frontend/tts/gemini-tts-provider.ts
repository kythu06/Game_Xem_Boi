import { requestTtsAudio } from "@/frontend/services/api-client";

const audioCache = new Map<string, Promise<Blob>>();

export function fetchVietnameseTtsBlob(
  text: string,
  voice: "male" | "female",
  signal?: AbortSignal,
): Promise<Blob> {
  const key = `${voice}:${text}`;
  const cached = audioCache.get(key);
  if (cached) return cached;

  const pending = requestTtsAudio({ text, voice, locale: "vi" }, signal).then(async (res) => {
    if (!res.ok) {
      audioCache.delete(key);
      throw new Error(`TTS_HTTP_${res.status}`);
    }
    return res.blob();
  });

  pending.catch(() => audioCache.delete(key));
  if (audioCache.size > 40) {
    const firstKey = audioCache.keys().next().value;
    if (firstKey) audioCache.delete(firstKey);
  }
  audioCache.set(key, pending);
  return pending;
}
