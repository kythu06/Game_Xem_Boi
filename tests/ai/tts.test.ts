import { describe, expect, it } from "vitest";
import { normalizeTtsAudio, resolveVoiceName } from "@/backend/ai/gemini-tts";
import { isVietnameseVoice } from "@/frontend/tts/web-speech-provider";

describe("Vietnamese TTS helpers", () => {
  it("ánh xạ giọng nam/nữ sang voice Gemini chuẩn (US-24)", () => {
    expect(resolveVoiceName("female")).toBe("Kore");
    expect(resolveVoiceName("male")).toBe("Charon");
    expect(resolveVoiceName(undefined)).toBe("Kore");
  });

  it("giữ nguyên audio/wav và bọc header RIFF/WAV nếu trả PCM thô", () => {
    const raw = Buffer.from([1, 2, 3, 4]);
    const wavDirect = normalizeTtsAudio(raw, "audio/wav");
    expect(wavDirect.mimeType).toBe("audio/wav");
    expect(wavDirect.buffer).toEqual(raw);

    const wrapped = normalizeTtsAudio(raw, "audio/L16;codec=pcm;rate=24000");
    expect(wrapped.mimeType).toBe("audio/wav");
    expect(wrapped.buffer.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(wrapped.buffer.subarray(8, 12).toString("ascii")).toBe("WAVE");
    expect(wrapped.buffer.length).toBe(44 + 4);
  });

  it("chỉ chấp nhận giọng tiếng Việt ở Web Speech fallback, loại bỏ giọng tiếng Anh", () => {
    expect(isVietnameseVoice({ lang: "vi-VN", name: "Google tiếng Việt" })).toBe(true);
    expect(isVietnameseVoice({ lang: "vi_VN", name: "Microsoft HoaiMy" })).toBe(true);
    expect(isVietnameseVoice({ lang: "en-US", name: "Microsoft David - English" })).toBe(false);
    expect(isVietnameseVoice({ lang: "en-GB", name: "Google UK English Female" })).toBe(false);
  });
});
