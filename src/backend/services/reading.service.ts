import { ALL_FORTUNE_TYPES, type FortuneType } from "@/shared/constants/fortune";
import type { HealthResponseDto, ReadingRequestDto, TtsRequestDto } from "@/shared/types/api";
import { streamGemini } from "../ai/gemini-client";
import { checkQuestion } from "../ai/guardrails";
import { buildPrompt } from "../ai/prompts";
import { BASE_SYSTEM_PROMPT } from "../ai/prompts/base.system";
import { compute, InputError } from "../domain";
import { DECK } from "../domain/tarot";
import { allowRequest } from "../lib/rate-limit";

const jsonError = (error: string, status: number) => Response.json({ error }, { status });

const VALID_TAROT_NAMES = new Set(DECK.map((c) => c.name));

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
      // Với câu hỏi nối tiếp Tarot (US-19), xác thực tên lá bài thuộc bộ 78 lá chuẩn để không xáo lại bộ mới.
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

  const iter = streamGemini(BASE_SYSTEM_PROMPT, prompt);

  let first: IteratorResult<string>;
  try {
    first = await iter.next();
  } catch (e) {
    // BR-22: không log nội dung câu hỏi nhạy cảm.
    console.error("Gemini error:", e instanceof Error ? e.message : "unknown");
    return jsonError("Hệ thống đang bận hoặc kết nối AI chưa sẵn sàng, bạn vui lòng thử lại sau ít phút.", 503);
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(enc.encode(first.value));
        if (!first.done) {
          for await (const text of iter) {
            controller.enqueue(enc.encode(text));
          }
        }
      } catch {
        controller.enqueue(enc.encode("\n\n(Kết nối bị gián đoạn, bạn có thể thử lại.)"));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-computed": encodeURIComponent(JSON.stringify(computed)),
    },
  });
}

export async function synthesizeTts(_input: TtsRequestDto): Promise<Response> {
  return Response.json(
    {
      error: "Server Gemini TTS chưa bật; ứng dụng đang sử dụng Web Speech API trực tiếp trên trình duyệt.",
    },
    { status: 501 },
  );
}

export function getHealthStatus(): HealthResponseDto {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
  };
}
