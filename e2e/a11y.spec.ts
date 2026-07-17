import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// axe-core scans: the goal is zero critical violations on the landing page,
// the dashboard and the public wedding site.
const PAGES: Array<[string, string]> = [
  ["/", "landing page"],
  ["/dashboard", "dashboard"],
  ["/w/adaeze-and-emeka", "public wedding site"],
];

for (const [path, label] of PAGES) {
  test(`axe scan: ${label} has 0 critical violations`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).analyze();
    const critical = results.violations.filter((v) => v.impact === "critical");
    console.log(
      `axe-core ${label} (${path}): ${critical.length} critical violations` +
        (critical.length
          ? ` — ${critical.map((v) => v.id).join(", ")}`
          : ""),
    );
    expect(critical).toEqual([]);
  });
}
