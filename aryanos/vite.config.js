import { defineConfig } from "vite";
import { existsSync } from "node:fs";
import { join } from "node:path";

// Resolve generated directory indexes before Vite's desktop history fallback.
function staticRoutes(server) {
  const root = server.config.isPreview
    ? join(server.config.root, server.config.build.outDir)
    : server.config.publicDir;
  server.middlewares.use((req, res, next) => {
    const [path, query] = req.url.split("?");
    if (/^\/(portfolio|resume|contact|projects)(\/|$)/.test(path)) {
      const file = path.replace(/\/$/, "") + "/index.html";
      if (
        /^\/[a-z-]+(?:\/[a-z0-9-]+)?\/index\.html$/.test(file) &&
        existsSync(join(root, file))
      ) {
        req.url = file + (query ? "?" + query : "");
      } else if (!path.endsWith("/index.html")) {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        return res.end(
          '<!doctype html><title>Page unavailable</title><h1>Page unavailable</h1><a href="/projects/">View projects</a>',
        );
      }
    }
    next();
  });
}
export default defineConfig({
  plugins: [
    {
      name: "portfolio-pages",
      configureServer: staticRoutes,
      configurePreviewServer: staticRoutes,
    },
  ],
  root: "aryanos",
  publicDir: "generated",
  build: { outDir: "../aryanos-dist", emptyOutDir: true },
  server: {
    fs: { allow: ["."] },
    proxy: {
      "/api": "http://127.0.0.1:8787",
    },
  },
  preview: {
    proxy: {
      "/api": "http://127.0.0.1:8787",
    },
  },
});
