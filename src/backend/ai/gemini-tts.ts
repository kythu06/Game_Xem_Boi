import { GoogleGenAI } from "@google/genai";
import { getServerEnv } from "../lib/env";

const TTS_TIMEOUT_MS = 15_000;

export function resolveVoiceName(voice?: "male" | "female"): "Kore" | "Charon" {
  return voice === "male" ? "Charon" : "Kore";
}

function parseSampleRate(mimeType: string): number {
  const match = mimeType.match(/rate=(\d+)/i);
  return match ? Number(match[1]) : 24_000;
}

/** Đảm bảo audio trả về trình duyệt luôn là audio/wav hợp lệ. */
export function normalizeTtsAudio(
  rawBuffer: Buffer,
  mimeType: string,
): { buffer: Buffer; mimeType: "audio/wav" } {
  if (mimeType.toLowerCase().includes("wav")) {
    return { buffer: rawBuffer, mimeType: "audio/wav" };
  }

  const sampleRate = parseSampleRate(mimeType);
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;

  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + rawBuffer.length, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(rawBuffer.length, 40);

  return {
    buffer: Buffer.concat([header, rawBuffer]),
    mimeType: "audio/wav",
  };
}

export async function synthesizeVietnameseSpeech(input: {
  text: string;
  voice?: "male" | "female";
  locale?: string;
}): Promise<{ buffer: Buffer; mimeType: "audio/wav" }> {
  const { geminiApiKey, geminiTtsModel } = getServerEnv();
  if (!geminiApiKey) throw new Error("MISSING_GEMINI_API_KEY");

  const ai = new GoogleGenAI({ apiKey: geminiApiKey });
  const voiceName = resolveVoiceName(input.voice);
  const langPrompt =
    input.locale && input.locale !== "vi"
      ? `Read verbatim in ${input.locale} with warm, calm tone:\n${input.text}`
      : `Đọc nguyên văn bằng giọng tiếng Việt chuẩn, truyền cảm, nhẹ nhàng, không thêm bớt từ:\n${input.text}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(new Error("GEMINI_TTS_TIMEOUT")), TTS_TIMEOUT_MS);

  try {
    const res = await ai.models.generateContent({
      model: geminiTtsModel,
      contents: langPrompt,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
        abortSignal: ctrl.signal,
      },
    });

    const inline = res.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inline?.data) {
      throw new Error("EMPTY_TTS_AUDIO");
    }

    const rawBuffer = Buffer.from(inline.data, "base64");
    return normalizeTtsAudio(rawBuffer, inline.mimeType ?? "audio/wav");
  } finally {
    clearTimeout(timer);
  }
}
