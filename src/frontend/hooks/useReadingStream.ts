"use client";
import { useCallback, useRef, useState } from "react";
import { requestReadingStream } from "@/frontend/services/api-client";
import type { ReadingRequestDto } from "@/shared/types/api";

export type StreamStatus = "idle" | "loading" | "streaming" | "done" | "error";

export function useReadingStream() {
  const [text, setText] = useState("");
  const [computed, setComputed] = useState<unknown>(null);
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastPayloadRef = useRef<ReadingRequestDto | null>(null);

  const start = useCallback(async (payload: ReadingRequestDto) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    lastPayloadRef.current = payload;

    setText("");
    setComputed(null);
    setBlocked(false);
    setError(null);
    setStatus("loading");

    try {
      const res = await requestReadingStream(payload, ctrl.signal);
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(j?.error ?? "Có lỗi xảy ra, bạn thử lại nhé.");
      }

      if (res.headers.get("x-blocked") === "1") {
        setBlocked(true);
      }

      const header = res.headers.get("x-computed");
      if (header) {
        setComputed(JSON.parse(decodeURIComponent(header)));
      }

      setStatus("streaming");
      const reader = res.body?.getReader();
      if (!reader) {
        setStatus("done");
        return;
      }

      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setText(acc);
      }
      setStatus("done");
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError((e as Error).message || "Có lỗi xảy ra, bạn thử lại nhé.");
      setStatus("error");
    }
  }, []);

  const retry = useCallback(() => {
    if (lastPayloadRef.current) {
      void start(lastPayloadRef.current);
    }
  }, [start]);

  return { text, computed, status, blocked, error, start, retry };
}
