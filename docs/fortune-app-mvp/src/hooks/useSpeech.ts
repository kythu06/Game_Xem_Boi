"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { takeSentences } from "@/tts/sentence-splitter";
import { cleanForSpeech } from "@/tts/clean-text";

/** TTS bằng Web Speech API. Chỉ bắt đầu khi người dùng bấm (BR-25). */
export function useSpeech() {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRateState] = useState(1);
  const enabledRef = useRef(false);
  const rateRef = useRef(1);
  const consumed = useRef(0);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  const speak = useCallback((sentence: string) => {
    const text = cleanForSpeech(sentence);
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "vi-VN";
    u.rate = rateRef.current;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("vi"));
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  }, []);

  /** Gọi mỗi khi text tăng. Chỉ đọc các câu đã hoàn chỉnh (BR-24). */
  const feed = useCallback(
    (text: string, final: boolean) => {
      if (!enabledRef.current) return;
      const { sentences, next } = takeSentences(text, consumed.current, final);
      consumed.current = next;
      sentences.forEach(speak);
    },
    [speak],
  );

  /** Phải gọi từ thao tác click của người dùng. */
  const start = useCallback(
    (text: string, final: boolean) => {
      window.speechSynthesis.cancel();
      enabledRef.current = true;
      consumed.current = 0;
      setEnabled(true);
      setPaused(false);
      feed(text, final);
    },
    [feed],
  );

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    enabledRef.current = false;
    setEnabled(false);
    setPaused(false);
  }, []);

  const togglePause = useCallback(() => {
    const s = window.speechSynthesis;
    if (s.paused) {
      s.resume();
      setPaused(false);
    } else {
      s.pause();
      setPaused(true);
    }
  }, []);

  const setRate = useCallback((r: number) => {
    rateRef.current = r; // áp dụng từ câu kế tiếp
    setRateState(r);
  }, []);

  const reset = useCallback(() => {
    window.speechSynthesis?.cancel();
    consumed.current = 0;
  }, []);

  return { supported, enabled, paused, rate, setRate, start, stop, togglePause, feed, reset };
}
