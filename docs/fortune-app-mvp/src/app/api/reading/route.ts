import { compute, InputError } from "@/domain";
import { buildPrompt } from "@/ai/prompts";
import { BASE_SYSTEM } from "@/ai/prompts/base.system";
import { checkQuestion } from "@/ai/guardrails";
import { streamGemini } from "@/ai/gemini-client";
import { allow } from "@/lib/rate-limit";
import type { FortuneType } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES: FortuneType[] = ["can-xuong", "zodiac", "tarot"];
const json = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!allow(ip)) return json("Bạn đã dùng hết lượt xem hôm nay. Hẹn bạn ngày mai nhé.", 429);

  let body: { type?: FortuneType; input?: Record<string, unknown>; question?: string };
  try {
    body = await req.json();
  } catch {
    return json("Yêu cầu không hợp lệ.", 400);
  }
  if (!body.type || !TYPES.includes(body.type)) return json("Loại bói không hợp lệ.", 400);

  const guard = checkQuestion(body.question); // BR-13, BR-15
  if (guard.blocked) {
    return new Response(guard.message, {
      headers: { "content-type": "text/plain; charset=utf-8", "x-blocked": "1" },
    });
  }

  let computed: unknown;
  try {
    computed = compute(body.type, body.input ?? {}); // BR-01
  } catch (e) {
    return json(e instanceof InputError ? e.message : "Yêu cầu không hợp lệ.", 400);
  }

  const iter = streamGemini(BASE_SYSTEM, buildPrompt(body.type, computed, body.question));
  let first: IteratorResult<string>;
  try {
    first = await iter.next(); // lỗi trước khi có chữ đầu tiên -> báo lỗi thân thiện
  } catch (e) {
    console.error("Gemini error:", e instanceof Error ? e.message : "unknown"); // BR-22: không log nội dung
    return json("Hệ thống đang bận, bạn vui lòng thử lại sau ít phút.", 503);
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(enc.encode(first.value));
        if (!first.done) for await (const t of iter) controller.enqueue(enc.encode(t));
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
