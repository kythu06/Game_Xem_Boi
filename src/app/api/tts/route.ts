import { NextRequest } from "next/server";
import { synthesizeTts } from "@/backend/services/reading.service";
import type { TtsRequestDto } from "@/shared/types/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Thin Route Handler: proxy TTS sang backend Gemini TTS service.
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Partial<TtsRequestDto> | null;
  if (!body) {
    return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 400 });
  }
  return synthesizeTts(body);
}
