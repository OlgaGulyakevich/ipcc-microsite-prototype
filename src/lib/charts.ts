/**
 * Charts as plain SVG strings. One function feeds three places: the figure in the page
 * (colours from theme tokens), the downloadable SVG file and the lightbox.
 * No library: three bar charts and one line chart do not need one.
 */

export type ChartKind = "scenario-warming" | "observed-warming" | "sea-level-rate" | "cost-decline";

type Mode = "inline" | "file";

type Bar = { label: string; value: number; low?: number; high?: number };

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
  .chart-bar { fill: #1f5fa8; }
  .chart-range { stroke: #1b2230; stroke-width: 1.5; }
  .chart-line { fill: none; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
  .chart-dot { stroke: #ffffff; stroke-width: 2; }
  .s-ssp-1 { stroke: #0a7f99; } .s-ssp-2 { stroke: #173c66; } .s-ssp-3 { stroke: #b45f06; } .s-ssp-4 { stroke: #c81d25; } .s-ssp-5 { stroke: #7a1518; }
  .f-ssp-1 { fill: #0a7f99; } .f-ssp-2 { fill: #173c66; } .f-ssp-3 { fill: #b45f06; } .f-ssp-4 { fill: #c81d25; } .f-ssp-5 { fill: #7a1518; }
  .chart-label { font: 600 13px "IBM Plex Sans", Arial, sans-serif; }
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

const yScale = (max: number) => (value: number): number =>
  PAD.top + (H - PAD.top - PAD.bottom) * (1 - value / max);

const gridLines = (max: number, step: number, unit: string): string => {
  const y = yScale(max);
  let out = "";
  for (let v = 0; v <= max + 1e-9; v += step) {
    const yy = round(y(v));
    out += `<line class="chart-grid" x1="${PAD.left}" x2="${W - PAD.right}" y1="${yy}" y2="${yy}"/>`;
    out += `<text class="chart-axis" x="${PAD.left - 10}" y="${round(y(v) + 5)}" text-anchor="end">${round(v)}</text>`;
  }
  out += `<text class="chart-axis" x="${PAD.left}" y="${PAD.top - 18}">${esc(unit)}</text>`;
  return out;
};

const barChart = (mode: Mode, title: string, bars: Bar[], max: number, step: number, unit: string, format: (v: number) => string): string => {
  const y = yScale(max);
  const plotW = W - PAD.left - PAD.right;
  const slot = plotW / bars.length;
  const barW = Math.min(96, slot * 0.5);
  let body = gridLines(max, step, unit);
  bars.forEach((bar, i) => {
    const cx = PAD.left + slot * (i + 0.5);
    const top = y(bar.value);
    body += `<rect class="chart-bar" x="${round(cx - barW / 2)}" y="${round(top)}" width="${round(barW)}" height="${round(y(0) - top)}" rx="2"/>`;
    if (bar.low !== undefined && bar.high !== undefined) {
      const yl = round(y(bar.low));
      const yh = round(y(bar.high));
      body += `<line class="chart-range" x1="${round(cx)}" x2="${round(cx)}" y1="${yl}" y2="${yh}"/>`;
      body += `<line class="chart-range" x1="${round(cx - 8)}" x2="${round(cx + 8)}" y1="${yh}" y2="${yh}"/>`;
      body += `<line class="chart-range" x1="${round(cx - 8)}" x2="${round(cx + 8)}" y1="${yl}" y2="${yl}"/>`;
    }
    // With a range the value sits beside the bar, on the background, never on the bar itself.
    body += bar.high !== undefined
      ? `<text class="chart-value" x="${round(cx + barW / 2 + 8)}" y="${round(top + 5)}">${esc(format(bar.value))}</text>`
      : `<text class="chart-value" x="${round(cx)}" y="${round(top - 10)}" text-anchor="middle">${esc(format(bar.value))}</text>`;
    body += `<text class="chart-axis" x="${round(cx)}" y="${H - PAD.bottom + 24}" text-anchor="middle">${esc(bar.label)}</text>`;
  });
  return `${open(mode, title)}${body}</svg>`;
};

export const SCENARIOS = [
  { id: "ssp1-19", name: "SSP1-1.9", values: [1.5, 1.6, 1.4], cls: "ssp-1" },
  { id: "ssp1-26", name: "SSP1-2.6", values: [1.5, 1.7, 1.8], cls: "ssp-2" },
  { id: "ssp2-45", name: "SSP2-4.5", values: [1.5, 2.0, 2.7], cls: "ssp-3" },
  { id: "ssp3-70", name: "SSP3-7.0", values: [1.5, 2.1, 3.6], cls: "ssp-4" },
  { id: "ssp5-85", name: "SSP5-8.5", values: [1.6, 2.4, 4.4], cls: "ssp-5" },
] as const;

export const PERIODS = ["2011–2020", "2021–2040", "2041–2060", "2081–2100"] as const;
export const OBSERVED_2011_2020 = 1.09;

const scenarioChart = (mode: Mode, title: string): string => {
  const max = 5;
  const y = yScale(max);
  const labelSpace = 96;
  const plotRight = W - PAD.right - labelSpace;
  const x = (i: number): number => PAD.left + 16 + ((plotRight - PAD.left - 16) * i) / (PERIODS.length - 1);
  let body = gridLines(max, 1, "°C");
  PERIODS.forEach((period, i) => {
    body += `<text class="chart-axis" x="${round(x(i))}" y="${H - PAD.bottom + 24}" text-anchor="middle">${period}</text>`;
  });
  body += `<text class="chart-axis" x="${round(x(0))}" y="${H - PAD.bottom + 42}" text-anchor="middle">observed</text>`;
  // Label positions: end values are 1.4, 1.8, 2.7, 3.6, 4.4; the first two sit 0.4 °C apart, so nudge them.
  const labelY = [y(1.4) + 10, y(1.8) - 2, y(2.7) + 5, y(3.6) + 5, y(4.4) + 5];
  SCENARIOS.forEach((s, k) => {
    const points = [OBSERVED_2011_2020, ...s.values].map((v, i) => `${round(x(i))},${round(y(v))}`);
    body += `<g class="chart-series" data-series="${s.id}">`;
    body += `<polyline class="chart-line s-${s.cls}" points="${points.join(" ")}"/>`;
    s.values.forEach((v, i) => {
      body += `<circle class="chart-dot f-${s.cls}" cx="${round(x(i + 1))}" cy="${round(y(v))}" r="4"/>`;
    });
    body += `<text class="chart-label f-${s.cls}" x="${round(plotRight + 12)}" y="${round(labelY[k] ?? 0)}">${s.name}</text>`;
    body += `</g>`;
  });
  body += `<circle class="chart-dot chart-observed" cx="${round(x(0))}" cy="${round(y(OBSERVED_2011_2020))}" r="5"/>`;
  return `${open(mode, title)}${body}</svg>`;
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
      return barChart(mode, title, [
        { label: "Land", value: 1.59, low: 1.34, high: 1.83 },
        { label: "Global", value: 1.09, low: 0.95, high: 1.2 },
        { label: "Ocean", value: 0.88, low: 0.68, high: 1.01 },
      ], 2, 0.5, "°C", (v) => `${v.toFixed(2)} °C`);
    case "sea-level-rate":
      return barChart(mode, title, [
        { label: "1901–1971", value: 1.3, low: 0.6, high: 2.1 },
        { label: "1971–2006", value: 1.9, low: 0.8, high: 2.9 },
        { label: "2006–2018", value: 3.7, low: 3.2, high: 4.2 },
      ], 5, 1, "mm a year", (v) => `${v.toFixed(1)} mm`);
    case "cost-decline":
      return barChart(mode, title, [
        { label: "Solar energy", value: 85 },
        { label: "Wind energy", value: 55 },
        { label: "Li-ion batteries", value: 85 },
      ], 100, 25, "% fall", (v) => `−${v}%`);
    case "scenario-warming":
      return scenarioChart(mode, title);
  }
};

/** Small bar sparkline for statement cards. Values only, the card says what they mean. */
export const sparkBars = (series: readonly number[], highlight: number): string => {
  const max = Math.max(...series);
  const w = 96;
  const h = 40;
  const gap = 6;
  const barW = (w - gap * (series.length - 1)) / series.length;
  const bars = series
    .map((v, i) => {
      const bh = Math.max(2, (v / max) * (h - 2));
      const cls = i === highlight ? ' class="on"' : "";
      return `<rect${cls} x="${round(i * (barW + gap))}" y="${round(h - bh)}" width="${round(barW)}" height="${round(bh)}" rx="1.5"/>`;
    })
    .join("");
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${bars}</svg>`;
};
