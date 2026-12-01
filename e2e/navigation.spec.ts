import { expect, test } from "@playwright/test";

test.describe("skip link", () => {
  test("is the first focusable element and moves focus to main", async ({
    page,
  }) => {
    await page.goto("/");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });

    // Off-screen until focused
    await expect(skipLink).not.toBeInViewport();

    // First tab on the page lands on it and makes it to appear
    await page.keyboard.press("Tab");
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();

    // Following it moves focus into <main> so that the next Tab starts there
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });
});
