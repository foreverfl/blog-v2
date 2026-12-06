import { expect, test } from "@playwright/test";

test("the first ranking row marks a repo missing yesterday as NEW", async ({
  page,
}) => {
  await page.goto("/ko/trends/github");

  const firstRow = page.locator("tbody tr").first();
  await expect(firstRow.getByText("NEW", { exact: true })).toBeVisible();
  await firstRow.scrollIntoViewIfNeeded();
});
