import { expect, test } from "@playwright/test";

test("the trending-daily tab asks the api for the trending ranking", async ({
  page,
}) => {
  await page.goto("/ko/trends/github");

  const trendingTab = page.getByRole("button", {
    name: "trending-daily",
    exact: true,
  });
  const trendingRequest = page.waitForRequest((request) =>
    request.url().includes("/github/trending?since=daily"),
  );
  await trendingTab.click();
  await trendingRequest;

  await expect(trendingTab).toHaveClass(/bg-gray-700/);
  await page.locator("table").scrollIntoViewIfNeeded();
});
