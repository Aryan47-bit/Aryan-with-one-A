import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("portfolio and studio", async ({ page, browserName }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#master")).toHaveText("Sound off");
  if (browserName === "chromium")
    await expect(page.locator("#caption")).toContainText("3D", {
      timeout: 20000,
    });
  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect(
      await page.locator("#play").evaluate((b) => b.clientWidth),
    ).toBeGreaterThan(90);
    if (browserName === "chromium")
      await page.screenshot({ path: "qa/home-" + width + ".png" });
  }
  const audit = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => ["critical", "serious"].includes(v.impact))
        .map((v) => [v.id, v.nodes.map((n) => n.target)]),
    ).toEqual([]);
  };
  await audit();
  await page.click("#start");
  await page.click("#sound");
  const audio = await page.evaluate(() => typeof AudioContext !== "undefined");
  if (browserName === "chromium") expect(audio).toBe(true);
  await expect(page.locator("#sound")).toHaveText(
    audio ? "Mute all" : "Audio unavailable",
  );
  await page.selectOption("#keys select:first-of-type >> nth=0", { index: 12 });
  await page.focus("#exit");
  await page.keyboard.press("6");
  await expect(page.locator("#note")).toContainText("E3");
  await page.click("#down");
  await page.selectOption("#instrument", "Piano");
  await page.click("#sustain");
  await page.keyboard.down("a");
  await page.keyboard.down("d");
  await expect(page.locator("#note")).toContainText("E4");
  await page.click("#sound");
  await page.keyboard.up("a");
  await page.keyboard.up("d");
  await page.selectOption("#instrument", "Drums");
  await page.focus("#exit");
  await page.keyboard.press("u");
  await page.keyboard.press("j");
  await expect(page.locator("#note")).toContainText("Closed hat");
  await page.selectOption("#instrument", "Flute");
  await page.click("#fk0");
  await expect(page.locator("#note")).toContainText("No mapped note");
  await page.click("#plus");
  await page.click("#plus");
  await page.focus("#exit");
  await page.keyboard.press("k");
  await expect(page.locator("#note")).toContainText("C7");
  await audit();
  await page.keyboard.press("Escape");
  await page.selectOption("#track", { index: 1 });
  await page.click("#music");
  if (audio) await expect(page.locator("#music")).toHaveText("Pause");
  else await expect(page.locator("#master")).toHaveText("Audio unavailable");
  await page.click("#music");
  for (const [anchor, name] of [
    ["skills", "piano"],
    ["achievements", "drums"],
    ["experience", "flute"],
    ["contact", "flute"],
    ["work", "guitar"],
  ]) {
    await page.click('nav a[href="/#' + anchor + '"]');
    await expect(page.locator("#play")).toContainText(name);
    if (browserName === "chromium")
      await page.screenshot({ path: "qa/" + anchor + ".png" });
  }
  await page.locator("#work a").first().click();
  await expect(page.locator("h1")).toHaveText("pystl");
  await page.goBack();
  expect(errors).toEqual([]);
});
test("fallback, touch and reduced motion", async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    reducedMotion: "reduce",
    viewport: { width: 360, height: 800 },
  });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/#skills");
  await page.reload();
  await expect(page.locator("#reduce")).toBeChecked();
  await page.tap("#play");
  await page.tap('[data-n="60"]');
  await expect(page.locator("#note")).toContainText("C4");
  await page.close();
});
test("static pages", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const slug of [
    "resume",
    "credits",
    "projects/pystl",
    "projects/freshgate",
    "projects/fog-wearable",
    "projects/raunak",
    "projects/local-vcs",
    "projects/neural-network",
  ]) {
    await page.goto("/" + slug + "/");
    await expect(page.locator("h1")).toBeVisible();
  }
  await page.close();
});
