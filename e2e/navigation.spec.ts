import { expect, test } from "@playwright/test";

import { routes } from "./routes";

// Navigation links in display order with headings and titles
const navLinks = [
  { name: "Kitfud", path: "/", heading: "Kitfud", title: "Kitfud" },
  {
    name: "Projects",
    path: "/projects",
    heading: "Projects",
    title: "Projects · Kitfud",
  },
  {
    name: "Resume",
    path: "/resume",
    heading: "Resume",
    title: "Resume · Kitfud",
  },
  {
    name: "Devlog",
    path: "/devlog",
    heading: "Devlog",
    title: "Devlog · Kitfud",
  },
  {
    name: "Photos",
    path: "/photos",
    heading: "Photos",
    title: "Photos · Kitfud",
  },
  { name: "About", path: "/about", heading: "About", title: "About · Kitfud" },
  { name: "Lab", path: "/lab", heading: "Lab", title: "Lab · Kitfud" },
  {
    name: "Log",
    path: "/log",
    heading: "Reading and Movie Log",
    title: "Reading and Movie Log · Kitfud",
  },
];

test.describe("skip link", () => {
  test("is the first focusable element and moves focus to main", async ({
    page,
  }) => {
    await page.goto("/");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });

    // Off-screen until focused
    await expect(skipLink).not.toBeInViewport();

    // First tab on the page lands on it and makes it appear
    await page.keyboard.press("Tab");
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();

    // Following it moves focus into <main> so that the next Tab starts there
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });
});

test("main navigation lists the site name, then the sections in order", async ({
  page,
}) => {
  await page.goto("/");
  const links = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link");

  await expect(links).toHaveText(navLinks.map((link) => link.name));
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(`main navigation with JavaScript ${javaScriptEnabled ? "on" : "off"}`, () => {
    test.use({ javaScriptEnabled });

    for (const link of navLinks) {
      test(`${link.name} leads to its page and is marked current`, async ({
        page,
      }) => {
        // The not-found page has the nav but no current link, and never loads the 3D scene
        await page.goto("/does-not-exist", { waitUntil: "networkidle" });
        const nav = page.getByRole("navigation", { name: "Main" });
        const navLink = nav.getByRole("link", { name: link.name, exact: true });

        await navLink.click();

        await expect(page).toHaveURL(link.path);
        await expect(page).toHaveTitle(link.title);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          link.heading,
        );
        await expect(navLink).toHaveAttribute("aria-current", "page");
        await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
      });
    }
  });
}

test.describe("at 320 px wide", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  for (const route of routes) {
    test(`${route} doesn't scroll sideways`, async ({ page }) => {
      await page.goto(route);
      const width = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
      }));

      expect(width.content).toBeLessThanOrEqual(width.viewport);
    });
  }
});
