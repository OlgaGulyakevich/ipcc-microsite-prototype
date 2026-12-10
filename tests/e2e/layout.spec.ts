import { expect, test } from "@playwright/test";

// Statement cards share their rows (subgrid): a unit that wraps or a missing confidence level must
// not push the code or the action of one card below its neighbours. Broke once when a container
// query was put on the grid cell, which turns subgrid off (30.11.2026).
// Theme B shows its numbers as a table (StatTable), so its home has no cards to compare.
for (const path of ["/en/wg1/", "/en/cities/"]) {
  test(`${path}: statement cards in a row keep code and action on one line`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "rows are compared where cards stand side by side");
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(path);
    const rows = await page.evaluate(() => {
      const byRow = new Map<number, { code: number; action: number }[]>();
      for (const card of document.querySelectorAll(".stat-grid .card--statement")) {
        const top = Math.round(card.getBoundingClientRect().top);
        const code = card.querySelector(".card__foot .label")?.getBoundingClientRect().top ?? 0;
        const action = card.querySelector(".card__action")?.getBoundingClientRect().top ?? 0;
        byRow.set(top, [...(byRow.get(top) ?? []), { code: Math.round(code), action: Math.round(action) }]);
      }
      return [...byRow.values()];
    });
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(new Set(row.map((c) => c.code)).size, "codes on one line").toBe(1);
      expect(new Set(row.map((c) => c.action)).size, "actions on one line").toBe(1);
    }
  });
}


// The contents stand beside the page on a wide screen and stay there while it scrolls, never over the
// text. Broke twice on 10.12.2026: a sticky list inside the chapter's sticky column slid over the source
// line, and the UI kit lost its two columns when the chapter grid moved into the article.
for (const path of ["/ui-kit/", "/en/wg1/chapter-1/"]) {
  test(`${path}: the contents stay beside the text while the page scrolls`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "two columns exist on a wide screen only");
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(path);
    for (const share of [0, 0.5, 1]) {
      await page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), share);
      await page.waitForTimeout(100);
      const gap = await page.evaluate(() => {
        const toc = document.querySelector(".toc")?.getBoundingClientRect();
        const text = document.querySelector("main h1")?.getBoundingClientRect();
        return toc && text ? Math.round(text.left - toc.right) : null;
      });
      expect(gap, `contents end left of the text at ${share * 100}% of the page`).toBeGreaterThan(0);
    }
  });
}
