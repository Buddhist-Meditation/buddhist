import type {
  Discourse,
  Language,
  SanctuaryScene,
  ThemePackId,
} from "../types/sanctuary";
import { getDiscourseAudio } from "../types/sanctuary";
import { assetUrl } from "./assetUrl";

export interface ThemePackMeta {
  id: ThemePackId;
  nameSi: string;
  nameEn: string;
  nameZh: string;
  subtitleSi: string;
  subtitleEn: string;
  subtitleZh: string;
  preloaded: boolean;
  approxSizeMb: string;
}

export const THEME_PACKS: ThemePackMeta[] = [
  {
    id: "aranya",
    nameSi: "ආරණ්‍ය සේනාසනය",
    nameEn: "Forest Monastery",
    nameZh: "阿兰若禅林",
    subtitleSi: "ගල් ගුහාව, ආරණ්‍ය විහාරය, පොකුණ හා සක්මන් මළුව",
    subtitleEn: "Rock cave, forest vihara, lotus pond & walking path",
    subtitleZh: "石窟、林间禅堂、莲池与经行道",
    preloaded: true,
    approxSizeMb: "2.1 MB",
  },
  {
    id: "anuradhapura",
    nameSi: "අනුරාධපුරය",
    nameEn: "Anuradhapura",
    nameZh: "阿努拉德普勒圣城",
    subtitleSi: "රුවන්වැලි මහා සෑය, ශ්‍රී මහා බෝධිය, සමාධි පිළිමය හා තුපාරාමය",
    subtitleEn: "Ruwanweli Maha Seya, Jaya Sri Maha Bodhi, Samadhi & Thuparamaya",
    subtitleZh: "鲁万韦利大塔、圣菩提树、禅定佛像与图帕拉玛佛塔",
    preloaded: false,
    approxSizeMb: "1.6 MB",
  },
  {
    id: "polonnaruwa",
    nameSi: "පොළොන්නරුව",
    nameEn: "Polonnaruwa",
    nameZh: "波隆纳鲁瓦古城",
    subtitleSi: "ගල් විහාරය, ලංකාතිලකය, වටදාගෙය හා රංකොත් වෙහෙර",
    subtitleEn: "Gal Viharaya, Lankatilaka, Vatadage & Rankoth Vehera",
    subtitleZh: "伽尔石窟寺、兰卡蒂拉卡寺、圆塔寺与兰科特大塔",
    preloaded: false,
    approxSizeMb: "1.5 MB",
  },
  {
    id: "mihintale",
    nameSi: "මිහින්තලය",
    nameEn: "Mihintale",
    nameZh: "米欣塔莱圣山",
    subtitleSi: "පියගැට පෙළ, ආරාධනා ගල, මහා සෑය හා කළුදිය පොකුණ",
    subtitleEn: "Grand Staircase, Aradhana Gala, Maha Seya & Kaludiya Pokuna",
    subtitleZh: "大石阶、请法石、山顶大塔与黑水池禅林",
    preloaded: false,
    approxSizeMb: "1.5 MB",
  },
  {
    id: "dambadiva",
    nameSi: "දඹදිව වන්දනාව",
    nameEn: "Dambadiva Pilgrimage",
    nameZh: "印度圣地巡礼",
    subtitleSi: "ලුම්බිණිය, බුද්ධ ගයාව, බරණැස ඉසිපතනය හා කුසිනාරා නුවර",
    subtitleEn: "Lumbini, Bodh Gaya, Sarnath & Kushinagar sacred sites",
    subtitleZh: "蓝毗尼、菩提伽耶、鹿野苑与拘尸那揭罗圣地",
    preloaded: false,
    approxSizeMb: "2.4 MB",
  },
];

export const PRELOADED_DISCOURSE_IDS_SI = new Set<string>([
  "1.1", // Beth Upton #1
  "na-mp3-1", // Ven. Nauyane Ariyadhamma Thero #1
  "pa-3.1", // Ven. Pa-Auk Sayadaw #1
]);

export const PRELOADED_DISCOURSE_IDS_EN = new Set<string>([
  "1.1", // Beth Upton #1
  "na-mp3-1", // Ven. Nauyane Ariyadhamma Thero #1
  "pa-3.1", // Ven. Pa-Auk Sayadaw #1
]);

export const PRELOADED_DISCOURSE_IDS_ZH = new Set<string>([
  "1.1", // Beth Upton #1
  "na-mp3-1", // Ven. Nauyane Ariyadhamma Thero #1
  "pa-3.1", // Ven. Pa-Auk Sayadaw #1
]);

export function getPreloadedDiscourseIds(lang: Language = "si"): Set<string> {
  if (lang === "en") return PRELOADED_DISCOURSE_IDS_EN;
  if (lang === "zh") return PRELOADED_DISCOURSE_IDS_ZH;
  return PRELOADED_DISCOURSE_IDS_SI;
}

export const PRELOADED_DISCOURSE_IDS = PRELOADED_DISCOURSE_IDS_SI;

const MEDIA_CACHE_NAME = "aranya-sanctuary-media-v1";
const PACKS_STORAGE_KEY = "sanctuary-downloaded-packs-v1";
const DISCOURSES_STORAGE_KEY_PREFIX = "sanctuary-downloaded-discourses-v3";

const resolvedBlobUrls = new Map<string, string>();

export function loadDownloadedPacks(): ThemePackId[] {
  const base: ThemePackId[] = ["aranya"];
  try {
    const raw = localStorage.getItem(PACKS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return base;
    const validIds = new Set<ThemePackId>([
      "aranya",
      "anuradhapura",
      "polonnaruwa",
      "mihintale",
      "dambadiva",
    ]);
    const set = new Set<ThemePackId>(base);
    for (const item of parsed) {
      if (typeof item === "string" && validIds.has(item as ThemePackId)) {
        set.add(item as ThemePackId);
      }
    }
    return Array.from(set);
  } catch {
    return base;
  }
}

export function saveDownloadedPacks(packs: ThemePackId[]): void {
  try {
    const unique = Array.from(new Set<ThemePackId>(["aranya", ...packs]));
    localStorage.setItem(PACKS_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // ignore storage errors
  }
}

export function loadDownloadedDiscourseIds(lang: Language = "si"): string[] {
  const baseSet = getPreloadedDiscourseIds(lang);
  const base = Array.from(baseSet);
  try {
    const raw = localStorage.getItem(`${DISCOURSES_STORAGE_KEY_PREFIX}_${lang}`);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return base;
    const set = new Set<string>(base);
    for (const item of parsed) {
      if (typeof item === "string" && item.trim()) {
        set.add(item);
      }
    }
    return Array.from(set);
  } catch {
    return base;
  }
}

export function saveDownloadedDiscourseIds(
  ids: string[],
  lang: Language = "si"
): void {
  const baseSet = getPreloadedDiscourseIds(lang);
  try {
    const unique = Array.from(
      new Set<string>([...baseSet, ...ids])
    );
    localStorage.setItem(
      `${DISCOURSES_STORAGE_KEY_PREFIX}_${lang}`,
      JSON.stringify(unique)
    );
  } catch {
    // ignore storage errors
  }
}

async function cacheFetchResponse(
  resolvedUrl: string,
  onByteProgress?: (pct: number) => void
): Promise<Response> {
  const res = await fetch(resolvedUrl, { cache: "default" });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  let finalResponse: Response = res;

  if (onByteProgress && res.body) {
    const total = Number(res.headers.get("Content-Length") || 0);
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        if (total > 0) {
          onByteProgress(Math.min(99, Math.round((received / total) * 100)));
        }
      }
    }

    const combined = new Uint8Array(received);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const headers = new Headers(res.headers);
    finalResponse = new Response(combined, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
    onByteProgress(100);
  }

  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(MEDIA_CACHE_NAME);
      await cache.put(resolvedUrl, finalResponse.clone());
    } catch {
      // Cache API may be unavailable in restricted contexts; non-fatal
    }
  }

  return finalResponse;
}

export async function resolveCachedMediaUrl(rawPath: string): Promise<string> {
  const url = assetUrl(rawPath);
  const memoized = resolvedBlobUrls.get(url);
  if (memoized) return memoized;

  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(MEDIA_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) {
        const blob = await cached.blob();
        const blobUrl = URL.createObjectURL(blob);
        resolvedBlobUrls.set(url, blobUrl);
        return blobUrl;
      }
    } catch {
      // Fallback cleanly to URL
    }
  }

  return url;
}

export async function downloadThemePackMedia(
  scenes: SanctuaryScene[],
  onProgress: (pct: number) => void
): Promise<void> {
  const uniquePaths = Array.from(new Set(scenes.map((s) => s.imageSrc)));
  if (uniquePaths.length === 0) {
    onProgress(100);
    return;
  }

  let completed = 0;
  onProgress(4);

  for (const rawPath of uniquePaths) {
    const resolved = assetUrl(rawPath);
    let alreadyCached = false;

    if (typeof caches !== "undefined") {
      try {
        const cache = await caches.open(MEDIA_CACHE_NAME);
        const match = await cache.match(resolved);
        if (match) alreadyCached = true;
      } catch {
        // ignore
      }
    }

    if (!alreadyCached) {
      await cacheFetchResponse(resolved);
    }

    completed += 1;
    onProgress(Math.round((completed / uniquePaths.length) * 100));
  }
}

export async function downloadDiscourseMedia(
  discourse: Discourse,
  onProgress: (pct: number) => void,
  lang: Language = "si"
): Promise<void> {
  const audioSrc = getDiscourseAudio(discourse, lang);
  const audioPaths = audioSrc ? [audioSrc] : [];
  const uniquePaths = Array.from(new Set(audioPaths));

  if (uniquePaths.length === 0) {
    // Text-only discourse: brief smooth visual confirmation + store text in Cache API for offline parity
    onProgress(45);
    if (typeof caches !== "undefined") {
      try {
        const cache = await caches.open(MEDIA_CACHE_NAME);
        const key = assetUrl(
          `/offline-discourses/${encodeURIComponent(discourse.id)}-${lang}.json`
        );
        await cache.put(
          key,
          new Response(JSON.stringify(discourse), {
            headers: { "Content-Type": "application/json" },
          })
        );
      } catch {
        // ignore
      }
    }
    await new Promise((r) => window.setTimeout(r, 180));
    onProgress(100);
    return;
  }

  let completed = 0;
  for (const rawPath of uniquePaths) {
    const resolved = assetUrl(rawPath);
    let alreadyCached = false;

    if (typeof caches !== "undefined") {
      try {
        const cache = await caches.open(MEDIA_CACHE_NAME);
        const match = await cache.match(resolved);
        if (match) alreadyCached = true;
      } catch {
        // ignore
      }
    }

    if (!alreadyCached) {
      await cacheFetchResponse(resolved, (subPct) => {
        const totalPct = Math.round(
          ((completed + subPct / 100) / uniquePaths.length) * 100
        );
        onProgress(Math.max(5, Math.min(99, totalPct)));
      });
    }

    completed += 1;
    onProgress(Math.round((completed / uniquePaths.length) * 100));
  }
}
