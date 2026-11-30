import { expect, test } from "@playwright/test";

// font-display: optional keeps the fallback for the whole visit when a web font is late, and
// base.css turns font synthesis off. The fallback must then bring its own bold, or every heading,
// label and link on the page drops to regular weight (seen on a slow first load, 30.11.2026).
test("with the web fonts missing, bold text still renders in a real bold fallback face", async ({ page }) => {
  await page.route(/\.woff2$/, (route) => route.abort());
  await page.goto("/en/wg2/");
  const bold = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((face) => face.family.includes("Sans Fallback") && face.weight !== "normal")
      .map((face) => face.status);
  });
  expect(bold).toContain("loaded");
});
