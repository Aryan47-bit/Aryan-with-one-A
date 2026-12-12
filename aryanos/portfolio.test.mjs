import test from "node:test";
import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
test("Phase 0 build isolates portfolio from old assets", () => {
  assert.deepEqual(readdirSync("aryanos-dist"), ["portfolio"]);
  const html = readFileSync("aryanos-dist/portfolio/index.html", "utf8");
  assert.doesNotMatch(
    html,
    /mailto:|tel:|@gmail|\.pdf|<img|<script|<audio|\bSide A\b|Beatles|C\+\+20/i,
  );
});
test("direct portfolio without JS", async (t) => {
  const server = await preview({
    configFile: false,
    build: { outDir: "aryanos-dist" },
    preview: { host: "127.0.0.1", port: 4196, strictPort: true },
  });
  t.after(() => server.close());
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width, height },
    });
    assert.equal(
      (await page.goto("http://127.0.0.1:4196/portfolio/")).status(),
      200,
    );
    assert.equal(await page.locator("h1").innerText(), "Aryan Singh");
    assert.equal(await page.locator("article a").count(), 6);
    assert.equal(
      await page.locator('a[rel="noopener noreferrer"]').count(),
      10,
    );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ path: "test-results/portfolio-" + width + ".png" });
    await page.close();
  }
});
