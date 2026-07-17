import { test, expect } from "@playwright/test";

test("visiting a protected page while logged out redirects to sign-in", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});

test("a new user can sign up and lands on the dashboard", async ({ page }) => {
  await page.goto("/sign-up");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Full name").fill("Ngozi E2E Tester");
  await page.getByLabel("Email").fill(`e2e-${Date.now()}@demo.ng`);
  await page.getByLabel("Password (min 8 characters)").fill("Password123!");
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("Guests invited")).toBeVisible();
});

test("an existing user can sign in", async ({ page }) => {
  await page.goto("/sign-in");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill("funmi@demo.ng");
  await page.getByLabel("Password").fill("AsoEbi2026!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("Funmilayo Adeyemi")).toBeVisible();
});

test("a signed-in user can sign out and loses access", async ({ page }) => {
  await page.goto("/sign-in");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill("funmi@demo.ng");
  await page.getByLabel("Password").fill("AsoEbi2026!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.getByTestId("sign-out").click();
  await expect(page).toHaveURL(/\/sign-in/);

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in/);
});
