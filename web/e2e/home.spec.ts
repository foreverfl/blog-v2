import { expect, test } from "@playwright/test";

test("the Korean home page opens with a title", async ({ page }) => {
  const response = await page.goto("/ko");

  expect(response?.status()).toBe(200);
  await expect(page).not.toHaveTitle("");
  // The list is drawn by a React island after load; waiting for it keeps the end-of-test screenshot from being blank
  await expect(
    page.getByRole("heading", { name: "Recent Posts" }),
  ).toBeVisible();
});
