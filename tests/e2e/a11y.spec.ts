import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DIRECTIONS, PAGES } from "./pages.ts";

for (const page of PAGES) {
  for (const direction of DIRECTIONS) {
    test(`axe: ${page.path} in direction ${direction} @mobile`, async ({ page: tab }) => {
      await tab.goto(`${page.path}?direction=${direction}`);
      await expect(tab.locator("html")).toHaveAttribute("data-direction", direction);
      await tab.evaluate(() => document.fonts.ready);
      // Contrast is read on the page at rest: the overview's entrance fades its cards in, and a frame halfway
      // through reads as low contrast (10.12.2026, the B card on a phone).
      await tab.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
      const results = await new AxeBuilder({ page: tab })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
      expect(summary).toEqual([]);
    });
  }
}
