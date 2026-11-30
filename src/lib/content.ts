import { getCollection, type CollectionEntry } from "astro:content";
import type { Lang } from "./i18n.ts";

export const chapterSlug = (chapter: CollectionEntry<"chapters">): string => `chapter-${chapter.data.number}`;

export const reportHref = (lang: Lang, report: string): string => `/${lang}/${report}/`;
export const chapterHref = (lang: Lang, report: string, slug: string): string => `/${lang}/${report}/${slug}/`;

/** Languages a report home exists in: English plus every official translation. */
export const reportLangs = (report: CollectionEntry<"reports">): Lang[] => [
  "en",
  ...report.data.translations.map((tr) => tr.lang),
];

export const statementsFor = async (report: string, lang: Lang): Promise<CollectionEntry<"statements">[]> =>
  (await getCollection("statements", (s) => s.data.report === report && s.data.lang === lang)).sort((a, b) =>
    a.id.localeCompare(b.id),
  );

export const chaptersFor = async (report: string, lang: Lang): Promise<CollectionEntry<"chapters">[]> =>
  (await getCollection("chapters", (c) => c.data.report === report && c.data.lang === lang)).sort(
    (a, b) => a.data.number - b.data.number,
  );

export const ogPath = (path: string): string => `/og/${path.replace(/^\/|\/$/g, "").replace(/\//g, "--") || "home"}.png`;
