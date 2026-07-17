import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll } from "./helpers";

// Completing a checklist task must update the dashboard progress summary.
test("checklist completion updates the dashboard summary", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  // Create a fresh task so the toggle always moves the percentage.
  const title = `E2E task ${Date.now()}`;
  await page.goto("/checklist");
  await expectNoHorizontalScroll(page);
  await page.getByTestId("task-title").fill(title);
  await page.getByTestId("task-submit").click();
  const row = page.locator("li", { hasText: title });
  await expect(row).toBeVisible();

  await page.goto("/dashboard");
  const before = Number(
    (await page.getByTestId("dashboard-checklist-pct").innerText()).replace("%", ""),
  );

  await page.goto("/checklist");
  // click() not check(): the checkbox is controlled and only flips after the
  // PATCH + reload round-trip.
  await page
    .locator("li", { hasText: title })
    .locator('input[type="checkbox"]')
    .click();
  await expect(
    page.locator("li", { hasText: title }).locator('input[type="checkbox"]'),
  ).toBeChecked();

  await page.goto("/dashboard");
  await expectNoHorizontalScroll(page);
  const after = Number(
    (await page.getByTestId("dashboard-checklist-pct").innerText()).replace("%", ""),
  );
  expect(after).toBeGreaterThan(before);

  // Clean up: remove the task so re-runs start from the same state.
  await page.goto("/checklist");
  await page
    .locator("li", { hasText: title })
    .getByRole("button", { name: "Remove" })
    .click();
  await expect(page.locator("li", { hasText: title })).toHaveCount(0);
});
