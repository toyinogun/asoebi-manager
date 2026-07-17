import { test, expect } from "@playwright/test";

test("a signed-in user can schedule a wedding event", async ({ page }) => {
  const name = `E2E Thanksgiving ${Date.now()}`;
  await page.goto("/events");

  await page.getByTestId("event-name").fill(name);
  await page.getByTestId("event-type").selectOption("THANKSGIVING");
  await page.getByTestId("event-date").fill("2026-12-27T09:30");
  await page.getByTestId("event-venue").fill("All Saints Church, Onitsha");
  await page.getByTestId("event-submit").click();

  await expect(page.getByText(name)).toBeVisible();
  await expect(page.getByText("All Saints Church, Onitsha").first()).toBeVisible();
});
