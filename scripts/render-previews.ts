/**
 * Screenshots of the three report homes for the overview page: public/previews/<code>@1x.webp (720 × 480)
 * and @2x (1440 × 960). Run against a built site: `npm run build && npm run preview`, then
 * `node scripts/render-previews.ts`. The prototype strip is hidden: the preview shows the report.
 */
import { mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";

const ORIGIN = process.env["PREVIEW_ORIGIN"] ?? "http://localhost:4321";
const OUT = "public/previews";
const TMP = "node_modules/.previews";
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
for (const code of ["wg1", "wg2", "cities"]) {
  await page.goto(`${ORIGIN}/en/${code}/`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: ".proto-bar, .skip-link { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  const png = `${TMP}/${code}.png`;
  await page.screenshot({ path: png });
  execFileSync("optikit", ["img", png, "--out", OUT, "--retina", "-q", "80"], { stdio: "inherit" });
  for (const scale of ["1x", "2x"]) rmSync(`${OUT}/${code}@${scale}.png`, { force: true }); // the page uses WebP only
}
await browser.close();
