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
  // the way back to the prototype's overview is a plain link: it works without JavaScript (theme A's pages have no
  // strip of themes, so it is the footer's)
  await expect(page.getByRole("link", { name: "Back to the overview" })).toBeVisible();
});

test("UI kit theme preview needs JavaScript, so without it it is not shown", async ({ page }) => {
  await page.goto("/ui-kit/");
  await expect(page.locator("[data-switcher]")).toBeHidden();
});

test("video falls back to a link to YouTube", async ({ page }) => {
  await page.goto("/en/wg1/");
  await expect(page.getByRole("link", { name: /Play video/ })).toHaveAttribute("href", "https://www.youtube.com/watch?v=I1Vx_a6F57Q");
});
