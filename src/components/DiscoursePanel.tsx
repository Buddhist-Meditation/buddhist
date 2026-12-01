import {
  BookOpen,
  Download,
  Loader2,
  Pause,
  Play,
  Search,
  Volume2,
  X,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { DISCOURSES } from "../data/discourses";
import {
  DISCOURSE_CATEGORIES,
  getDiscourseCategory,
} from "../data/discourseCategories";
import type {
  Discourse,
  DiscourseCategoryId,
  Language,
} from "../types/sanctuary";
import { hasDiscourseAudio } from "../types/sanctuary";

interface Props {
  isOpen: boolean;
  lang: Language;
  activeDiscourseId: string | null;
  activeDiscourseCategoryId: DiscourseCategoryId | null;
  isPlaying: boolean;
  downloadedDiscourseIds: Set<string>;
  downloadingDiscourseId: string | null;
  downloadProgress: number;
  downloadError: string | null;
  onClose: () => void;
  onPlayTopic: (discourse: Discourse) => void;
  onReadTopic: (discourse: Discourse) => void;
  onDownloadTopic: (discourse: Discourse, autoPlay?: boolean) => void;
}

export const DiscoursePanel: React.FC<Props> = ({
  isOpen,
  lang,
  activeDiscourseId,
  activeDiscourseCategoryId,
  isPlaying,
  downloadedDiscourseIds,
  downloadingDiscourseId,
  downloadProgress,
  downloadError,
  onClose,
  onPlayTopic,
  onReadTopic,
  onDownloadTopic,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<DiscourseCategoryId>("pa-auk-sayadaw");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isOpen && activeDiscourseCategoryId) {
      setSelectedCategory(activeDiscourseCategoryId);
    }
  }, [isOpen, activeDiscourseCategoryId]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<DiscourseCategoryId, number>();
    for (const d of DISCOURSES) {
      counts.set(d.categoryId, (counts.get(d.categoryId) ?? 0) + 1);
    }
    return counts;
  }, []);

  const currentCategory = useMemo(
    () => getDiscourseCategory(selectedCategory),
    [selectedCategory]
  );

  const filtered = useMemo(() => {
    const inCategory = DISCOURSES.filter(
      (d) => d.categoryId === selectedCategory
    );
    const q = query.trim().toLowerCase();
    if (!q) return inCategory;
    return inCategory.filter(
      (d) =>
        d.number.toLowerCase().includes(q) ||
        d.titleSi.toLowerCase().includes(q) ||
        d.titleEn.toLowerCase().includes(q) ||
        (d.titleZh?.toLowerCase().includes(q) ?? false)
    );
  }, [query, selectedCategory]);

  if (!isOpen) return null;

  const topicCount = categoryCounts.get(selectedCategory) ?? 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-stone-950/25 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discourse-panel-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#FBF9F5]/78 dark:bg-[#131922]/75 backdrop-blur-md text-stone-900 dark:text-stone-100 border border-white/40 dark:border-stone-700/70 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-start justify-between gap-4 px-5 sm:px-7 pt-5 pb-4 border-b border-stone-200/80 dark:border-stone-800">
          <div className="min-w-0">
            <h2
              id="discourse-panel-title"
              className="font-display text-2xl sm:text-3xl font-medium leading-snug text-stone-900 dark:text-stone-50"
              style={{ textWrap: "balance" }}
            >
              {lang === "si"
                ? "ධර්ම දේශනා සාරාංශ"
                : lang === "zh"
                  ? "法语开示录"
                  : "Dhamma Discourse Summaries"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
              {lang === "si"
                ? `දේශනා මාතෘකා ${topicCount} · ශ්‍රවණය හෝ කියවීම සඳහා තෝරන්න`
                : lang === "zh"
                  ? `共 ${topicCount} 篇开示 · 请选择以下禅师系列阅读或收听`
                  : `${topicCount} Topics · Select a teacher series below to listen or read`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === "si" ? "වසන්න" : lang === "zh" ? "关闭" : "Close"}
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Source / Teacher Category Tabs (always visible, never collapsed) */}
        <div
          role="tablist"
          aria-label={
            lang === "si"
              ? "ධර්ම දේශනා මූලාශ්‍ර"
              : lang === "zh"
                ? "法语开示来源"
                : "Discourse Sources"
          }
          className="shrink-0 flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 px-5 sm:px-7 py-3 border-b border-stone-200/60 dark:border-stone-800/70 bg-[#F6F1E7]/55 dark:bg-[#10151E]/55"
        >
          {DISCOURSE_CATEGORIES.map((category) => {
            const isSelected = category.id === selectedCategory;
            const count = categoryCounts.get(category.id) ?? 0;

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedCategory(category.id);
                  setQuery("");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-[13px] whitespace-nowrap shrink-0 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C] ${
                  isSelected
                    ? "bg-[#8C4A1C] border-[#8C4A1C] text-white dark:bg-amber-300 dark:border-amber-300 dark:text-stone-950 font-semibold shadow-xs"
                    : "bg-white/65 dark:bg-[#18202C]/65 border-stone-200/80 dark:border-stone-700/70 text-stone-700 dark:text-stone-200 hover:bg-white/85 dark:hover:bg-stone-800/80 font-medium"
                }`}
              >
                <span>
                  {lang === "si"
                    ? category.tabLabelSi
                    : lang === "zh"
                      ? category.tabLabelZh
                      : category.tabLabelEn}
                </span>
                <span className="ml-1.5 text-[11px] tabular-nums opacity-80">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Source attribution + Search input */}
        <div className="shrink-0 px-5 sm:px-7 py-3.5 border-b border-stone-200/60 dark:border-stone-800/70 bg-[#F4EFE6]/45 dark:bg-[#0F141C]/45 space-y-2.5">
          <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            {lang === "si"
              ? currentCategory.sourceSi
              : lang === "zh"
                ? currentCategory.sourceZh
                : currentCategory.sourceEn}
          </p>

          <div className="relative">
            <Search className="w-4 h-4 text-stone-500 dark:text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === "si"
                  ? "මාතෘකාව සොයන්න (උදා: ආනාපානසති, මෛත්‍රී, සීල)..."
                  : lang === "zh"
                    ? "搜索开示主题（如 Ānāpānasati, Mettā, Sīla）..."
                    : "Search topics in this collection..."
              }
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-white/70 dark:bg-[#18202C]/70 border border-stone-300/70 dark:border-stone-700/70 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8C4A1C]/40 dark:focus:ring-amber-300/40"
            />
          </div>

          {downloadError && (
            <p className="text-xs text-red-700 dark:text-red-300">
              {downloadError}
            </p>
          )}
        </div>

        {/* Topics list */}
        <div className="flex-1 overflow-y-auto sanctuary-scroll divide-y divide-stone-200/70 dark:divide-stone-800/80">
          {topicCount === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-stone-500 dark:text-stone-400">
              {lang === "si"
                ? "මෙම කොටසේ ධර්ම දේශනා ඉදිරියේදී පිළිවෙළින් එක් කෙරේ."
                : lang === "zh"
                  ? "此系列的 Dhamma 开示将陆续依序补充。"
                  : "Discourses for this collection will be added here in order soon."}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-stone-500 dark:text-stone-400">
              {lang === "si"
                ? "ගැළපෙන මාතෘකාවක් හමු නොවීය."
                : lang === "zh"
                  ? "未找到匹配的开示主题。"
                  : "No matching discourse topics found."}
            </div>
          ) : (
            filtered.map((item) => {
              const isCurrent = activeDiscourseId === item.id;
              const isDownloaded = downloadedDiscourseIds.has(item.id);
              const isDownloading = downloadingDiscourseId === item.id;
              const anotherDownloading =
                downloadingDiscourseId !== null &&
                downloadingDiscourseId !== item.id;
              const primaryTitle =
                lang === "si"
                  ? item.titleSi
                  : lang === "zh"
                    ? item.titleZh || item.titleEn
                    : item.titleEn;
              const secondaryTitle =
                lang === "si"
                  ? item.titleEn
                  : lang === "zh"
                    ? item.titleEn
                    : item.titleSi;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-7 py-3.5 transition-colors ${
                    isCurrent
                      ? "bg-amber-50/80 dark:bg-amber-950/20"
                      : "hover:bg-stone-100/70 dark:hover:bg-stone-800/40"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className="text-xs font-medium tabular-nums text-[#8C4A1C] dark:text-amber-300/90 pt-1 shrink-0 w-7">
                      {item.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-[15px] font-medium text-stone-900 dark:text-stone-100 leading-snug">
                        {primaryTitle}
                      </h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 truncate">
                        {hasDiscourseAudio(item, lang) && (
                          <span className="inline-flex items-center gap-1 text-[#8C4A1C] dark:text-amber-300/90 font-medium mr-1.5">
                            <Volume2 className="w-3 h-3 inline" />
                            <span>
                              {lang === "si"
                                ? "MP3 හඬ පටය"
                                : lang === "zh"
                                  ? "MP3 音频"
                                  : "MP3 Audio"}
                            </span>
                            <span aria-hidden="true">·</span>
                          </span>
                        )}
                        {secondaryTitle}
                      </p>
                      {isDownloading && (
                        <div className="mt-1.5 w-full max-w-[180px] h-1 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
                          <div
                            className="h-full bg-[#8C4A1C] dark:bg-amber-300 transition-[width] duration-150"
                            style={{ width: `${downloadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Read & Play when downloaded, or Download / Play-to-Download when not yet downloaded */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {isDownloading ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-200 tabular-nums whitespace-nowrap">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{downloadProgress}%</span>
                      </span>
                    ) : isDownloaded ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onReadTopic(item)}
                          title={
                            lang === "si"
                              ? "කියවන්න"
                              : lang === "zh"
                                ? "阅读全文"
                                : "Read text"
                          }
                          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300/90 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">
                            {lang === "si"
                              ? "කියවන්න"
                              : lang === "zh"
                                ? "阅读"
                                : "Read"}
                          </span>
                        </button>

                        {hasDiscourseAudio(item, lang) && (
                          <button
                            type="button"
                            onClick={() => onPlayTopic(item)}
                            aria-label={
                              lang === "si"
                                ? `${item.titleSi} ශ්‍රවණය කරන්න`
                                : lang === "zh"
                                  ? `聆听 ${item.titleZh || item.titleEn}`
                                  : `Play ${item.titleEn}`
                            }
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C] ${
                              isCurrent && isPlaying
                                ? "bg-[#8C4A1C] text-white dark:bg-amber-400 dark:text-stone-950"
                                : "bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/90 dark:text-stone-950 dark:hover:bg-amber-200"
                            }`}
                          >
                            {isCurrent && isPlaying ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current" />
                            )}
                            <span>
                              {isCurrent && isPlaying
                                ? lang === "si"
                                  ? "වැයෙමින්"
                                  : lang === "zh"
                                    ? "播放中"
                                    : "Playing"
                                : lang === "si"
                                  ? "අසන්න"
                                  : lang === "zh"
                                    ? "聆听"
                                    : "Play"}
                            </span>
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onReadTopic(item)}
                          title={
                            lang === "si"
                              ? "කියවන්න"
                              : lang === "zh"
                                ? "阅读全文"
                                : "Read text"
                          }
                          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300/90 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">
                            {lang === "si"
                              ? "කියවන්න"
                              : lang === "zh"
                                ? "阅读"
                                : "Read"}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={anotherDownloading}
                          onClick={() => onDownloadTopic(item, false)}
                          title={
                            lang === "si"
                              ? "බාගත කර සුරකින්න"
                              : lang === "zh"
                                ? "下载并离线保存"
                                : "Download & save"
                          }
                          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg border border-[#8C4A1C]/40 dark:border-amber-300/40 bg-[#8C4A1C]/10 dark:bg-amber-300/15 text-[#8C4A1C] dark:text-amber-200 hover:bg-[#8C4A1C] hover:text-white dark:hover:bg-amber-300 dark:hover:text-stone-950 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {lang === "si"
                              ? "බාගත කරන්න"
                              : lang === "zh"
                                ? "下载"
                                : "Download"}
                          </span>
                        </button>

                        {hasDiscourseAudio(item, lang) && (
                          <button
                            type="button"
                            disabled={anotherDownloading}
                            onClick={() => onDownloadTopic(item, true)}
                            aria-label={
                              lang === "si"
                                ? `${item.titleSi} බාගත කර ශ්‍රවණය කරන්න`
                                : lang === "zh"
                                  ? `下载并聆听 ${item.titleZh || item.titleEn}`
                                  : `Download and play ${item.titleEn}`
                            }
                            title={
                              lang === "si"
                                ? "බාගත කර ශ්‍රවණය කරන්න"
                                : lang === "zh"
                                  ? "下载并聆听"
                                  : "Download & Play"
                            }
                            className="flex items-center justify-center p-1.5 rounded-lg bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/90 dark:text-stone-950 dark:hover:bg-amber-200 disabled:opacity-50 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
