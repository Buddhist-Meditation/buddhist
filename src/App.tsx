import { useCallback, useEffect, useMemo, useState } from "react";
import { BottomBar } from "./components/BottomBar";
import { DiscoursePanel } from "./components/DiscoursePanel";
import { HeaderBar } from "./components/HeaderBar";
import { MeditationPanel } from "./components/MeditationPanel";
import { ReaderModal } from "./components/ReaderModal";
import { SanctuaryStage } from "./components/SanctuaryStage";
import { SoundscapePanel } from "./components/SoundscapePanel";
import { ThemePackModal } from "./components/ThemePackModal";
import {
  ANURADHAPURA_DAY_SCENES,
  ANURADHAPURA_NIGHT_SCENES,
  DAMBADIVA_DAY_SCENES,
  DAMBADIVA_NIGHT_SCENES,
  DAY_SCENES,
  MIHINTALE_DAY_SCENES,
  MIHINTALE_NIGHT_SCENES,
  NIGHT_SCENES,
  POLONNARUWA_DAY_SCENES,
  POLONNARUWA_NIGHT_SCENES,
} from "./data/scenes";
import { useAmbientSoundscape } from "./hooks/useAmbientSoundscape";
import { useMeditationTimer } from "./hooks/useMeditationTimer";
import { useMonkSpeechPlayer } from "./hooks/useMonkSpeechPlayer";
import type {
  ActivePanel,
  Discourse,
  Language,
  SanctuaryScene,
  ThemePackId,
  TimeTheme,
} from "./types/sanctuary";
import {
  downloadDiscourseMedia,
  downloadThemePackMedia,
  loadDownloadedDiscourseIds,
  loadDownloadedPacks,
  saveDownloadedDiscourseIds,
  saveDownloadedPacks,
} from "./utils/mediaDownloads";

function getAllScenesForPack(packId: ThemePackId): SanctuaryScene[] {
  switch (packId) {
    case "anuradhapura":
      return [...ANURADHAPURA_DAY_SCENES, ...ANURADHAPURA_NIGHT_SCENES];
    case "polonnaruwa":
      return [...POLONNARUWA_DAY_SCENES, ...POLONNARUWA_NIGHT_SCENES];
    case "mihintale":
      return [...MIHINTALE_DAY_SCENES, ...MIHINTALE_NIGHT_SCENES];
    case "dambadiva":
      return [...DAMBADIVA_DAY_SCENES, ...DAMBADIVA_NIGHT_SCENES];
    case "aranya":
    default:
      return [...DAY_SCENES, ...NIGHT_SCENES];
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>("si");
  const [theme, setTheme] = useState<TimeTheme>("day");
  const [themePack, setThemePack] = useState<ThemePackId>("aranya");
  const [sceneIndex, setSceneIndex] = useState(0);
  const [activePanel, setActivePanel] = useState<ActivePanel>("none");
  const [readingDiscourse, setReadingDiscourse] = useState<Discourse | null>(
    null
  );

  // Persistent downloaded theme packs (initially only "aranya")
  const [downloadedPacksList, setDownloadedPacksList] = useState<ThemePackId[]>(
    () => loadDownloadedPacks()
  );
  const downloadedPacks = useMemo(
    () => new Set<ThemePackId>(downloadedPacksList),
    [downloadedPacksList]
  );
  const [downloadingPackId, setDownloadingPackId] =
    useState<ThemePackId | null>(null);
  const [packProgress, setPackProgress] = useState(0);
  const [packDownloadError, setPackDownloadError] = useState<string | null>(
    null
  );

  // Persistent downloaded discourses (per-language preloaded defaults + downloads)
  const [downloadedDiscourseListSi, setDownloadedDiscourseListSi] = useState<
    string[]
  >(() => loadDownloadedDiscourseIds("si"));
  const [downloadedDiscourseListEn, setDownloadedDiscourseListEn] = useState<
    string[]
  >(() => loadDownloadedDiscourseIds("en"));
  const [downloadedDiscourseListZh, setDownloadedDiscourseListZh] = useState<
    string[]
  >(() => loadDownloadedDiscourseIds("zh"));

  const downloadedDiscourseIds = useMemo(() => {
    const list =
      lang === "si"
        ? downloadedDiscourseListSi
        : lang === "zh"
          ? downloadedDiscourseListZh
          : downloadedDiscourseListEn;
    return new Set<string>(list);
  }, [lang, downloadedDiscourseListSi, downloadedDiscourseListEn, downloadedDiscourseListZh]);
  const [downloadingDiscourseId, setDownloadingDiscourseId] = useState<
    string | null
  >(null);
  const [discourseProgress, setDiscourseProgress] = useState(0);
  const [discourseDownloadError, setDiscourseDownloadError] = useState<
    string | null
  >(null);

  const player = useMonkSpeechPlayer(downloadedDiscourseIds);
  const soundscape = useAmbientSoundscape();
  const meditationTimer = useMeditationTimer();

  const scenes = useMemo(() => {
    if (themePack === "dambadiva") {
      return theme === "day"
        ? DAMBADIVA_DAY_SCENES
        : DAMBADIVA_NIGHT_SCENES;
    }
    if (themePack === "mihintale") {
      return theme === "day"
        ? MIHINTALE_DAY_SCENES
        : MIHINTALE_NIGHT_SCENES;
    }
    if (themePack === "polonnaruwa") {
      return theme === "day"
        ? POLONNARUWA_DAY_SCENES
        : POLONNARUWA_NIGHT_SCENES;
    }
    if (themePack === "anuradhapura") {
      return theme === "day"
        ? ANURADHAPURA_DAY_SCENES
        : ANURADHAPURA_NIGHT_SCENES;
    }
    return theme === "day" ? DAY_SCENES : NIGHT_SCENES;
  }, [themePack, theme]);

  const sceneCountByPack = useMemo<Record<ThemePackId, number>>(
    () => ({
      aranya: DAY_SCENES.length + NIGHT_SCENES.length,
      anuradhapura:
        ANURADHAPURA_DAY_SCENES.length + ANURADHAPURA_NIGHT_SCENES.length,
      polonnaruwa:
        POLONNARUWA_DAY_SCENES.length + POLONNARUWA_NIGHT_SCENES.length,
      mihintale: MIHINTALE_DAY_SCENES.length + MIHINTALE_NIGHT_SCENES.length,
      dambadiva: DAMBADIVA_DAY_SCENES.length + DAMBADIVA_NIGHT_SCENES.length,
    }),
    []
  );

  const safeSceneIndex = sceneIndex % scenes.length;
  const currentScene = scenes[safeSceneIndex];

  const preloadScenes = useMemo(() => {
    const nextScene = scenes[(safeSceneIndex + 1) % scenes.length];
    const prevScene = scenes[(safeSceneIndex - 1 + scenes.length) % scenes.length];
    const altCollection =
      themePack === "dambadiva"
        ? theme === "day"
          ? DAMBADIVA_NIGHT_SCENES
          : DAMBADIVA_DAY_SCENES
        : themePack === "mihintale"
          ? theme === "day"
            ? MIHINTALE_NIGHT_SCENES
            : MIHINTALE_DAY_SCENES
          : themePack === "polonnaruwa"
            ? theme === "day"
              ? POLONNARUWA_NIGHT_SCENES
              : POLONNARUWA_DAY_SCENES
            : themePack === "anuradhapura"
              ? theme === "day"
                ? ANURADHAPURA_NIGHT_SCENES
                : ANURADHAPURA_DAY_SCENES
              : theme === "day"
                ? NIGHT_SCENES
                : DAY_SCENES;
    return [nextScene, prevScene, altCollection[0]].filter(Boolean);
  }, [scenes, safeSceneIndex, themePack, theme]);

  const sceneLocationLabel = useMemo(() => {
    if (themePack === "aranya") return null;
    const raw =
      lang === "si"
        ? currentScene.nameSi
        : lang === "zh"
          ? currentScene.nameZh
          : currentScene.nameEn;
    return raw
      .replace(/\s*(?:—|-)\s*(?:රාත්‍රිය|Night|夜晚)\s*$/i, "")
      .replace(/\s*[（(](?:රාත්‍රිය|Night|夜晚)[)）]\s*$/i, "")
      .trim();
  }, [themePack, lang, currentScene.nameSi, currentScene.nameEn, currentScene.nameZh]);

  // Sync Tailwind .dark class on <html> and <html lang>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "night") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.lang = lang === "zh" ? "zh-CN" : lang;
  }, [theme, lang]);

  // Reset scene index safely when switching between Day and Night scene collections
  const handleChangeTheme = useCallback((nextTheme: TimeTheme) => {
    setTheme(nextTheme);
    setSceneIndex(0);
  }, []);

  const handleSelectPack = useCallback((packId: ThemePackId) => {
    setThemePack(packId);
    setSceneIndex(0);
    setActivePanel("none");
  }, []);

  const handleDownloadPack = useCallback(
    async (packId: ThemePackId) => {
      if (downloadingPackId !== null) return;
      setDownloadingPackId(packId);
      setPackProgress(0);
      setPackDownloadError(null);

      try {
        const packScenes = getAllScenesForPack(packId);
        await downloadThemePackMedia(packScenes, setPackProgress);
        setDownloadedPacksList((prev) => {
          const next = Array.from(new Set<ThemePackId>([...prev, packId]));
          saveDownloadedPacks(next);
          return next;
        });
        setThemePack(packId);
        setSceneIndex(0);
        setActivePanel("none");
      } catch {
        setPackDownloadError(
          lang === "si"
            ? "තීම් පැක් එක බාගත කිරීමේදී දෝෂයක් ඇති විය. කරුණාකර නැවත උත්සාහ කරන්න."
            : lang === "zh"
              ? "下载主题包时出错，请检查网络连接后重试。"
              : "Could not download theme pack. Please check your connection and retry."
        );
      } finally {
        setDownloadingPackId(null);
      }
    },
    [downloadingPackId, lang]
  );

  // Gently cycle through the active Day or Night watercolor meditation scenes
  useEffect(() => {
    if (activePanel !== "none") return;
    const timer = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % scenes.length);
    }, 28000);
    return () => window.clearInterval(timer);
  }, [activePanel, scenes.length]);

  const handlePrevScene = useCallback(() => {
    setSceneIndex((prev) => (prev - 1 + scenes.length) % scenes.length);
  }, [scenes.length]);

  const handleNextScene = useCallback(() => {
    setSceneIndex((prev) => (prev + 1) % scenes.length);
  }, [scenes.length]);

  const handlePlayTopic = useCallback(
    (discourse: Discourse, speechLang?: Language) => {
      setActivePanel("none");
      setReadingDiscourse(null);
      player.playDiscourse(discourse, speechLang ?? lang);
    },
    [lang, player]
  );

  const handleReadTopic = useCallback((discourse: Discourse) => {
    setReadingDiscourse(discourse);
    setActivePanel("reader");
  }, []);

  const handleDownloadTopic = useCallback(
    async (discourse: Discourse, autoPlay = false) => {
      if (downloadingDiscourseId !== null) return;
      setDownloadingDiscourseId(discourse.id);
      setDiscourseProgress(0);
      setDiscourseDownloadError(null);

      try {
        await downloadDiscourseMedia(discourse, setDiscourseProgress, lang);
        if (lang === "si") {
          setDownloadedDiscourseListSi((prev) => {
            const next = Array.from(new Set<string>([...prev, discourse.id]));
            saveDownloadedDiscourseIds(next, "si");
            return next;
          });
        } else if (lang === "zh") {
          setDownloadedDiscourseListZh((prev) => {
            const next = Array.from(new Set<string>([...prev, discourse.id]));
            saveDownloadedDiscourseIds(next, "zh");
            return next;
          });
        } else {
          setDownloadedDiscourseListEn((prev) => {
            const next = Array.from(new Set<string>([...prev, discourse.id]));
            saveDownloadedDiscourseIds(next, "en");
            return next;
          });
        }
        if (autoPlay) {
          setActivePanel("none");
          setReadingDiscourse(null);
          player.playDiscourse(discourse, lang);
        }
      } catch {
        setDiscourseDownloadError(
          lang === "si"
            ? "ධර්ම දේශනාව බාගත කිරීමට නොහැකි විය. නැවත උත්සාහ කරන්න."
            : lang === "zh"
              ? "无法下载此开示，请稍后重试。"
              : "Unable to download discourse. Please try again."
        );
      } finally {
        setDownloadingDiscourseId(null);
      }
    },
    [downloadingDiscourseId, lang, player]
  );

  return (
    <div className="relative w-full h-dvh min-h-[100dvh] overflow-hidden flex flex-col justify-between bg-[#f6f2ea] dark:bg-[#0b0f16] transition-colors duration-1000 ease-in-out">
      {/* Full-viewport living watercolor sanctuary stage (tap left/right or swipe) */}
      <SanctuaryStage
        scene={currentScene}
        theme={theme}
        preloadScenes={preloadScenes}
        onPrevScene={handlePrevScene}
        onNextScene={handleNextScene}
      />

      {/* Top Bar: Clickable Title for Theme Pack picker + Sinhala/English & Sound & Day/Night */}
      <HeaderBar
        lang={lang}
        theme={theme}
        themePack={themePack}
        isAmbientPlaying={soundscape.hasActiveSound}
        onChangeLang={setLang}
        onChangeTheme={handleChangeTheme}
        onOpenThemePacks={() => {
          setPackDownloadError(null);
          setActivePanel("themes");
        }}
        onOpenSoundscape={() => setActivePanel("soundscape")}
      />

      {/* Quiet open center lets the watercolor meditation scene breathe */}
      <main className="flex-1 pointer-events-none" aria-hidden="true" />

      {/* Bottom Bar: ධර්මදේශනාව & භාවනාව buttons or active TTS player */}
      <BottomBar
        lang={lang}
        sceneLocationLabel={sceneLocationLabel}
        meditationTimer={meditationTimer}
        activeDiscourse={player.activeDiscourse}
        activeSpeechLang={player.activeLang}
        currentParagraphIndex={player.currentParagraphIndex}
        totalParagraphs={player.totalParagraphs}
        isDirectAudio={player.isDirectAudio}
        audioCurrentTime={player.audioCurrentTime}
        audioDuration={player.audioDuration}
        isPlaying={player.isPlaying}
        isLoading={player.isLoading}
        error={player.error}
        speed={player.speed}
        volume={player.volume}
        isMuted={player.isMuted}
        onOpenDiscourses={() => {
          setDiscourseDownloadError(null);
          setActivePanel("discourses");
        }}
        onOpenMeditation={() => setActivePanel("meditation")}
        onTogglePlayPause={player.togglePlayPause}
        onSeek={player.seekTo}
        onPrevDiscourse={player.prevDiscourse}
        onNextDiscourse={player.nextDiscourse}
        onChangeSpeed={player.setSpeed}
        onChangeVolume={player.setVolume}
        onToggleMute={player.toggleMute}
        onReadActive={handleReadTopic}
        onStop={player.stop}
        onRetry={player.retryCurrent}
      />

      {/* Theme Pack Selector & On-Demand Downloader */}
      <ThemePackModal
        isOpen={activePanel === "themes"}
        lang={lang}
        activePackId={themePack}
        downloadedPacks={downloadedPacks}
        downloadingPackId={downloadingPackId}
        downloadProgress={packProgress}
        downloadError={packDownloadError}
        sceneCountByPack={sceneCountByPack}
        onSelectPack={handleSelectPack}
        onDownloadPack={handleDownloadPack}
        onClose={() => setActivePanel("none")}
      />

      {/* Topics List Window for ධර්මදේශනාව */}
      <DiscoursePanel
        isOpen={activePanel === "discourses"}
        lang={lang}
        activeDiscourseId={player.activeDiscourse?.id ?? null}
        activeDiscourseCategoryId={player.activeDiscourse?.categoryId ?? null}
        isPlaying={player.isPlaying}
        downloadedDiscourseIds={downloadedDiscourseIds}
        downloadingDiscourseId={downloadingDiscourseId}
        downloadProgress={discourseProgress}
        downloadError={discourseDownloadError}
        onClose={() => setActivePanel("none")}
        onPlayTopic={handlePlayTopic}
        onReadTopic={handleReadTopic}
        onDownloadTopic={handleDownloadTopic}
      />

      {/* Collapsible Meditation Subjects & Duration Timer Window for භාවනාව */}
      <MeditationPanel
        isOpen={activePanel === "meditation"}
        lang={lang}
        timer={meditationTimer}
        onClose={() => setActivePanel("none")}
      />

      {/* Ambient Nature & Sanctuary Soundscape Mixer */}
      <SoundscapePanel
        isOpen={activePanel === "soundscape"}
        lang={lang}
        soundscape={soundscape}
        onClose={() => setActivePanel("none")}
      />

      {/* Serene Long-Form Reading Modal */}
      <ReaderModal
        discourse={activePanel === "reader" ? readingDiscourse : null}
        lang={lang}
        onClose={() => setActivePanel("none")}
        onBackToTopics={() => setActivePanel("discourses")}
        onPlay={handlePlayTopic}
      />
    </div>
  );
}
