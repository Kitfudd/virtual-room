import { expect, test } from "@playwright/test";

import { routes } from "./routes";

// Lazily loaded chunk holding the scene, three.js, and React Three Fiber (named after file it imports + content hash)
const sceneChunk = /\/assets\/room-canvas-[\w-]+\.js$/;

// Records the URL of every script the page requests
function trackScripts(page: import("@playwright/test").Page) {
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(request.url());
  });
  return scripts;
}

// three.js sets to global when it runs
function threeHasRun(page: import("@playwright/test").Page) {
  return page.evaluate(() => "__THREE__" in window);
}

test.describe("scene chunk", () => {
  for (const route of routes.filter((route) => route !== "/room")) {
    test(`${route} doesn't download three.js`, async ({ page }) => {
      const scripts = trackScripts(page);

      await page.goto(route, { waitUntil: "networkidle" });

      expect(scripts.filter((url) => sceneChunk.test(url))).toEqual([]);
      expect(await threeHasRun(page)).toBe(false);
    });
  }

  test("/room downloads three.js and shows the canvas", async ({ page }) => {
    const scripts = trackScripts(page);

    await page.goto("/room");

    // Canvas has a role and name so assistive technology can describe it
    await expect(page.getByRole("img", { name: /cube/i })).toBeVisible();
    expect(scripts.some((url) => sceneChunk.test(url))).toBe(true);
    expect(await threeHasRun(page)).toBe(true);
  });
});

test.describe("when the room can't be shown", () => {
  // Shows the message instead of the canvas, and the rest of the page still works
  async function expectFallback(page: import("@playwright/test").Page) {
    await page.goto("/room");

    await expect(
      page.getByText("The 3D room couldn't be shown here."),
    ).toBeVisible();
    await expect(page.getByRole("img", { name: /cube/i })).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Room");

    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Projects" })
      .click();
    await expect(page).toHaveURL("/projects");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Projects",
    );
  }

  test("without WebGL, a message replaces the canvas", async ({ page }) => {
    // Script that runs before the page's own scripts to prevent canvas from getting drawing context, as in a browser without WebGL
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });

    await expectFallback(page);
  });

  test("if the scene fails to load, a message replaces the canvas", async ({
    page,
  }) => {
    await page.route(sceneChunk, (route) => route.abort());

    await expectFallback(page);
  });
});
