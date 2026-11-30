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

// With the contents beside the text, SPM codes hang in the margin: the first line of a coded
// paragraph starts at the same edge as every other line.
test("chapter: coded paragraphs start their text at the text edge on a wide screen", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "the codes hang only beside the contents column");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en/wg1/chapter-1/");
  const offsets = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".prose p[data-code]")].map((p) => {
      const code = p.querySelector(".spm-code");
      let next = code?.nextSibling ?? null;
      while (next && !next.textContent?.trim()) next = next.nextSibling;
      if (!next) return 0;
      const range = document.createRange();
      range.selectNodeContents(next);
      const first = range.getClientRects()[0];
      return first ? Math.round(first.left - p.getBoundingClientRect().left) : 0;
    }),
  );
  expect(offsets.length).toBeGreaterThan(3);
  for (const offset of offsets) expect(Math.abs(offset)).toBeLessThanOrEqual(1);
});
