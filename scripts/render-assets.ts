/**
 * Renders the raster assets that a static host cannot draw at build time without fonts:
 *   public/figures/<id>.png  high-resolution figure for download (2400 × 1350)
 *   public/og/<page>.png     share image per page (1200 × 630)
 * Run locally with `npm run assets`; the files are committed. Uses the same chart and cover
 * code as the site, rendered in headless Chromium with the site's own font files.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { renderChart, type ChartKind } from "../src/lib/charts.ts";
import { makeCover } from "../src/lib/cover.ts";

const font = (file: string): string => `data:font/woff2;base64,${readFileSync(join("public/fonts", file)).toString("base64")}`;
const FONTS = `
  @font-face { font-family: "IBM Plex Sans"; src: url(${font("ibmplexsans.woff2")}) format("woff2"); font-weight: 400 600; }
  @font-face { font-family: "IBM Plex Mono"; src: url(${font("ibmplexmono-medium.woff2")}) format("woff2"); font-weight: 500; }
  @font-face { font-family: "Source Serif 4"; src: url(${font("sourceserif4-text.woff2")}) format("woff2"); font-weight: 400 650; }
  @font-face { font-family: "Manrope"; src: url(${font("manrope.woff2")}) format("woff2"); font-weight: 400 700; }
  @font-face { font-family: "Roboto Condensed"; src: url(${font("robotocondensed-bold.woff2")}) format("woff2"); font-weight: 700; }
`;

type FigureJson = { number: string; title: string; credit: string; chart: ChartKind };

const THEMES = {
  a: { bg: "#fbfcfd", ink: "#23232e", ink2: "#4c4c58", accent: "#2367a1", line: "rgba(57,55,69,0.18)", display: '"Source Serif 4"', label: '"IBM Plex Mono"' },
  b: { bg: "#ffffff", ink: "#23232e", ink2: "#4c4c58", accent: "#107460", line: "rgba(57,55,69,0.16)", display: '"IBM Plex Sans"', label: '"IBM Plex Mono"' },
  c: { bg: "#9e441d", ink: "#ffffff", ink2: "rgba(255,255,255,0.86)", accent: "#ffffff", line: "rgba(255,255,255,0.3)", display: '"Roboto Condensed"', label: '"Manrope"' },
} as const;

type Og = { file: string; kicker: string; title: string; seed: string; direction: keyof typeof THEMES };

const reports = Object.fromEntries(
  readdirSync("src/content/reports").map((f) => {
    const r = JSON.parse(readFileSync(join("src/content/reports", f), "utf-8")) as {
      code: string; cycle: string; title: string; kicker: string; coverSeed: string; direction: keyof typeof THEMES;
      translations?: { lang: string; title: string; cycle?: string; kicker?: string }[];
    };
    return [r.code, r];
  }),
);

const chapterTitle = (report: string): string => {
  const dir = join("src/content/chapters", report, "en");
  const file = readdirSync(dir)[0] ?? "";
  return /title: (.+)/.exec(readFileSync(join(dir, file), "utf-8"))?.[1] ?? "Chapter";
};

const ogPages: Og[] = [
  { file: "home", kicker: "IPCC report microsites", title: "One template, three report themes", seed: "home", direction: "a" },
  { file: "ui-kit", kicker: "Template", title: "Components and their states", seed: "ui-kit", direction: "a" },
];
// A share image travels without the page around it, so it carries the prototype mark (its top line, once:
// the kicker repeated it, 10.12.2026) and, for the AR6 text under an AR7 name, the cycle as the page shows it
// ("AR7 sample", craft-review 10.12.2026).
for (const r of Object.values(reports)) {
  const mark = r.cycle;
  ogPages.push({ file: `en--${r.code}`, kicker: `${mark} · ${r.kicker}`, title: r.title, seed: r.coverSeed, direction: r.direction });
  for (const tr of r.translations ?? []) ogPages.push({ file: `${tr.lang}--${r.code}`, kicker: `${tr.cycle ?? mark} · ${tr.kicker ?? r.kicker}`, title: tr.title, seed: r.coverSeed, direction: r.direction });
  ogPages.push({ file: `en--${r.code}--chapter-1`, kicker: `${mark} · ${r.title} · Chapter 1`, title: chapterTitle(r.code), seed: r.coverSeed, direction: r.direction });
}

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const ogHtml = (og: Og): string => {
  const th = THEMES[og.direction];
  const cover = makeCover(og.seed, 1200, 630);
  const lines = cover.lines.map((d) => `<path d="${d}" fill="none" stroke="${th.line}" stroke-width="1.5"/>`).join("");
  return `<!doctype html><html><head><style>${FONTS}
    html,body{margin:0;width:1200px;height:630px;background:${th.bg};color:${th.ink};overflow:hidden}
    svg{position:absolute;inset:0}
    .text{position:absolute;left:72px;right:72px;bottom:72px}
    .kicker{font:500 22px/1.4 ${th.label};letter-spacing:.06em;text-transform:uppercase;color:${th.ink2}}
    h1{font:${og.direction === "c" ? 700 : 600} 76px/1.05 ${th.display};letter-spacing:-.02em;margin:16px 0 0;max-width:960px}
    .note{position:absolute;left:72px;top:56px;font:500 20px/1.4 ${th.label};color:${th.ink2};letter-spacing:.02em}
  </style></head><body>
  <svg viewBox="0 0 1200 630" width="1200" height="630">${lines}<path d="${cover.accentLine}" fill="none" stroke="${th.accent}" stroke-width="3"/></svg>
  <p class="note">Unofficial prototype · Not an IPCC product</p>
  <div class="text"><div class="kicker">${esc(og.kicker)}</div><h1>${esc(og.title)}</h1></div>
  </body></html>`;
};

const browser = await chromium.launch();

mkdirSync("public/figures", { recursive: true });
const figPage = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
for (const file of readdirSync("src/content/figures")) {
  const id = file.replace(/\.json$/, "");
  const f = JSON.parse(readFileSync(join("src/content/figures", file), "utf-8")) as FigureJson;
  const svg = renderChart(f.chart, "file", `Figure ${f.number}. ${f.title}`, f.credit);
  await figPage.setViewportSize({ width: 2400, height: 1470 });
  await figPage.setContent(`<!doctype html><html><head><style>${FONTS} html,body{margin:0;background:#fff} svg{width:2400px;height:1470px;display:block}</style></head><body>${svg}</body></html>`);
  await figPage.evaluate(() => document.fonts.ready);
  writeFileSync(join("public/figures", `${id}.png`), await figPage.screenshot({ type: "png" }));
  console.log(`figure ${id}`);
}

mkdirSync("public/og", { recursive: true });
const ogTab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const og of ogPages) {
  await ogTab.setContent(ogHtml(og));
  await ogTab.evaluate(() => document.fonts.ready);
  writeFileSync(join("public/og", `${og.file}.png`), await ogTab.screenshot({ type: "png" }));
  console.log(`og ${og.file}`);
}

await browser.close();
