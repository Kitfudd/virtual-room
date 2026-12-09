import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

// Reads from build/client to report size of gzipped JavaScript that `/` loads on first view and scene chunk that `/room` loads lazily
const clientDir = path.join("build", "client"); // relative to the repository root
const assetsDir = path.join(clientDir, "assets");

// Lazily loaded chunk holding the scene, three.js, and React Three Fiber
const sceneChunk = /^room-canvas-[\w-]+\.js$/;

// Returns scripts preloaded by given page (relative to clientDir) - react Router lists every module the page runs on first view
function preloadedScripts(page: string): string[] {
  const html = readFileSync(path.join(clientDir, page), "utf8");
  return Array.from(
    html.matchAll(/<link rel="modulepreload" href="\/([^"]+)"/g),
    (match) => match[1],
  );
}

// Total size after gzip at its default level, as most servers compress
function gzippedBytes(files: string[]): number {
  return files.reduce(
    (total, file) =>
      total + gzipSync(readFileSync(path.join(clientDir, file))).length,
    0,
  );
}

// Kilobytes of 1000 bytes, which is the unit Vite's build report uses
function kB(bytes: number): string {
  return `${(bytes / 1000).toFixed(1)} kB`;
}

if (!existsSync(clientDir)) {
  throw new Error(`${clientDir} not found; run \`npm run build\` first`);
}

const home = preloadedScripts("index.html");
const scene = readdirSync(assetsDir)
  .filter((file) => sceneChunk.test(file))
  .map((file) => `assets/${file}`);

// Fails instead of reporting a wrong size if the build output changes shape
if (home.length === 0) {
  throw new Error("index.html preloads no scripts");
}
if (scene.length !== 1) {
  throw new Error(`Expected one scene chunk, found ${scene.length}`);
}

console.log(
  [
    "### Gzipped JavaScript",
    "",
    "| Download | Files | Size |",
    "| --- | ---: | ---: |",
    `| \`/\` on first view | ${home.length} | ${kB(gzippedBytes(home))} |`,
    `| Scene chunk on \`/room\` | ${scene.length} | ${kB(gzippedBytes(scene))} |`,
  ].join("\n"),
);
