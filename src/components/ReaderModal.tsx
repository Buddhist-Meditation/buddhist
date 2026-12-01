import { ArrowLeft, Play, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { getDiscourseCategory } from "../data/discourseCategories";
import type { Discourse, Language } from "../types/sanctuary";
import { hasDiscourseAudio } from "../types/sanctuary";

interface Props {
  discourse: Discourse | null;
  lang: Language;
  onClose: () => void;
  onBackToTopics: () => void;
  onPlay: (discourse: Discourse, speechLang: Language) => void;
}

export const ReaderModal: React.FC<Props> = ({
  discourse,
  lang,
  onClose,
  onBackToTopics,
  onPlay,
}) => {
  const [readLang, setReadLang] = useState<Language>(lang);

  useEffect(() => {
    setReadLang(lang);
  }, [lang, discourse?.id]);

  if (!discourse) return null;

  const category = getDiscourseCategory(discourse.categoryId);
  const hasBuiltInEnglish =
    Array.isArray(discourse.paragraphsEn) && discourse.paragraphsEn.length > 0;
  const hasBuiltInChinese =
    Array.isArray(discourse.paragraphsZh) && discourse.paragraphsZh.length > 0;
  const displayParagraphs =
    readLang === "zh" && hasBuiltInChinese
      ? discourse.paragraphsZh!
      : readLang === "en" && hasBuiltInEnglish
        ? discourse.paragraphsEn!
        : discourse.paragraphsSi;

  const primaryTitle =
    readLang === "si"
      ? discourse.titleSi
      : readLang === "zh"
        ? discourse.titleZh || discourse.titleEn
        : discourse.titleEn;

  const secondaryTitle =
    readLang === "si"
      ? discourse.titleEn
      : readLang === "zh"
        ? discourse.titleEn
        : discourse.titleSi;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-stone-950/25 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#FBF9F5]/82 dark:bg-[#131922]/78 backdrop-blur-md text-stone-900 dark:text-stone-100 border border-white/40 dark:border-stone-700/70 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="shrink-0 flex items-center justify-between gap-2 sm:gap-3 px-4 sm:px-8 py-3.5 sm:py-4 border-b border-stone-200/80 dark:border-stone-800">
          <button
            type="button"
            onClick={onBackToTopics}
            className="flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="sm:hidden">
              {lang === "si" ? "ලැයිස්තුව" : lang === "zh" ? "目录" : "Topics"}
            </span>
            <span className="hidden sm:inline">
              {lang === "si"
                ? "මාතෘකා ලැයිස්තුව"
                : lang === "zh"
                  ? "全部目录"
                  : "All Topics"}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {(hasBuiltInEnglish || hasBuiltInChinese) && (
              <div className="flex items-center gap-0.5 p-0.5 bg-stone-200/70 dark:bg-stone-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setReadLang("si")}
                  className={`px-2 sm:px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    readLang === "si"
                      ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs"
                      : "text-stone-600 dark:text-stone-400"
                  }`}
                >
                  සිංහල
                </button>
                {hasBuiltInEnglish && (
                  <button
                    type="button"
                    onClick={() => setReadLang("en")}
                    className={`px-2 sm:px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      readLang === "en"
                        ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs"
                        : "text-stone-600 dark:text-stone-400"
                    }`}
                  >
                    English
                  </button>
                )}
                {hasBuiltInChinese && (
                  <button
                    type="button"
                    onClick={() => setReadLang("zh")}
                    className={`px-2 sm:px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      readLang === "zh"
                        ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs"
                        : "text-stone-600 dark:text-stone-400"
                    }`}
                  >
                    中文
                  </button>
                )}
              </div>
            )}

            {hasDiscourseAudio(discourse, readLang) && (
              <button
                type="button"
                onClick={() => onPlay(discourse, readLang)}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/90 dark:text-stone-950 dark:hover:bg-amber-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span className="sm:hidden">
                  {readLang === "si"
                    ? "ශ්‍රවණය"
                    : readLang === "zh"
                      ? "聆听"
                      : "Listen"}
                </span>
                <span className="hidden sm:inline">
                  {readLang === "si"
                    ? "ශ්‍රවණය කරන්න"
                    : readLang === "zh"
                      ? "聆听开示"
                      : "Listen"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={lang === "si" ? "වසන්න" : lang === "zh" ? "关闭" : "Close"}
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Reading column (optimal 65-75ch editorial measure) */}
        <article className="flex-1 overflow-y-auto sanctuary-scroll px-6 sm:px-12 py-8 sm:py-10">
          <div className="max-w-2xl mx-auto">
            <div className="text-xs font-medium tracking-wider text-[#8C4A1C] dark:text-amber-300/90 tabular-nums mb-2">
              {discourse.number} · {secondaryTitle}
            </div>
            <h2
              id="reader-title"
              className="font-display text-2xl sm:text-4xl font-medium text-stone-900 dark:text-stone-50 leading-tight mb-3"
              style={{ textWrap: "balance" }}
            >
              {primaryTitle}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mb-6">
              {readLang === "si"
                ? category.sourceSi
                : readLang === "zh"
                  ? category.sourceZh
                  : category.sourceEn}
            </p>

            <div className="border-b border-stone-200 dark:border-stone-800 mb-7" />

            <div className="space-y-5 font-serif-body text-base sm:text-[17px] leading-[1.85] text-stone-800 dark:text-stone-200">
              {displayParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
