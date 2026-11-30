import { expect, test } from "@playwright/test";

// Statement cards share their rows (subgrid): a unit that wraps or a missing confidence level must
// not push the code or the action of one card below its neighbours. Broke once when a container
// query was put on the grid cell, which turns subgrid off (30.11.2026).
for (const path of ["/en/wg1/", "/en/wg2/", "/en/cities/"]) {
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

