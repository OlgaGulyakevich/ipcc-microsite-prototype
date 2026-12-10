/**
 * Report cover drawn from a key: contour lines of a smooth field, like isotherms on a map.
 * One algorithm for every report; the key changes the drawing, the theme tokens colour it.
 * Deterministic, so the cover is the same on every build and in every language.
 */

const hash = (text: string): number => {
  // FNV-1a, 32 bit
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};

const random = (seed: number) => {
  // mulberry32: same seed, same numbers in the same order
  let a = seed;
  return (): number => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

type Point = [number, number];

export type Cover = {
  width: number;
  height: number;
  lines: string[];
  accentLine: string;
  peak: Point;
};

export const makeCover = (key: string, width = 1200, height = 630): Cover => {
  const rand = random(hash(key));
  const bumps = Array.from({ length: 5 }, () => ({
    x: rand() * width,
    y: rand() * height,
    s: (0.16 + rand() * 0.22) * width,
    a: (rand() > 0.3 ? 1 : -0.6) * (0.6 + rand() * 0.6),
  }));
  const tilt = (rand() - 0.5) * 0.6;
  const field = (x: number, y: number): number =>
    bumps.reduce((sum, b) => {
      const dx = x - b.x;
      const dy = y - b.y;
      return sum + b.a * Math.exp(-(dx * dx + dy * dy) / (2 * b.s * b.s));
    }, (y / height) * tilt);

  const cols = 60;
  const rows = Math.round((cols * height) / width);
  const cw = width / cols;
  const ch = height / rows;
  const values: number[][] = [];
  let min = Infinity;
  let max = -Infinity;
  // The dot marks the highest point of the middle of the drawing, not of the whole: each theme crops the
  // cover differently (a tall column in A, a 6 : 1 band in B, a low band in C), and a peak near an edge
  // was cut in half (Olga, 10.12.2026). The middle quarter-to-three-quarters across and 38-62 % down
  // stays in view in every crop.
  let peak: Point = [width / 2, height / 2];
  let peakValue = -Infinity;
  const inMiddle = (x: number, y: number): boolean => x >= width * 0.25 && x <= width * 0.75 && y >= height * 0.38 && y <= height * 0.62;
  for (let j = 0; j <= rows; j += 1) {
    const row: number[] = [];
    for (let i = 0; i <= cols; i += 1) {
      const v = field(i * cw, j * ch);
      row.push(v);
      if (v < min) min = v;
      if (v > max) max = v;
      if (v > peakValue && inMiddle(i * cw, j * ch)) {
        peakValue = v;
        peak = [i * cw, j * ch];
      }
    }
    values.push(row);
  }

  const levels = 11;
  const lines: string[] = [];
  const at = (i: number, j: number): number => values[j]?.[i] ?? 0;
  const lerp = (a: number, b: number, level: number): number => (level - a) / (b - a || 1);

  for (let k = 1; k < levels; k += 1) {
    const level = min + ((max - min) * k) / levels;
    const segments: [Point, Point][] = [];
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const tl = at(i, j);
        const tr = at(i + 1, j);
        const br = at(i + 1, j + 1);
        const bl = at(i, j + 1);
        const x0 = i * cw;
        const y0 = j * ch;
        const edges: Point[] = [];
        if (tl < level !== tr < level) edges.push([x0 + cw * lerp(tl, tr, level), y0]);
        if (tr < level !== br < level) edges.push([x0 + cw, y0 + ch * lerp(tr, br, level)]);
        if (bl < level !== br < level) edges.push([x0 + cw * lerp(bl, br, level), y0 + ch]);
        if (tl < level !== bl < level) edges.push([x0, y0 + ch * lerp(tl, bl, level)]);
        if (edges.length === 2) segments.push([edges[0] as Point, edges[1] as Point]);
        if (edges.length === 4) {
          segments.push([edges[0] as Point, edges[1] as Point]);
          segments.push([edges[2] as Point, edges[3] as Point]);
        }
      }
    }
    lines.push(joinSegments(segments));
  }

  const accentIndex = Math.floor(levels * 0.62);
  return {
    width,
    height,
    lines: lines.filter((_, k) => k !== accentIndex - 1),
    accentLine: lines[accentIndex - 1] ?? "",
    peak,
  };
};

const key = ([x, y]: Point): string => `${Math.round(x * 10)},${Math.round(y * 10)}`;
const fmt = ([x, y]: Point): string => `${Math.round(x)} ${Math.round(y)}`;

// Joins loose marching-squares segments into polylines: a much shorter path string.
const joinSegments = (segments: [Point, Point][]): string => {
  const byEnd = new Map<string, number[]>();
  segments.forEach(([a, b], index) => {
    for (const p of [a, b]) {
      const list = byEnd.get(key(p)) ?? [];
      list.push(index);
      byEnd.set(key(p), list);
    }
  });
  const used = new Set<number>();
  const paths: string[] = [];
  segments.forEach((seg, start) => {
    if (used.has(start)) return;
    used.add(start);
    const chain: Point[] = [seg[0], seg[1]];
    const grow = (atEnd: boolean): void => {
      for (;;) {
        const tip = atEnd ? chain[chain.length - 1] : chain[0];
        if (!tip) return;
        const next = (byEnd.get(key(tip)) ?? []).find((n) => !used.has(n));
        if (next === undefined) return;
        used.add(next);
        const s = segments[next];
        if (!s) return;
        const other = key(s[0]) === key(tip) ? s[1] : s[0];
        if (atEnd) chain.push(other);
        else chain.unshift(other);
      }
    };
    grow(true);
    grow(false);
    if (chain.length < 4) return; // drop specks
    // Thin the polyline: a point closer than 10px to the last kept one adds bytes and raster work, not shape.
    const kept: Point[] = [];
    for (const p of chain) {
      const last = kept[kept.length - 1];
      if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= 10 || p === chain[chain.length - 1]) kept.push(p);
    }
    paths.push(`M${kept.map(fmt).join("L")}`);
  });
  return paths.join("");
};
