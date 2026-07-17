import { test, expect } from "@playwright/test";

test("a signed-in user can log a sprayed cash gift", async ({ page }) => {
  const giver = `E2E Sprayer ${Date.now()}`;
  await page.goto("/gifts");

  await page.getByTestId("gift-giver").fill(giver);
  await page.getByTestId("gift-amount").fill("75000");
  await page.getByTestId("gift-method").selectOption("SPRAY");
  await page.getByTestId("gift-note").fill("Sprayed during the couple's entrance");
  await page.getByTestId("gift-submit").click();

  const row = page.getByRole("row", { name: new RegExp(giver) });
  await expect(row).toBeVisible();
  await expect(row.getByText("₦75,000")).toBeVisible();
  await expect(row.locator("span").filter({ hasText: /^SPRAY$/ })).toBeVisible();
});
