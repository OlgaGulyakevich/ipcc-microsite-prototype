import { expect, test } from "@playwright/test";

test("skip link is the first stop and moves focus to main", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("lightbox: opens from the keyboard, focus inside, Escape closes, focus returns", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  const opener = page.locator('[data-lightbox-open="wg1-observed-warming"]');
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.locator("dialog[data-lightbox]");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(dialog.locator("[data-lightbox-png]")).toHaveAttribute("href", /\/figures\/wg1-observed-warming\.png$/);
  await expect(dialog.locator("[data-lightbox-title]")).toHaveText("Figure 1.1");
  // focus stays inside while tabbing
  for (let i = 0; i < 4; i += 1) await page.keyboard.press("Tab");
  expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("lightbox opens from a 'Figure 1.2' reference in the text", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  await page.locator('[data-figure-ref="wg1-scenario-warming"]').first().click();
  await expect(page.locator("dialog[data-lightbox]")).toBeVisible();
  await expect(page.locator("[data-lightbox-title]")).toHaveText("Figure 1.2");
});

test("direction switcher works from the keyboard and lasts for the session", async ({ page }) => {
  await page.goto("/en/wg1/");
  const a = page.getByRole("radio", { name: "A Editorial" });
  await a.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("html")).toHaveAttribute("data-direction", "b");
  await page.goto("/en/wg1/chapter-1/");
  await expect(page.locator("html")).toHaveAttribute("data-direction", "b");
  await expect(page.getByRole("radio", { name: "B Data" })).toBeChecked();
});

test("type pair control changes the fonts", async ({ page }) => {
  await page.goto("/en/wg1/");
  await page.getByLabel("Type pair").selectOption("city");
  await expect(page.locator("html")).toHaveAttribute("data-type", "city");
  const family = await page.locator("h1").evaluate((h) => getComputedStyle(h).fontFamily);
  expect(family).toContain("Unbounded");
});

test("term definition opens in the line from the keyboard and closes with Escape", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  const term = page.locator(".lookup__text .term").first();
  await term.focus();
  await expect(term).toHaveAttribute("role", "button");
  await page.keyboard.press("Enter");
  await expect(term).toHaveAttribute("aria-expanded", "true");
  const definition = page.locator(".lookup__definition").first();
  await expect(definition).toContainText("confidence levels");
  await page.keyboard.press("Escape");
  await expect(term).toHaveAttribute("aria-expanded", "false");
  await expect(term).toBeFocused();
});

test("scenario highlight works with arrow keys and needs no script", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  const all = page.getByRole("radio", { name: "All scenarios" }).first();
  await all.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "SSP1-1.9" }).first()).toBeChecked();
  const opacity = await page.locator('.figure g[data-series="ssp5-85"]').first().evaluate((g) => getComputedStyle(g).opacity);
  expect(Number(opacity)).toBeLessThan(0.5);
});

test("video: nothing from YouTube until play, then a youtube-nocookie player", async ({ page }) => {
  const youtube: string[] = [];
  await page.route(/youtube/, (route) => {
    youtube.push(route.request().url());
    return route.fulfill({ status: 200, contentType: "text/html", body: "<title>player</title>" });
  });
  await page.goto("/en/wg1/", { waitUntil: "networkidle" });
  expect(youtube).toEqual([]);
  const play = page.getByRole("link", { name: /Play video/ });
  await play.focus();
  await page.keyboard.press("Enter");
  const frame = page.locator(".video__frame iframe");
  await expect(frame).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/I1Vx_a6F57Q/);
  await expect(frame).toHaveAttribute("title", /Physical Science Basis/);
});

test("chapter cards and the report link work with Tab and Enter", async ({ page }) => {
  await page.goto("/en/wg1/");
  await page.getByRole("link", { name: "The current state of the climate" }).focus();
  await expect(page.locator(".card--chapter .card__state")).toHaveCSS("opacity", "1");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en\/wg1\/chapter-1\/$/);
});
