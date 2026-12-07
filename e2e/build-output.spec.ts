import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/test";

// Checks the production build on disk; `npm run test:e2e` builds it first
const assetsDir = path.join("build", "client", "assets");

// String from leva's own code that minification keeps representing id of its panel
const levaMarker = "leva__root";

test("the marker is really in leva's code", () => {
  const leva = readFileSync(
    path.join("node_modules", "leva", "dist", "leva.esm.js"),
    "utf8",
  );

  expect(leva).toContain(levaMarker);
});

test("the production build contains no leva code", () => {
  const scripts = readdirSync(assetsDir).filter((file) => file.endsWith(".js"));
  const withLeva = scripts.filter((file) =>
    readFileSync(path.join(assetsDir, file), "utf8").includes(levaMarker),
  );

  expect(scripts.length).toBeGreaterThan(0);
  expect(withLeva).toEqual([]);
});
