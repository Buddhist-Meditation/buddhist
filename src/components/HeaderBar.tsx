import { AudioLines, ChevronDown, Moon, Sun } from "lucide-react";
import React from "react";
import type { Language, ThemePackId, TimeTheme } from "../types/sanctuary";

interface Props {
  lang: Language;
  theme: TimeTheme;
  themePack: ThemePackId;
  isAmbientPlaying: boolean;
  onChangeLang: (lang: Language) => void;
  onChangeTheme: (theme: TimeTheme) => void;
  onOpenThemePacks: () => void;
  onOpenSoundscape: () => void;
}

export const HeaderBar: React.FC<Props> = ({
  lang,
  theme,
  themePack,
  isAmbientPlaying,
  onChangeLang,
  onChangeTheme,
  onOpenThemePacks,
  onOpenSoundscape,
}) => {
  const appName =
    themePack === "dambadiva"
      ? lang === "si"
        ? "දඹදිව වන්දනාව"
        : lang === "zh"
          ? "印度圣地巡礼"
          : "Dambadiva Pilgrimage"
      : themePack === "mihintale"
        ? lang === "si"
          ? "මිහින්තලය"
          : lang === "zh"
            ? "米欣塔莱圣山"
            : "Mihintale"
        : themePack === "polonnaruwa"
          ? lang === "si"
            ? "පොළොන්නරුව"
            : lang === "zh"
              ? "波隆纳鲁瓦古城"
              : "Polonnaruwa"
          : themePack === "anuradhapura"
            ? lang === "si"
              ? "අනුරාධපුරය"
              : lang === "zh"
                ? "阿努拉德普勒圣城"
                : "Anuradhapura"
            : lang === "si"
              ? "ආරණ්‍ය සේනාසනය"
              : lang === "zh"
                ? "阿兰若禅林"
                : "Forest Monastery";

  const appSubtitle =
    themePack === "dambadiva"
      ? lang === "si"
        ? "සතර මහා පූජනීය සිද්ධස්ථාන"
        : lang === "zh"
          ? "四大圣地禅修境界"
          : "The Four Sacred Buddhist Sites"
      : themePack === "mihintale"
        ? lang === "si"
          ? "මිස්සක පව්ව හා ආරාධනා ගල"
          : lang === "zh"
            ? "斯里兰卡上座部佛教发源圣地"
            : "Cradle of Sri Lankan Buddhism"
        : themePack === "polonnaruwa"
          ? lang === "si"
            ? "පොළොන්නරු පූජනීය නගරය"
            : lang === "zh"
              ? "波隆纳鲁瓦古圣迹"
              : "Ancient Polonnaruwa Heritage"
          : themePack === "anuradhapura"
            ? lang === "si"
              ? "පූජනීය සිද්ධස්ථාන භාවනාව"
              : lang === "zh"
                ? "圣城古刹静观"
                : "Sacred City Meditation"
            : lang === "si"
              ? "වනගත භාවනා සේනාසනය"
              : lang === "zh"
                ? "林间禅修圣境"
                : "Forest Meditation Sanctuary";

  return (
    <header className="relative z-30 flex items-start justify-between gap-3 sm:gap-4 pt-[max(0.875rem,env(safe-area-inset-top))] sm:pt-[max(1.25rem,env(safe-area-inset-top))] pl-[max(1rem,env(safe-area-inset-left))] sm:pl-[max(1.75rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:pr-[max(1.75rem,env(safe-area-inset-right))] pb-2 pointer-events-none">
      {/* Left: Clickable Title & Subtitle to open Theme Packs selector & downloader */}
      <div className="min-w-0 flex-1 pointer-events-auto">
        <button
          type="button"
          onClick={onOpenThemePacks}
          className="group text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 rounded-lg p-1 -m-1 transition-transform active:scale-[0.98]"
          title={
            lang === "si"
              ? "තීම් පැක් තේරීමට හෝ බාගත කිරීමට ක්ලික් කරන්න"
              : lang === "zh"
                ? "点击选择或下载禅境主题包"
                : "Click to choose or download theme packs"
          }
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <h1 className="font-display text-lg sm:text-2xl font-medium tracking-tight text-stone-50 drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)] truncate group-hover:text-amber-200 transition-colors">
              {appName}
            </h1>
            <ChevronDown className="w-4 h-4 text-stone-200/80 group-hover:text-amber-200 transition-colors shrink-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]" />
          </div>
          <p className="text-[11px] sm:text-xs text-stone-200/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] truncate mt-0.5">
            {appSubtitle}
          </p>
        </button>
      </div>

      {/* Right: Compact, subtle Language & Day/Night switches */}
      <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
        <div
          role="group"
          aria-label={lang === "si" ? "භාෂාව" : lang === "zh" ? "语言" : "Language"}
          className="flex items-center p-0.5 bg-stone-950/35 backdrop-blur-md border border-white/15 rounded-md"
        >
          <button
            type="button"
            onClick={() => onChangeLang("si")}
            className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${
              lang === "si"
                ? "bg-white/90 text-stone-900"
                : "text-stone-100/80 hover:text-white"
            }`}
          >
            සිං
          </button>
          <button
            type="button"
            onClick={() => onChangeLang("en")}
            className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${
              lang === "en"
                ? "bg-white/90 text-stone-900"
                : "text-stone-100/80 hover:text-white"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onChangeLang("zh")}
            className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${
              lang === "zh"
                ? "bg-white/90 text-stone-900"
                : "text-stone-100/80 hover:text-white"
            }`}
          >
            中文
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSoundscape}
          aria-label={
            lang === "si"
              ? "පරිසර ශබ්ද සැකසුම"
              : lang === "zh"
                ? "环境音调节"
                : "Ambient Soundscape Mixer"
          }
          title={
            lang === "si"
              ? "පරිසර ශබ්ද සැකසුම"
              : lang === "zh"
                ? "环境音调节"
                : "Ambient Soundscape Mixer"
          }
          className={`flex items-center justify-center p-2 backdrop-blur-md border rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${
            isAmbientPlaying
              ? "bg-amber-950/55 border-amber-300/60 text-amber-200 hover:bg-amber-900/60"
              : "bg-stone-950/35 border-white/15 text-stone-100 hover:bg-stone-900/50"
          }`}
        >
          <AudioLines className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onChangeTheme(theme === "day" ? "night" : "day")}
          aria-label={
            theme === "day"
              ? lang === "si"
                ? "රාත්‍රියට මාරු වන්න"
                : lang === "zh"
                  ? "切换至夜晚"
                  : "Switch to Night"
              : lang === "si"
                ? "දහවලට මාරු වන්න"
                : lang === "zh"
                  ? "切换至白昼"
                  : "Switch to Day"
          }
          title={
            theme === "day"
              ? lang === "si"
                ? "රාත්‍රිය"
                : lang === "zh"
                  ? "夜晚"
                  : "Night"
              : lang === "si"
                ? "දහවල"
                : lang === "zh"
                  ? "白昼"
                  : "Day"
          }
          className="flex items-center justify-center p-2 bg-stone-950/35 backdrop-blur-md border border-white/15 rounded-md text-stone-100 hover:bg-stone-900/50 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300"
        >
          {theme === "day" ? (
            <Sun className="w-3.5 h-3.5 text-amber-300" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-amber-200" />
          )}
        </button>
      </div>
    </header>
  );
};
