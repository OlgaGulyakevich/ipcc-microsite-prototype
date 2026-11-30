import { withBase } from "./base.ts";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderChart, SCENARIOS, PERIODS, OBSERVED_2011_2020, type ChartKind } from "./charts.ts";
import { formatBytes, t, type Lang } from "./i18n.ts";

/**
 * Figure markup shared by the Markdown plugin and the UI kit page. Plain HTML string, so the
 * figure works without JavaScript: the chart and caption are in the page, "Open full screen"
 * is a link to the SVG file, and the lightbox script upgrades that link to a dialog.
 */

export type FigureData = {
  report: string;
  number: string;
  title: string;
  caption: string;
  alt: string;
  longDescription?: string;
  credit: string;
  chart: ChartKind;
};

const contentRoot = (): string => process.env.CONTENT_ROOT ?? "./src/content";

export const readFigure = (id: string): FigureData => {
  const path = join(contentRoot(), "figures", `${id}.json`);
  if (!existsSync(path)) throw new Error(`Figure "${id}" is referenced in a chapter but ${path} does not exist.`);
  const data = JSON.parse(readFileSync(path, "utf-8")) as FigureData;
  if (!data.alt || data.alt.trim().length < 20) {
    throw new Error(`Figure "${id}" has no alt text. Describe what the figure shows in one or two sentences.`);
  }
  return data;
};

const esc = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const PNG_WIDTH = 2400;
export const PNG_HEIGHT = 1470;

const pngInfo = (id: string): { href: string; size?: number } => {
  const file = join("public", "figures", `${id}.png`);
  const href = withBase(`/figures/${id}.png`);
  return existsSync(file) ? { href, size: statSync(file).size } : { href };
};

const scenarioControls = (id: string, lang: Lang): string => {
  const l = t(lang);
  const radios = [{ id: "all", name: l.allScenarios }, ...SCENARIOS.map((s) => ({ id: s.id, name: s.name }))]
    .map(
      (s, i) =>
        `<label class="seg__item"><input type="radio" name="hl-${id}" value="${s.id}"${i === 0 ? " checked" : ""}><span data-press="compact">${esc(s.name)}</span></label>`,
    )
    .join("");
  const head = PERIODS.map((p) => `<th scope="col">${p}</th>`).join("");
  const rows = SCENARIOS.map(
    (s) =>
      `<tr data-series="${s.id}"><th scope="row">${s.name}</th><td>${OBSERVED_2011_2020.toFixed(2)}</td>${s.values.map((v) => `<td>${v.toFixed(1)}</td>`).join("")}</tr>`,
  ).join("");
  return `<fieldset class="seg chart-controls"><legend class="label">${esc(l.highlight)}</legend><div class="seg__track">${radios}</div></fieldset>
<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(l.dataTable)}, ${esc(id)}"><table class="data-table"><caption class="label">${esc(l.dataTable)}, °C</caption><thead><tr><th scope="col">Scenario</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
};

export const figureHtml = (id: string, lang: Lang): string => {
  const f = readFigure(id);
  const l = t(lang);
  const png = pngInfo(id);
  const pngMeta = png.size ? ` <span class="meta">${PNG_WIDTH} × ${PNG_HEIGHT}, ${formatBytes(png.size, lang)}</span>` : "";
  const label = `${l.figure} ${f.number}`;
  return `<figure class="figure" id="fig-${id}" data-figure-id="${id}" data-chart="${f.chart}">
<div class="figure__frame" role="img" aria-label="${esc(f.alt)}">${renderChart(f.chart, "inline", f.title)}</div>
${f.chart === "scenario-warming" ? scenarioControls(id, lang) : ""}
<figcaption class="figure__caption"><span class="label">${esc(label)}</span> <strong class="figure__title">${esc(f.title)}.</strong> ${esc(f.caption)} <span class="figure__credit">${esc(f.credit)}</span></figcaption>
<p class="figure__actions"><a class="button button--secondary" href="${withBase(`/figures/${id}.svg`)}" data-lightbox-open="${id}" aria-haspopup="dialog" data-press="large">${esc(l.openFigure)}<span class="visually-hidden">: ${esc(label)}</span></a> <a class="button button--ghost" href="${png.href}" download data-press="large">${l.downloadPng}<span class="visually-hidden">, ${esc(label)}</span></a>${pngMeta}</p>
</figure>`;
};
