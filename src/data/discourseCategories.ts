import type {
  DiscourseCategory,
  DiscourseCategoryId,
} from "../types/sanctuary";

export const DISCOURSE_CATEGORIES: DiscourseCategory[] = [
  {
    id: "pa-auk-sayadaw",
    tabLabelSi: "පා-අවුක් සයාඩෝ හිමි",
    tabLabelEn: "Ven. Pa-Auk Sayadaw",
    tabLabelZh: "帕奥禅师",
    titleSi: "අතිපූජනීය පා-අවුක් ෂයාඩෝජි මහා තෙරුණ් වහන්සේ",
    titleEn: "Most Ven. Pa-Auk Tawya Sayadaw",
    titleZh: "帕奥禅师 (Most Ven. Pa-Auk Tawya Sayadaw)",
    sourceSi:
      "මූලාශ්‍රය: අතිපූජනීය පා-අවුක් ෂයාඩෝජි (Pa-Auk Tawya Sayadaw) ස්වාමීන් වහන්සේගේ පොත් හා ධර්ම දේශනා ඇසුරින් සකස් කරන ලදී.",
    sourceEn:
      "Source: Compiled from the books and Dhamma discourses of Most Ven. Pa-Auk Tawya Sayadaw.",
    sourceZh:
      "来源：整理自最尊贵的帕奥禅师 (Most Ven. Pa-Auk Tawya Sayadaw) 的著作与佛法 (Dhamma) 开示。",
  },
  {
    id: "nauyane-ariyadhamma",
    tabLabelSi: "නාඋයනේ අරියධම්ම හිමි",
    tabLabelEn: "Ven. Nauyane Ariyadhamma",
    tabLabelZh: "那乌亚内大长老",
    titleSi: "අතිපූජනීය නාඋයනේ අරියධම්ම මහා තෙරුණ් වහන්සේ",
    titleEn: "Most Ven. Nauyane Ariyadhamma Maha Thero",
    titleZh: "最尊贵的那乌亚内·阿利雅达摩大长老 (Ven. Nauyane Ariyadhamma Maha Thero)",
    sourceSi:
      "මූලාශ්‍රය: අතිපූජනීය නාඋයනේ අරියධම්ම ස්වාමීන් වහන්සේගේ පොත් හා ධර්ම දේශනා ඇසුරින් සකස් කරන ලදී.",
    sourceEn:
      "Source: Compiled from the books and Dhamma discourses of Most Ven. Nauyane Ariyadhamma Maha Thero.",
    sourceZh:
      "来源：整理自最尊贵的那乌亚内·阿利雅达摩大长老的著作与佛法 (Dhamma) 开示。",
  },
  {
    id: "beth-upton",
    tabLabelSi: "Beth Upton",
    tabLabelEn: "Beth Upton",
    tabLabelZh: "Beth Upton",
    titleSi: "Beth Upton ගුරුතුමියගේ ධර්ම දේශනා මාලාව",
    titleEn: "Beth Upton’s Meditation Discourse Series",
    titleZh: "Beth Upton 禅修开示系列",
    sourceSi:
      "මූලාශ්‍රය: Beth Upton ගුරුතුමියගේ භාවනා දේශනා මාලාව ඇසුරින් සකස් කරන ලදී.",
    sourceEn:
      "Source: Adapted from the guided meditation discourse series by Beth Upton.",
    sourceZh:
      "来源：整理自 Beth Upton 禅修引导开示系列。",
  },
];

export function getDiscourseCategory(
  id: DiscourseCategoryId
): DiscourseCategory {
  return (
    DISCOURSE_CATEGORIES.find((c) => c.id === id) ?? DISCOURSE_CATEGORIES[0]
  );
}
