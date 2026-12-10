import Typograf from "typograf";

/**
 * Typography at build time, by page language. Only spacing changes: no-break spaces after
 * short words and between a number and its unit. Dashes and quotes are never rewritten,
 * because statements are verbatim IPCC text.
 */

type Lang = "en" | "fr" | "ru";

const LOCALE: Record<Lang, string> = { en: "en-US", fr: "fr", ru: "ru" };

const KEEP_TEXT_AS_WRITTEN = [
  "*dash*",
  "common/punctuation/quote",
  "common/punctuation/quoteLink",
  "ru/optalign/*",
  "common/space/delBeforePunctuation", // French needs the space before : ; ! ?
  "common/space/trimLeft", // text nodes inside a paragraph keep their edge spaces
  "common/space/trimRight",
  "common/space/insertFinalNewline",
  "common/symbols/*",
  "common/other/*",
];

const engines = new Map<Lang, Typograf>();

const engine = (lang: Lang): Typograf => {
  const cached = engines.get(lang);
  if (cached) return cached;
  // Binding a short word to the next one is a Russian convention, not an English or French one:
  // in French it chained "que l'", "a", "et", "la" into blocks and broke the hero statement into
  // short ragged lines (13 no-break spaces in two sentences).
  const disableRule = lang === "ru" ? KEEP_TEXT_AS_WRITTEN : [...KEEP_TEXT_AS_WRITTEN, "common/nbsp/afterShortWord", "common/nbsp/afterShortWordByList"];
  const created = new Typograf({ locale: [LOCALE[lang]], disableRule });
  engines.set(lang, created);
  return created;
};

const NARROW_NBSP = "\u202F";

// French: narrow no-break space before ; : ! ? and inside « ». Typograf removes it, so we set it ourselves.
const frenchSpacing = (text: string): string =>
  text
    .replace(/[ \u00A0]?([;:!?])(?=\s|$)/g, (_m, mark: string) => `${NARROW_NBSP}${mark}`)
    .replace(/«[ \u00A0]?/g, `«${NARROW_NBSP}`)
    .replace(/[ \u00A0]?»/g, `${NARROW_NBSP}»`);

// A number never wraps away from its unit ("1.5 °C", "1.20] °C"), and a leading minus or
// dash never wraps away from its number ("–0.2°C"): the browser may break after a dash.
const numberAndUnit = (text: string): string =>
  text
    .replace(/([\d\]]) (°C|%|mm|m|ppm|ppb|billion|million)(?=[\s.,;)\]]|$)/g, "$1\u00A0$2")
    .replace(/(^|[\s[(])([–−-])(?=\d)/g, "$1$2\u2060")
    // A reference never loses its number at a line end: "footnote 4", "Table SPM.1", "Figure 1.2".
    .replace(/\b(footnote|Footnote|Table|Figure|statement|SPM|page|pages|Chapter|chapter) (?=[\dA-Z])/g, "$1\u00A0");

// English: only the article "a" or "an" (and "I") is bound to the next word, so a line never ends on it
// (Olga, 10.12.2026: "has a / home page"). Not every short word, which made French ragged (above).
const englishArticles = (text: string): string => text.replace(/(^|[\s(])(a|an|A|An|I) (?=\S)/g, "$1$2\u00A0");

export const typo = (text: string, lang: Lang): string => {
  const set = numberAndUnit(engine(lang).execute(text));
  if (lang === "fr") return frenchSpacing(set);
  return lang === "en" ? englishArticles(set) : set;
};

/**
 * A heading keeps a hyphenated word whole: a word joiner after the hyphen ("Scenario-based", "Near-term"),
 * so the browser does not break the word at its hyphen (Impeccable, 11.12.2026). Headings only: in body
 * text a break at a hyphen helps the line.
 */
export const headingTypo = (text: string, lang: Lang): string => typo(text, lang).replace(/(\p{L})-(?=\p{L})/gu, "$1-⁠");
