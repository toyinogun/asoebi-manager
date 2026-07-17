import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";

// Full-page screenshots of every page at mobile (390px) and desktop (1440px).
const PAGES: Array<[string, string]> = [
  ["/", "landing"],
  ["/sign-in", "sign-in"],
  ["/sign-up", "sign-up"],
  ["/dashboard", "dashboard"],
  ["/checklist", "checklist"],
  ["/guests", "guests"],
  ["/aso-ebi", "aso-ebi"],
  ["/events", "events"],
  ["/invitations", "invitations"],
  ["/vendors", "vendors"],
  ["/gifts", "gifts"],
  ["/wishlist", "wishlist"],
  ["/photos", "photobook"],
  ["/party", "wedding-party"],
  ["/seating", "seating"],
  ["/website", "website-settings"],
  ["/export", "export"],
  ["/w/adaeze-and-emeka", "public-site"],
];

const VIEWPORTS: Array<[number, number]> = [
  [390, 844],
  [1440, 900],
];

test("captures every page at 390px and 1440px", async ({ page, request }) => {
  test.setTimeout(600000);
  mkdirSync("screenshots", { recursive: true });

  // Resolve a seeded invite card for the public invite screenshot.
  const res = await request.get("/api/invitations");
  const { data } = (await res.json()) as { data: { id: string }[] };
  const pages = [...PAGES];
  if (data.length > 0) {
    pages.push([`/w/adaeze-and-emeka/invite/${data[0].id}`, "invite-card"]);
  }

  for (const [width, height] of VIEWPORTS) {
    await page.setViewportSize({ width, height });
    for (const [path, name] of pages) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await page.screenshot({
        path: `screenshots/${name}-${width}.png`,
        fullPage: true,
      });
    }
  }
});
