/**
 * Page weight of the live prototype as the README reports it: a phone (Pixel 7 in Playwright), cache off,
 * the first load plus 5 seconds, two runs per page. Unpacked is what the browser parses (decoded bytes),
 * over the network is what it downloads (encoded bytes). KB here is 1024 bytes.
 *
 *   npx tsx scripts/measure-weight.ts [base-url]
 */
import { chromium, devices } from "@playwright/test";

const BASE = process.argv[2] ?? "https://olgagulyakevich.github.io/ipcc-microsite-prototype";
const PAGES = { report: "/en/wg1/", chapter: "/en/wg1/chapter-1/" };
type Req = { url?: string; type?: string; decoded?: number; wire?: number };

const browser = await chromium.launch();
for (const [name, path] of Object.entries(PAGES)) {
  for (const run of [1, 2]) {
    const context = await browser.newContext({ ...devices["Pixel 7"] });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    const requests = new Map<string, Req>();
    const entry = (id: string): Req => requests.get(id) ?? (requests.set(id, {}), requests.get(id) as Req);
    cdp.on("Network.responseReceived", (e) => Object.assign(entry(e.requestId), { url: e.response.url, type: e.type }));
    cdp.on("Network.dataReceived", (e) => { const r = entry(e.requestId); r.decoded = (r.decoded ?? 0) + e.dataLength; });
    cdp.on("Network.loadingFinished", (e) => { entry(e.requestId).wire = e.encodedDataLength; });
    await page.goto(BASE + path, { waitUntil: "load" });
    await page.waitForTimeout(5000);
    const all = [...requests.values()].filter((r) => r.url && !r.url.startsWith("data:"));
    const own = new URL(BASE).hostname;
    const thirdParty = [...new Set(all.map((r) => new URL(r.url ?? "").hostname))].filter((h) => h !== own);
    const sum = (key: "decoded" | "wire"): number => Math.round(all.reduce((a, r) => a + (r[key] ?? 0), 0) / 1024);
    const inline = await page.evaluate(() =>
      [...document.querySelectorAll("script:not([src])")].reduce((a, s) => a + new TextEncoder().encode(s.textContent ?? "").length, 0),
    );
    console.log(JSON.stringify({
      name, run, requests: all.length, thirdParty,
      unpackedKB: sum("decoded"), networkKB: sum("wire"),
      scriptFiles: all.filter((r) => r.type === "Script").length, inlineScriptKB: Math.round(inline / 102.4) / 10,
    }));
    await context.close();
  }
}
await browser.close();
