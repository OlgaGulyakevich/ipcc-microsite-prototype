/**
 * Olga's footer heart, as on her own site (hand-heart.js on the portfolio stand, her code): pressed, it lights
 * in her coral at once; pressed by mouse or finger, a haze of soft circles flies out in a ring and melts. From
 * the keyboard and under reduced motion only the colour. One canvas, made on the first press; its loop sleeps
 * when the last circle has gone.
 */
const TAU = Math.PI * 2;
const BOX = 150; // the canvas's CSS size, the same in base.css
const HAZE_COLORS = ["255 124 84", "255 124 84", "255 178 122", "63 178 245"]; // her avatar's colours: coral most, blue least
const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

type Particle = { start: number; angle: number; from: number; to: number; rise: number; duration: number; peak: number; size: number; brush: HTMLCanvasElement };

const random = (min: number, max: number): number => min + Math.random() * (max - min);
const easeOut = (t: number): number => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)); // a fast throw, a long stop
// Show in the first 12 %, hold, dissolve
const fade = (t: number, peak: number): number =>
  t < 0.12 ? (t / 0.12) * peak : t < 0.55 ? peak - ((t - 0.12) / 0.43) * peak * 0.3 : peak * 0.7 * (1 - (t - 0.55) / 0.45);

const makeBrush = (rgb: string): HTMLCanvasElement => {
  const brush = document.createElement("canvas");
  brush.width = brush.height = 32;
  const ctx = brush.getContext("2d");
  if (!ctx) return brush;
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, `rgb(${rgb} / 0.9)`);
  gradient.addColorStop(1, `rgb(${rgb} / 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  return brush;
};

const makeHaze = (button: HTMLElement): (() => void) => {
  const canvas = document.createElement("canvas");
  canvas.className = "hand-heart__haze";
  canvas.setAttribute("aria-hidden", "true");
  button.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const brushes = HAZE_COLORS.map(makeBrush);
  let particles: Particle[] = [];
  let frame = 0;
  let scale = 0;
  const draw = (now: number): void => {
    if (!ctx) return;
    ctx.clearRect(0, 0, BOX, BOX);
    particles = particles.filter((p) => now - p.start < p.duration);
    particles.forEach((p) => {
      const t = Math.max(0, (now - p.start) / p.duration);
      const k = easeOut(t);
      const r = p.from + (p.to - p.from) * k;
      const d = p.size * (0.3 + 0.7 * k);
      ctx.globalAlpha = fade(t, p.peak);
      ctx.drawImage(p.brush, BOX / 2 + Math.cos(p.angle) * r - d / 2, BOX / 2 + Math.sin(p.angle) * r - p.rise * k - d / 2, d, d);
    });
    frame = particles.length ? requestAnimationFrame(draw) : 0;
  };
  return () => {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    if (scale !== dpr) {
      scale = dpr;
      canvas.width = canvas.height = BOX * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const start = performance.now();
    for (let i = 0; i < 90; i += 1) {
      const brush = brushes[Math.floor(random(0, brushes.length))];
      if (!brush) continue;
      particles.push({
        start,
        angle: random(0, TAU),
        from: random(3, 7),
        to: random(20, 52),
        rise: random(3, 12),
        duration: random(900, 1500),
        peak: random(0.3, 0.7),
        size: random(6, 14),
        brush,
      });
    }
    if (!frame) frame = requestAnimationFrame(draw);
  };
};

export const mountHandHeart = (button: HTMLButtonElement): void => {
  let burst: (() => void) | null = null;
  button.addEventListener("click", (event) => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    if (!on || event.detail === 0 || reduceQuery.matches) return;
    burst ??= makeHaze(button);
    burst();
  });
};
