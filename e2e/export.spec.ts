import { test, expect } from "@playwright/test";

test("the printable invitation list shows the guest list", async ({ page }) => {
  await page.goto("/export");
  await expect(
    page.getByRole("heading", { name: "Printable invitation list" }),
  ).toBeVisible();
  // Seeded demo guest for user A.
  await expect(page.getByText("Chinwe Eze").first()).toBeVisible();
  await expect(page.getByText("Village / Hometown Delegation")).toBeVisible();
});
