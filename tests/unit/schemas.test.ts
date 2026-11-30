import { describe, expect, it } from "vitest";
import { downloadSchema, figureSchema, statementSchema } from "../../src/content/schemas.ts";

const figure = {
  report: "wg1",
  number: "1.1",
  title: "Observed warming, 2011–2020",
  caption: "Global surface temperature in 2011–2020 compared with 1850–1900.",
  alt: "Bar chart. Warming in 2011–2020: 1.59 °C over land, 1.09 °C global, 0.88 °C over the ocean.",
  credit: "Chart drawn for this prototype. Data: IPCC AR6 WGI SPM, A.1.2.",
  chart: "observed-warming",
};

const pdf = {
  kind: "pdf",
  title: "Summary for Policymakers",
  href: "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf",
  lang: "en",
  sizeBytes: 3361797,
  pages: 32,
};

describe("figure schema", () => {
  it("accepts a figure with alt text and a credit", () => {
    expect(figureSchema.safeParse(figure).success).toBe(true);
  });

  it("rejects a figure without alt text, with a message an editor can act on", () => {
    const withoutAlt: Partial<typeof figure> = { ...figure };
    delete withoutAlt.alt;
    const result = figureSchema.safeParse(withoutAlt);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toMatch(/needs alt text/);
  });

  it("rejects alt text that says nothing", () => {
    expect(figureSchema.safeParse({ ...figure, alt: "chart" }).success).toBe(false);
  });
});

describe("download schema", () => {
  it("accepts a PDF with size and page count", () => {
    expect(downloadSchema.safeParse(pdf).success).toBe(true);
  });

  it.each(["sizeBytes", "pages"] as const)("rejects a PDF without %s", (field) => {
    const broken = Object.fromEntries(Object.entries(pdf).filter(([key]) => key !== field));
    const result = downloadSchema.safeParse(broken);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toMatch(/PDF needs its/);
  });
});

describe("statement schema", () => {
  const statement = {
    report: "wg1",
    lang: "fr",
    code: "A.1",
    text: "Il est sans équivoque que l'influence humaine a réchauffé l'atmosphère, l’océan et les terres.",
    source: { document: "GIEC, traduction officielle", section: "A.1", url: "https://www.ipcc.ch/report/ar6/wg1/" },
  };

  it("rejects French text that is not from an official translation", () => {
    const result = statementSchema.safeParse(statement);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toMatch(/official IPCC translation/);
  });

  it("accepts it when the official translation is named", () => {
    const official = { ...statement, source: { ...statement.source, officialTranslation: true } };
    expect(statementSchema.safeParse(official).success).toBe(true);
  });
});
