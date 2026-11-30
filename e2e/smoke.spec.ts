import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { routes } from "./routes";

// WCAG 2.2 AA, including the A and AA rules carried over from 2.0 and 2.1.
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} color scheme`, () => {
    test.use({ colorScheme });

    for (const route of routes) {
      test(`${route} loads without errors and passes axe`, async ({ page }) => {
        const errors: string[] = [];
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        page.on("pageerror", (error) => errors.push(error.message));

        // Hydration runs after the load event, so wait for the network to
        // settle to catch errors it logs.
        const response = await page.goto(route, { waitUntil: "networkidle" });

        expect(response?.status()).toBe(200);
        expect(
          await page.evaluate(
            () => matchMedia("(prefers-color-scheme: dark)").matches,
          ),
        ).toBe(colorScheme === "dark");
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("h1")).toBeVisible();

        const results = await new AxeBuilder({ page })
          .withTags(wcagTags)
          .analyze();
        expect(results.violations).toEqual([]);

        expect(errors).toEqual([]);
      });
    }
  });
}
