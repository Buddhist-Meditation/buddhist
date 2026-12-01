import {
  ArrowLeft,
  Bell,
  BellOff,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  Heart,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  Wind,
  X,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { MEDITATION_DURATIONS, MEDITATION_GROUPS } from "../data/meditations";
import type { UseMeditationTimerResult } from "../hooks/useMeditationTimer";
import type {
  Language,
  MeditationGroupTone,
  MeditationItem,
} from "../types/sanctuary";

interface Props {
  isOpen: boolean;
  lang: Language;
  timer: UseMeditationTimerResult;
  onClose: () => void;
}

interface ToneStyles {
  card: string;
  headerHover: string;
  iconBg: string;
  iconText: string;
  tile: string;
  activeAccent: string;
  ringClass: string;
}

const TONE_MAP: Record<MeditationGroupTone, ToneStyles> = {
  sage: {
    card: "bg-[#EFF5F0]/90 dark:bg-[#13201B]/80 border-[#C7DCCD]/80 dark:border-emerald-900/50",
    headerHover: "hover:bg-[#E4EFE6]/85 dark:hover:bg-[#182923]/85",
    iconBg: "bg-[#DCEBDF] dark:bg-emerald-950/80",
    iconText: "text-[#2E6247] dark:text-emerald-300",
    tile: "bg-white/75 hover:bg-white dark:bg-[#172620]/75 dark:hover:bg-[#1D3028] border-[#CFE0D4]/85 dark:border-emerald-900/45",
    activeAccent:
      "bg-[#2E6247] border-[#2E6247] text-white dark:bg-emerald-300 dark:border-emerald-300 dark:text-stone-950",
    ringClass: "text-[#2E6247] dark:text-emerald-300",
  },
  amber: {
    card: "bg-[#FAF2E3]/90 dark:bg-[#211A12]/80 border-[#E6D3B1]/85 dark:border-amber-900/50",
    headerHover: "hover:bg-[#F4E8D2]/85 dark:hover:bg-[#292016]/85",
    iconBg: "bg-[#EFE0C2] dark:bg-amber-950/80",
    iconText: "text-[#8C4A1C] dark:text-amber-300",
    tile: "bg-white/78 hover:bg-white dark:bg-[#261E15]/75 dark:hover:bg-[#30251A] border-[#E7D8BE]/85 dark:border-amber-900/45",
    activeAccent:
      "bg-[#8C4A1C] border-[#8C4A1C] text-white dark:bg-amber-300 dark:border-amber-300 dark:text-stone-950",
    ringClass: "text-[#8C4A1C] dark:text-amber-300",
  },
  stone: {
    card: "bg-[#F2F1EC]/90 dark:bg-[#181B22]/80 border-[#D9D7CE]/85 dark:border-stone-700/65",
    headerHover: "hover:bg-[#EAE8E1]/85 dark:hover:bg-[#1F232C]/85",
    iconBg: "bg-[#E3E1D8] dark:bg-stone-800",
    iconText: "text-[#545852] dark:text-stone-300",
    tile: "bg-white/78 hover:bg-white dark:bg-[#1E222A]/75 dark:hover:bg-[#252A34] border-[#DDDAD0]/85 dark:border-stone-700/60",
    activeAccent:
      "bg-stone-800 border-stone-800 text-white dark:bg-stone-200 dark:border-stone-200 dark:text-stone-950",
    ringClass: "text-stone-700 dark:text-stone-300",
  },
  terracotta: {
    card: "bg-[#F8EFE9]/90 dark:bg-[#221714]/80 border-[#E4C9BA]/85 dark:border-orange-950/55",
    headerHover: "hover:bg-[#F3E4DB]/85 dark:hover:bg-[#2B1D19]/85",
    iconBg: "bg-[#EED9CC] dark:bg-orange-950/80",
    iconText: "text-[#934B2D] dark:text-orange-300",
    tile: "bg-white/78 hover:bg-white dark:bg-[#271C18]/75 dark:hover:bg-[#31221D] border-[#E5CEC0]/85 dark:border-orange-950/50",
    activeAccent:
      "bg-[#934B2D] border-[#934B2D] text-white dark:bg-orange-300 dark:border-orange-300 dark:text-stone-950",
    ringClass: "text-[#934B2D] dark:text-orange-300",
  },
  indigo: {
    card: "bg-[#F0EFF8]/90 dark:bg-[#161826]/80 border-[#D4D0E8]/85 dark:border-indigo-950/55",
    headerHover: "hover:bg-[#E7E4F3]/85 dark:hover:bg-[#1C1F30]/85",
    iconBg: "bg-[#E0DCF0] dark:bg-indigo-950/80",
    iconText: "text-[#4D4682] dark:text-indigo-300",
    tile: "bg-white/78 hover:bg-white dark:bg-[#1A1D2D]/75 dark:hover:bg-[#212538] border-[#D7D3E8]/85 dark:border-indigo-950/50",
    activeAccent:
      "bg-[#4D4682] border-[#4D4682] text-white dark:bg-indigo-300 dark:border-indigo-300 dark:text-stone-950",
    ringClass: "text-[#4D4682] dark:text-indigo-300",
  },
};

function getGroupIcon(groupId: string): React.ReactNode {
  const cls = "w-4 h-4";
  switch (groupId) {
    case "anapanasati":
      return <Wind className={cls} />;
    case "caturarakkha":
      return <Shield className={cls} />;
    case "atthika-group":
      return <Layers className={cls} />;
    case "catudhatu":
      return <Compass className={cls} />;
    case "kasina":
    default:
      return <Sun className={cls} />;
  }
}

function getItemIcon(item: MeditationItem): React.ReactNode {
  const cls = "w-4 h-4";
  switch (item.id) {
    case "buddhanussati":
      return <Sparkles className={cls} />;
    case "metta":
      return <Heart className={cls} />;
    case "detis-kunapa":
      return <Layers className={cls} />;
    case "marananussati":
      return <Clock className={cls} />;
    case "atthika":
      return <Layers className={cls} />;
    case "catudhatu-vavatthana":
      return <Compass className={cls} />;
    case "anapanasati-breath":
    default:
      return <Wind className={cls} />;
  }
}

function formatTimerClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export const MeditationPanel: React.FC<Props> = ({
  isOpen,
  lang,
  timer,
  onClose,
}) => {
  const allGroupIds = useMemo(
    () => MEDITATION_GROUPS.filter((g) => !g.singleItem).map((g) => g.id),
    []
  );
  const allSubgroupIds = useMemo(
    () =>
      MEDITATION_GROUPS.flatMap((g) => g.subgroups?.map((s) => s.id) ?? []),
    []
  );

  // Expanded initially so all meditation subjects appear in softly colored cards right away,
  // while every category and Kasiṇa sub-group can be collapsed and re-expanded cleanly.
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set(allGroupIds)
  );
  const [expandedSubgroups, setExpandedSubgroups] = useState<Set<string>>(
    () => new Set(allSubgroupIds)
  );

  if (!isOpen) return null;

  const {
    selectedItem,
    durationMinutes,
    totalSeconds,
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
  } = timer;

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSubgroup = (id: string) => {
    setExpandedSubgroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const anyGroupExpanded = expandedGroups.size > 0;
  const handleToggleAll = () => {
    if (anyGroupExpanded) {
      setExpandedGroups(new Set());
      setExpandedSubgroups(new Set());
    } else {
      setExpandedGroups(new Set(allGroupIds));
      setExpandedSubgroups(new Set(allSubgroupIds));
    }
  };

  const getItemTitle = (item: MeditationItem) =>
    lang === "si"
      ? item.titleSi
      : lang === "zh"
        ? item.titleZh
        : item.titleEn;

  const getItemSubtitle = (item: MeditationItem) =>
    lang === "si"
      ? item.subtitleSi
      : lang === "zh"
        ? item.subtitleZh
        : item.subtitleEn;

  const renderMeditationTile = (
    item: MeditationItem,
    fallbackTone: MeditationGroupTone
  ) => {
    const itemTone = item.tone ?? fallbackTone;
    const toneStyle = TONE_MAP[itemTone];
    const isKasina = Boolean(item.kasinaVisual);

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => selectItem(item)}
        className={`group w-full min-h-[64px] rounded-xl border p-3.5 text-left flex items-center justify-between gap-3 transition-all duration-200 shadow-2xs hover:shadow-sm hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C] dark:focus-visible:ring-amber-300 ${
          isKasina && item.kasinaVisual
            ? item.kasinaVisual.tintClass
            : toneStyle.tile
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {item.kasinaVisual ? (
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-full shrink-0 border-2 transition-transform duration-300 group-hover:scale-105"
              style={{
                backgroundColor: item.kasinaVisual.fill,
                borderColor: item.kasinaVisual.ring,
                boxShadow: `0 0 14px ${item.kasinaVisual.glow}`,
              }}
            />
          ) : (
            <span
              aria-hidden="true"
              className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${toneStyle.iconBg} ${toneStyle.iconText}`}
            >
              {getItemIcon(item)}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <div className="text-sm sm:text-[15px] font-semibold text-stone-900 dark:text-stone-50 leading-snug">
              {getItemTitle(item)}
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-300/85 mt-0.5 line-clamp-2">
              {getItemSubtitle(item)}
            </p>
          </div>
        </div>

        <ChevronRight
          className="w-4 h-4 text-stone-400 group-hover:text-stone-700 dark:text-stone-500 dark:group-hover:text-stone-200 group-hover:translate-x-0.5 transition-all shrink-0"
          aria-hidden="true"
        />
      </button>
    );
  };

  // Active item palette for Duration Picker & Timer Window
  const activeTone: MeditationGroupTone = selectedItem?.tone ?? "amber";
  const activeToneStyle = TONE_MAP[activeTone];

  // Ring geometry for active timer view
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const progress =
    totalSeconds > 0
      ? Math.max(0, Math.min(1, (totalSeconds - remainingSeconds) / totalSeconds))
      : 0;
  const strokeDashoffset = circumference * (1 - progress);

  const inSessionView = selectedItem !== null;
  const isTimerActiveOrDone =
    status === "running" || status === "paused" || status === "completed";

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-stone-950/30 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meditation-panel-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-3xl bg-[#F8F4EC]/92 dark:bg-[#111620]/90 backdrop-blur-xl text-stone-900 dark:text-stone-100 border border-white/60 dark:border-stone-700/75 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 px-5 sm:px-7 pt-5 pb-4 border-b border-stone-200/75 dark:border-stone-800/90 bg-white/40 dark:bg-stone-900/35">
          <div className="flex items-start gap-2.5 min-w-0">
            {inSessionView && (
              <button
                type="button"
                onClick={isTimerActiveOrDone ? stopSession : clearItem}
                aria-label={
                  lang === "si"
                    ? "භාවනා ලැයිස්තුවට ආපසු යන්න"
                    : lang === "zh"
                      ? "返回禅修目录"
                      : "Back to meditation list"
                }
                title={
                  lang === "si"
                    ? "ආපසු"
                    : lang === "zh"
                      ? "返回"
                      : "Back"
                }
                className="min-w-[44px] min-h-[44px] -ml-2 -mt-1 flex items-center justify-center rounded-xl text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-stone-50 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="min-w-0">
              <h2
                id="meditation-panel-title"
                className="font-display text-2xl sm:text-3xl font-medium leading-snug text-stone-900 dark:text-stone-50"
                style={{ textWrap: "balance" }}
              >
                {inSessionView
                  ? getItemTitle(selectedItem)
                  : lang === "si"
                    ? "භාවනා කමටහන්"
                    : lang === "zh"
                      ? "禅修业处"
                      : "Meditation Subjects"}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
                {inSessionView
                  ? isTimerActiveOrDone
                    ? getItemSubtitle(selectedItem)
                    : lang === "si"
                      ? "භාවනා කිරීමට අවශ්‍ය කාලය තෝරන්න"
                      : lang === "zh"
                        ? "请选择本次静坐禅修的时长"
                        : "Select a duration for your meditation sitting"
                  : lang === "si"
                    ? "භාවනාවක් තෝරා කාලය සකසන්න · කොටස් හකුළන්න හෝ දිගහරින්න"
                    : lang === "zh"
                      ? "点击任一禅修业处设定时间 · 各组可折叠展开"
                      : "Choose a subject to set duration · Expand or collapse groups"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!inSessionView && (
              <button
                type="button"
                onClick={handleToggleAll}
                className="min-h-[44px] px-3.5 py-2 text-xs font-medium rounded-xl bg-white/75 dark:bg-stone-800/75 border border-stone-300/75 dark:border-stone-700/80 text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-stone-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
              >
                {anyGroupExpanded
                  ? lang === "si"
                    ? "සියල්ල හකුළන්න"
                    : lang === "zh"
                      ? "全部折叠"
                      : "Collapse All"
                  : lang === "si"
                    ? "සියල්ල දිගහරින්න"
                    : lang === "zh"
                      ? "全部展开"
                      : "Expand All"}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={lang === "si" ? "වසන්න" : lang === "zh" ? "关闭" : "Close"}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!inSessionView ? (
          /* Softly Tinted Collapsible Sanctuary Cards */
          <div className="flex-1 overflow-y-auto sanctuary-scroll p-4 sm:p-6 space-y-3.5">
            {MEDITATION_GROUPS.map((group) => {
              const toneStyle = TONE_MAP[group.tone];

              // Direct single-subject meditation card (no redundant collapsible wrapper repeating the same title)
              if (group.singleItem) {
                const single = group.singleItem;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => selectItem(single)}
                    className={`group w-full min-h-[64px] rounded-2xl border px-4 sm:px-5 py-3.5 text-left flex items-center justify-between gap-3 transition-all duration-200 shadow-2xs hover:shadow-sm hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C] ${toneStyle.card} ${toneStyle.headerHover}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <span
                        aria-hidden="true"
                        className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${toneStyle.iconBg} ${toneStyle.iconText}`}
                      >
                        {getGroupIcon(group.id)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm sm:text-base font-semibold text-stone-900 dark:text-stone-50 leading-snug">
                          {lang === "si"
                            ? group.titleSi
                            : lang === "zh"
                              ? group.titleZh
                              : group.titleEn}
                        </h3>
                        <p className="text-xs text-stone-600 dark:text-stone-300/85 mt-0.5 line-clamp-2">
                          {lang === "si"
                            ? group.subtitleSi
                            : lang === "zh"
                              ? group.subtitleZh
                              : group.subtitleEn}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className="w-4 h-4 text-stone-500 group-hover:text-stone-800 dark:text-stone-400 dark:group-hover:text-stone-100 group-hover:translate-x-0.5 transition-all shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                );
              }

              const isExpanded = expandedGroups.has(group.id);
              const totalCount =
                (group.subgroups
                  ? group.subgroups.reduce((acc, s) => acc + s.items.length, 0)
                  : 0) + (group.items?.length ?? 0);

              return (
                <section
                  key={group.id}
                  aria-label={group.titleEn}
                  className={`rounded-2xl border overflow-hidden transition-colors shadow-2xs ${toneStyle.card}`}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleGroup(group.id)}
                    className={`w-full min-h-[60px] flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C4A1C] ${toneStyle.headerHover}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <span
                        aria-hidden="true"
                        className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${toneStyle.iconBg} ${toneStyle.iconText}`}
                      >
                        {getGroupIcon(group.id)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <h3 className="text-sm sm:text-base font-semibold text-stone-900 dark:text-stone-50 leading-snug">
                            {lang === "si"
                              ? group.titleSi
                              : lang === "zh"
                                ? group.titleZh
                                : group.titleEn}
                          </h3>
                          {totalCount > 1 && (
                            <span
                              className={`text-xs tabular-nums font-medium shrink-0 ${toneStyle.iconText}`}
                            >
                              ({totalCount})
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-300/85 mt-0.5 truncate">
                          {lang === "si"
                            ? group.subtitleSi
                            : lang === "zh"
                              ? group.subtitleZh
                              : group.subtitleEn}
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-stone-500 dark:text-stone-400 shrink-0 transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isExpanded && (
                    <div className="px-3.5 sm:px-5 pb-4 pt-1.5 space-y-3">
                      {group.subgroups?.map((sub) => {
                        const isSubExpanded = expandedSubgroups.has(sub.id);
                        return (
                          <div
                            key={sub.id}
                            className="rounded-xl bg-white/50 dark:bg-stone-900/40 border border-white/70 dark:border-stone-700/55 overflow-hidden"
                          >
                            <button
                              type="button"
                              aria-expanded={isSubExpanded}
                              onClick={() => toggleSubgroup(sub.id)}
                              className="w-full min-h-[46px] flex items-center justify-between gap-3 px-3.5 sm:px-4 py-2.5 text-left hover:bg-white/60 dark:hover:bg-stone-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C4A1C]"
                            >
                              <div className="flex items-baseline gap-2 min-w-0">
                                <span className="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-100 truncate">
                                  {lang === "si"
                                    ? sub.titleSi
                                    : lang === "zh"
                                      ? sub.titleZh
                                      : sub.titleEn}
                                </span>
                                <span className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400 shrink-0">
                                  ({sub.items.length})
                                </span>
                              </div>
                              <ChevronDown
                                className={`w-3.5 h-3.5 text-stone-500 dark:text-stone-400 shrink-0 transition-transform duration-200 ${
                                  isSubExpanded ? "rotate-180" : ""
                                }`}
                                aria-hidden="true"
                              />
                            </button>

                            {isSubExpanded && (
                              <div
                                className={`px-3 pb-3 pt-1 grid gap-2.5 ${
                                  sub.items.length > 1
                                    ? "grid-cols-1 sm:grid-cols-2"
                                    : "grid-cols-1"
                                }`}
                              >
                                {sub.items.map((item) =>
                                  renderMeditationTile(item, group.tone)
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {group.items && (
                        <div
                          className={
                            group.items.length > 1
                              ? "grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                              : "grid grid-cols-1 gap-2.5"
                          }
                        >
                          {group.items.map((item) =>
                            renderMeditationTile(item, group.tone)
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        ) : !isTimerActiveOrDone ? (
          /* Duration Picker Window */
          <div className="flex-1 overflow-y-auto sanctuary-scroll px-5 sm:px-8 py-6 sm:py-8 flex flex-col items-center">
            <div
              className={`w-full max-w-lg rounded-2xl border p-5 sm:p-6 flex flex-col items-center text-center ${
                selectedItem.kasinaVisual
                  ? selectedItem.kasinaVisual.tintClass
                  : activeToneStyle.card
              }`}
            >
              {selectedItem.kasinaVisual ? (
                <div
                  aria-hidden="true"
                  className="w-16 h-16 rounded-full mb-4 border-2 transition-transform duration-500"
                  style={{
                    backgroundColor: selectedItem.kasinaVisual.fill,
                    borderColor: selectedItem.kasinaVisual.ring,
                    boxShadow: `0 0 28px ${selectedItem.kasinaVisual.glow}`,
                  }}
                />
              ) : (
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3.5 ${activeToneStyle.iconBg} ${activeToneStyle.iconText}`}
                >
                  {getItemIcon(selectedItem)}
                </div>
              )}

              <p className="font-serif-body text-sm sm:text-base text-stone-700 dark:text-stone-200 max-w-md leading-relaxed">
                {getItemSubtitle(selectedItem)}
              </p>
            </div>

            {/* Duration Selection Grid */}
            <div className="w-full max-w-lg mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 text-center mb-3">
                {lang === "si"
                  ? "කාල සීමාව තෝරන්න"
                  : lang === "zh"
                    ? "选择静坐时长"
                    : "Select Meditation Duration"}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {MEDITATION_DURATIONS.map((opt) => {
                  const isSelected = durationMinutes === opt.minutes;
                  const label =
                    lang === "si"
                      ? opt.labelSi
                      : lang === "zh"
                        ? opt.labelZh
                        : opt.labelEn;
                  return (
                    <button
                      key={opt.minutes}
                      type="button"
                      onClick={() => setDurationMinutes(opt.minutes)}
                      aria-pressed={isSelected}
                      className={`min-h-[60px] px-3 py-2.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C] ${
                        isSelected
                          ? `${activeToneStyle.activeAccent} shadow-md scale-[1.01]`
                          : "bg-white/75 dark:bg-[#18202C]/75 border-stone-300/80 dark:border-stone-700/80 text-stone-800 dark:text-stone-100 hover:bg-white dark:hover:bg-stone-800/90"
                      }`}
                    >
                      <span className="text-sm font-semibold">{label}</span>
                      <span
                        className={`text-[11px] tabular-nums ${
                          isSelected
                            ? "opacity-90"
                            : "text-stone-500 dark:text-stone-400"
                        }`}
                      >
                        {opt.minutes}:00
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Temple Bell Toggle */}
            <button
              type="button"
              onClick={toggleBell}
              aria-pressed={bellEnabled}
              className="mt-5 min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
            >
              {bellEnabled ? (
                <Bell className={`w-4 h-4 ${activeToneStyle.iconText}`} />
              ) : (
                <BellOff className="w-4 h-4 text-stone-400" />
              )}
              <span>
                {bellEnabled
                  ? lang === "si"
                    ? "ආරම්භයේදී සහ අවසානයේදී ඝණ්ටා නාදය සක්‍රියයි"
                    : lang === "zh"
                      ? "开始与结束时鸣钟（已开启）"
                      : "Temple bell at start & end (On)"
                  : lang === "si"
                    ? "ඝණ්ටා නාදය නිහඬයි"
                    : lang === "zh"
                      ? "鸣钟提醒已关闭"
                      : "Temple bell chime (Off)"}
              </span>
            </button>

            {/* Primary Start Action */}
            <div className="mt-5 w-full max-w-lg flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={startSession}
                className="w-full sm:w-auto sm:min-w-[230px] min-h-[48px] px-7 py-3 rounded-xl inline-flex items-center justify-center gap-2 bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/95 dark:text-stone-950 dark:hover:bg-amber-200 font-semibold text-sm sm:text-base shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {lang === "si"
                    ? "භාවනාව අරඹන්න"
                    : lang === "zh"
                      ? "开始禅修"
                      : "Start Meditation"}
                </span>
              </button>
            </div>
          </div>
        ) : (
          /* Active Meditation Countdown Window */
          <div className="flex-1 overflow-y-auto sanctuary-scroll px-5 sm:px-8 py-6 sm:py-8 flex flex-col items-center justify-center text-center">
            <div className="relative w-52 h-52 sm:w-60 sm:h-60 flex items-center justify-center">
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-stone-300/65 dark:text-stone-700/70"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke={selectedItem.kasinaVisual?.fill ?? "currentColor"}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className={
                    selectedItem.kasinaVisual
                      ? "transition-[stroke-dashoffset] duration-500 ease-linear"
                      : `${activeToneStyle.ringClass} transition-[stroke-dashoffset] duration-500 ease-linear`
                  }
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
                {selectedItem.kasinaVisual && status !== "completed" && (
                  <span
                    aria-hidden="true"
                    className="w-4 h-4 rounded-full mb-1.5 border"
                    style={{
                      backgroundColor: selectedItem.kasinaVisual.fill,
                      borderColor: selectedItem.kasinaVisual.ring,
                      boxShadow: `0 0 12px ${selectedItem.kasinaVisual.glow}`,
                    }}
                  />
                )}
                <span className="font-display text-4xl sm:text-5xl font-medium tabular-nums tracking-tight text-stone-900 dark:text-stone-50">
                  {formatTimerClock(remainingSeconds)}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400 mt-1 tabular-nums">
                  {status === "completed"
                    ? lang === "si"
                      ? "සම්පූර්ණයි"
                      : lang === "zh"
                        ? "圆满完成"
                        : "Complete"
                    : status === "paused"
                      ? lang === "si"
                        ? "විරාමයේ පවතී"
                        : lang === "zh"
                          ? "已暂停"
                          : "Paused"
                      : lang === "si"
                        ? durationMinutes === 60
                          ? "පැය 1 ක වාරය"
                          : `විනාඩි ${durationMinutes} ක වාරය`
                        : lang === "zh"
                          ? durationMinutes === 60
                            ? "1 小时静坐"
                            : `${durationMinutes} 分钟静坐`
                          : durationMinutes === 60
                            ? "1 hour sitting"
                            : `${durationMinutes} min sitting`}
                </span>
              </div>
            </div>

            {status === "completed" && (
              <p className="mt-5 font-serif-body text-base sm:text-lg text-[#8C4A1C] dark:text-amber-200 max-w-md">
                {lang === "si"
                  ? "සාධු! භාවනා වාරය සම්පූර්ණයි. සුවපත් වේවා!"
                  : lang === "zh"
                    ? "善哉！本次禅修圆满结束，愿您安乐自在。"
                    : "Sādhu! Your meditation sitting is complete."}
              </p>
            )}

            {/* Timer Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {status === "completed" ? (
                <>
                  <button
                    type="button"
                    onClick={startSession}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl inline-flex items-center gap-2 bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/95 dark:text-stone-950 dark:hover:bg-amber-200 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>
                      {lang === "si"
                        ? "නැවත අරඹන්න"
                        : lang === "zh"
                          ? "再次静坐"
                          : "Sit Again"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={resetSession}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-stone-300/90 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                  >
                    {lang === "si"
                      ? "කාලය වෙනස් කරන්න"
                      : lang === "zh"
                        ? "更改时长"
                        : "Change Duration"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={
                      status === "running" ? pauseSession : resumeSession
                    }
                    className="min-h-[44px] min-w-[140px] px-5 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/95 dark:text-stone-950 dark:hover:bg-amber-200 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                  >
                    {status === "running" ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>
                          {lang === "si"
                            ? "විරාමය"
                            : lang === "zh"
                              ? "暂停"
                              : "Pause"}
                        </span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        <span>
                          {lang === "si"
                            ? "නැවත අරඹන්න"
                            : lang === "zh"
                              ? "继续"
                              : "Resume"}
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={resetSession}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 border border-stone-300/90 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>
                      {lang === "si"
                        ? "මුලට"
                        : lang === "zh"
                          ? "重置"
                          : "Reset"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 border border-[#8C4A1C]/35 dark:border-amber-300/35 bg-[#8C4A1C]/10 dark:bg-amber-300/15 text-[#8C4A1C] dark:text-amber-200 hover:bg-[#8C4A1C] hover:text-white dark:hover:bg-amber-300 dark:hover:text-stone-950 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>
                      {lang === "si"
                        ? "පරිසරය නරඹමින් භාවනා කරන්න"
                        : lang === "zh"
                          ? "观景静坐"
                          : "Watch Sanctuary"}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
