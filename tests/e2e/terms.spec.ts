import { expect, test } from "@playwright/test";

// Every term in a paragraph opens in the line. Before, only the first did; the next one looked the
// same and jumped the page to the glossary (found by the interface review, 30.11.2026).
test("a second term in the same paragraph opens in the line, not in the glossary", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one run is enough");
  await page.goto("/en/wg1/chapter-1/");
  const box = page.locator(".lookup").filter({ has: page.locator(".lookup__text .term:nth-of-type(2)") }).first();
  const terms = box.locator(".lookup__text .term");
  await expect(terms.nth(1)).toHaveAttribute("role", "button");

  await terms.nth(0).click();
  await expect(terms.nth(0)).toHaveAttribute("aria-expanded", "true");
  const before = await page.evaluate(() => window.scrollY);

  await terms.nth(1).click();
  await expect(terms.nth(1)).toHaveAttribute("aria-expanded", "true");
  await expect(terms.nth(0)).toHaveAttribute("aria-expanded", "false");
  expect(page.url()).not.toContain("#term-");
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(200);

  await page.keyboard.press("Escape");
  await expect(terms.nth(1)).toHaveAttribute("aria-expanded", "false");
  await expect(terms.nth(1)).toBeFocused();
});
