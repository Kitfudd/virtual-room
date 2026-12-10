import { expect, test } from "@playwright/test";

const unknownPath = "/does-not-exist";

test.describe("not-found page", () => {
  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    // Only the server's HTML is visible, so this checks build/client/404.html and the status code sent with it
    test("is served with a 404 status for unknown paths", async ({ page }) => {
      const response = await page.goto(unknownPath);

      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Page not found",
      );
    });
  });

  test("hydrates without errors and links home", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(unknownPath, { waitUntil: "networkidle" });
    await expect(page).toHaveTitle("Page not found · Kitfud");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Page not found",
    );

    await page.getByRole("link", { name: "home page" }).click();
    await expect(page).toHaveURL("/");

    // The browser logs the 404 response itself as an error; that one is expected
    expect(errors.filter((error) => !error.includes("404"))).toEqual([]);
  });
});
