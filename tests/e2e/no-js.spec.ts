import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("chapter is complete without JavaScript", async ({ page }) => {
  await page.goto("/en/wg1/chapter-1/");
  await expect(page.locator("h1")).toHaveText("Framing, Context and Methods");
  await expect(page.locator(".figure")).toHaveCount(3);
  await expect(page.locator('[data-lightbox-open="wg1-observed-warming"]')).toHaveAttribute("href", "/figures/wg1-observed-warming.svg");
  await expect(page.locator(".term").first()).toHaveAttribute("href", /#term-/);
  await expect(page.locator(".glossary dt")).not.toHaveCount(0);
  await expect(page.locator(".toc a")).toHaveCount(6);
  // the footer's links into the prototype are hidden until those pages are ready (Olga, 12.12.2026)
  await expect(page.locator(".site-footer__meta")).toHaveCount(0);
});

test("UI kit theme preview needs JavaScript, so without it it is not shown", async ({ page }) => {
  await page.goto("/ui-kit/");
  await expect(page.locator("[data-switcher]")).toBeHidden();
});

test("video falls back to a link to YouTube", async ({ page }) => {
  await page.goto("/en/wg1/");
  await expect(page.getByRole("link", { name: /Play video/ })).toHaveAttribute("href", "https://www.youtube.com/watch?v=I1Vx_a6F57Q");
});
