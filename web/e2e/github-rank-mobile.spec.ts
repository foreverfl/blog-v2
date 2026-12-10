import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("the filter row wraps on a phone so the page does not scroll sideways", async ({
  page,
}) => {
  await page.goto("/ko/trends/github");
  await expect(page.locator("tbody tr").first()).toBeVisible();

  const overallButton = page.getByRole("button", { name: "overall" });
  const languageSelect = page.locator("select").last();
  const overallBox = await overallButton.boundingBox();
  const languageBox = await languageSelect.boundingBox();
  expect(languageBox!.y).toBeGreaterThanOrEqual(
    overallBox!.y + overallBox!.height,
  );

  const pageWidth = await page.evaluate(
    () => document.documentElement.scrollWidth,
  );
  expect(pageWidth).toBeLessThanOrEqual(390);
  await languageSelect.scrollIntoViewIfNeeded();
});
