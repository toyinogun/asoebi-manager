import { test, expect } from "@playwright/test";

test("a signed-in user can add a guest to the list", async ({ page }) => {
  const name = `E2E Guest ${Date.now()}`;
  await page.goto("/guests");
  await page.getByTestId("guest-name").fill(name);
  await page.getByTestId("guest-phone").fill("+2348012345678");
  await page.getByTestId("guest-category").selectOption("VILLAGE");
  await page.getByTestId("guest-party-size").fill("3");
  await page.getByTestId("guest-submit").click();

  const row = page.getByRole("row", { name: new RegExp(name) });
  await expect(row).toBeVisible();
  await expect(row.getByText("VILLAGE")).toBeVisible();
});
