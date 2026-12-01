import { useCallback, useEffect, useRef, useState } from "react";
import { DISCOURSES } from "../data/discourses";
import type { Discourse, Language } from "../types/sanctuary";
import { getDiscourseAudio, hasDiscourseAudio } from "../types/sanctuary";
import { resolveCachedMediaUrl } from "../utils/mediaDownloads";

export const PLAYBACK_SPEEDS = [0.75, 0.9, 1.0, 1.15, 1.25, 1.5] as const;

interface UseMonkSpeechPlayerResult {
  activeDiscourse: Discourse | null;
  activeLang: Language;
  currentParagraphIndex: number;
  totalParagraphs: number;
  isDirectAudio: boolean;
  audioCurrentTime: number;
  audioDuration: number;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  speed: number;
  volume: number;
  isMuted: boolean;
  playDiscourse: (discourse: Discourse, speechLang?: Language) => void;
  togglePlayPause: () => void;
  seekTo: (seconds: number) => void;
  nextDiscourse: () => void;
  prevDiscourse: () => void;
  setSpeed: (newSpeed: number) => void;
  setVolume: (newVolume: number) => void;
  toggleMute: () => void;
  stop: () => void;
  retryCurrent: () => void;
}

export function useMonkSpeechPlayer(
  downloadedDiscourseIds?: Set<string>
): UseMonkSpeechPlayerResult {
  const [activeDiscourse, setActiveDiscourse] = useState<Discourse | null>(null);
  const [activeLang, setActiveLang] = useState<Language>("si");
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speed, setSpeedState] = useState<number>(1.0);
  const [volume, setVolumeState] = useState<number>(100);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playSessionRef = useRef(0);

  const speedRef = useRef(speed);
  speedRef.current = speed;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const mutedRef = useRef(isMuted);
  mutedRef.current = isMuted;

  const getOrCreateAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    return audioRef.current;
  }, []);

  const clearPlayback = useCallback(() => {
    playSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.oncanplay = null;
      audioRef.current.pause();
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPlayback();
    };
  }, [clearPlayback]);

  const playDiscourse = useCallback(
    async (discourse: Discourse, speechLang: Language = "si") => {
      clearPlayback();
      const sessionId = playSessionRef.current;

      setActiveDiscourse(discourse);
      setActiveLang(speechLang);
      setAudioCurrentTime(0);
      setAudioDuration(0);
      setIsPlaying(false);
      setError(null);

      const audioSrc = getDiscourseAudio(discourse, speechLang);
      if (!audioSrc) {
        setIsLoading(false);
        setError(
          speechLang === "si"
            ? "මෙම දේශනාව සඳහා හඬ පටයක් නොමැත. කියවීම සඳහා 'කියවන්න' භාවිතා කරන්න."
            : speechLang === "zh"
              ? "此开示暂无中文音频，请点击“阅读”查看中文译本。"
              : "Audio file is not available for this discourse. Please use Read instead."
        );
        return;
      }

      setIsLoading(true);

      try {
        const resolvedAudioSrc = await resolveCachedMediaUrl(audioSrc);
        if (sessionId !== playSessionRef.current) return;

        const audio = getOrCreateAudio();
        audio.src = resolvedAudioSrc;
        audio.playbackRate = speedRef.current;
        audio.preservesPitch = true;
        audio.volume = volumeRef.current / 100;
        audio.muted = mutedRef.current;

        audio.onloadedmetadata = () => {
          if (sessionId !== playSessionRef.current) return;
          if (Number.isFinite(audio.duration)) {
            setAudioDuration(audio.duration);
          }
        };
        audio.ontimeupdate = () => {
          if (sessionId !== playSessionRef.current) return;
          setAudioCurrentTime(audio.currentTime);
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            setAudioDuration(audio.duration);
          }
        };
        audio.oncanplay = () => {
          if (sessionId !== playSessionRef.current) return;
          setIsLoading(false);
        };
        audio.onended = () => {
          if (sessionId !== playSessionRef.current) return;
          setIsPlaying(false);
          setAudioCurrentTime(0);
        };
        audio.onerror = () => {
          if (sessionId !== playSessionRef.current) return;
          setError(
            speechLang === "si"
              ? "හඬ පටය වාදනය කිරීමේ දෝෂයක් ඇති විය."
              : speechLang === "zh"
                ? "音频播放出错。"
                : "Audio playback error occurred."
          );
          setIsPlaying(false);
          setIsLoading(false);
        };

        await audio.play();
        if (sessionId !== playSessionRef.current) {
          audio.pause();
          return;
        }
        setIsLoading(false);
        setIsPlaying(true);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        if (sessionId !== playSessionRef.current) return;
        setError(
          err instanceof Error
            ? err.message
            : speechLang === "si"
              ? "හඬ පටය වාදනය කිරීමට නොහැකි විය."
              : speechLang === "zh"
                ? "无法播放音频。"
                : "Unable to play audio."
        );
        setIsLoading(false);
        setIsPlaying(false);
      }
    },
    [clearPlayback, getOrCreateAudio]
  );

  const togglePlayPause = useCallback(() => {
    if (!activeDiscourse || isLoading) return;

    const audio = audioRef.current;
    if (audio && audio.src) {
      if (audio.paused) {
        audio
          .play()
          .then(() => {
            setError(null);
            setIsPlaying(true);
          })
          .catch(() => setError("Unable to resume audio."));
      } else {
        audio.pause();
        setIsPlaying(false);
      }
    } else {
      playDiscourse(activeDiscourse, activeLang);
    }
  }, [activeDiscourse, activeLang, isLoading, playDiscourse]);

  const nextDiscourse = useCallback(() => {
    if (!activeDiscourse) return;
    const categoryDiscourses = DISCOURSES.filter(
      (d) =>
        d.categoryId === activeDiscourse.categoryId &&
        hasDiscourseAudio(d, activeLang) &&
        (!downloadedDiscourseIds || downloadedDiscourseIds.has(d.id))
    );
    const list =
      categoryDiscourses.length > 0 ? categoryDiscourses : [activeDiscourse];
    const idx = list.findIndex((d) => d.id === activeDiscourse.id);
    const nextIdx = (idx + 1) % list.length;
    playDiscourse(list[nextIdx], activeLang);
  }, [activeDiscourse, activeLang, downloadedDiscourseIds, playDiscourse]);

  const prevDiscourse = useCallback(() => {
    if (!activeDiscourse) return;
    const categoryDiscourses = DISCOURSES.filter(
      (d) =>
        d.categoryId === activeDiscourse.categoryId &&
        hasDiscourseAudio(d, activeLang) &&
        (!downloadedDiscourseIds || downloadedDiscourseIds.has(d.id))
    );
    const list =
      categoryDiscourses.length > 0 ? categoryDiscourses : [activeDiscourse];
    const idx = list.findIndex((d) => d.id === activeDiscourse.id);
    const prevIdx = (idx - 1 + list.length) % list.length;
    playDiscourse(list[prevIdx], activeLang);
  }, [activeDiscourse, activeLang, downloadedDiscourseIds, playDiscourse]);

  const setSpeed = useCallback((newSpeed: number) => {
    const clamped = Math.max(0.75, Math.min(1.5, Number(newSpeed.toFixed(2))));
    setSpeedState(clamped);
    speedRef.current = clamped;
    if (audioRef.current) {
      audioRef.current.playbackRate = clamped;
      audioRef.current.preservesPitch = true;
    }
  }, []);

  const setVolume = useCallback((newVolume: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(newVolume)));
    setVolumeState(clamped);
    volumeRef.current = clamped;
    if (clamped > 0 && mutedRef.current) {
      setIsMuted(false);
      mutedRef.current = false;
    }
    if (audioRef.current) {
      audioRef.current.volume = clamped / 100;
      if (clamped > 0) {
        audioRef.current.muted = false;
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(
      0,
      Math.min(seconds, Number.isFinite(audio.duration) ? audio.duration : seconds)
    );
    audio.currentTime = clamped;
    setAudioCurrentTime(clamped);
  }, []);

  const stop = useCallback(() => {
    clearPlayback();
    setActiveDiscourse(null);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setIsPlaying(false);
    setIsLoading(false);
    setError(null);
  }, [clearPlayback]);

  const retryCurrent = useCallback(() => {
    if (!activeDiscourse) return;
    playDiscourse(activeDiscourse, activeLang);
  }, [activeDiscourse, activeLang, playDiscourse]);

  return {
    activeDiscourse,
    activeLang,
    currentParagraphIndex: 0,
    totalParagraphs: 1,
    isDirectAudio: true,
    audioCurrentTime,
    audioDuration,
    isPlaying,
    isLoading,
    error,
    speed,
    volume,
    isMuted,
    playDiscourse,
    togglePlayPause,
    seekTo,
    nextDiscourse,
    prevDiscourse,
    setSpeed,
    setVolume,
    toggleMute,
    stop,
    retryCurrent,
  };
}
