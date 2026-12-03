import { rename, rmdir } from "node:fs/promises";
import path from "node:path";

import type { Config } from "@react-router/dev/config";

// Not-found page prerendered at this path, then moved to 404.html (file served for unknown URLs)
const notFoundPath = "/404";

export default {
  ssr: false,
  prerender: ({ getStaticPaths }) => [...getStaticPaths(), notFoundPath],
  async buildEnd({ viteConfig }) {
    const clientDir = path.resolve(
      viteConfig.root,
      viteConfig.environments.client.build.outDir,
    );
    const prerenderedDir = path.join(clientDir, notFoundPath);

    await rename(
      path.join(prerenderedDir, "index.html"),
      path.join(clientDir, "404.html"),
    );
    await rmdir(prerenderedDir);
  },
} satisfies Config;
