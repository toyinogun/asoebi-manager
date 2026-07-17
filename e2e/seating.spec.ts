import { test, expect } from "@playwright/test";

test("a signed-in user can add a seating table", async ({ page }) => {
  const name = `E2E Table ${Date.now()}`;
  await page.goto("/seating");

  await page.getByTestId("table-name").fill(name);
  await page.getByTestId("table-capacity").fill("6");
  await page.getByTestId("table-submit").click();

  const card = page.getByTestId(`table-${name}`);
  await expect(card).toBeVisible();
  await expect(card.getByRole("heading", { name })).toBeVisible();
  await expect(card.getByText("0/6 seats filled")).toBeVisible();
});
