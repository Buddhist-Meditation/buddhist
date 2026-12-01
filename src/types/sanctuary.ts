export type Language = "si" | "en" | "zh";
export type TimeTheme = "day" | "night";

export type DiscourseCategoryId =
  | "beth-upton"
  | "nauyane-ariyadhamma"
  | "pa-auk-sayadaw";

export interface LampGlowPoint {
  xPct: number;
  yPct: number;
  radius?: number;
}

export interface WaterZone {
  xMinPct: number;
  xMaxPct: number;
  yMinPct: number;
  yMaxPct: number;
  hasStream?: boolean;
  streamXPct?: number;
  streamTopPct?: number;
  streamBottomPct?: number;
}

export interface SanctuaryScene {
  id: string;
  nameSi: string;
  subtitleSi: string;
  nameEn: string;
  subtitleEn: string;
  nameZh: string;
  subtitleZh: string;
  imageSrc: string;
  focalPoint: { xPct: number; yPct: number };
  hasBirds: boolean;
  hasLeaves: boolean;
  skyMaxYPct: number;
  waterZone?: WaterZone;
  lampGlows?: LampGlowPoint[];
}

export interface DiscourseCategory {
  id: DiscourseCategoryId;
  tabLabelSi: string;
  tabLabelEn: string;
  tabLabelZh: string;
  titleSi: string;
  titleEn: string;
  titleZh: string;
  sourceSi: string;
  sourceEn: string;
  sourceZh: string;
}

export interface Discourse {
  id: string;
  categoryId: DiscourseCategoryId;
  number: string;
  titleSi: string;
  titleEn: string;
  titleZh?: string;
  audioSrc?: string;
  audioSrcEn?: string;
  audioSrcSi?: string;
  audioSrcZh?: string;
  paragraphsSi: string[];
  paragraphsEn?: string[];
  paragraphsZh?: string[];
}

export function getDiscourseAudio(discourse: Discourse, lang: Language): string | undefined {
  if (lang === "si") {
    if (discourse.audioSrcSi) return discourse.audioSrcSi;
    if (discourse.categoryId === "pa-auk-sayadaw") return undefined;
    return discourse.audioSrc;
  }
  if (lang === "en") {
    return discourse.audioSrcEn;
  }
  if (lang === "zh") {
    return discourse.audioSrcZh;
  }
  return undefined;
}

export function hasDiscourseAudio(discourse: Discourse, lang: Language): boolean {
  return Boolean(getDiscourseAudio(discourse, lang));
}

export type ThemePackId =
  | "aranya"
  | "anuradhapura"
  | "polonnaruwa"
  | "mihintale"
  | "dambadiva";

export type ActivePanel =
  | "none"
  | "themes"
  | "discourses"
  | "meditation"
  | "reader"
  | "soundscape";

export type SoundChannelId =
  | "breeze"
  | "drizzle"
  | "stream"
  | "birds"
  | "crickets"
  | "bell"
  | "chimes";

export type SoundLevels = Record<SoundChannelId, number>;

export type MeditationDurationMinutes = 5 | 10 | 15 | 20 | 30 | 60;

export type MeditationGroupTone =
  | "sage"
  | "amber"
  | "stone"
  | "terracotta"
  | "indigo";

export interface KasinaVisual {
  fill: string;
  ring: string;
  glow: string;
  tintClass: string;
}

export interface MeditationItem {
  id: string;
  titleSi: string;
  titleEn: string;
  titleZh: string;
  paliTerm: string;
  subtitleSi: string;
  subtitleEn: string;
  subtitleZh: string;
  tone?: MeditationGroupTone;
  kasinaVisual?: KasinaVisual;
}

export interface MeditationSubgroup {
  id: string;
  titleSi: string;
  titleEn: string;
  titleZh: string;
  items: MeditationItem[];
}

export interface MeditationGroup {
  id: string;
  tone: MeditationGroupTone;
  titleSi: string;
  titleEn: string;
  titleZh: string;
  subtitleSi: string;
  subtitleEn: string;
  subtitleZh: string;
  singleItem?: MeditationItem;
  items?: MeditationItem[];
  subgroups?: MeditationSubgroup[];
}

export type MeditationTimerStatus = "idle" | "running" | "paused" | "completed";

