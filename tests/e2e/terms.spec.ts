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

// Open, the paragraph is invisible and its terms with it. Tab must not walk through them, and the focus
// must sit on the term the reader sees, the copy in the line (motion-debug left-behind and the blind
// reviewer, 12.12.2026). The bracket the term closes stays in the line: "(high confidence): …".
test("an open definition keeps Tab out of the hidden paragraph and its bracket in the line", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one run is enough");
  await page.goto("/en/wg1/chapter-1/");
  const box = page.locator(".lookup").first();
  const term = box.locator(".lookup__text .term").first();
  await term.focus();
  await page.keyboard.press("Enter");
  await expect(term).toHaveAttribute("aria-expanded", "true");

  const copy = box.locator(".lookup__copy");
  await expect(copy).toBeFocused();
  await expect(copy).toHaveAttribute("aria-expanded", "true");
  await expect(box.locator(".lookup__layer")).toContainText("(high confidence):");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Back to the text" })).toBeFocused();
  await page.keyboard.press("Tab");
  // Past the way back, Tab goes on to the next paragraph, not into the hidden one.
  expect(await box.evaluate((el) => el.querySelector(".lookup__text")?.contains(document.activeElement))).toBe(false);

  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(copy).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(term).toHaveAttribute("aria-expanded", "false");
  await expect(term).toBeFocused();
});
