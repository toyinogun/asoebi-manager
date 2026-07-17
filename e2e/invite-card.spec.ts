import { expect, test } from "@playwright/test";
import { AUTH_STATE, NO_AUTH, apiGet, expectNoHorizontalScroll } from "./helpers";

// The per-event invite card opens publicly with a WhatsApp share link.
test("invite card page renders with WhatsApp share", async ({ browser }) => {
  const authed = await browser.newContext({ storageState: AUTH_STATE });
  const invitations = await apiGet<{ id: string; headline: string }[]>(
    authed.request,
    "/api/invitations",
  );
  expect(invitations.length).toBeGreaterThan(0);
  const invite = invitations[0];
  await authed.close();

  const anon = await browser.newContext({ storageState: NO_AUTH });
  const page = await anon.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/w/adaeze-and-emeka/invite/${invite.id}`);

  await expect(page.getByTestId("invite-card")).toBeVisible();
  await expect(page.getByText(invite.headline)).toBeVisible();
  const wa = page.getByTestId("whatsapp-share");
  await expect(wa).toBeVisible();
  expect(await wa.getAttribute("href")).toContain("https://wa.me/?text=");
  await expectNoHorizontalScroll(page);

  // Unknown invitation ids 404.
  const missing = await page.goto("/w/adaeze-and-emeka/invite/not-a-real-id");
  expect(missing?.status()).toBe(404);
  await anon.close();
});
