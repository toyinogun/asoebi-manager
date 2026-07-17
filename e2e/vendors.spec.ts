import { test, expect } from "@playwright/test";

function parseNaira(text: string): number {
  return Number(text.replace(/[^\d]/g, ""));
}

test("adding a vendor expense changes the budget total", async ({ page }) => {
  await page.goto("/vendors");

  const totalCard = page
    .locator("div")
    .filter({ hasText: /^Total budget/ })
    .locator("p")
    .nth(1);
  await expect(totalCard).toBeVisible();
  // Wait for a seeded vendor row before reading the total — the empty-state
  // placeholder row also lives in tbody, so wait for real data.
  await expect(
    page.getByRole("row", { name: /Mama Put Royal Catering/ }),
  ).toBeVisible();
  const before = parseNaira((await totalCard.textContent()) ?? "0");

  const name = `E2E Vendor ${Date.now()}`;
  await page.getByTestId("vendor-name").fill(name);
  await page.getByTestId("vendor-category").selectOption("DECORATOR");
  await page.getByTestId("vendor-budget").fill("123000");
  await page.getByTestId("vendor-paid").fill("23000");
  await page.getByTestId("vendor-submit").click();

  await expect(page.getByRole("row", { name: new RegExp(name) })).toBeVisible();
  const expected = `₦${(before + 123000).toLocaleString("en-NG")}`;
  await expect(totalCard).toHaveText(expected);
});
