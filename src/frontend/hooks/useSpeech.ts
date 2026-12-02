"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { cleanForSpeech } from "@/frontend/tts/clean-text";
import { fetchVietnameseTtsBlob } from "@/frontend/tts/gemini-tts-provider";
import { takeSentences } from "@/frontend/tts/sentence-splitter";
import { getVietnameseWebSpeechVoices } from "@/frontend/tts/web-speech-provider";

export interface SpeechVoiceOption {
  id: string;
  label: string;
}

const AI_VOICE_OPTIONS: SpeechVoiceOption[] = [
  { id: "ai-female", label: "Giọng AI Nữ (Tiếng Việt)" },
  { id: "ai-male", label: "Giọng AI Nam (Tiếng Việt)" },
];

/**
 * TTS tiếng Việt: mặc định dùng Gemini TTS (/api/tts) với giọng Nữ/Nam tiếng Việt chuẩn,
 * chỉ fallback Web Speech API nếu trình duyệt có cài giọng tiếng Việt (không đọc tiếng Anh).
 */
export function useSpeech() {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRateState] = useState(1);
  const [voices, setVoices] = useState<SpeechVoiceOption[]>(AI_VOICE_OPTIONS);
  const [selectedVoiceId, setSelectedVoiceId] = useState("ai-female");
  const [sentences, setSentences] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const enabledRef = useRef(false);
  const pausedRef = useRef(false);
  const rateRef = useRef(1);
  const selectedVoiceRef = useRef("ai-female");
  const consumedRef = useRef(0);
  const queueRef = useRef<string[]>([]);
  const isPlayingRef = useRef(false);
  const currentIdxRef = useRef(-1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const cleanupMedia = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    isPlayingRef.current = false;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setSupported(true);

    const syncVoices = () => {
      const viLocal = getVietnameseWebSpeechVoices().map((v) => ({
        id: `web:${v.voiceURI}`,
        label: `${v.name} (Thiết bị)`,
      }));
      setVoices([...AI_VOICE_OPTIONS, ...viLocal]);
    };

    syncVoices();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.addEventListener?.("voiceschanged", syncVoices);
    }
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.removeEventListener?.("voiceschanged", syncVoices);
      }
      cleanupMedia();
    };
  }, [cleanupMedia]);

  const prefetchNext = useCallback((nextIdx: number) => {
    const voiceId = selectedVoiceRef.current;
    if (!voiceId.startsWith("ai-")) return;
    const raw = queueRef.current[nextIdx];
    if (!raw) return;
    const cleaned = cleanForSpeech(raw);
    if (!cleaned) return;
    const gender = voiceId === "ai-male" ? "male" : "female";
    void fetchVietnameseTtsBlob(cleaned, gender).catch(() => undefined);
  }, []);

  const playAt = useCallback(
    async (idx: number) => {
      if (!enabledRef.current) return;
      if (idx < 0 || idx >= queueRef.current.length) {
        isPlayingRef.current = false;
        currentIdxRef.current = -1;
        setActiveIndex(-1);
        return;
      }

      const cleaned = cleanForSpeech(queueRef.current[idx]);
      if (!cleaned) {
        void playAt(idx + 1);
        return;
      }

      cleanupMedia();
      isPlayingRef.current = true;
      currentIdxRef.current = idx;
      setActiveIndex(idx);
      setPaused(false);
      pausedRef.current = false;

      const voiceId = selectedVoiceRef.current;

      // Nhánh 1: Giọng thiết bị tiếng Việt thật (nếu người dùng chọn)
      if (voiceId.startsWith("web:") && "speechSynthesis" in window) {
        const uri = voiceId.slice(4);
        const viVoice = getVietnameseWebSpeechVoices().find((v) => v.voiceURI === uri);
        if (viVoice) {
          const u = new SpeechSynthesisUtterance(cleaned);
          u.lang = "vi-VN";
          u.voice = viVoice;
          u.rate = rateRef.current;
          u.onend = () => {
            if (enabledRef.current && currentIdxRef.current === idx) {
              void playAt(idx + 1);
            }
          };
          u.onerror = () => {
            if (enabledRef.current && currentIdxRef.current === idx) {
              void playAt(idx + 1);
            }
          };
          window.speechSynthesis.speak(u);
          return;
        }
      }

      // Nhánh 2 (Mặc định): Gemini TTS tiếng Việt chuẩn qua /api/tts
      const gender = voiceId === "ai-male" ? "male" : "female";
      prefetchNext(idx + 1);

      const ctrl = new AbortController();
      abortRef.current = ctrl;

      try {
        const blob = await fetchVietnameseTtsBlob(cleaned, gender, ctrl.signal);
        if (!enabledRef.current || ctrl.signal.aborted || currentIdxRef.current !== idx) return;

        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;
        const audio = new Audio(url);
        audio.playbackRate = rateRef.current;
        audioRef.current = audio;

        audio.onended = () => {
          if (enabledRef.current && currentIdxRef.current === idx) {
            void playAt(idx + 1);
          }
        };
        audio.onerror = () => {
          if (enabledRef.current && currentIdxRef.current === idx) {
            void playAt(idx + 1);
          }
        };

        await audio.play();
      } catch (e) {
        if ((e as Error).name === "AbortError" || !enabledRef.current) return;

        // Fallback sang Web Speech CHỈ KHI có giọng tiếng Việt thật (không bao giờ đọc giọng tiếng Anh)
        const viFallback = getVietnameseWebSpeechVoices()[0];
        if (viFallback && "speechSynthesis" in window) {
          const u = new SpeechSynthesisUtterance(cleaned);
          u.lang = "vi-VN";
          u.voice = viFallback;
          u.rate = rateRef.current;
          u.onend = () => {
            if (enabledRef.current && currentIdxRef.current === idx) {
              void playAt(idx + 1);
            }
          };
          window.speechSynthesis.speak(u);
        } else {
          isPlayingRef.current = false;
          setActiveIndex(-1);
        }
      }
    },
    [cleanupMedia, prefetchNext],
  );

  /** Gọi mỗi khi text stream tăng. Chỉ đưa các câu hoàn chỉnh vào hàng đợi (BR-24). */
  const feed = useCallback(
    (text: string, final: boolean) => {
      if (!enabledRef.current) return;
      const { sentences: nextBatch, next } = takeSentences(text, consumedRef.current, final);
      consumedRef.current = next;
      if (nextBatch.length === 0) return;

      const prevLen = queueRef.current.length;
      queueRef.current = [...queueRef.current, ...nextBatch];
      setSentences(queueRef.current);

      if (!isPlayingRef.current && !pausedRef.current) {
        void playAt(prevLen);
      } else if (currentIdxRef.current >= 0) {
        prefetchNext(currentIdxRef.current + 1);
      }
    },
    [playAt, prefetchNext],
  );

  /** Bắt đầu đọc từ đầu — bắt buộc gọi từ thao tác click của người dùng (BR-25). */
  const start = useCallback(
    (text: string, final: boolean) => {
      if (!supported) return;
      cleanupMedia();
      enabledRef.current = true;
      pausedRef.current = false;
      consumedRef.current = 0;
      queueRef.current = [];
      currentIdxRef.current = -1;
      setSentences([]);
      setActiveIndex(-1);
      setEnabled(true);
      setPaused(false);
      feed(text, final);
    },
    [cleanupMedia, feed, supported],
  );

  const stop = useCallback(() => {
    enabledRef.current = false;
    pausedRef.current = false;
    currentIdxRef.current = -1;
    cleanupMedia();
    setEnabled(false);
    setPaused(false);
    setActiveIndex(-1);
  }, [cleanupMedia]);

  const togglePause = useCallback(() => {
    if (!enabledRef.current) return;
    if (audioRef.current) {
      if (audioRef.current.paused) {
        pausedRef.current = false;
        setPaused(false);
        void audioRef.current.play();
      } else {
        pausedRef.current = true;
        setPaused(true);
        audioRef.current.pause();
      }
      return;
    }

    if ("speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      if (synth.paused) {
        synth.resume();
        pausedRef.current = false;
        setPaused(false);
      } else {
        synth.pause();
        pausedRef.current = true;
        setPaused(true);
      }
    }
  }, []);

  /** Tua lại 1 câu (US-24). */
  const rewindOne = useCallback(() => {
    if (!enabledRef.current || queueRef.current.length === 0) return;
    const base = currentIdxRef.current >= 0 ? currentIdxRef.current : queueRef.current.length - 1;
    const target = Math.max(0, base - 1);
    void playAt(target);
  }, [playAt]);

  const setRate = useCallback((r: number) => {
    rateRef.current = r;
    setRateState(r);
    if (audioRef.current) {
      audioRef.current.playbackRate = r;
    }
  }, []);

  const setVoiceId = useCallback(
    (voiceId: string) => {
      selectedVoiceRef.current = voiceId;
      setSelectedVoiceId(voiceId);
      if (enabledRef.current && currentIdxRef.current >= 0) {
        void playAt(currentIdxRef.current);
      }
    },
    [playAt],
  );

  const reset = useCallback(() => {
    enabledRef.current = false;
    pausedRef.current = false;
    consumedRef.current = 0;
    queueRef.current = [];
    currentIdxRef.current = -1;
    cleanupMedia();
    setEnabled(false);
    setSentences([]);
    setActiveIndex(-1);
    setPaused(false);
  }, [cleanupMedia]);

  return {
    supported,
    enabled,
    paused,
    rate,
    voices,
    selectedVoiceId,
    sentences,
    activeIndex,
    setRate,
    setVoiceId,
    start,
    stop,
    togglePause,
    rewindOne,
    feed,
    reset,
  };
}
