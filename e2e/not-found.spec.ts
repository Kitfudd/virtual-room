import { expect, test } from "@playwright/test";

const unknownPath = "/does-not-exist";

test.describe("not-found page", () => {
  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    // Only the server's HTML is visible, so this checks build/client/404.html
    test("is served for unknown paths", async ({ page }) => {
      await page.goto(unknownPath);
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
