import { expect, test } from "@playwright/test";

// The reader pill on phones: hidden while the chapter head is in view, then names the current
// section; a press opens the contents, a link in them takes the reader there and closes them.
test("chapter on a phone: the pill names the section and opens the contents @mobile", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "the pill exists below 64rem");
  await page.goto("/en/wg1/chapter-1/");
  const pill = page.locator(".reader-pill__section");
  await expect(pill).toBeHidden();

  // A section becomes current once its heading passes a third of the screen, as when reading.
  await page.evaluate(() => document.getElementById("observed-warming")?.scrollIntoView({ block: "start" }));
  await expect(pill).toBeVisible();
  await expect(page.locator("[data-reader-current]")).toHaveText("Observed warming");

  await pill.tap();
  const menu = page.locator("#chapter-contents");
  await expect(menu).toBeVisible();
  await expect(menu.locator('a[aria-current="true"]')).toHaveText("Observed warming");

  await menu.getByRole("link", { name: "Top of the chapter" }).tap();
  await expect(menu).toBeHidden();
  await expect(pill).toBeHidden();

  // The arrow beside it goes to the top in one press.
  await page.evaluate(() => document.getElementById("extremes")?.scrollIntoView({ block: "start" }));
  await expect(pill).toBeVisible();
  await page.getByRole("link", { name: "Top of the chapter" }).first().tap();
  await expect(pill).toBeHidden();
});
