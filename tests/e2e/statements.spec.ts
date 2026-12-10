import { expect, test } from "@playwright/test";

// Theme B shows its numbers as a table: each row with a section is one link that names the SPM code,
// and the confidence is said in words (StatTable, 10.12.2026).
test("B home: every number row leads to its chapter section and names its SPM code", async ({ page }) => {
  await page.goto("/en/wg2/");
  const links = page.locator(".stat-table__link");
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    await expect(link).toHaveAccessibleName(/SPM [A-D]\.\d/);
    await expect(link).toHaveAttribute("href", /\/en\/wg2\/chapter-1\/#[a-z-]+$/);
  }
});

// French and Russian statements end like the English ones: a link to the same section of the chapter,
// which exists in English only, so the link says so and keeps the way back (?from=).
for (const lang of ["fr", "ru"]) {
  test(`${lang} home: statement cards lead to the English chapter section`, async ({ page }) => {
    await page.goto(`/${lang}/wg1/`);
    const actions = page.locator(".stat-grid .card__action");
    await expect(actions).toHaveCount(3);
    for (const action of await actions.all()) {
      await expect(action).toHaveAttribute("hreflang", "en");
      await expect(action).toHaveAttribute("href", new RegExp(`/en/wg1/chapter-1/\\?from=${lang}#[a-z-]+$`));
    }
  });
}
