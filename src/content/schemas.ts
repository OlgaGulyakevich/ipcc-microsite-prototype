import { z } from "astro/zod";

/**
 * Content rules that stop the build. Editors see these messages in the build log,
 * so every message says what to fix, not what went wrong inside the code.
 */

/** The kinds of the report's resources, in the order the header menu shows them: what to read, what to explore,
 *  what the press and the media use. Six names in one list read alike (Olga, 11.12.2026). */
export const RESOURCE_GROUPS = ["read", "explore", "media"] as const;
export type ResourceGroup = (typeof RESOURCE_GROUPS)[number];

export const LANGS = ["en", "fr", "ru"] as const;
export const langSchema = z.enum(LANGS);
export type Lang = z.infer<typeof langSchema>;

export const DIRECTIONS = ["a", "b", "c"] as const;
export const directionSchema = z.enum(DIRECTIONS);
export type Direction = z.infer<typeof directionSchema>;

export const CONFIDENCE = [
  "very-high-confidence",
  "high-confidence",
  "medium-confidence",
  "virtually-certain",
  "very-likely",
  "likely",
] as const;
export const confidenceSchema = z.enum(CONFIDENCE);
export type Confidence = z.infer<typeof confidenceSchema>;

const httpsUrl = z.url({ protocol: /^https$/, error: "Use a full https:// address." });
const localOrHttps = z.union([
  httpsUrl,
  z.string().regex(/^\/[^\s]*$/, { error: "Use a site path starting with / or a full https:// address." }),
]);

export const sourceSchema = z.object({
  document: z.string().min(3),
  section: z.string().min(1, { error: "Give the section code, for example A.1." }),
  url: httpsUrl,
  officialTranslation: z.boolean().default(false),
});

const pdfDownload = z.object({
  kind: z.literal("pdf"),
  title: z.string().min(3),
  href: localOrHttps,
  lang: langSchema,
  sizeBytes: z
    .number({ error: "A PDF needs its file size in bytes (sizeBytes), shown next to the link." })
    .int()
    .positive(),
  pages: z
    .number({ error: "A PDF needs its page count (pages), shown next to the link." })
    .int()
    .positive(),
  /** Where the file is listed: with the report's parts (default) or folded among the annexes. */
  group: z.enum(["report", "annexes"]).optional(),
  /** One line on what the document is for, from the report's own page, shown where the reader chooses where
      to start. */
  about: z.string().min(20).optional(),
  /** A translation that holds several English documents in one file: their English titles, so a French or Russian
      home lists the English files it does not hold, marked as English, and no document twice. */
  covers: z.array(z.string().min(3)).optional(),
  /** The button's words on the first screen, when the file is more than the Summary for Policymakers. */
  shortTitle: z.string().min(3).optional(),
});

const figuresDownload = z.object({
  kind: z.literal("figures"),
  title: z.string().min(3),
  href: localOrHttps,
  lang: langSchema,
  sizeBytes: z.number({ error: "A figure set needs its file size in bytes (sizeBytes)." }).int().positive(),
  count: z.number().int().positive(),
});

const slidesDownload = z.object({
  kind: z.literal("slides"),
  title: z.string().min(3),
  href: localOrHttps,
  lang: langSchema,
  sizeBytes: z.number({ error: "A presentation needs its file size in bytes (sizeBytes)." }).int().positive(),
  slides: z.number().int().positive(),
});

export const downloadSchema = z.discriminatedUnion("kind", [pdfDownload, figuresDownload, slidesDownload]);
export type Download = z.infer<typeof downloadSchema>;

/** The tile drawings a part can carry (ChapterSketch.astro). */
export const SKETCHES = ["framing", "decades", "attribution", "scenarios", "airborne", "forcers", "energy", "rain", "sealevel", "regional", "extremes", "risk", "atlas"] as const;
export type SketchKind = (typeof SKETCHES)[number];

export const reportSchema = z.object({
  code: z.string().regex(/^[a-z0-9-]+$/),
  direction: directionSchema,
  kicker: z.string(),
  title: z.string().min(3),
  description: z.string().min(50).max(170, { error: "Keep the description under 170 characters for search results." }),
  coverSeed: z.string().min(1),
  heroStatement: z.string(),
  video: z.object({
    youtubeId: z.string().regex(/^[\w-]{11}$/, { error: "Give the 11-character YouTube video id." }),
    title: z.string().min(3),
    lang: langSchema,
  }),
  downloads: z.array(downloadSchema).min(1),
  /** The report's other ways in on its own site (FAQ, fact sheets, atlas, press, data), for the header's
      Resources menu and the footer. */
  resources: z.array(z.object({ title: z.string().min(3), href: httpsUrl, group: z.enum(RESOURCE_GROUPS), about: z.string().min(20).optional() })).optional(),
  /** The report's full list of chapters, beyond those built as pages: shown as rows that are not links,
   *  so the chapter list is seen at its real length. `number` is left out for parts like the Atlas. */
  outline: z
    .object({
      note: z.string().min(20, { error: "Say where the titles come from and that these chapters are not built." }),
      /** Where an unbuilt part is, said on its page: a file of the report (by title, shown first) or the
       *  report's page on ipcc.ch when none of the report's files holds it. */
      partsIn: z.object({ name: z.string().min(3), download: z.string().optional(), url: httpsUrl.optional() }),
      chapters: z
        .array(
          z.object({
            number: z.number().int().positive().optional(),
            /** For a part without a number, the short name in the number's place: "Atlas", "CCP 1". */
            label: z.string().optional(),
            title: z.string().min(3),
            /** What the part covers, one sentence from the report's own page. */
            about: z.string().min(20).optional(),
            /** A small drawing of what the part found, for its tile (theme A): which drawing, and the figures it
             *  prints. A figure is the report's own, from the chapter's Executive Summary, never made up; a drawing
             *  without figures shows the subject only. */
            sketch: z.object({ kind: z.enum(SKETCHES), labels: z.array(z.string()).default([]) }).optional(),
          }),
        )
        .default([]),
      /** A second group after the chapters, with its own heading and numbering (WG II: Cross-Chapter Papers). */
      papers: z
        .object({
          heading: z.string().min(3),
          /** Each paper's page address and name: "ccp" and "Cross-Chapter Paper" give /parts/ccp-1/, "Cross-Chapter Paper 1". */
          slug: z.string().regex(/^[a-z]+$/),
          itemLabel: z.string().min(3),
          items: z.array(z.object({ number: z.number().int().positive(), title: z.string().min(3) })).min(1),
        })
        .optional(),
    })
    .optional(),
  /** Questions from the report's FAQ: the opening paragraph of each answer, quoted, with its code. */
  faq: z
    .object({
      document: z.string().min(3),
      /** The file's name on its download card, when the file is not the chapter's FAQ alone (WG II prints
       *  the questions at the end of each chapter, so its file is the whole chapter). English only. */
      fileTitle: z.string().optional(),
      href: httpsUrl,
      /** The report's page with every chapter's questions, where the home's sample of one chapter leads. */
      allHref: httpsUrl.optional(),
      sizeBytes: z.number().int().positive(),
      pages: z.number().int().positive(),
      items: z.array(z.object({ code: z.string().regex(/^FAQ \d+\.\d+$/), question: z.string().min(10), answer: z.string().min(40) })).min(1),
    })
    .optional(),
  translations: z
    .array(
      z.object({
        lang: langSchema,
        title: z.string(),
        /** Interface text in this language (marked for review by the IPCC translation service), not report text. */
        kicker: z.string().optional(),
        outlineNote: z.string().optional(),
        /** Names in this language for what exists in English only, by its English title: the report's resources and
            its English files (their official names where the translation has them, as "Résumé technique"); interface
            words otherwise, marked for review by the IPCC translation service. */
        titles: z.record(z.string(), z.string().min(3)).optional(),
        video: z.object({ youtubeId: z.string().regex(/^[\w-]{11}$/), title: z.string() }).optional(),
        downloads: z.array(downloadSchema).default([]),
      }),
    )
    .default([]),
});
export type Report = z.infer<typeof reportSchema>;

export const statementSchema = z
  .object({
    report: z.string(),
    lang: langSchema,
    code: z.string().regex(/^[A-DАБВГ]\.\d+(\.\d+)?$/, { error: "Use the SPM code, for example A.1 or A.1.2." }),
    text: z.string().min(20),
    confidence: confidenceSchema.optional(),
    stat: z
      .object({
        value: z.string(),
        unit: z.string(),
        /** What the number means, in our words: interface text, so in French and Russian it is ours too
         *  (marked for review by the IPCC translation service), while the quote under it is official. */
        label: z.string().optional(),
        series: z.array(z.number()).min(2).optional(),
        seriesLabel: z.string().optional(),
        /** The quote under the number only repeats its label: the card shows the number alone. */
        quoteRepeatsLabel: z.boolean().optional(),
      })
      .optional(),
    chapterAnchor: z.string().optional(),
    source: sourceSchema,
  })
  .refine((s) => s.lang === "en" || s.source.officialTranslation, {
    error: "French and Russian text must come from an official IPCC translation: set source.officialTranslation to true and link the translated document.",
    path: ["source", "officialTranslation"],
  });
export type Statement = z.infer<typeof statementSchema>;

export const CHARTS = ["scenario-warming", "observed-warming", "sea-level-rate", "cost-decline"] as const;

export const figureSchema = z.object({
  report: z.string(),
  number: z.string().regex(/^[0-9A-Z]+\.\d+$/),
  title: z.string().min(3),
  caption: z.string().min(10),
  alt: z
    .string({ error: "Every figure needs alt text (alt). Describe what the figure shows in one or two sentences." })
    .trim()
    .min(20, { error: "Alt text is too short. Describe what the figure shows, at least 20 characters." }),
  longDescription: z.string().optional(),
  credit: z.string().min(5, { error: "Every figure needs a credit line (credit)." }),
  chart: z.enum(CHARTS),
});
export type Figure = z.infer<typeof figureSchema>;

export const glossarySchema = z.object({
  id: z.string(),
  term: z.string(),
  definition: z.string().min(10),
  source: sourceSchema,
});
export type GlossaryEntry = z.infer<typeof glossarySchema>;

export const chapterSchema = z.object({
  report: z.string(),
  lang: langSchema,
  number: z.number().int().positive(),
  title: z.string().min(3),
  description: z.string().min(50).max(170),
  diagram: z.enum(["temperature", "atmosphere", "water", "city", "people"]),
  /** Theme A's lead tile: the chapter's own drawing, when the diagram shows another document's figures. */
  sketch: z.enum(SKETCHES).optional(),
  figures: z.array(z.string()).default([]),
  sampleNote: z.string(),
  pdf: pdfDownload,
});
export type Chapter = z.infer<typeof chapterSchema>;
