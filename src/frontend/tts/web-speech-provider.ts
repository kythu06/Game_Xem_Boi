export interface VoiceLike {
  lang?: string;
  name?: string;
}

/** Chỉ chấp nhận giọng tiếng Việt, tuyệt đối không fallback sang giọng tiếng Anh. */
export function isVietnameseVoice(v: VoiceLike): boolean {
  const lang = (v.lang ?? "").toLowerCase().replace("_", "-");
  if (lang === "vi" || lang.startsWith("vi-")) return true;
  const name = (v.name ?? "").toLowerCase();
  return (
    name.includes("vietnam") ||
    name.includes("tiếng việt") ||
    name.includes("hoaimy") ||
    name.includes("namminh")
  );
}

export function getVietnameseWebSpeechVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => isVietnameseVoice(v));
}
