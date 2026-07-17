import { test, expect } from "@playwright/test";

test("a signed-in user can mark an aso-ebi member as paid", async ({ page }) => {
  const groupName = `E2E Fabric ${Date.now()}`;
  await page.goto("/aso-ebi");

  await page.getByTestId("group-name").fill(groupName);
  await page.getByTestId("group-fabric").fill("Emerald Sequin Lace");
  await page.getByTestId("group-price").fill("55000");
  await page.getByTestId("group-submit").click();

  const card = page.getByTestId(`group-${groupName}`);
  await expect(card).toBeVisible();

  await card.getByPlaceholder("Member name").fill("Amara E2E");
  await card.getByRole("button", { name: "Add", exact: true }).click();
  await expect(card.getByText("Amara E2E")).toBeVisible();
  await expect(card.locator("span").filter({ hasText: /^UNPAID$/ })).toBeVisible();

  await card
    .getByLabel("Payment status for Amara E2E")
    .selectOption("PAID");
  await expect(card.locator("span").filter({ hasText: /^PAID$/ })).toBeVisible();
  await expect(card.getByText("Paid ₦55,000 of ₦55,000")).toBeVisible();
});
