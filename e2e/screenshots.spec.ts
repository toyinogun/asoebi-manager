import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";

const PAGES: Array<[string, string]> = [
  ["/", "landing"],
  ["/sign-in", "sign-in"],
  ["/sign-up", "sign-up"],
  ["/dashboard", "dashboard"],
  ["/guests", "guests"],
  ["/aso-ebi", "aso-ebi"],
  ["/events", "events"],
  ["/vendors", "vendors"],
  ["/gifts", "gifts"],
  ["/seating", "seating"],
  ["/export", "export"],
];

test("captures a full-page screenshot of every main page", async ({ page }) => {
  test.setTimeout(180000);
  mkdirSync("screenshots", { recursive: true });
  for (const [path, name] of PAGES) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }
});
