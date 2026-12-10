import { expect, test } from "@playwright/test";

test("the settings button opens a modal with the kind rows", async ({
  page,
}) => {
  await page.goto("/ko/trends/github");

  await page.getByRole("button", { name: "설정" }).click();
  const dialog = page.getByRole("dialog", { name: "설정" });
  await expect(dialog.getByRole("heading", { name: "분류" })).toBeVisible();
  const addButton = dialog.getByRole("button", { name: "추가" });
  await expect(addButton).toBeDisabled();
  await dialog.getByRole("textbox", { name: "이름" }).fill("game");
  await dialog
    .getByRole("textbox", { name: "설명", exact: true })
    .fill("games");
  await expect(addButton).toBeEnabled();
  await addButton.scrollIntoViewIfNeeded();
});
