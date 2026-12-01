import { Check, Download, Loader2, X } from "lucide-react";
import React from "react";
import type { Language, ThemePackId } from "../types/sanctuary";
import { THEME_PACKS } from "../utils/mediaDownloads";

interface Props {
  isOpen: boolean;
  lang: Language;
  activePackId: ThemePackId;
  downloadedPacks: Set<ThemePackId>;
  downloadingPackId: ThemePackId | null;
  downloadProgress: number;
  downloadError: string | null;
  sceneCountByPack: Record<ThemePackId, number>;
  onSelectPack: (packId: ThemePackId) => void;
  onDownloadPack: (packId: ThemePackId) => void;
  onClose: () => void;
}

export const ThemePackModal: React.FC<Props> = ({
  isOpen,
  lang,
  activePackId,
  downloadedPacks,
  downloadingPackId,
  downloadProgress,
  downloadError,
  sceneCountByPack,
  onSelectPack,
  onDownloadPack,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-stone-950/25 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-pack-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#FBF9F5]/82 dark:bg-[#131922]/80 backdrop-blur-md text-stone-900 dark:text-stone-100 border border-white/45 dark:border-stone-700/75 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-start justify-between gap-4 px-5 sm:px-7 pt-5 pb-4 border-b border-stone-200/80 dark:border-stone-800">
          <div className="min-w-0">
            <h2
              id="theme-pack-modal-title"
              className="font-display text-2xl sm:text-3xl font-medium leading-snug text-stone-900 dark:text-stone-50"
              style={{ textWrap: "balance" }}
            >
              {lang === "si"
                ? "පරිසර තීම් එකතුව"
                : lang === "zh"
                  ? "禅境主题包"
                  : "Sanctuary Theme Packs"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
              {lang === "si"
                ? "අවශ්‍ය සිද්ධස්ථාන පැක් බාගත කර භාවිතා කරන්න"
                : lang === "zh"
                  ? "按需下载并使用各佛教圣地禅境主题"
                  : "Download additional sacred site themes as needed"}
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

        {/* Download error notice if any */}
        {downloadError && (
          <div className="shrink-0 px-5 sm:px-7 py-2.5 bg-red-50/80 dark:bg-red-950/40 border-b border-red-200/70 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
            {downloadError}
          </div>
        )}

        {/* Theme Packs List */}
        <div className="flex-1 overflow-y-auto sanctuary-scroll divide-y divide-stone-200/70 dark:divide-stone-800/80">
          {THEME_PACKS.map((pack) => {
            const isDownloaded = downloadedPacks.has(pack.id);
            const isActive = activePackId === pack.id;
            const isDownloading = downloadingPackId === pack.id;
            const anotherDownloading =
              downloadingPackId !== null && downloadingPackId !== pack.id;
            const sceneCount = sceneCountByPack[pack.id] ?? 0;

            return (
              <div
                key={pack.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 px-5 sm:px-7 py-4 transition-colors ${
                  isActive
                    ? "bg-amber-50/75 dark:bg-amber-950/25"
                    : "hover:bg-stone-100/60 dark:hover:bg-stone-800/35"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100 truncate">
                      {lang === "si"
                        ? pack.nameSi
                        : lang === "zh"
                          ? pack.nameZh
                          : pack.nameEn}
                    </h3>
                    {isActive && (
                      <span className="text-[11px] font-medium text-[#8C4A1C] dark:text-amber-300 shrink-0">
                        · {lang === "si" ? "සක්‍රියයි" : lang === "zh" ? "当前使用" : "Active"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5 truncate">
                    {lang === "si"
                      ? pack.subtitleSi
                      : lang === "zh"
                        ? pack.subtitleZh
                        : pack.subtitleEn}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 tabular-nums">
                    {lang === "si"
                      ? `දර්ශන ${sceneCount} · ~${pack.approxSizeMb}`
                      : lang === "zh"
                        ? `${sceneCount} 个场景 · ~${pack.approxSizeMb}`
                        : `${sceneCount} scenes · ~${pack.approxSizeMb}`}
                    {" · "}
                    {pack.preloaded
                      ? lang === "si"
                        ? "මූලිකව ඇතුළත්ය"
                        : lang === "zh"
                          ? "已预置"
                          : "Included"
                      : isDownloaded
                        ? lang === "si"
                          ? "බාගත කර ඇත"
                          : lang === "zh"
                            ? "已下载"
                            : "Downloaded"
                        : lang === "si"
                          ? "බාගත කළ හැක"
                          : lang === "zh"
                            ? "可下载"
                            : "Available to download"}
                  </p>

                  {isDownloading && (
                    <div className="mt-2 w-full max-w-xs h-1.5 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
                      <div
                        className="h-full bg-[#8C4A1C] dark:bg-amber-300 transition-[width] duration-150"
                        style={{ width: `${downloadProgress}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="shrink-0 self-end sm:self-center">
                  {isDownloading ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-200 tabular-nums whitespace-nowrap">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{downloadProgress}%</span>
                    </span>
                  ) : isDownloaded ? (
                    <button
                      type="button"
                      onClick={() => onSelectPack(pack.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C] ${
                        isActive
                          ? "bg-[#8C4A1C] text-white dark:bg-amber-300 dark:text-stone-950"
                          : "bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-200/90 dark:text-stone-950 dark:hover:bg-amber-200"
                      }`}
                    >
                      {isActive && <Check className="w-3.5 h-3.5" />}
                      <span>
                        {isActive
                          ? lang === "si"
                            ? "වැඩසටහනේ පවතී"
                            : lang === "zh"
                              ? "已选用"
                              : "Selected"
                          : lang === "si"
                            ? "පෙන්වන්න"
                            : lang === "zh"
                              ? "打开"
                              : "Open"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={anotherDownloading}
                      onClick={() => onDownloadPack(pack.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-[#8C4A1C]/40 dark:border-amber-300/40 bg-[#8C4A1C]/10 dark:bg-amber-300/15 text-[#8C4A1C] dark:text-amber-200 hover:bg-[#8C4A1C] hover:text-white dark:hover:bg-amber-300 dark:hover:text-stone-950 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A1C]"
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
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
