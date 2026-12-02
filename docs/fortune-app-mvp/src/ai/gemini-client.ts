import { GoogleGenAI } from "@google/genai";

const MAX_RETRY = 2; // BR-17
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Stream text từ Gemini. Chỉ chạy phía server (BR-18). */
export async function* streamGemini(system: string, prompt: string): AsyncGenerator<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("MISSING_GEMINI_API_KEY");
  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

  let lastErr: unknown;
  for (let attempt = 0; attempt <= MAX_RETRY; attempt++) {
    let started = false;
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents: prompt,
        config: { systemInstruction: system, temperature: 0.8 },
      });
      for await (const chunk of stream) {
        const t = chunk.text;
        if (t) {
          started = true;
          yield t;
        }
      }
      return;
    } catch (e) {
      lastErr = e;
      if (started) throw e; // đã gửi một phần, không thử lại để tránh lặp nội dung
      await sleep(500 * (attempt + 1));
    }
  }
  throw lastErr;
}
