import { expect, test } from "@playwright/test";

test("the admin sees the category as a select in the first row's modal", async ({
  page,
}) => {
  await page.goto("/ko/trends/github");

  await page.locator("tbody tr").first().click();
  const kindSelect = page
    .getByRole("dialog")
    .getByRole("combobox", { name: "카테고리" });
  await expect(kindSelect).toBeVisible();
  await kindSelect.scrollIntoViewIfNeeded();
});
