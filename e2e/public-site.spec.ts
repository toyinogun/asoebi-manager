import { expect, test } from "@playwright/test";
import { AUTH_STATE, NO_AUTH, expectNoHorizontalScroll } from "./helpers";

const GUEST_NAME = "Umuada Ogidi Delegation";

// An unauthenticated visitor loads the public site (mobile + desktop) and
// submits an RSVP that then appears on the couple's guests page.
test("public wedding site renders responsively and RSVP reaches the guests page", async ({
  browser,
}) => {
  // Reset the target guest to PENDING via an authed API context so the run
  // is deterministic.
  const authed = await browser.newContext({ storageState: AUTH_STATE });
  const api = authed.request;
  const guests = (await (await api.get("/api/guests")).json()) as {
    data: { id: string; name: string }[];
  };
  const guest = guests.data.find((g) => g.name === GUEST_NAME);
  expect(guest, "seeded guest present").toBeTruthy();
  await api.patch(`/api/guests/${guest!.id}`, {
    data: { rsvpStatus: "PENDING", partySize: 12 },
  });

  const anon = await browser.newContext({ storageState: NO_AUTH });
  const page = await anon.newPage();

  // Mobile pass: layout + no horizontal scroll.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/w/adaeze-and-emeka");
  await expect(
    page.getByRole("heading", { name: "Adaeze & Emeka" }),
  ).toBeVisible();
  await expect(page.getByTestId("public-gallery")).toBeVisible();
  await expectNoHorizontalScroll(page);

  // Desktop pass.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Will you celebrate with us?" }),
  ).toBeVisible();
  await expectNoHorizontalScroll(page);

  // Submit the RSVP unauthenticated (back at mobile width).
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.getByTestId("rsvp-name").fill(GUEST_NAME);
  await page.getByTestId("rsvp-status").selectOption("ATTENDING");
  await page.getByTestId("rsvp-party-size").fill("12");
  await page.getByTestId("rsvp-submit").click();
  await expect(page.getByTestId("rsvp-success")).toBeVisible();

  // The RSVP shows up in the dashboard guests page.
  const appPage = await authed.newPage();
  await appPage.goto("/guests");
  await expect(appPage.getByLabel(`RSVP for ${GUEST_NAME}`)).toHaveValue("ATTENDING");

  await anon.close();
  await authed.close();
});
