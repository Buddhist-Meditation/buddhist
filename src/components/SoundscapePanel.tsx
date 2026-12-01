import {
  Bell,
  Bird,
  Bug,
  CloudDrizzle,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  X,
} from "lucide-react";
import React, { useRef, useState } from "react";
import {
  SOUND_CHANNELS,
  SOUNDSCAPE_PRESETS,
  type UseAmbientSoundscapeResult,
} from "../hooks/useAmbientSoundscape";
import type { Language, SoundChannelId } from "../types/sanctuary";

interface Props {
  isOpen: boolean;
  lang: Language;
  soundscape: UseAmbientSoundscapeResult;
  onClose: () => void;
}

function getChannelIcon(id: SoundChannelId, active: boolean): React.ReactNode {
  const cls = `w-3.5 h-3.5 transition-colors ${
    active ? "text-amber-200" : "text-stone-400/75"
  }`;
  switch (id) {
    case "breeze":
      return <Wind className={cls} />;
    case "drizzle":
      return <CloudDrizzle className={cls} />;
    case "stream":
      return <Waves className={cls} />;
    case "birds":
      return <Bird className={cls} />;
    case "crickets":
      return <Bug className={cls} />;
    case "bell":
      return <Bell className={cls} />;
    case "chimes":
      return <Music className={cls} />;
  }
}

interface VerticalFaderProps {
  id: SoundChannelId;
  label: string;
  value: number;
  isInspected: boolean;
  onChange: (val: number) => void;
  onInspect: () => void;
}

const VerticalFader: React.FC<VerticalFaderProps> = ({
  id,
  label,
  value,
  isInspected,
  onChange,
  onInspect,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientY = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = 1 - (clientY - rect.top) / rect.height;
    const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
    onChange(pct);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    onInspect();
    updateFromClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientY(e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onInspect();
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      onChange(Math.min(100, value + 5));
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      onChange(Math.max(0, value - 5));
    }
  };

  const isActive = value > 0;

  return (
    <div
      className="flex-1 min-w-0 max-w-[3.25rem] flex flex-col items-center gap-2 select-none"
      onMouseEnter={onInspect}
    >
      {/* Vertical fader interactive hit area */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onFocus={onInspect}
        onKeyDown={handleKeyDown}
        className={`relative w-full h-28 sm:h-40 md:h-44 flex items-center justify-center cursor-ns-resize touch-none rounded-lg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${
          isInspected ? "bg-white/5" : ""
        }`}
      >
        {/* Vertical rail */}
        <div className="relative w-1.5 sm:w-2 h-full rounded-full bg-white/15 overflow-hidden pointer-events-none">
          <div
            className="absolute inset-x-0 bottom-0 rounded-full transition-[height] duration-75"
            style={{
              height: `${value}%`,
              background: isActive
                ? "linear-gradient(to top, rgba(217, 155, 67, 0.78), rgba(253, 230, 138, 0.95))"
                : "transparent",
            }}
          />
        </div>

        {/* Draggable thumb */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 translate-y-1/2 w-5 sm:w-6 h-2.5 rounded-full shadow-md pointer-events-none transition-colors ${
            isActive
              ? "bg-amber-100 border border-amber-300/70"
              : "bg-stone-400/70 border border-white/20"
          }`}
          style={{
            bottom: `${value}%`,
          }}
        />
      </div>

      {/* Minimal icon cue under fader (name appears subtly on click/drag/hover) */}
      <button
        type="button"
        onClick={() => {
          onInspect();
          if (value > 0) {
            onChange(0);
          } else {
            onChange(40);
          }
        }}
        aria-label={label}
        className="p-1 rounded-md hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300"
      >
        {getChannelIcon(id, isActive)}
      </button>
    </div>
  );
};

export const SoundscapePanel: React.FC<Props> = ({
  isOpen,
  lang,
  soundscape,
  onClose,
}) => {
  const [inspectedChannel, setInspectedChannel] =
    useState<SoundChannelId | null>(null);

  if (!isOpen) return null;

  const {
    isPlaying,
    isAnimated,
    masterVolume,
    levels,
    activePresetId,
    togglePlay,
    toggleAnimated,
    setMasterVolume,
    setChannelLevel,
    applyPreset,
    zeroAll,
  } = soundscape;

  const inspectedMeta = inspectedChannel
    ? SOUND_CHANNELS.find((c) => c.id === inspectedChannel) ?? null
    : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-stone-950/15"
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === "si"
          ? "පරිසර ශබ්ද පාලකය"
          : lang === "zh"
            ? "自然环境音控制"
            : "Natural Sound Controls"
      }
      onClick={onClose}
    >
      {/* Floating translucent center equalizer controls (no heavy window frame) */}
      <div
        className="w-full max-w-lg sm:max-w-xl max-h-[92dvh] overflow-y-auto sanctuary-scroll rounded-2xl bg-stone-950/60 backdrop-blur-md border border-white/20 shadow-2xl px-3.5 sm:px-6 py-4 sm:py-5 text-stone-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top compact control row: Play/Pause, Presets, Drift, Reset, Close */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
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
              title={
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
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${
                isPlaying
                  ? "bg-amber-200 text-stone-950 hover:bg-amber-100"
                  : "bg-white/15 text-stone-100 hover:bg-white/25"
              }`}
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>

            <div className="flex items-center gap-1 ml-1">
              {SOUNDSCAPE_PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${
                      active
                        ? "bg-amber-200/90 text-stone-950"
                        : "text-stone-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {lang === "si"
                      ? preset.labelSi
                      : lang === "zh"
                        ? preset.labelZh
                        : preset.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleAnimated}
              title={
                lang === "si"
                  ? "ස්වයං විචලනය"
                  : lang === "zh"
                    ? "自然缓变"
                    : "Gentle Drift"
              }
              aria-label={
                lang === "si"
                  ? "ස්වයං විචලනය"
                  : lang === "zh"
                    ? "自然缓变"
                    : "Gentle Drift"
              }
              className={`p-1.5 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${
                isAnimated
                  ? "text-amber-200 bg-amber-300/20"
                  : "text-stone-400 hover:text-stone-100 hover:bg-white/10"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={zeroAll}
              title={
                lang === "si"
                  ? "නිහඬ කරන්න"
                  : lang === "zh"
                    ? "归零静音"
                    : "Reset to zero"
              }
              aria-label={
                lang === "si"
                  ? "නිහඬ කරන්න"
                  : lang === "zh"
                    ? "归零静音"
                    : "Reset to zero"
              }
              className="p-1.5 rounded-md text-stone-400 hover:text-stone-100 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title={
                lang === "si"
                  ? "වසන්න (පසුබිමේ දිගටම වාදනය වේ)"
                  : lang === "zh"
                    ? "关闭（声音将在后台继续播放）"
                    : "Close (keeps playing in background)"
              }
              aria-label={lang === "si" ? "වසන්න" : lang === "zh" ? "关闭" : "Close"}
              className="p-1.5 rounded-md text-stone-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: 8 Vertical Equalizer Sliders */}
        <div className="pt-5 pb-3 flex items-center justify-between gap-1 sm:gap-2">
          {SOUND_CHANNELS.map((ch) => (
            <VerticalFader
              key={ch.id}
              id={ch.id}
              label={
                lang === "si"
                  ? ch.nameSi
                  : lang === "zh"
                    ? ch.nameZh
                    : ch.nameEn
              }
              value={levels[ch.id]}
              isInspected={inspectedChannel === ch.id}
              onInspect={() => setInspectedChannel(ch.id)}
              onChange={(val) => setChannelLevel(ch.id, val)}
            />
          ))}
        </div>

        {/* Quiet single-line small label appearing on click / drag / hover */}
        <div className="min-h-[20px] flex items-center justify-center text-center">
          {inspectedMeta ? (
            <span className="text-[11px] sm:text-xs font-medium text-amber-100/95 tabular-nums tracking-wide">
              {lang === "si"
                ? inspectedMeta.nameSi
                : lang === "zh"
                  ? inspectedMeta.nameZh
                  : inspectedMeta.nameEn}{" "}
              · {levels[inspectedMeta.id]}%
            </span>
          ) : (
            <span className="text-[11px] text-stone-400/80">
              {lang === "si"
                ? "ශබ්දයක් සැකසීමට තීරුවක් මත ක්ලික් කර අදින්න"
                : lang === "zh"
                  ? "点击或拖动任意推子调节音量"
                  : "Click or drag any slider to adjust"}
            </span>
          )}
        </div>

        {/* Subtle bottom master volume strip */}
        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-[220px]">
            {masterVolume === 0 ? (
              <VolumeX className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-amber-200/85 shrink-0" />
            )}
            <input
              type="range"
              min={0}
              max={100}
              value={masterVolume}
              onChange={(e) => setMasterVolume(Number(e.target.value))}
              aria-label={
                lang === "si"
                  ? "සමස්ත ශබ්දය"
                  : lang === "zh"
                    ? "总音量"
                    : "Master Volume"
              }
              className="w-full h-1 accent-amber-200 cursor-pointer rounded-lg bg-white/15"
            />
            <span className="text-[11px] tabular-nums text-stone-300 w-8 text-right shrink-0">
              {masterVolume}%
            </span>
          </div>

          <span className="text-[10px] sm:text-[11px] text-stone-400/80 whitespace-nowrap">
            {isPlaying
              ? lang === "si"
                ? "පසුබිමේ වාදනය වේ"
                : lang === "zh"
                  ? "后台播放中"
                  : "Playing in background"
              : lang === "si"
                ? "නිහඬයි"
                : lang === "zh"
                  ? "已暂停"
                  : "Paused"}
          </span>
        </div>
      </div>
    </div>
  );
};
