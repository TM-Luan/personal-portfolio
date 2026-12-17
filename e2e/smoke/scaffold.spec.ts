import { expect, test } from "@playwright/test";

test("home page renders portfolio sections and health endpoint responds", async ({ page, request }) => {
  const health = await request.get("/api/health");
  expect(health.ok()).toBeTruthy();

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
