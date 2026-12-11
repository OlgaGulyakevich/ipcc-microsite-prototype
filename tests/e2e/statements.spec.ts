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

// Every listed part opens, as in the real report: a row leads to its part's page, which says it is not built
// (Olga, 10.12.2026).
test("a chapter row opens its part's page", async ({ page }) => {
  await page.goto("/en/wg1/");
  await page.getByRole("link", { name: "Human Influence on the Climate System" }).click();
  await expect(page).toHaveURL(/\/en\/wg1\/parts\/chapter-3\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Human Influence on the Climate System");
  await expect(page.getByText("Not built in this prototype")).toBeVisible();
});

// The annexes are rows under their heading, each a link to its file, nothing to open first (Olga, 11.12.2026:
// a file card that opened a list over the page looked like its neighbours and did something else).
test("every annex is a visible link to its file", async ({ page }) => {
  await page.goto("/en/wg1/");
  // a section of its own since 11.12.2026, so a heading of the second level
  await expect(page.getByRole("heading", { level: 2, name: /Annexes and index/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Annexes and index/ })).toHaveCount(0);
  const glossary = page.getByRole("link", { name: "Annex VII: Glossary" });
  await expect(glossary).toBeVisible();
  await expect(glossary).toHaveAttribute("href", /IPCC_AR6_WGI_AnnexVII\.pdf$/);
});

// A part page is in English only; a reader who came from the Russian home goes back to it, in Russian.
test("a part page opened from the Russian home leads back to it", async ({ page }) => {
  await page.goto("/ru/wg1/");
  await page.getByRole("link", { name: "Human Influence on the Climate System" }).click();
  await expect(page).toHaveURL(/\/en\/wg1\/parts\/chapter-3\/\?from=ru$/);
  const back = page.locator('a[data-report-home="button"]');
  await expect(back).toHaveAttribute("href", /\/ru\/wg1\/#h-chapters$/);
  await expect(back).toContainText("Физическая научная основа");
});

// The built chapter is English only too: opened from the French home, its way back is French.
test("the chapter opened from the French home leads back to it", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/?from=fr");
  await expect(page.locator('a[data-report-home="button"]')).toHaveAttribute("href", /\/fr\/wg1\/$/);
  await expect(page.locator('a[data-report-home="brand"]')).toHaveAttribute("href", /\/fr\/wg1\/$/);
});

// A chapter ends with the way on to the next part, not only back home (Impeccable, 11.12.2026).
test("the chapter ends with a link to the next part", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  await page.getByRole("link", { name: /^Next: Chapter 2/ }).click();
  await expect(page).toHaveURL(/\/en\/wg1\/parts\/chapter-2\/$/);
  await expect(page.getByText("It is in the Full Report")).toBeVisible();
});
