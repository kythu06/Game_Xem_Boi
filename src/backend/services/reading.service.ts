import { ALL_FORTUNE_TYPES, type FortuneType } from "@/shared/constants/fortune";
import type { HealthResponseDto, ReadingRequestDto, TtsRequestDto } from "@/shared/types/api";
import { streamGemini } from "../ai/gemini-client";
import { synthesizeVietnameseSpeech } from "../ai/gemini-tts";
import { checkQuestion } from "../ai/guardrails";
import { buildPrompt } from "../ai/prompts";
import { BASE_SYSTEM_PROMPT } from "../ai/prompts/base.system";
import { compute, InputError } from "../domain";
import { DECK } from "../domain/tarot";
import { allowRequest } from "../lib/rate-limit";

const jsonError = (error: string, status: number) => Response.json({ error }, { status });

const VALID_TAROT_NAMES = new Set(DECK.map((c) => c.name));
export const STREAM_ERROR_PREFIX = "__STREAM_ERROR__:";

export async function createReadingStream(
  body: Partial<ReadingRequestDto> | null,
  clientIp = "local",
): Promise<Response> {
  if (!allowRequest(clientIp)) {
    return jsonError("Bạn đã dùng hết lượt xem hôm nay. Hẹn bạn ngày mai nhé.", 429);
  }

  if (!body?.type || !ALL_FORTUNE_TYPES.includes(body.type as FortuneType)) {
    return jsonError("Loại bói không hợp lệ.", 400);
  }

  const guard = checkQuestion(body.question);
  if (guard.blocked) {
    return new Response(guard.message, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-blocked": "1",
      },
    });
  }

  let computed: unknown;
  try {
    if (
      body.type === "tarot" &&
      body.followUpContext?.tarotCards &&
      body.followUpContext.tarotCards.length > 0
    ) {
      const validCards = body.followUpContext.tarotCards.filter((c) =>
        VALID_TAROT_NAMES.has(c.name),
      );
      if (validCards.length !== body.followUpContext.tarotCards.length) {
        throw new InputError("Dữ liệu lá bài không hợp lệ.");
      }
      computed = {
        spread: body.input?.spread ?? "three",
        cards: validCards,
      };
    } else {
      computed = compute(body.type, body.input ?? {});
    }
  } catch (e) {
    return jsonError(e instanceof InputError ? e.message : "Yêu cầu không hợp lệ.", 400);
  }

  const prompt = buildPrompt(body.type, computed, body.question, {
    locale: body.locale,
    needsExpertDisclaimer: guard.needsExpertDisclaimer,
    previousExcerpt: body.followUpContext?.previousExcerpt,
  });

  // Trả response ngay với header x-computed để UI hiển thị lá số/quẻ tức thì (BR-05),
  // không bắt người dùng chờ Gemini trước khi mở luồng stream.
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let hasChunk = false;
      try {
        for await (const text of streamGemini(BASE_SYSTEM_PROMPT, prompt)) {
          hasChunk = true;
          controller.enqueue(enc.encode(text));
        }
      } catch (e) {
        // BR-22: không log nội dung câu hỏi nhạy cảm.
        console.error("Gemini error:", e instanceof Error ? e.message : "unknown");
        if (!hasChunk) {
          controller.enqueue(
            enc.encode(
              `${STREAM_ERROR_PREFIX}Hệ thống AI đang bận hoặc chưa cấu hình GEMINI_API_KEY trên máy chủ. Bạn vẫn có thể xem bảng kết quả vừa tính ở trên và bấm Thử lại.`,
            ),
          );
        } else {
          controller.enqueue(enc.encode("\n\n(Kết nối bị gián đoạn, bạn có thể thử lại.)"));
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
      "x-computed": encodeURIComponent(JSON.stringify(computed)),
    },
  });
}

export async function synthesizeTts(input: Partial<TtsRequestDto> | null): Promise<Response> {
  const cleanText = input?.text?.trim();
  if (!cleanText) {
    return jsonError("Thiếu nội dung văn bản để đọc.", 400);
  }

  try {
    const { buffer, mimeType } = await synthesizeVietnameseSpeech({
      text: cleanText.slice(0, 800),
      voice: input?.voice === "male" ? "male" : "female",
      locale: input?.locale ?? "vi",
    });

    return new Response(new Uint8Array(buffer), {
      headers: {
        "content-type": mimeType,
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    console.error("Gemini TTS error:", e instanceof Error ? e.message : "unknown");
    return jsonError("Không thể tạo giọng đọc tiếng Việt lúc này.", 503);
  }
}

export function getHealthStatus(): HealthResponseDto {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
  };
}
