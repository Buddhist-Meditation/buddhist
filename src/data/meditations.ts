import type {
  MeditationDurationMinutes,
  MeditationGroup,
} from "../types/sanctuary";

export interface MeditationDurationOption {
  minutes: MeditationDurationMinutes;
  labelSi: string;
  labelEn: string;
  labelZh: string;
}

export const MEDITATION_DURATIONS: MeditationDurationOption[] = [
  { minutes: 5, labelSi: "විනාඩි 5", labelEn: "5 min", labelZh: "5 分钟" },
  { minutes: 10, labelSi: "විනාඩි 10", labelEn: "10 min", labelZh: "10 分钟" },
  { minutes: 15, labelSi: "විනාඩි 15", labelEn: "15 min", labelZh: "15 分钟" },
  { minutes: 20, labelSi: "විනාඩි 20", labelEn: "20 min", labelZh: "20 分钟" },
  { minutes: 30, labelSi: "විනාඩි 30", labelEn: "30 min", labelZh: "30 分钟" },
  { minutes: 60, labelSi: "පැය 1", labelEn: "1 hour", labelZh: "1 小时" },
];

export const MEDITATION_GROUPS: MeditationGroup[] = [
  {
    id: "anapanasati",
    tone: "sage",
    titleSi: "ආනාපානසති භාවනාව",
    titleEn: "Mindfulness of Breathing",
    titleZh: "安般念 · 出入息念",
    subtitleSi: "නාසිකාග්‍රයෙහි හෝ උඩුතොල මත හුස්ම ස්පර්ශය සිහියෙන් දැනගැනීම",
    subtitleEn:
      "Ānāpānasati · Resting calm awareness on the touch of in-breath and out-breath",
    subtitleZh: "安般念 · 于鼻端或上唇触处静静觉知出入息",
    singleItem: {
      id: "anapanasati-breath",
      tone: "sage",
      titleSi: "ආනාපානසති භාවනාව",
      titleEn: "Ānāpānasati Meditation",
      titleZh: "安般念禅修",
      paliTerm: "Ānāpānasati",
      subtitleSi:
        "නාසිකාග්‍රයෙහි හෝ උඩුතොල මත හුස්ම ස්පර්ශය සිහියෙන් දැනගැනීම",
      subtitleEn:
        "Resting calm, unbroken awareness on the touch of in-breath and out-breath",
      subtitleZh: "于鼻端或上唇触处静静觉知入息与出息",
    },
  },
  {
    id: "caturarakkha",
    tone: "amber",
    titleSi: "චතුරාරක්ඛ භාවනා",
    titleEn: "Four Protective Meditations",
    titleZh: "四护卫禅修",
    subtitleSi: "බුද්ධානුස්සති, මෛත්‍රී, දෙතිස් කුණප සහ මරණානුස්සති",
    subtitleEn: "Caturārakkha · Four protective contemplations guarding the mind",
    subtitleZh: "佛随念、慈心观、三十二身分观与死随念",
    items: [
      {
        id: "buddhanussati",
        tone: "amber",
        titleSi: "බුද්ධානුස්සති භාවනාව",
        titleEn: "Recollection of the Buddha",
        titleZh: "佛随念禅修",
        paliTerm: "Buddhānussati",
        subtitleSi: "අරහං ආදී නව අරහාදී බුදුගුණ සැදැහැයෙන් සිහි කිරීම",
        subtitleEn:
          "Contemplating the nine supreme virtues of the Perfectly Enlightened One",
        subtitleZh: "以清净信心忆念世尊阿罗汉等九种功德",
      },
      {
        id: "metta",
        tone: "terracotta",
        titleSi: "මෛත්‍රී භාවනාව",
        titleEn: "Loving-Kindness Meditation",
        titleZh: "慈心禅修",
        paliTerm: "Mettā Bhāvanā",
        subtitleSi:
          "සියලු සත්ත්වයන් වෙත නිවන් සුව හා නිරෝගී සුව පැතීම",
        subtitleEn:
          "Radiating boundless goodwill and friendliness to oneself and all beings",
        subtitleZh: "向自己与一切有情散播无量慈爱与祝愿",
      },
      {
        id: "detis-kunapa",
        tone: "stone",
        titleSi: "දෙතිස් කුණප භාවනාව",
        titleEn: "Contemplation of the 32 Body Parts",
        titleZh: "三十二身分观",
        paliTerm: "Dvattiṃsākāra",
        subtitleSi:
          "කේසා ලෝමා ආදී කයෙහි කොටස් තිස් දෙක යථා ස්වභාවයෙන් බැලීම",
        subtitleEn:
          "Observing the thirty-two parts of the body to see its true uncontrived nature",
        subtitleZh: "依序观照发、毛、爪、齿等三十二身分之实相",
      },
      {
        id: "marananussati",
        tone: "indigo",
        titleSi: "මරණානුස්සති භාවනාව",
        titleEn: "Mindfulness of Death",
        titleZh: "死随念禅修",
        paliTerm: "Maraṇānussati",
        subtitleSi:
          "මරණය නියත බවත් ජීවිතය අනියත බවත් නුවණින් සිහි කිරීම",
        subtitleEn:
          "Reflecting calmly on the certainty of mortality to cultivate quiet urgency",
        subtitleZh: "冷静观照生命无常与死亡必然，策发精进心",
      },
    ],
  },
  {
    id: "atthika-group",
    tone: "stone",
    titleSi: "අට්ඨික භාවනාව",
    titleEn: "Contemplation of the Skeleton",
    titleZh: "白骨观禅修",
    subtitleSi: "ශරීරය තුළ පවතින ඇටසැකිලි ස්වභාවය අරමුණු කොට විරාගය වැඩීම",
    subtitleEn:
      "Aṭṭhika-saññā · Contemplating the skeletal frame to quiet craving and attachment",
    subtitleZh: "白骨观 · 观想身中白骨相，息止贪爱而证心寂静",
    singleItem: {
      id: "atthika",
      tone: "stone",
      titleSi: "අට්ඨික භාවනාව",
      titleEn: "Contemplation of the Skeleton",
      titleZh: "白骨观禅修",
      paliTerm: "Aṭṭhika-saññā",
      subtitleSi:
        "ශරීරය තුළ පවතින ඇටසැකිලි ස්වභාවය අරමුණු කොට විරාගය වැඩීම",
      subtitleEn:
        "Contemplating the skeletal frame of the body to quiet craving and attachment",
      subtitleZh: "观想身中白骨相，息止贪爱而证心寂静",
    },
  },
  {
    id: "catudhatu",
    tone: "terracotta",
    titleSi: "චතුධාතු වවත්ථාන භාවනාව",
    titleEn: "Four Elements Meditation",
    titleZh: "四界分别观",
    subtitleSi:
      "පඨවි (තද බව), ආපෝ (වැගිරෙන බව), තේජෝ (උණුසුම), වායෝ (චලනය) දැකීම",
    subtitleEn:
      "Catudhātuvavatthāna · Discerning hardness, cohesion, temperature, and motion",
    subtitleZh: "四界分别观 · 观察坚硬（地）、流动（水）、冷暖（火）、推动（风）",
    singleItem: {
      id: "catudhatu-vavatthana",
      tone: "terracotta",
      titleSi: "චතුධාතු වවත්ථාන භාවනාව",
      titleEn: "Four Elements Analysis",
      titleZh: "四界分别观修习",
      paliTerm: "Catudhātuvavatthāna",
      subtitleSi:
        "පඨවි (තද බව), ආපෝ (වැගිරෙන බව), තේජෝ (උණුසුම), වායෝ (චලනය) දැකීම",
      subtitleEn:
        "Discerning hardness, cohesion, temperature, and motion throughout the body",
      subtitleZh: "于全身观察坚硬（地）、流动（水）、冷暖（火）、推动（风）",
    },
  },
  {
    id: "kasina",
    tone: "indigo",
    titleSi: "කසිණ භාවනා",
    titleEn: "Kasiṇa Meditations",
    titleZh: "十遍处禅修",
    subtitleSi: "වර්ණ කසිණ, භූත කසිණ සහ ආලෝක කසිණ අරමුණු",
    subtitleEn: "Kasiṇa · Colour, Element, and Light meditative objects",
    subtitleZh: "含色遍、四大遍与光明遍的清净定境修法",
    subgroups: [
      {
        id: "varna-kasina",
        titleSi: "වර්ණ කසිණ භාවනා",
        titleEn: "Colour Kasiṇas",
        titleZh: "色遍禅修",
        items: [
          {
            id: "nila-kasina",
            tone: "indigo",
            titleSi: "නීල කසිණ භාවනාව",
            titleEn: "Blue Kasiṇa Meditation",
            titleZh: "青遍禅修",
            paliTerm: "Nīla-kasiṇa",
            subtitleSi: "පිරිසිදු නිල් වර්ණ මණ්ඩලය අරමුණු කර භාවනා කිරීම",
            subtitleEn: "Focusing calm, steady attention on a pure blue disc",
            subtitleZh: "专注清净青蓝色圆相修习定力",
            kasinaVisual: {
              fill: "#346496",
              ring: "#1F4266",
              glow: "rgba(52, 100, 150, 0.25)",
              tintClass:
                "bg-[#EDF4FA]/90 hover:bg-[#E2EEF8] border-[#C5D8EA]/85 dark:bg-[#152232]/80 dark:hover:bg-[#1A2A3E] dark:border-sky-900/50",
            },
          },
          {
            id: "pita-kasina",
            tone: "amber",
            titleSi: "පීත කසිණ භාවනාව",
            titleEn: "Yellow Kasiṇa Meditation",
            titleZh: "黄遍禅修",
            paliTerm: "Pīta-kasiṇa",
            subtitleSi: "පිරිසිදු කහ වර්ණ මණ්ඩලය අරමුණු කර භාවනා කිරීම",
            subtitleEn:
              "Focusing calm, steady attention on a pure golden-yellow disc",
            subtitleZh: "专注清净金黄色圆相修习定力",
            kasinaVisual: {
              fill: "#D4A024",
              ring: "#9E7412",
              glow: "rgba(212, 160, 36, 0.26)",
              tintClass:
                "bg-[#FCF6E4]/90 hover:bg-[#F9EED2] border-[#E7D59F]/85 dark:bg-[#241E12]/80 dark:hover:bg-[#2D2515] dark:border-amber-900/50",
            },
          },
          {
            id: "lohita-kasina",
            tone: "terracotta",
            titleSi: "ලෝහිත කසිණ භාවනාව",
            titleEn: "Red Kasiṇa Meditation",
            titleZh: "赤遍禅修",
            paliTerm: "Lohita-kasiṇa",
            subtitleSi: "පිරිසිදු රතු වර්ණ මණ්ඩලය අරමුණු කර භාවනා කිරීම",
            subtitleEn:
              "Focusing calm, steady attention on a pure crimson-red disc",
            subtitleZh: "专注清净赤红色圆相修习定力",
            kasinaVisual: {
              fill: "#A64037",
              ring: "#782821",
              glow: "rgba(166, 64, 55, 0.24)",
              tintClass:
                "bg-[#FAEEEE]/90 hover:bg-[#F5E2E2] border-[#E5C3C0]/85 dark:bg-[#261616]/80 dark:hover:bg-[#301B1B] dark:border-rose-900/50",
            },
          },
          {
            id: "odata-kasina",
            tone: "stone",
            titleSi: "ඕදාත කසිණ භාවනාව",
            titleEn: "White Kasiṇa Meditation",
            titleZh: "白遍禅修",
            paliTerm: "Odāta-kasiṇa",
            subtitleSi: "පිරිසිදු සුදු වර්ණ මණ්ඩලය අරමුණු කර භාවනා කිරීම",
            subtitleEn:
              "Focusing calm, steady attention on a pure bright white disc",
            subtitleZh: "专注清净明洁白色圆相修习定力",
            kasinaVisual: {
              fill: "#FAF8F2",
              ring: "#C5BEB0",
              glow: "rgba(250, 248, 242, 0.35)",
              tintClass:
                "bg-[#F8F7F3]/95 hover:bg-white border-[#DAD5CA]/85 dark:bg-[#1E2128]/80 dark:hover:bg-[#262A33] dark:border-stone-700/70",
            },
          },
        ],
      },
      {
        id: "bhuta-kasina",
        titleSi: "භූත කසිණ භාවනා",
        titleEn: "Element Kasiṇas",
        titleZh: "四大遍禅修",
        items: [
          {
            id: "pathavi-kasina",
            tone: "terracotta",
            titleSi: "පඨවි කසිණ භාවනාව",
            titleEn: "Earth Kasiṇa Meditation",
            titleZh: "地遍禅修",
            paliTerm: "Paṭhavī-kasiṇa",
            subtitleSi: "පඨවි ධාතු මණ්ඩලය අරමුණු කර සිත සමාධිගත කිරීම",
            subtitleEn: "Cultivating concentration on the earth element disc",
            subtitleZh: "以平滑净土圆相专注修习地遍禅定",
            kasinaVisual: {
              fill: "#A67C52",
              ring: "#785735",
              glow: "rgba(166, 124, 82, 0.25)",
              tintClass:
                "bg-[#F6EFE6]/90 hover:bg-[#EFE4D6] border-[#DECBB4]/85 dark:bg-[#231B15]/80 dark:hover:bg-[#2C221A] dark:border-orange-950/60",
            },
          },
          {
            id: "apo-kasina",
            tone: "indigo",
            titleSi: "ආපෝ කසිණ භාවනාව",
            titleEn: "Water Kasiṇa Meditation",
            titleZh: "水遍禅修",
            paliTerm: "Āpo-kasiṇa",
            subtitleSi: "පිරිසිදු ජලය අරමුණු කර සිත සමාධිගත කිරීම",
            subtitleEn: "Cultivating concentration on calm, clear water",
            subtitleZh: "以澄净清水专注修习水遍禅定",
            kasinaVisual: {
              fill: "#689CB8",
              ring: "#44738C",
              glow: "rgba(104, 156, 184, 0.25)",
              tintClass:
                "bg-[#ECF5F8]/90 hover:bg-[#E0EEF4] border-[#C1DCE6]/85 dark:bg-[#142229]/80 dark:hover:bg-[#192B34] dark:border-cyan-900/50",
            },
          },
          {
            id: "tejo-kasina",
            tone: "terracotta",
            titleSi: "තේජෝ කසිණ භාවනාව",
            titleEn: "Fire Kasiṇa Meditation",
            titleZh: "火遍禅修",
            paliTerm: "Tejo-kasiṇa",
            subtitleSi:
              "තේජෝ ධාතු හෙවත් ගිනි දැල්ල අරමුණු කර සිත සමාධිගත කිරීම",
            subtitleEn: "Cultivating concentration on the fire element",
            subtitleZh: "以清净明焰专注修习火遍禅定",
            kasinaVisual: {
              fill: "#D4722C",
              ring: "#9C4E16",
              glow: "rgba(212, 114, 44, 0.28)",
              tintClass:
                "bg-[#FCF1E8]/90 hover:bg-[#F8E5D6] border-[#E8C8AE]/85 dark:bg-[#261912]/80 dark:hover:bg-[#302016] dark:border-orange-900/50",
            },
          },
          {
            id: "vayo-kasina",
            tone: "sage",
            titleSi: "වායෝ කසිණ භාවනාව",
            titleEn: "Air Kasiṇa Meditation",
            titleZh: "风遍禅修",
            paliTerm: "Vāyo-kasiṇa",
            subtitleSi:
              "වායෝ ධාතු හෙවත් සුළඟෙහි ස්පර්ශය අරමුණු කර භාවනා කිරීම",
            subtitleEn: "Cultivating concentration on the gentle movement of air",
            subtitleZh: "以微风触动与轻安专注修习风遍禅定",
            kasinaVisual: {
              fill: "#8BAFA1",
              ring: "#5E8274",
              glow: "rgba(139, 175, 161, 0.25)",
              tintClass:
                "bg-[#EDF5F1]/90 hover:bg-[#E1EEE7] border-[#C3DCD0]/85 dark:bg-[#14221D]/80 dark:hover:bg-[#1A2B24] dark:border-emerald-900/50",
            },
          },
        ],
      },
    ],
    // ආලෝක කසිණ භාවනාව sits directly inside කසිණ භාවනා without a redundant 1-item sub-heading
    items: [
      {
        id: "aloka-kasina-item",
        tone: "amber",
        titleSi: "ආලෝක කසිණ භාවනාව",
        titleEn: "Light Kasiṇa Meditation",
        titleZh: "光明遍禅修",
        paliTerm: "Āloka-kasiṇa",
        subtitleSi:
          "පැහැදිලි නිසල ආලෝක මණ්ඩලය අරමුණු කර සමාධිය වැඩීම",
        subtitleEn:
          "Cultivating luminous concentration on a steady disc of light",
        subtitleZh: "以澄澈安稳的光明圆相专注修习光明遍",
        kasinaVisual: {
          fill: "#FCE7A2",
          ring: "#D4AC44",
          glow: "rgba(252, 231, 162, 0.42)",
          tintClass:
            "bg-[#FEF9E6]/95 hover:bg-[#FDF2CE] border-[#EAD99E]/90 dark:bg-[#252012]/80 dark:hover:bg-[#2F2816] dark:border-amber-800/55",
        },
      },
    ],
  },
];
