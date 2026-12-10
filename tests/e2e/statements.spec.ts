import { expect, test } from "@playwright/test";

// French and Russian statements are the English ones (A.1.2, A.1.7, A.2.1, B.1), each a link to the same
// section of the chapter,
// which exists in English only, so the link says so and keeps the way back (?from=).
for (const lang of ["fr", "ru"]) {
  test(`${lang} home: statement cards lead to the English chapter section`, async ({ page }) => {
    await page.goto(`/${lang}/wg1/`);
    const actions = page.locator(".stat-grid .card__link");
    await expect(actions).toHaveCount(4);
    for (const action of await actions.all()) {
      await expect(action).toHaveAttribute("hreflang", "en");
      await expect(action).toHaveAttribute("href", new RegExp(`/en/wg1/chapter-1/\\?from=${lang}#[a-z-]+$`));
    }
  });
}
