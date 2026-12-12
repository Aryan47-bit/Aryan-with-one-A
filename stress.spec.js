import { test, expect } from "@playwright/test";
test("audio graph, chords, context loss and tab lifecycle", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Uses Chromium performance and WebGL probes",
  );
  await page.addInitScript(() => {
    window.tones = [];
    window.metrics = { cls: 0 };
    for (const type of ["largest-contentful-paint", "layout-shift"])
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          if (type === "layout-shift") {
            if (!e.hadRecentInput) window.metrics.cls += e.value;
          } else window.metrics.lcp = e.startTime;
      }).observe({ type, buffered: true });
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      window.ctx = this;
      const osc = create.call(this),
        start = osc.start.bind(osc);
      osc.start = (time) => {
        window.tones.push([osc.frequency.value, performance.now()]);
        start(time);
      };
      return osc;
    };
  });
  await page.goto("/");
  await expect(page.locator("#caption")).toContainText("3D", {
    timeout: 15000,
  });
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.tones.length)).toBe(0);
  await page.click("#start");
  const rect = await page.locator("canvas").boundingBox();
  const unit = rect.height / 10.8;
  const x = rect.x + rect.width / 2 - 0.2575 * unit;
  await page.mouse.click(x, rect.y + rect.height / 2 - 3.12 * unit);
  await expect(page.locator("#note")).toContainText("F2");
  await page.mouse.click(x, rect.y + rect.height / 2 + 2.4 * unit);
  await expect(page.locator("#note")).toContainText("F2");
  await page.click("#sound");
  await page.selectOption("#instrument", "Piano");
  await page.focus("#keys");
  await page.keyboard.down("h");
  expect(await page.evaluate(() => window.tones[0][0])).toBeCloseTo(440);
  await page.keyboard.up("h");
  const report = await page.evaluate(async () => {
    const times = [];
    const send = (type, id, n) =>
      document
        .querySelector('[data-n="' + n + '"]')
        .dispatchEvent(
          new PointerEvent(type, { pointerId: id, bubbles: true }),
        );
    for (let i = 0; i < 50; i++) {
      const t = performance.now();
      for (let j = 0; j < 3; j++) send("pointerdown", j + 1, 60 + j * 4);
      times.push(window.tones.at(-1)[1] - t);
      if (document.querySelectorAll(".active").length !== 3)
        throw Error("chord");
      for (let j = 0; j < 3; j++) send("pointerup", j + 1, 60 + j * 4);
    }
    await window.ctx.suspend();
    return {
      ...window.metrics,
      threeNoteSchedulingP95: times.sort((a, b) => a - b)[47],
      userAgent: navigator.userAgent,
    };
  });
  console.log(report);
  await page.click("#sound");
  await page.click("#sound");
  await expect
    .poll(() => page.evaluate(() => window.ctx.state))
    .toBe("running");
  await page.evaluate(() => {
    document
      .querySelector("canvas")
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context")
      .loseContext();
  });
  await expect(page.locator("canvas")).toBeHidden();
  await page.click('[data-n="60"]');
  await expect(page.locator("#note")).toContainText("C4");
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await expect(page.locator("#sound")).toHaveText("Enable sound");
});
