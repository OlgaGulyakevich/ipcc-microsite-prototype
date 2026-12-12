import type { Confidence } from "../content/schemas.ts";
import type { Lang } from "./i18n.ts";

/** IPCC calibrated language: the words and how many of five dots repeat them. */
export const CONFIDENCE_LEVELS: Record<Confidence, { label: string; dots: number }> = {
  "very-high-confidence": { label: "very high confidence", dots: 5 },
  "high-confidence": { label: "high confidence", dots: 4 },
  "medium-confidence": { label: "medium confidence", dots: 3 },
  "virtually-certain": { label: "virtually certain", dots: 5 },
  "very-likely": { label: "very likely", dots: 4 },
  likely: { label: "likely", dots: 3 },
};

/**
 * The words of each level in the official French and Russian translations, as they close a statement there. The
 * first is shown on the label; the rest are other wordings the same translation uses (French has both "confiance
 * élevée" and "degré de confiance élevé").
 */
const TRANSLATED: Record<Exclude<Lang, "en">, Record<Confidence, string[]>> = {
  fr: {
    "very-high-confidence": ["confiance très élevée", "degré de confiance très élevé"],
    "high-confidence": ["degré de confiance élevé", "confiance élevée"],
    "medium-confidence": ["degré de confiance moyen", "confiance moyenne"],
    "virtually-certain": ["pratiquement certain"],
    "very-likely": ["très probable"],
    likely: ["probable"],
  },
  ru: {
    "very-high-confidence": ["очень высокая степень достоверности"],
    "high-confidence": ["высокая степень достоверности"],
    "medium-confidence": ["средняя степень достоверности"],
    "virtually-certain": ["практически определенно"],
    "very-likely": ["весьма вероятно", "очень вероятно"],
    likely: ["вероятно"],
  },
};

const wordings = (level: Confidence, lang: Lang): string[] =>
  lang === "en" ? [CONFIDENCE_LEVELS[level].label] : TRANSLATED[lang][level];

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const trailing = (words: string): RegExp => new RegExp(`\\s*\\(${escape(words)}\\)(?=\\.?$)`);

/** The level's words for the label, in the page's language: the ones the statement itself ends with, if any. */
export const confidenceLabel = (level: Confidence, lang: Lang = "en", text?: string): string => {
  const all = wordings(level, lang);
  return (text && all.find((w) => trailing(w).test(text))) ?? all[0] ?? CONFIDENCE_LEVELS[level].label;
};

/**
 * A statement shown with the confidence component loses the same words in brackets at its end, so
 * one fact is said once. Only when the brackets are the last thing in the text and name the
 * statement's own level: a qualifier in the middle belongs to one clause and stays.
 */
export const withoutTrailingConfidence = (text: string, level: Confidence | undefined, lang: Lang = "en"): string => {
  if (!level) return text;
  const words = wordings(level, lang).find((w) => trailing(w).test(text));
  return words ? text.replace(trailing(words), "") : text;
};
