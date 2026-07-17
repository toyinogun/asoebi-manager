import { expect, test } from "@playwright/test";
import { NO_AUTH, TINY_PNG, expectNoHorizontalScroll } from "./helpers";

// Uploading a photo in the dashboard makes it render in the public gallery.
test("uploaded photo renders in the public gallery", async ({ page, browser }) => {
  const caption = `E2E moment ${Date.now()}`;

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/photos");
  await expectNoHorizontalScroll(page);

  await page.getByTestId("photo-caption").fill(caption);
  await page.getByTestId("photo-file").setInputFiles({
    name: "e2e-moment.png",
    mimeType: "image/png",
    buffer: TINY_PNG,
  });
  await page.getByTestId("photo-submit").click();

  const figure = page.locator("figure", {
    has: page.locator(`img[alt="${caption}"]`),
  });
  await expect(figure).toBeVisible();

  // The public gallery (unauthenticated) shows the new photo.
  const anon = await browser.newContext({ storageState: NO_AUTH });
  const publicPage = await anon.newPage();
  await publicPage.setViewportSize({ width: 390, height: 844 });
  await publicPage.goto("/w/adaeze-and-emeka");
  await expectNoHorizontalScroll(publicPage);
  const img = publicPage.locator(`img[alt="${caption}"]`);
  await img.scrollIntoViewIfNeeded();
  await expect(img).toBeVisible();
  // The gallery lazy-loads; poll until the image bytes have actually arrived.
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);
  await anon.close();

  // Clean up: delete the uploaded photo from the dashboard.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.reload();
  const fig = page.locator("figure", { has: page.locator(`img[alt="${caption}"]`) });
  await fig.hover();
  await fig.getByRole("button", { name: "Delete" }).click();
  await expect(page.locator(`img[alt="${caption}"]`)).toHaveCount(0);
});
