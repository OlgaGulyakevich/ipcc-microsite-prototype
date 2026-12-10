/**
 * Charts as plain SVG strings. One function feeds three places: the figure in the page
 * (colours from theme tokens), the downloadable SVG file and the lightbox.
 * No library: three bar charts and one line chart do not need one.
 */

export type ChartKind = "scenario-warming" | "observed-warming" | "sea-level-rate" | "cost-decline";

type Mode = "inline" | "file";

const W = 640;
const H = 360;
const PAD = { top: 44, right: 24, bottom: 56, left: 56 };

const esc = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const round = (n: number): string => (Math.round(n * 10) / 10).toString();

// Standalone file colours. In the page the same roles come from CSS custom properties.
const FILE_STYLE = `
  .chart-bg { fill: #ffffff; }
  .chart-grid { stroke: #d9dde3; stroke-width: 1; }
  .chart-axis { fill: #4a5361; font: 14px "IBM Plex Sans", Arial, sans-serif; }
  .chart-value { fill: #1b2230; font: 600 15px "IBM Plex Sans", Arial, sans-serif; }
  .chart-bar { fill: #2367a1; }
  .chart-range { stroke: #1b2230; stroke-width: 1.5; }
  .f-ssp-1 { fill: #0e7f99; } .f-ssp-2 { fill: #173c66; } .f-ssp-3 { fill: #c46f12; } .f-ssp-4 { fill: #a81f26; } .f-ssp-5 { fill: #6e1417; } /* the values of --chart-ssp-* in tokens.css: a file cannot read them */
  .chart-name { fill: #1b2230; font: 15px "IBM Plex Sans", Arial, sans-serif; }
  .chart-axis--strong { fill: #1b2230; }
  .chart-threshold { stroke: #4a5361; stroke-width: 1; stroke-dasharray: 4 4; }
  .chart-observed { fill: #ffffff; stroke: #1b2230; stroke-width: 2.5; }
  .chart-credit { fill: #4a5361; font: 11px "IBM Plex Sans", Arial, sans-serif; }
`;

const open = (mode: Mode, title: string, extraHeight = 0): string => {
  const height = H + extraHeight;
  const head =
    mode === "file"
      ? `<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 ${W} ${height}" width="${W * 2}" height="${height * 2}"><title>${esc(title)}</title><style>${FILE_STYLE}</style><rect class="chart-bg" width="${W}" height="${height}"/>`
      : `<svg class="chart" viewBox="0 0 ${W} ${height}" aria-hidden="true" focusable="false">`;
  return head;
};

// Figures 1.1, 1.2 and the Cities cost chart, in the language of figure 1.3 (07.12.2026; renumbered in text order 10.12.2026): one row per
// value, as a table. The name on the left, the best estimate right-aligned with its very likely range
// under it, a bar with the range drawn over its end. No grid: the scale is written once in the head,
// 0 and the top. The unit once, in the head, not after every number ("3.7 mm" three times before).
// The value used to float beside each bar, next to the whisker it was read against.
type Row = { label: string; value: number; low?: number; high?: number };
type Rows = { head: string; unit: string; max: number; digits: number; rows: Row[] };

const ROW_H = 56;
const HEAD = 44;
const LEGEND = 32;

const rowsBody = (spec: Rows, width: number, offsetY: number): string => {
  const narrow = width < W;
  const top = offsetY + HEAD;
  const left = narrow ? 12 : 16;
  const valueX = narrow ? 150 : 290;
  const bar0 = valueX + (narrow ? 18 : 26);
  const bar1 = width - (narrow ? 12 : PAD.right);
  const bx = (v: number): number => bar0 + ((bar1 - bar0) * v) / spec.max;
  const fmt = (v: number): string => v.toFixed(spec.digits);
  const bottom = top + spec.rows.length * ROW_H;
  let body = `<text class="chart-axis" x="${left}" y="${top - 16}">${esc(spec.head)}</text>`;
  body += `<text class="chart-axis" x="${valueX}" y="${top - 16}" text-anchor="end">${esc(spec.unit)}</text>`;
  body += `<text class="chart-axis" x="${bar0}" y="${top - 16}">0</text>`;
  body += `<text class="chart-axis" x="${bar1}" y="${top - 16}" text-anchor="end">${spec.max}</text>`;
  spec.rows.forEach((row, i) => {
    const y = top + i * ROW_H;
    const mid = y + ROW_H / 2;
    const ranged = row.low !== undefined && row.high !== undefined;
    body += `<line class="chart-grid" x1="${left}" x2="${bar1}" y1="${y}" y2="${y}"/>`;
    body += `<text class="chart-name" x="${left}" y="${round(mid + 5)}">${esc(row.label)}</text>`;
    body += `<text class="chart-value" x="${valueX}" y="${round(ranged ? mid - 2 : mid + 5)}" text-anchor="end">${fmt(row.value)}</text>`;
    body += `<rect class="chart-bar" x="${bar0}" y="${round(mid - 7)}" width="${round(bx(row.value) - bar0)}" height="14" rx="3"/>`;
    if (row.low !== undefined && row.high !== undefined) {
      body += `<text class="chart-axis" x="${valueX}" y="${round(mid + 16)}" text-anchor="end">${fmt(row.low)}–${fmt(row.high)}</text>`;
      const xl = round(bx(row.low));
      const xh = round(bx(row.high));
      body += `<line class="chart-range" x1="${xl}" x2="${xh}" y1="${round(mid)}" y2="${round(mid)}"/>`;
      body += `<line class="chart-range" x1="${xl}" x2="${xl}" y1="${round(mid - 6)}" y2="${round(mid + 6)}"/>`;
      body += `<line class="chart-range" x1="${xh}" x2="${xh}" y1="${round(mid - 6)}" y2="${round(mid + 6)}"/>`;
    }
  });
  body += `<line class="chart-grid" x1="${left}" x2="${bar1}" y1="${bottom}" y2="${bottom}"/>`;
  // What the black line is, on the chart itself: the caption alone left it a question (Olga, 07.12.2026).
  if (spec.rows.some((row) => row.low !== undefined)) {
    const ly = bottom + LEGEND / 2 + 2;
    body += `<line class="chart-range" x1="${left}" x2="${left + 24}" y1="${ly}" y2="${ly}"/>`;
    body += `<line class="chart-range" x1="${left}" x2="${left}" y1="${ly - 6}" y2="${ly + 6}"/>`;
    body += `<line class="chart-range" x1="${left + 24}" x2="${left + 24}" y1="${ly - 6}" y2="${ly + 6}"/>`;
    body += `<text class="chart-axis" x="${left + 34}" y="${ly + 5}">very likely range</text>`;
  }
  return body;
};

// The page carries a wide and a narrow layout (container query in components.css); the file and the
// lightbox use the wide one, centred in the usual 640 × 360 so the download keeps its size.
const rowsChart = (mode: Mode, title: string, spec: Rows): string => {
  const height = HEAD + spec.rows.length * ROW_H + (spec.rows.some((row) => row.low !== undefined) ? LEGEND : 0) + 12;
  if (mode === "file") return `${open(mode, title)}${rowsBody(spec, W, (H - height) / 2)}</svg>`;
  const svg = (cls: string, width: number): string =>
    `<svg class="chart ${cls}" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${rowsBody(spec, width, 0)}</svg>`;
  return `${svg("chart--wide", W)}${svg("chart--narrow", 360)}`;
};

// `word`: the emissions level the AR6 WGI Summary for Policymakers pairs with each code ("very low GHG
// emissions scenario (SSP1-1.9)" … "very high … (SSP5-8.5)", checked in the SPM text 07.12.2026).
export const SCENARIOS = [
  { id: "ssp1-19", name: "SSP1-1.9", word: "Very low", values: [1.5, 1.6, 1.4], cls: "ssp-1" },
  { id: "ssp1-26", name: "SSP1-2.6", word: "Low", values: [1.5, 1.7, 1.8], cls: "ssp-2" },
  { id: "ssp2-45", name: "SSP2-4.5", word: "Intermediate", values: [1.5, 2.0, 2.7], cls: "ssp-3" },
  { id: "ssp3-70", name: "SSP3-7.0", word: "High", values: [1.5, 2.1, 3.6], cls: "ssp-4" },
  { id: "ssp5-85", name: "SSP5-8.5", word: "Very high", values: [1.6, 2.4, 4.4], cls: "ssp-5" },
] as const;

export const PERIODS = ["2011–2020", "2021–2040", "2041–2060", "2081–2100"] as const;
export const OBSERVED_2011_2020 = 1.09;

// Where each scenario ends up, against the warming observed so far (/puckett and /prototype, 07.12.2026:
// variant "table with bars", chosen by Olga). A summary: the reader takes away how much the warming
// depends on the scenario. The line chart before it had five lines through four periods, a grid, codes
// only, and the observed value as a dot that merged with the darkest line; the middle periods now live
// in the numbers under the figure.
// - One row per scenario, as a table: the emissions level in words and the code under it, the value
//   right-aligned, a bar on one scale from 0 to 5 °C.
// - The observed 2011–2020 value is a measurement, not a scenario: the first row, an outlined bar.
// - Dashed lines at the Paris Agreement goals, 1.5 and 2 °C, instead of a grid.
// - Two layouts of one drawing: 640 wide, and 360 wide for a narrow frame, where the 640 one scaled
//   its labels down to about 8 px. The page carries both and a container query shows one; the file
//   and the lightbox use the wide one.
const scenarioBars = (width: number): string => {
  const narrow = width < W;
  const top = 52;
  const rowH = 48;
  const valueX = narrow ? 150 : 290;
  const bar0 = valueX + (narrow ? 18 : 26);
  const bar1 = width - (narrow ? 12 : PAD.right);
  const left = narrow ? 12 : 16;
  const bx = (v: number): number => bar0 + ((bar1 - bar0) * v) / 5;
  const rows = [
    { name: "Observed", code: PERIODS[0], value: OBSERVED_2011_2020, digits: 2, cls: "" },
    ...SCENARIOS.map((s) => ({ name: s.word, code: s.name, value: s.values[s.values.length - 1] ?? 0, digits: 1, cls: s.cls })),
  ];
  const bottom = top + rows.length * rowH;
  let body = `<text class="chart-axis" x="${left}" y="${top - 16}">Emissions</text>`;
  body += `<text class="chart-axis" x="${valueX}" y="${top - 16}" text-anchor="end">°C</text>`;
  [1.5, 2].forEach((v) => {
    // Each label over its own line where there is room (the wide layout: half a degree is about 31 px);
    // in the narrow one half a degree is 18 px, so 1.5 stands to the left of its line and 2 to the right
    // (Olga, 10.12.2026: in the wide layout the two read as off their lines).
    const anchor = narrow ? (v === 2 ? "start" : "end") : "middle";
    const x = narrow ? bx(v) + (v === 2 ? 4 : -4) : bx(v);
    body += `<text class="chart-axis chart-axis--strong" x="${round(x)}" y="${top - 16}" text-anchor="${anchor}">${v}</text>`;
    body += `<line class="chart-threshold" x1="${round(bx(v))}" x2="${round(bx(v))}" y1="${top - 6}" y2="${bottom}"/>`;
  });
  rows.forEach((row, i) => {
    const y = top + i * rowH;
    const mid = y + rowH / 2;
    body += `<line class="chart-grid" x1="${left}" x2="${bar1}" y1="${y}" y2="${y}"/>`;
    body += `<text class="chart-name" x="${left}" y="${round(mid - 3)}">${esc(row.name)}</text>`;
    body += `<text class="chart-axis" x="${left}" y="${round(mid + 15)}">${esc(row.code)}</text>`;
    body += `<text class="chart-value" x="${valueX}" y="${round(mid + 5)}" text-anchor="end">${row.value.toFixed(row.digits)}</text>`;
    const barWidth = bx(row.value) - bar0;
    body += row.cls
      ? `<rect class="f-${row.cls}" x="${bar0}" y="${round(mid - 7)}" width="${round(barWidth)}" height="14" rx="3"/>`
      : `<rect class="chart-observed" x="${bar0 + 1.25}" y="${round(mid - 5.75)}" width="${round(barWidth - 2.5)}" height="11.5" rx="2"/>`;
  });
  body += `<line class="chart-grid" x1="${left}" x2="${bar1}" y1="${bottom}" y2="${bottom}"/>`;
  return body;
};

const scenarioChart = (mode: Mode, title: string): string => {
  if (mode === "file") return `${open(mode, title)}${scenarioBars(W)}</svg>`;
  const wide = open(mode, title).replace('class="chart"', 'class="chart chart--wide"');
  const narrow = `<svg class="chart chart--narrow" viewBox="0 0 360 ${H}" aria-hidden="true" focusable="false">`;
  return `${wide}${scenarioBars(W)}</svg>${narrow}${scenarioBars(360)}</svg>`;
};

const CREDIT_SPACE = 32;

/** A downloaded figure travels without the page, so the file carries its own credit line. */
const withCredit = (svg: string, credit: string): string =>
  svg
    .replace(`viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}"`, `viewBox="0 0 ${W} ${H + CREDIT_SPACE}" width="${W * 2}" height="${(H + CREDIT_SPACE) * 2}"`)
    .replace(`<rect class="chart-bg" width="${W}" height="${H}"/>`, `<rect class="chart-bg" width="${W}" height="${H + CREDIT_SPACE}"/>`)
    .replace(/<\/svg>$/, `<text class="chart-credit" x="16" y="${H + 16}">${esc(credit)}</text></svg>`);

export const renderChart = (kind: ChartKind, mode: Mode, title: string, credit?: string): string => {
  const svg = draw(kind, mode, title);
  return mode === "file" && credit ? withCredit(svg, credit) : svg;
};

const draw = (kind: ChartKind, mode: Mode, title: string): string => {
  switch (kind) {
    case "observed-warming":
      return rowsChart(mode, title, { head: "Surface", unit: "°C", max: 2, digits: 2, rows: [
        { label: "Land", value: 1.59, low: 1.34, high: 1.83 },
        { label: "Global", value: 1.09, low: 0.95, high: 1.2 },
        { label: "Ocean", value: 0.88, low: 0.68, high: 1.01 },
      ] });
    case "sea-level-rate":
      return rowsChart(mode, title, { head: "Period", unit: "mm a year", max: 5, digits: 1, rows: [
        { label: "1901–1971", value: 1.3, low: 0.6, high: 2.1 },
        { label: "1971–2006", value: 1.9, low: 0.8, high: 2.9 },
        { label: "2006–2018", value: 3.7, low: 3.2, high: 4.2 },
      ] });
    case "cost-decline":
      return rowsChart(mode, title, { head: "Technology", unit: "% fall", max: 100, digits: 0, rows: [
        { label: "Solar energy", value: 85 },
        { label: "Wind energy", value: 55 },
        { label: "Li-ion batteries", value: 85 },
      ] });
    case "scenario-warming":
      return scenarioChart(mode, title);
  }
};
