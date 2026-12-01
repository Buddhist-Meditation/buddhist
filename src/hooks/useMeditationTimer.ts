import { useCallback, useEffect, useRef, useState } from "react";
import type {
  MeditationDurationMinutes,
  MeditationItem,
  MeditationTimerStatus,
} from "../types/sanctuary";

function playMonasteryBellStrike(
  ctx: AudioContext,
  when: number,
  fundamental = 196.0
) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.32, when);
  master.connect(ctx.destination);

  const toneFilter = ctx.createBiquadFilter();
  toneFilter.type = "lowpass";
  toneFilter.Q.value = 0.8;
  toneFilter.frequency.setValueAtTime(3200, when);
  toneFilter.frequency.exponentialRampToValueAtTime(520, when + 3.4);
  toneFilter.connect(master);

  const partials = [
    { ratio: 0.5, amp: 0.16, decay: 6.2 },
    { ratio: 1.0, amp: 0.25, decay: 5.8 },
    { ratio: 1.0036, amp: 0.1, decay: 5.5 },
    { ratio: 1.189, amp: 0.13, decay: 4.1 },
    { ratio: 1.498, amp: 0.1, decay: 3.4 },
    { ratio: 2.006, amp: 0.12, decay: 2.6 },
    { ratio: 2.756, amp: 0.065, decay: 1.6 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(fundamental * p.ratio, when);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(p.amp, when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, when + p.decay);

    osc.connect(g);
    g.connect(toneFilter);
    osc.start(when);
    osc.stop(when + p.decay + 0.06);
  }
}

export interface UseMeditationTimerResult {
  selectedItem: MeditationItem | null;
  durationMinutes: MeditationDurationMinutes;
  totalSeconds: number;
  remainingSeconds: number;
  status: MeditationTimerStatus;
  bellEnabled: boolean;
  selectItem: (item: MeditationItem) => void;
  clearItem: () => void;
  setDurationMinutes: (minutes: MeditationDurationMinutes) => void;
  toggleBell: () => void;
  startSession: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
  resetSession: () => void;
  stopSession: () => void;
}

export function useMeditationTimer(): UseMeditationTimerResult {
  const [selectedItem, setSelectedItem] = useState<MeditationItem | null>(null);
  const [durationMinutes, setDurationMinutesState] =
    useState<MeditationDurationMinutes>(15);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(15 * 60);
  const [status, setStatus] = useState<MeditationTimerStatus>("idle");
  const [bellEnabled, setBellEnabled] = useState<boolean>(true);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const endTimestampRef = useRef<number | null>(null);
  const bellEnabledRef = useRef(bellEnabled);
  bellEnabledRef.current = bellEnabled;

  const ensureAudioContext = useCallback((): AudioContext | null => {
    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const ringBell = useCallback(
    (count: 1 | 3) => {
      if (!bellEnabledRef.current) return;
      const ctx = ensureAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime + 0.03;
      if (count === 1) {
        playMonasteryBellStrike(ctx, now, 196.0);
      } else {
        playMonasteryBellStrike(ctx, now, 196.0);
        playMonasteryBellStrike(ctx, now + 2.6, 196.0);
        playMonasteryBellStrike(ctx, now + 5.2, 174.61);
      }
    },
    [ensureAudioContext]
  );

  // Accurate wall-clock countdown interval
  useEffect(() => {
    if (status !== "running") return;

    const tick = () => {
      if (endTimestampRef.current === null) return;
      const diffMs = endTimestampRef.current - Date.now();
      const nextSec = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSeconds(nextSec);

      if (nextSec <= 0) {
        endTimestampRef.current = null;
        setStatus("completed");
        ringBell(3);
      }
    };

    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [status, ringBell]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const selectItem = useCallback(
    (item: MeditationItem) => {
      endTimestampRef.current = null;
      setSelectedItem(item);
      setRemainingSeconds(durationMinutes * 60);
      setStatus("idle");
    },
    [durationMinutes]
  );

  const clearItem = useCallback(() => {
    endTimestampRef.current = null;
    setSelectedItem(null);
    setStatus("idle");
    setRemainingSeconds(durationMinutes * 60);
  }, [durationMinutes]);

  const setDurationMinutes = useCallback((minutes: MeditationDurationMinutes) => {
    endTimestampRef.current = null;
    setDurationMinutesState(minutes);
    setRemainingSeconds(minutes * 60);
    setStatus("idle");
  }, []);

  const toggleBell = useCallback(() => {
    setBellEnabled((prev) => !prev);
  }, []);

  const startSession = useCallback(() => {
    if (!selectedItem) return;
    const total = durationMinutes * 60;
    setRemainingSeconds(total);
    endTimestampRef.current = Date.now() + total * 1000;
    setStatus("running");
    ringBell(1);
  }, [selectedItem, durationMinutes, ringBell]);

  const pauseSession = useCallback(() => {
    if (status !== "running") return;
    if (endTimestampRef.current !== null) {
      const nextSec = Math.max(
        0,
        Math.ceil((endTimestampRef.current - Date.now()) / 1000)
      );
      setRemainingSeconds(nextSec);
    }
    endTimestampRef.current = null;
    setStatus("paused");
  }, [status]);

  const resumeSession = useCallback(() => {
    if (status !== "paused") return;
    endTimestampRef.current = Date.now() + remainingSeconds * 1000;
    setStatus("running");
  }, [status, remainingSeconds]);

  const resetSession = useCallback(() => {
    endTimestampRef.current = null;
    setRemainingSeconds(durationMinutes * 60);
    setStatus("idle");
  }, [durationMinutes]);

  const stopSession = useCallback(() => {
    endTimestampRef.current = null;
    setSelectedItem(null);
    setStatus("idle");
    setRemainingSeconds(durationMinutes * 60);
  }, [durationMinutes]);

  return {
    selectedItem,
    durationMinutes,
    totalSeconds: durationMinutes * 60,
    remainingSeconds,
    status,
    bellEnabled,
    selectItem,
    clearItem,
    setDurationMinutes,
    toggleBell,
    startSession,
    pauseSession,
    resumeSession,
    resetSession,
    stopSession,
  };
}
