import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DIRECTIONS, PAGES } from "./pages.ts";

for (const page of PAGES) {
  for (const direction of DIRECTIONS) {
    test(`axe: ${page.path} in direction ${direction} @mobile`, async ({ page: tab }) => {
      await tab.goto(`${page.path}?direction=${direction}`);
      await expect(tab.locator("html")).toHaveAttribute("data-direction", direction);
      await tab.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page: tab })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
      expect(summary).toEqual([]);
    });
  }
}
