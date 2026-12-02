"use client";
import { useCallback, useRef, useState } from "react";
import type { ReadingRequest } from "@/types";

export type Status = "idle" | "loading" | "streaming" | "done" | "error";

export function useReadingStream() {
  const [text, setText] = useState("");
  const [computed, setComputed] = useState<unknown>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(async (payload: ReadingRequest) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setText("");
    setComputed(null);
    setError(null);
    setStatus("loading");
    try {
      const res = await fetch("/api/reading", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error ?? "Có lỗi xảy ra, bạn thử lại nhé.");
      }
      const header = res.headers.get("x-computed");
      if (header) setComputed(JSON.parse(decodeURIComponent(header)));
      setStatus("streaming");
      const reader = res.body!.getReader();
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

  return { text, computed, status, error, start };
}
