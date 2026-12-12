import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const win = (page, id) => page.locator('[data-id="' + id + '"]');
const button = (page, name) => page.getByRole("button", { name, exact: true });
test("E01 boot and E02 launcher, links and direct reading", async ({
  page,
  browserName,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.locator(".boot button").click();
  await expect(win(page, "welcome")).toBeVisible();
  await expect(page.locator("audio")).toHaveCount(0);
  await page.waitForTimeout(280);
  if (browserName === "chromium")
    await page.screenshot({ path: "docs/desktop.png" });
  const audit = await new AxeBuilder({ page }).analyze();
  expect(
    audit.violations
      .filter((v) => ["serious", "critical"].includes(v.impact))
      .map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
  for (const [id, label] of [
    ["about", "About Aryan"],
    ["projects", "Projects"],
    ["resume", "Résumé"],
    ["contact", "Contact"],
  ]) {
    await page
      .locator(".shortcuts")
      .getByText(label, { exact: true })
      .dblclick();
    await expect(win(page, id)).toBeVisible();
    await expect(win(page, id).locator(".body")).toContainText(
      {
        about: "Education",
        projects: "pystl",
        resume: "Achievements",
        contact: "LinkedIn",
      }[id],
    );
  }
  await page.getByText("Quick portfolio").click();
  await expect(page.locator("h1")).toHaveText("Aryan Singh");
  expect(errors).toEqual([]);
});
test("E03 drag resize snap restore and taskbar", async ({ page }) => {
  await page.goto("/?skip=1");
  const frame = win(page, "welcome");
  await expect(frame).toBeVisible();
  await page.waitForTimeout(250);
  const drag = async (selector, dx, dy) => {
    const box = await frame.locator(selector).boundingBox();
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 5 });
    await page.mouse.up();
  };
  const before = await frame.boundingBox();
  await drag(".title", 70, 20);
  expect((await frame.boundingBox()).x).toBeCloseTo(before.x + 70, 0);
  await drag(".se", 45, 35);
  const resized = await frame.boundingBox();
  expect(resized.width).toBeCloseTo(before.width + 45, 0);
  await drag(".title", -resized.x - resized.width / 2 + 6, 0);
  await expect.poll(async () => (await frame.boundingBox()).x).toBe(0);
  expect((await frame.boundingBox()).width).toBe(640);
  await button(page, "Maximize").click();
  expect((await frame.boundingBox()).width).toBe(1280);
  await button(page, "Restore").click();
  expect(await frame.boundingBox()).toEqual(resized);
  await button(page, "Task Welcome").click();
  await expect(frame).toBeHidden();
  await button(page, "Task Welcome").click();
  await expect(frame).toBeVisible();
});
test("E04 workspaces, app state, reload and safe mode", async ({ page }) => {
  await page.goto("/?skip=1");
  await button(page, "Task Notes").click();
  await page.getByLabel("Draft").fill("persistent draft");
  await button(page, "Task Projects").click();
  await win(page, "projects").getByLabel("Filter projects").fill("pystl");
  await win(page, "projects").getByLabel("Window menu").click();
  await button(page, "Lab").click();
  await expect(win(page, "projects")).toBeHidden();
  await button(page, "4 Switch to Lab").click();
  await expect(page.getByLabel("Filter projects")).toHaveValue("pystl");
  await page.reload();
  await expect(win(page, "projects")).toBeVisible();
  await button(page, "1 Switch to Work").click();
  await expect(page.getByLabel("Draft")).toHaveValue("persistent draft");
  await page.goto("/?safe=1");
  await expect(win(page, "notes")).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByLabel("Draft")).toHaveValue("persistent draft");
});
test("E05 keyboard launcher, overview and escape", async ({ page }) => {
  await page.goto("/?skip=1");
  await button(page, "Programs").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button(page, "Programs")).toBeFocused();
  await page.keyboard.press("Control+k");
  await page.keyboard.type("resume");
  await page.keyboard.press("Enter");
  await expect(win(page, "resume")).toBeVisible();
  await page.keyboard.press("Alt+Shift+d");
  await expect(win(page, "resume")).toBeHidden();
  await button(page, "Overview").click();
  await page
    .locator("dialog")
    .getByText(/Welcome/)
    .click();
  await expect(win(page, "welcome")).toBeVisible();
});
test("touch sheet, reduced motion and return", async ({
  browser,
  browserName,
}) => {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await p.goto("/");
  await expect(win(p, "welcome")).toBeVisible();
  await expect(p.locator("h1")).toHaveText("Aryan Singh");
  if (browserName === "chromium")
    await p.screenshot({ path: "docs/mobile.png" });
  await button(p, "Back to desktop").tap();
  await p.locator(".shortcuts").getByText("Projects").tap();
  await expect(win(p, "projects")).toBeVisible();
  expect(await p.evaluate(() => document.body.scrollWidth)).toBe(390);
  await p.close();
});
test("settings, keyboard placement, deep links and unknown routes", async ({
  page,
}) => {
  await page.goto("/desktop?app=settings");
  const settings = win(page, "settings");
  await settings.getByLabel("Motion").uncheck();
  await settings.getByLabel("Theme").selectOption("paper");
  await settings.getByLabel("Workspace 2").fill("Reading");
  await settings.getByLabel("Workspace 2").press("Enter");
  await expect(button(page, "2 Switch to Reading")).toBeVisible();
  const menu = settings.getByLabel("Window menu");
  const original = await settings.boundingBox();
  await menu.press("ArrowRight");
  await menu.press("Shift+ArrowDown");
  await expect
    .poll(async () => (await settings.boundingBox()).height)
    .toBe(original.height + 16);
  expect((await settings.boundingBox()).x).toBe(original.x + 16);
  await page.reload();
  await expect(page.locator(".os")).toHaveClass(/paper/);
  await expect(button(page, "2 Switch to Reading")).toBeVisible();
  await page.goto("/?app=constructor");
  await expect(page.locator(".warning")).toContainText("Unknown program");
  expect((await page.goto("/projects/no-such-project/")).status()).toBe(404);
});

test("Arcade opens each registered game and returns to hub", async ({page})=>{
  await page.goto("/?app=arcade");
  const app=page.locator('[data-id="arcade"]');
  const titles=await app.locator("button strong").allTextContents();
  if(titles.length!==14)await expect(app.locator("button strong")).toHaveCount(14);
  for(const title of await app.locator("button strong").allTextContents()){
    await app.getByRole("button").filter({has:page.locator("strong",{hasText:new RegExp("^"+title+"$")})}).click();
    await expect(app.getByRole("button",{name:/Arcade Hub/})).toBeVisible();
    await app.getByRole("button",{name:/Arcade Hub/}).click();
  }
});
test("clock separates date and time in both time formats",async({page})=>{
  await page.goto("/?app=settings");
  const clock=page.locator(".system-clock");
  for(const checked of [false,true]){
    await page.getByLabel("24-hour clock").setChecked(checked);
    const date=await clock.locator(".clock-date").boundingBox();
    const time=await clock.locator("b").boundingBox();
    expect(time.x).toBeGreaterThan(date.x+date.width);
  }
});
