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

test("lightbox opened with a mouse shows no focus ring on Close; Tab reaches Close, then the downloads", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  await page.locator('[data-lightbox-open="wg1-observed-warming"]').click();
  const dialog = page.locator("dialog[data-lightbox]");
  await expect(dialog).toBeFocused();
  const close = dialog.getByRole("button", { name: "Close" });
  expect(await close.evaluate((b) => b.matches(":focus-visible"))).toBe(false);
  // Close comes first, alone in its corner; the downloads follow, at the bottom
  await page.keyboard.press("Tab");
  expect(await close.evaluate((b) => b === document.activeElement)).toBe(true);
  await page.keyboard.press("Tab");
  expect(await dialog.locator("[data-lightbox-png]").evaluate((a) => a === document.activeElement)).toBe(true);
});

test("lightbox opens from a 'Figure 1.3' reference in the text", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  await page.locator('[data-figure-ref="wg1-scenario-warming"]').first().click();
  await expect(page.locator("dialog[data-lightbox]")).toBeVisible();
  await expect(page.locator("[data-lightbox-title]")).toHaveText("Figure 1.3");
});

test("components page: the theme is chosen from the keyboard and kept in the address", async ({ page }) => {
  await page.goto("/ui-kit/");
  const strip = page.getByRole("navigation", { name: "Prototype pages" });
  await strip.getByRole("link", { name: "B · Data first" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-direction", "b");
  await expect(page).toHaveURL(/direction=b/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-direction", "b");
  await expect(strip.getByRole("link", { name: "B · Data first" })).toHaveAttribute("data-selected", "");
  // a report keeps its own theme: the choice never follows the reader there
  await page.goto("/en/wg1/");
  await expect(page.locator("html")).toHaveAttribute("data-direction", "a");
});

test("type pair control changes the fonts in the UI kit", async ({ page }) => {
  await page.goto("/ui-kit/");
  await page.getByLabel("Type pair").selectOption("city");
  await expect(page.locator("html")).toHaveAttribute("data-type", "city");
  const family = await page.locator("h1").evaluate((h) => getComputedStyle(h).fontFamily);
  expect(family).toContain("Roboto Condensed"); // the city pair's display face since 33a4e39
});

test("figure 1.3: the numbers open on demand, with the level in words and the code", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  const figure = page.locator('.figure[data-chart="scenario-warming"]');
  const table = figure.getByRole("table");
  await expect(table).toBeHidden();
  await figure.getByText("Show the numbers").click();
  await expect(table).toBeVisible();
  await expect(table.getByRole("rowheader", { name: "Very high SSP5-8.5" })).toBeVisible();
  await expect(table.locator("caption")).toContainText("Observed 2011–2020: 1.09");
  await expect(table.getByRole("columnheader")).toHaveText(["Emissions", "2021–2040", "2041–2060", "2081–2100"]);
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

test("video: the poster stays and the frame is busy until the player has loaded", async ({ page }) => {
  let release = (): void => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/youtube/, async (route) => {
    await held;
    await route.fulfill({ status: 200, contentType: "text/html", body: "<title>player</title>" });
  });
  await page.goto("/en/wg1/", { waitUntil: "networkidle" });
  const frameBox = page.locator(".video__frame").first();
  await page.getByRole("link", { name: /Play video/ }).click();

  await expect(frameBox).toHaveAttribute("aria-busy", "true");
  await expect(frameBox.locator(".video__poster")).toBeVisible();

  release();
  await expect(frameBox).not.toHaveAttribute("aria-busy", "true");
  await expect(frameBox.locator(".video__poster")).toHaveCount(0);
  await expect(frameBox.locator("iframe")).toBeFocused();
});

// Theme A: the chapter cards' arrow button stands from the keyboard at once (it waits for the pointer otherwise).
test("chapter cards and the report link work with Tab and Enter", async ({ page }) => {
  await page.goto("/en/wg1/");
  await page.getByRole("link", { name: "The current state of the climate" }).focus();
  await expect(page.locator(".chapter-list li:has(:focus-visible) .chapter-list__go")).toHaveCSS("opacity", "1");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en\/wg1\/chapter-1\/$/);
});

test("term definition has a visible way back, and a press elsewhere closes it", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  const term = page.locator(".lookup__text .term").first();
  await term.click();
  await expect(term).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Back to the text" }).click();
  await expect(term).toHaveAttribute("aria-expanded", "false");
  expect(await term.evaluate((t) => t === document.activeElement)).toBe(true);
  await term.click();
  await page.locator("h1").click();
  await expect(term).toHaveAttribute("aria-expanded", "false");
});

// The current tab of the prototype strip is a window over a copy of the row (PrototypeBar.astro). It travels
// from the tab of the last page: started by a mouse, it moves; by a key, it stands at once (motion.md §9).
const watchWindow = () => {
  (window as unknown as { __travelled: boolean }).__travelled = false;
  addEventListener("transitionrun", (event) => {
    if ((event.target as Element).id === "proto-nav-copy") (window as unknown as { __travelled: boolean }).__travelled = true;
  }, true);
};
const travelled = (page: import("@playwright/test").Page) => page.evaluate(() => (window as unknown as { __travelled: boolean }).__travelled);

test("tab strip: the window stands over the current tab, and its copy is hidden from assistive tech", async ({ page }) => {
  await page.goto("/en/wg1/");
  await expect(page.locator("html")).toHaveAttribute("data-pill", "");
  const copy = page.locator("#proto-nav-copy");
  await expect(copy).toHaveAttribute("aria-hidden", "true");
  await expect(copy).toHaveAttribute("inert", "");
  // edges of the window and of the tab, left top right bottom, in px of the page
  const edges = await page.evaluate(() => {
    const wrap = document.querySelector(".proto-nav-wrap")?.getBoundingClientRect();
    const tab = document.querySelector(".proto-nav-wrap nav [aria-current]")?.getBoundingClientRect();
    const copy = document.getElementById("proto-nav-copy");
    if (!wrap || !tab || !copy) return null;
    const [top = 0, right = 0, bottom = 0, left = 0] = (getComputedStyle(copy).clipPath.match(/-?[\d.]+px/g) ?? []).map(parseFloat);
    return { tab: [tab.left, tab.top, tab.right, tab.bottom], window: [wrap.left + left, wrap.top + top, wrap.right - right, wrap.bottom - bottom] };
  });
  expect(edges).not.toBeNull();
  edges?.window.forEach((edge, i) => expect(Math.abs(edge - (edges.tab[i] ?? 0))).toBeLessThan(1));
});

test("tab strip: a mouse click moves the window to the new tab, on a report page too", async ({ page }) => {
  await page.addInitScript(watchWindow);
  await page.goto("/en/wg1/");
  // a report page loads before its first frame: the window used to land there at once (07.12.2026)
  await page.getByRole("navigation", { name: "Prototype pages" }).getByRole("link", { name: "B · Data first" }).click();
  await expect(page).toHaveURL(/wg2/);
  await page.waitForTimeout(500);
  expect(await travelled(page)).toBe(true);
});

test("tab strip: a key press puts the window in place at once", async ({ page }) => {
  await page.addInitScript(watchWindow);
  await page.goto("/en/wg1/");
  await page.getByRole("navigation", { name: "Prototype pages" }).getByRole("link", { name: "Components" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/ui-kit/);
  await page.waitForTimeout(500);
  expect(await travelled(page)).toBe(false);
});

// On the components page the strip's theme tabs show the page in that theme, in place, and keep it in the
// address; the strip's window stays on Components, the page you are on (Olga, 10.12.2026).
test("components page: the strip's theme tabs repaint the page and keep the choice", async ({ page }) => {
  await page.goto("/ui-kit/");
  const strip = page.getByRole("navigation", { name: "Prototype pages" });
  await strip.getByRole("link", { name: "B · Data first" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-direction", "b");
  await expect(page).toHaveURL(/\/ui-kit\/\?direction=b$/);
  await expect(strip.getByRole("link", { name: "B · Data first" })).toHaveAttribute("data-selected", "");
  await expect(strip.getByRole("link", { name: "Components" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("[data-theme-name]")).toContainText("Data first");
});

test("language menu opens from its button, lists the languages by their own names, closes with Escape", async ({ page }) => {
  await page.goto("/en/wg1/");
  const button = page.getByRole("button", { name: "Languages: English" });
  const menu = page.getByRole("navigation", { name: "Languages" });
  await expect(menu).toBeHidden();
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Français" })).toHaveAttribute("href", "/fr/wg1/");
  await expect(menu.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});
