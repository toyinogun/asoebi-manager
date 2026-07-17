import { expect, test } from "@playwright/test";
import { AUTH_STATE, NO_AUTH, expectNoHorizontalScroll } from "./helpers";

// A guest claims a wishlist item on the public site; the claim shows up in
// the couple's dashboard wishlist page.
test("claiming a wishlist item publicly shows claimed in the dashboard", async ({
  browser,
}) => {
  const itemName = `E2E Gift ${Date.now()}`;

  // Create a fresh item via the authed API so re-runs are deterministic.
  const authed = await browser.newContext({ storageState: AUTH_STATE });
  const created = await authed.request.post("/api/wishlist", {
    data: { name: itemName, priceNaira: 125000 },
  });
  expect(created.ok()).toBeTruthy();
  const { data: item } = (await created.json()) as { data: { id: string } };

  // Claim it as an unauthenticated visitor at mobile width.
  const anon = await browser.newContext({ storageState: NO_AUTH });
  const page = await anon.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/w/adaeze-and-emeka");
  await expectNoHorizontalScroll(page);

  const card = page.getByTestId(`wish-${item.id}`);
  await card.scrollIntoViewIfNeeded();
  await card.getByTestId(`claim-open-${item.id}`).click();
  await card.getByTestId("claim-name").fill("Titi from Lagos");
  await card.getByTestId("claim-submit").click();
  await expect(card.getByTestId("wish-claimed")).toBeVisible();

  // The dashboard wishlist page shows the item as claimed.
  const appPage = await authed.newPage();
  await appPage.setViewportSize({ width: 390, height: 844 });
  await appPage.goto("/wishlist");
  await expectNoHorizontalScroll(appPage);
  await expect(appPage.getByTestId(`claimed-by-${item.id}`)).toContainText(
    "Titi from Lagos",
  );

  // Clean up.
  const del = await authed.request.delete(`/api/wishlist/${item.id}`);
  expect(del.ok()).toBeTruthy();
  await anon.close();
  await authed.close();
});
