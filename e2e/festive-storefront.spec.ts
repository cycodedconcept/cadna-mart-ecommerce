import { expect, test } from "@playwright/test";

test("festive storefront counts down to midnight WAT and announces launch", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-04T22:59:00Z") });
  await page.clock.pauseAt(new Date("2026-12-04T22:59:58Z"));
  await page.goto("/");
  await expect(page.getByRole("link", { name: "CMAFRICA home" })).toBeVisible();
  await expect(page.getByRole("timer")).toContainText("02Seconds");
  await page.clock.fastForward(2000);
  await expect(page.getByText("PUBLIC ACCESS IS HERE", { exact: true })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(page.locator(".product-card").first()).toHaveCSS("border-top-width", "0px");
  await page.getByRole("button", { name: "Pause snow" }).click();
  await expect(page.locator(".snowfall")).toBeHidden();
  await page.getByRole("button", { name: "Resume snow" }).click();
  await expect(page.locator(".snowfall")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("reduced motion disables snow across storefront pages", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/catalogue");
  await expect(page.locator(".snowfall")).toBeHidden();
  await expect(page.getByRole("button", { name: "Pause snow" })).toBeHidden();
  await expect(page.getByRole("link", { name: "CMAFRICA home" })).toBeVisible();
});

test("full-screen carousel rotates, pauses, wraps and supports reduced motion", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-02T11:59:00Z") });
  await page.clock.pauseAt(new Date("2026-12-02T12:00:00Z"));
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "Christmas highlights" });
  await expect(carousel.getByRole("heading", { name: "A little more joy. A lot more giving." })).toBeVisible();
  await page.clock.fastForward(7000);
  await expect(carousel.getByRole("heading", { name: "Wrapped in love. Delivered with joy." })).toBeVisible();
  await carousel.getByRole("button", { name: "Next slide", exact: true }).click();
  await expect(carousel.getByRole("heading", { name: "Their next favourite. Your festive find." })).toBeVisible();
  await page.clock.fastForward(14000);
  await expect(carousel.getByRole("heading", { name: "Their next favourite. Your festive find." })).toBeVisible();
  await carousel.getByRole("button", { name: "Next slide", exact: true }).click();
  await expect(carousel.getByRole("heading", { name: "A little more joy. A lot more giving." })).toBeVisible();
  await carousel.getByRole("button", { name: "Previous slide", exact: true }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(carousel.getByRole("heading", { name: "Their next favourite. Your festive find." })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.clock.fastForward(14000);
  await expect(carousel.getByRole("heading", { name: "A little more joy. A lot more giving." })).toBeVisible();
  await expect(carousel.getByRole("button", { name: /slideshow/ })).toHaveCount(0);
  const bounds = await carousel.boundingBox();
  expect(bounds?.width).toBe(page.viewportSize()?.width);
  expect(bounds?.height).toBeGreaterThanOrEqual(page.viewportSize()?.height ?? 0);
  await expect(page.locator(".product-christmas-cap")).toHaveCount(0);
  await expect(page.locator("footer .brand-logo")).toHaveAttribute("src", "/images/footer-logo.png");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("first-visit Santa, restored partner image and bag favicon", async ({ page }) => {
  await page.goto('/');
  const santa = page.locator('.santa-flight img');
  await expect(santa).toHaveCSS('animation-iteration-count', '1');
  await expect(page.locator('.page-margin-decoration')).toHaveCount(0);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon-bag.png');
  await expect(page.locator('.partner-grid button').nth(1).locator('img')).toHaveAttribute('src', '/images/partner.png');
  await santa.evaluate(element => { element.getAnimations()[0].finish(); });
  await expect(page.locator('.santa-flight')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.santa-flight')).toHaveCount(0);
  await page.goto('/catalogue');
  await expect(page.locator('.santa-flight')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
