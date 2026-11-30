import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import {
  chapterSchema,
  figureSchema,
  glossarySchema,
  reportSchema,
  statementSchema,
} from "./content/schemas.ts";

// The schema test points this at a fixture folder to prove that bad content stops the build.
const root = process.env.CONTENT_ROOT ?? "./src/content";

const reports = defineCollection({
  loader: glob({ base: `${root}/reports`, pattern: "*.json" }),
  schema: reportSchema,
});

const statements = defineCollection({
  loader: glob({ base: `${root}/statements`, pattern: "*.json" }),
  schema: statementSchema,
});

const figures = defineCollection({
  loader: glob({ base: `${root}/figures`, pattern: "*.json" }),
  schema: figureSchema,
});

const glossary = defineCollection({
  loader: file(`${root}/glossary.json`),
  schema: glossarySchema,
});

const chapters = defineCollection({
  loader: glob({ base: `${root}/chapters`, pattern: "**/*.md" }),
  schema: chapterSchema,
});

export const collections = { reports, statements, figures, glossary, chapters };
