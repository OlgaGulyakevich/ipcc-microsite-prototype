import { expect, test } from "@playwright/test";
import { PAGES } from "./pages.ts";

const DISCLAIMER = "Unofficial prototype. Not an IPCC product.";

for (const page of PAGES) {
  test(`${page.path}: visible disclaimer, noindex, lang, title and description`, async ({ page: tab }) => {
    await tab.goto(page.path);
    await expect(tab.getByText(DISCLAIMER).first()).toBeVisible();
    await expect(tab.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(tab.locator("html")).toHaveAttribute("lang", page.lang);
    await expect(tab.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
    await expect(tab.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/.+\.png$/);
    expect(await tab.locator("h1").count()).toBe(1);
    await expect(tab.locator("main#main")).toHaveCount(1);
    // the reviewer can always get back to the overview: by the strip, where the page has it, and by the footer on the
    // pages of theme A, which have no strip (Olga, 12.12.2026: the other themes are not ready to be switched to)
    const nav = tab.getByRole("navigation", { name: "Prototype pages" });
    if (await nav.count()) {
      await expect(nav.getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/");
      await expect(nav.locator("a[aria-current]")).toHaveCount(1);
    } else {
      await expect(tab.locator('html[data-direction="a"]')).toHaveCount(1);
      await expect(tab.getByRole("link", { name: "Back to the overview" })).toHaveAttribute("href", "/");
    }
  });

  test(`${page.path}: no request leaves the site before the first click`, async ({ page: tab, baseURL }) => {
    const foreign: string[] = [];
    tab.on("request", (request) => {
      const url = new URL(request.url());
      if (url.origin !== new URL(baseURL ?? "").origin && url.protocol !== "data:") foreign.push(url.href);
    });
    await tab.goto(page.path, { waitUntil: "networkidle" });
    expect(foreign).toEqual([]);
  });
}

for (const page of PAGES) {
  test(`${page.path}: no sideways scroll on a phone @mobile`, async ({ page: tab }) => {
    await tab.setViewportSize({ width: 360, height: 740 });
    await tab.goto(page.path);
    const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
  });
}

test("no IPCC or WMO logo files are referenced", async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(p.path);
    const sources = await page.locator("img").evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).src));
    expect(sources.filter((src) => /ipcc|wmo|logo/i.test(new URL(src).pathname))).toEqual([]);
  }
});

test("hreflang lists only languages with official text", async ({ page }) => {
  await page.goto("/en/wg1/");
  const langs = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((links) => links.map((l) => l.getAttribute("hreflang")));
  expect(langs.sort()).toEqual(["en", "fr", "ru", "x-default"]);
  await page.goto("/en/wg2/");
  const wg2 = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((links) => links.map((l) => l.getAttribute("hreflang")));
  expect(wg2.sort()).toEqual(["en", "x-default"]);
});

test("PDF links show size and page count", async ({ page }) => {
  await page.goto("/en/wg1/");
  const card = page.locator(".card--download").first();
  await expect(card.locator(".card__line > .label:first-child")).toHaveText(/PDF · [\d.]+\s?MB/);
  await expect(card.locator(".card__meta")).toHaveText(/\d+\s?pages/);
});

// Russian counts take three forms: "48 страниц", not "48 с." (Olga, 10.12.2026: the short form read as nothing).
test("Russian page counts are words with the right form", async ({ page }) => {
  await page.goto("/ru/wg1/");
  await expect(page.locator(".card--download .card__meta").first()).toHaveText(/^48\sстраниц$/);
});
