import type { Confidence } from "../content/schemas.ts";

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
 * A statement shown with the confidence component loses the same words in brackets at its end, so
 * one fact is said once. Only when the brackets are the last thing in the text and name the
 * statement's own level: a qualifier in the middle belongs to one clause and stays.
 */
export const withoutTrailingConfidence = (text: string, level: Confidence | undefined): string => {
  if (!level) return text;
  const label = CONFIDENCE_LEVELS[level].label;
  const tail = new RegExp(`\\s*\\(${label}\\)(?=\\.?$)`);
  return text.replace(tail, "");
};
