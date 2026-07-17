import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const AUTH_STATE = "e2e/.auth/user.json";
export const NO_AUTH = { cookies: [], origins: [] };

export async function expectNoHorizontalScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth, "no horizontal scrolling at this viewport").toBeLessThanOrEqual(
    clientWidth + 1,
  );
}

// 1x1 red PNG for upload tests.
export const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

export async function apiGet<T>(request: APIRequestContext, path: string): Promise<T> {
  const res = await request.get(path);
  expect(res.ok(), `GET ${path}`).toBeTruthy();
  const body = (await res.json()) as { data: T };
  return body.data;
}
