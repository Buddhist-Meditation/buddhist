import {
  BookOpen,
  ListMusic,
  Loader2,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { getDiscourseCategory } from "../data/discourseCategories";
import type { UseMeditationTimerResult } from "../hooks/useMeditationTimer";
import { PLAYBACK_SPEEDS } from "../hooks/useMonkSpeechPlayer";
import type { Discourse, Language } from "../types/sanctuary";

interface Props {
  lang: Language;
  sceneLocationLabel: string | null;
  meditationTimer: UseMeditationTimerResult;
  activeDiscourse: Discourse | null;
  activeSpeechLang: Language;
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
  onOpenDiscourses: () => void;
  onOpenMeditation: () => void;
  onTogglePlayPause: () => void;
  onSeek: (seconds: number) => void;
  onPrevDiscourse: () => void;
  onNextDiscourse: () => void;
  onChangeSpeed: (speed: number) => void;
  onChangeVolume: (volume: number) => void;
  onToggleMute: () => void;
  onReadActive: (discourse: Discourse) => void;
  onStop: () => void;
  onRetry: () => void;
}

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const totalSec = Math.floor(sec);
  const mins = Math.floor(totalSec / 60);
  const rem = totalSec % 60;
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

interface VerticalPopoverSliderProps {
  min: number;
  max: number;
  step: number;
  value: number;
  label: string;
  onChange: (val: number) => void;
}

const VerticalPopoverSlider: React.FC<VerticalPopoverSliderProps> = ({
  min,
  max,
  step,
  value,
  label,
  onChange,
}) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const pct = Math.max(
    0,
    Math.min(100, ((value - min) / (max - min)) * 100)
  );

  const updateFromClientY = (clientY: number) => {
    const el = railRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    const clamped = Math.max(min, Math.min(max, Number(snapped.toFixed(2))));
    onChange(clamped);
  };

  return (
    <div
      ref={railRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        draggingRef.current = true;
        updateFromClientY(e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientY(e.clientY);
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowRight") {
          e.preventDefault();
          onChange(Math.min(max, Number((value + step).toFixed(2))));
        } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
          e.preventDefault();
          onChange(Math.max(min, Number((value - step).toFixed(2))));
        }
      }}
      className="relative w-8 h-28 flex items-center justify-center cursor-ns-resize touch-none select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8C4A1C]"
    >
      <div className="relative w-1.5 h-full rounded-full bg-stone-300/80 dark:bg-stone-700/80 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-x-0 bottom-0 rounded-full bg-[#8C4A1C] dark:bg-amber-300 transition-[height] duration-75"
          style={{ height: `${pct}%` }}
        />
      </div>
      <div
        className="absolute left-1/2 -translate-x-1/2 translate-y-1/2 w-4 h-2.5 rounded-full bg-stone-900 dark:bg-amber-200 shadow pointer-events-none"
        style={{ bottom: `${pct}%` }}
      />
    </div>
  );
};

export const BottomBar: React.FC<Props> = ({
  lang,
  sceneLocationLabel,
  meditationTimer,
  activeDiscourse,
  activeSpeechLang,
  currentParagraphIndex,
  totalParagraphs,
  isDirectAudio,
  audioCurrentTime,
  audioDuration,
  isPlaying,
  isLoading,
  error,
  speed,
  volume,
  isMuted,
  onOpenDiscourses,
  onOpenMeditation,
  onTogglePlayPause,
  onSeek,
  onPrevDiscourse,
  onNextDiscourse,
  onChangeSpeed,
  onChangeVolume,
  onToggleMute,
  onReadActive,
  onStop,
  onRetry,
}) => {
  const [openPopover, setOpenPopover] = useState<"none" | "speed" | "volume">(
    "none"
  );
  const popoverContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (openPopover === "none") return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        popoverContainerRef.current &&
        !popoverContainerRef.current.contains(e.target as Node)
      ) {
        setOpenPopover("none");
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPopover("none");
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openPopover]);

  useEffect(() => {
    if (!activeDiscourse) {
      setOpenPopover("none");
    }
  }, [activeDiscourse]);

  const activeCategory = activeDiscourse
    ? getDiscourseCategory(activeDiscourse.categoryId)
    : null;

  const effectiveVolume = isMuted ? 0 : volume;

  return (
    <footer className="relative z-30 pl-[max(0.75rem,env(safe-area-inset-left))] sm:pl-[max(2rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:pr-[max(2rem,env(safe-area-inset-right))] pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 flex flex-col items-center justify-end pointer-events-none">
      {/* Subtle sacred-site photo caption (omitted for Forest Monastery / aranya) */}
      {sceneLocationLabel && (
        <div className="mb-2 flex items-center justify-center gap-1.5 text-center px-3 pointer-events-none select-none">
          <MapPin
            className="w-3 h-3 text-amber-200/85 shrink-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
            aria-hidden="true"
          />
          <span className="text-[11px] sm:text-xs font-medium tracking-wide text-stone-100/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
            {sceneLocationLabel}
          </span>
        </div>
      )}

      {/* Active Meditation Countdown Strip placed cleanly above bottom actions */}
      {meditationTimer.selectedItem && meditationTimer.status !== "idle" && (
        <div className="pointer-events-auto relative w-full max-w-md mb-2 sm:mb-2.5 rounded-2xl bg-[#FBF9F5]/82 dark:bg-[#131922]/80 backdrop-blur-md border border-white/45 dark:border-stone-700/70 shadow-xl px-4 py-2.5 text-stone-900 dark:text-stone-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenMeditation}
            className="min-w-0 flex-1 flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C] rounded-lg"
          >
            {meditationTimer.selectedItem.kasinaVisual && (
              <span
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded-full shrink-0 border"
                style={{
                  backgroundColor:
                    meditationTimer.selectedItem.kasinaVisual.fill,
                  borderColor: meditationTimer.selectedItem.kasinaVisual.ring,
                }}
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium truncate text-stone-900 dark:text-stone-50">
                {lang === "si"
                  ? meditationTimer.selectedItem.titleSi
                  : lang === "zh"
                    ? meditationTimer.selectedItem.titleZh
                    : meditationTimer.selectedItem.titleEn}
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                {meditationTimer.status === "completed"
                  ? lang === "si"
                    ? "සාධු! භාවනා වාරය සම්පූර්ණයි"
                    : lang === "zh"
                      ? "本次禅修已完成"
                      : "Session complete"
                  : meditationTimer.status === "paused"
                    ? lang === "si"
                      ? "විරාමයේ පවතී"
                      : lang === "zh"
                        ? "已暂停"
                        : "Paused"
                    : lang === "si"
                      ? "භාවනාව සිදු වෙමින් පවතී"
                      : lang === "zh"
                        ? "禅修进行中"
                        : "Meditating"}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-display text-xl sm:text-2xl font-medium tabular-nums text-[#8C4A1C] dark:text-amber-200 mr-1">
              {formatDuration(meditationTimer.remainingSeconds)}
            </span>

            {meditationTimer.status !== "completed" && (
              <button
                type="button"
                onClick={
                  meditationTimer.status === "running"
                    ? meditationTimer.pauseSession
                    : meditationTimer.resumeSession
                }
                aria-label={
                  meditationTimer.status === "running"
                    ? lang === "si"
                      ? "විරාමය"
                      : lang === "zh"
                        ? "暂停"
                        : "Pause"
                    : lang === "si"
                      ? "නැවත අරඹන්න"
                      : lang === "zh"
                        ? "继续"
                        : "Resume"
                }
                className="w-9 h-9 rounded-full flex items-center justify-center bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/95 dark:text-stone-950 dark:hover:bg-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
              >
                {meditationTimer.status === "running" ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={meditationTimer.stopSession}
              aria-label={
                lang === "si"
                  ? "භාවනා කාල ගණකය වසන්න"
                  : lang === "zh"
                    ? "关闭禅修计时器"
                    : "Close meditation timer"
              }
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-stone-200/65 dark:bg-stone-800/80 text-stone-700 dark:text-stone-200 hover:bg-stone-300/80 dark:hover:bg-stone-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Active Audio / Discourse Mini Player Bar placed ABOVE the 3 bottom buttons */}
      {activeDiscourse && (
        <div className="pointer-events-auto relative w-full max-w-3xl mb-2.5 sm:mb-3 rounded-2xl bg-[#FBF9F5]/80 dark:bg-[#131922]/78 backdrop-blur-md border border-white/45 dark:border-stone-700/70 shadow-2xl px-4 sm:px-5 py-2.5 sm:py-3 text-stone-900 dark:text-stone-100">
          {/* Top-right Close button */}
          <button
            type="button"
            onClick={onStop}
            aria-label={lang === "si" ? "වසන්න" : lang === "zh" ? "关闭播放器" : "Close player"}
            title={lang === "si" ? "වසන්න" : lang === "zh" ? "关闭播放器" : "Close player"}
            className="absolute top-2.5 right-2.5 z-10 flex items-center justify-center w-7 h-7 rounded-lg bg-stone-200/65 dark:bg-stone-800/80 text-stone-700 dark:text-stone-200 hover:bg-stone-300/80 dark:hover:bg-stone-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 pr-8">
            {/* Title, category & progress */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-stone-600 dark:text-stone-300">
                <span className="tabular-nums font-medium text-[#8C4A1C] dark:text-amber-300 shrink-0">
                  {activeDiscourse.number}
                </span>
                {activeCategory && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[110px] sm:max-w-[170px]">
                      {activeSpeechLang === "si"
                        ? activeCategory.tabLabelSi
                        : activeSpeechLang === "zh"
                          ? activeCategory.tabLabelZh
                          : activeCategory.tabLabelEn}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums shrink-0">
                  {isDirectAudio
                    ? audioDuration > 0
                      ? `${formatDuration(audioCurrentTime)} / ${formatDuration(audioDuration)}`
                      : activeSpeechLang === "si"
                        ? "MP3 හඬ පටය"
                        : activeSpeechLang === "zh"
                          ? "音频"
                          : "Audio"
                    : activeSpeechLang === "si"
                      ? `කොටස ${currentParagraphIndex + 1}/${totalParagraphs}`
                      : activeSpeechLang === "zh"
                        ? `第 ${currentParagraphIndex + 1}/${totalParagraphs} 段`
                        : `Part ${currentParagraphIndex + 1}/${totalParagraphs}`}
                </span>
                {isLoading && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#8C4A1C] dark:text-amber-300 shrink-0">
                      <Loader2 className="w-3 h-3 animate-spin" />
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm font-medium text-stone-900 dark:text-stone-50 truncate mt-0.5">
                {activeSpeechLang === "si"
                  ? activeDiscourse.titleSi
                  : activeSpeechLang === "zh"
                    ? activeDiscourse.titleZh || activeDiscourse.titleEn
                    : activeDiscourse.titleEn}
              </p>
              {isDirectAudio && audioDuration > 0 && (
                <div className="mt-1 flex items-center">
                  <input
                    type="range"
                    min={0}
                    max={audioDuration}
                    step={0.5}
                    value={Math.min(audioCurrentTime, audioDuration)}
                    onChange={(e) => onSeek(Number(e.target.value))}
                    aria-label={
                      lang === "si"
                        ? "හඬ පටය ඉදිරියට හෝ පසුපසට ගෙන යන්න"
                        : lang === "zh"
                          ? "调整音频进度"
                          : "Seek audio"
                    }
                    className="w-full h-1 accent-[#8C4A1C] dark:accent-amber-300 cursor-pointer rounded-lg bg-stone-300/70 dark:bg-stone-700/80"
                  />
                </div>
              )}
              {error && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs text-red-700 dark:text-red-300 leading-snug">
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center gap-1 font-medium underline hover:no-underline shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {lang === "si"
                      ? "නැවත උත්සාහ කරන්න"
                      : lang === "zh"
                        ? "重试"
                        : "Retry"}
                  </button>
                </div>
              )}
            </div>

            {/* Playback, Upward Speed & Volume Popovers */}
            <div
              ref={popoverContainerRef}
              className="flex flex-wrap items-center justify-between sm:justify-end gap-1 sm:gap-1.5 shrink-0"
            >
              <div className="flex items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={onPrevDiscourse}
                  aria-label={
                    lang === "si"
                      ? "පෙර දේශනාව"
                      : lang === "zh"
                        ? "上一部开示"
                        : "Previous discourse"
                  }
                  className="p-1.5 rounded-lg text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  disabled={isLoading}
                  aria-label={
                    isPlaying
                      ? lang === "si"
                        ? "නවත්වන්න"
                        : lang === "zh"
                          ? "暂停"
                          : "Pause"
                      : lang === "si"
                        ? "වයන්න"
                        : lang === "zh"
                          ? "播放"
                          : "Play"
                  }
                  className="w-9 h-9 rounded-full flex items-center justify-center bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/95 dark:text-stone-950 dark:hover:bg-amber-200 transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onNextDiscourse}
                  aria-label={
                    lang === "si"
                      ? "ඊළඟ දේශනාව"
                      : lang === "zh"
                        ? "下一部开示"
                        : "Next discourse"
                  }
                  className="p-1.5 rounded-lg text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1 relative">
                {/* Speed button -> opens upward 0.75x - 1.5x vertical slider popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenPopover((prev) =>
                        prev === "speed" ? "none" : "speed"
                      )
                    }
                    aria-expanded={openPopover === "speed"}
                    title={
                      lang === "si"
                        ? "කටහඬේ වේගය (0.75x - 1.5x)"
                        : lang === "zh"
                          ? "播放语速 (0.75x - 1.5x)"
                          : "Playback speed (0.75x - 1.5x)"
                    }
                    className={`px-2 py-1 rounded-lg text-xs font-medium tabular-nums border transition-colors whitespace-nowrap shrink-0 ${
                      openPopover === "speed"
                        ? "border-[#8C4A1C] bg-[#8C4A1C]/15 text-[#8C4A1C] dark:border-amber-300 dark:bg-amber-300/20 dark:text-amber-200"
                        : "border-stone-300/80 dark:border-stone-700/80 text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800/70"
                    }`}
                  >
                    {speed.toFixed(2).replace(/0$/, "")}x
                  </button>

                  {openPopover === "speed" && (
                    <div className="absolute bottom-full mb-2.5 right-0 z-40 p-3 rounded-xl bg-[#FBF9F5]/85 dark:bg-[#131922]/85 backdrop-blur-md border border-stone-200/80 dark:border-stone-700/80 shadow-2xl flex flex-col items-center gap-2 min-w-[104px]">
                      <span className="text-[11px] font-semibold tabular-nums text-[#8C4A1C] dark:text-amber-300">
                        {speed.toFixed(2)}x
                      </span>

                      <div className="flex items-center gap-2">
                        <VerticalPopoverSlider
                          min={0.75}
                          max={1.5}
                          step={0.05}
                          value={speed}
                          label={
                            lang === "si"
                              ? "වේගය වෙනස් කරන්න"
                              : lang === "zh"
                                ? "调节语速"
                                : "Adjust playback speed"
                          }
                          onChange={onChangeSpeed}
                        />
                        <div className="flex flex-col-reverse justify-between h-28 py-0.5 text-[10px] tabular-nums">
                          {PLAYBACK_SPEEDS.filter((s) =>
                            [0.75, 1.0, 1.25, 1.5].includes(s)
                          ).map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => onChangeSpeed(preset)}
                              className={`px-1.5 py-0.5 rounded transition-colors ${
                                Math.abs(speed - preset) < 0.03
                                  ? "bg-stone-900 text-stone-50 dark:bg-amber-300 dark:text-stone-950 font-semibold"
                                  : "text-stone-600 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800"
                              }`}
                            >
                              {preset}x
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Volume button -> opens upward vertical volume slider popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenPopover((prev) =>
                        prev === "volume" ? "none" : "volume"
                      )
                    }
                    aria-expanded={openPopover === "volume"}
                    aria-label={
                      lang === "si"
                        ? "ශබ්ද ප්‍රමාණය"
                        : lang === "zh"
                          ? "调节音量"
                          : "Adjust volume"
                    }
                    title={
                      lang === "si"
                        ? "ශබ්ද ප්‍රමාණය"
                        : lang === "zh"
                          ? "音量"
                          : "Volume"
                    }
                    className={`p-1.5 rounded-lg transition-colors ${
                      openPopover === "volume"
                        ? "bg-[#8C4A1C]/15 text-[#8C4A1C] dark:bg-amber-300/20 dark:text-amber-200"
                        : "text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800/70"
                    }`}
                  >
                    {effectiveVolume === 0 ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>

                  {openPopover === "volume" && (
                    <div className="absolute bottom-full mb-2.5 right-0 z-40 p-3 rounded-xl bg-[#FBF9F5]/85 dark:bg-[#131922]/85 backdrop-blur-md border border-stone-200/80 dark:border-stone-700/80 shadow-2xl flex flex-col items-center gap-2">
                      <span className="text-[11px] font-semibold tabular-nums text-[#8C4A1C] dark:text-amber-300">
                        {effectiveVolume}%
                      </span>
                      <VerticalPopoverSlider
                        min={0}
                        max={100}
                        step={2}
                        value={effectiveVolume}
                        label={
                          lang === "si"
                            ? "ශබ්ද ප්‍රමාණය අඩු වැඩි කරන්න"
                            : lang === "zh"
                              ? "调节音量"
                              : "Adjust volume"
                        }
                        onChange={onChangeVolume}
                      />
                      <button
                        type="button"
                        onClick={onToggleMute}
                        aria-label={isMuted ? "Unmute" : "Mute"}
                        className="p-1.5 rounded-md text-stone-600 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors"
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onReadActive(activeDiscourse)}
                  title={
                    lang === "si"
                      ? "කියවන්න"
                      : lang === "zh"
                        ? "阅读全文"
                        : "Read text"
                  }
                  className="p-1.5 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800/70 transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenDiscourses}
                  title={
                    lang === "si"
                      ? "මාතෘකා"
                      : lang === "zh"
                        ? "开示目录"
                        : "Topics"
                  }
                  className="p-1.5 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800/70 transition-colors"
                >
                  <ListMusic className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Always-accessible two serene buttons at the bottom: ධර්මදේශනාව & භාවනාව */}
      <div className="pointer-events-auto flex items-center justify-center gap-2.5 sm:gap-5 max-w-full">
        <button
          type="button"
          onClick={onOpenDiscourses}
          className="px-4 sm:px-8 py-2.5 sm:py-3 rounded-xl bg-[#FBF9F5]/78 dark:bg-[#151C27]/76 backdrop-blur-md text-stone-900 dark:text-stone-100 border border-white/45 dark:border-stone-700/75 shadow-lg hover:bg-[#FBF9F5]/92 dark:hover:bg-[#1D2634]/90 transition-all duration-200 text-sm sm:text-base font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {lang === "si"
            ? "ධර්මදේශනාව"
            : lang === "zh"
              ? "法语开示"
              : "Dhamma Discourses"}
        </button>

        <button
          type="button"
          onClick={onOpenMeditation}
          className="px-4 sm:px-8 py-2.5 sm:py-3 rounded-xl bg-[#FBF9F5]/78 dark:bg-[#151C27]/76 backdrop-blur-md text-stone-900 dark:text-stone-100 border border-white/45 dark:border-stone-700/75 shadow-lg hover:bg-[#FBF9F5]/92 dark:hover:bg-[#1D2634]/90 transition-all duration-200 text-sm sm:text-base font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {lang === "si" ? "භාවනාව" : lang === "zh" ? "禅修" : "Meditation"}
        </button>
      </div>
    </footer>
  );
};
