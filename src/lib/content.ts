import { withBase, withoutBase } from "./base.ts";
import { getCollection, type CollectionEntry } from "astro:content";
import type { Lang } from "./i18n.ts";
import type { Report, SketchKind } from "../content/schemas.ts";

export const chapterSlug = (chapter: CollectionEntry<"chapters">): string => `chapter-${chapter.data.number}`;

export const reportHref = (lang: Lang, report: string): string => withBase(`/${lang}/${report}/`);
export const chapterHref = (lang: Lang, report: string, slug: string): string => withBase(`/${lang}/${report}/${slug}/`);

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

export const ogPath = (path: string): string =>
  withBase(`/og/${withoutBase(path).replace(/^\/|\/$/g, "").replace(/\//g, "--") || "home"}.png`);

/** A part of a report that the prototype lists but does not build: a chapter, the Atlas, a paper. */
export type OutlinePart = { slug: string; mark: string; kicker: string; title: string; about?: string; number?: number; sketch?: { kind: SketchKind; labels: string[] } };

/**
 * Every listed part with its page address, so each row of the outline is a link (Olga, 10.12.2026: in the
 * real report every part opens). The page is a stub that says the part is not built and where it is.
 */
export const outlineParts = (report: Report): { chapters: OutlinePart[]; papers: OutlinePart[] } => {
  const outline = report.outline;
  if (!outline) return { chapters: [], papers: [] };
  const chapters = outline.chapters.map((c) =>
    c.number
      ? { slug: `chapter-${c.number}`, mark: String(c.number).padStart(2, "0"), kicker: `Chapter ${c.number}`, title: c.title, number: c.number, ...(c.about ? { about: c.about } : {}), ...(c.sketch ? { sketch: c.sketch } : {}) }
      : { slug: (c.label ?? "part").toLowerCase().replace(/[^a-z0-9]+/g, "-"), mark: c.label ?? "", kicker: c.label ?? "", title: c.title, ...(c.about ? { about: c.about } : {}), ...(c.sketch ? { sketch: c.sketch } : {}) },
  );
  const papers = (outline.papers?.items ?? []).map((p) => ({
    slug: `${outline.papers?.slug}-${p.number}`,
    mark: String(p.number).padStart(2, "0"),
    kicker: `${outline.papers?.itemLabel} ${p.number}`,
    title: p.title,
  }));
  return { chapters, papers };
};

export const partHref = (report: string, slug: string): string => withBase(`/en/${report}/parts/${slug}/`);
