import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { reactRouter } from "@react-router/dev/vite";
import { defineConfig, type Plugin } from "vite";

// Aligns Vite preview behavior with the production static host
// - Resolves extensionless URLs to index.html in the corresponding directory
// - Serve the generated 404.html with an HTTP 404 status for unknown routes
function previewStaticHost(): Plugin {
  return {
    name: "preview-static-host",
    configurePreviewServer(server) {
      const outDir = path.resolve(
        server.config.root,
        server.config.environments.client.build.outDir,
      );

      server.middlewares.use((req, res, next) => {
        const { pathname } = new URL(req.url ?? "/", "http://localhost");

        // Leave "/", "/projects/" and files like "/assets/root.js" to Vite
        // The build's prerender requests all end in "/", so they pass through
        if (pathname.endsWith("/") || path.extname(pathname) !== "") {
          next();
          return;
        }

        if (existsSync(path.join(outDir, pathname, "index.html"))) {
          req.url = `${pathname}/index.html`;
          next();
          return;
        }

        const notFoundPage = path.join(outDir, "404.html");
        if (existsSync(notFoundPage)) {
          res.statusCode = 404;
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(readFileSync(notFoundPage));
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [reactRouter(), previewStaticHost()],
  resolve: {
    tsconfigPaths: true,
  },
});
